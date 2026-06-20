// geminiTag.js — sends a label photo to Google Gemini Flash and parses the result
// into the ShelfSight data model.
//
// Gemini endpoint:
//   POST https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=KEY
// The image is sent as inline base64 (inlineData part) alongside a text prompt.
//
// FULL PROMPT (grounded extraction — non-negotiable per CLAUDE.md):
// -----------------------------------------------------------------------
// You are a food-label reading assistant for a food pantry safety app.
// Analyze this food label image and return STRICT JSON ONLY — no markdown,
// no code fences, no commentary, just the raw JSON object.
//
// Rules you must follow:
// 1. Extract ONLY what is VISIBLY READABLE on the label in this image.
// 2. If the label is blurry, partial, cut off, or any field is not clearly
//    legible, set confidence to "low" and needs_human_review to true.
//    Do NOT invent or guess any field that is not clearly visible.
// 3. For allergens and dietary_categories, use only what is explicitly
//    stated on the label (e.g., "Contains: wheat, milk"). Do not infer.
// 4. If expiry_date is not clearly readable, set it to null.
// 5. Keep reasoning short (one plain-English sentence) explaining what
//    you could and could not read.
//
// Return exactly this JSON shape (no extra keys):
// {
//   "name": "product name or null",
//   "brand": "brand name or null",
//   "ingredients": ["ingredient1", "ingredient2"],
//   "allergens": ["allergen1"],
//   "dietary_categories": ["vegan", "gluten-free"],
//   "expiry_date": "YYYY-MM-DD or null",
//   "confidence": "high" or "low",
//   "needs_human_review": true or false,
//   "reasoning": "short plain-language note"
// }
// -----------------------------------------------------------------------

import { MOCK_SCAN_RESULT } from "../data/demoInventory.js";
import { lookupRecall } from "./recallLookup.js";

const GEMINI_MODEL = "gemini-2.5-flash";
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

const GEMINI_PROMPT = `You are a food-label reading assistant for a food pantry safety app.
Analyze this food label image and return STRICT JSON ONLY — no markdown, no code fences, no commentary, just the raw JSON object.

Rules you must follow:
1. Extract ONLY what is VISIBLY READABLE on the label in this image.
2. If the label is blurry, partial, cut off, or any field is not clearly legible, set confidence to "low" and needs_human_review to true. Do NOT invent or guess any field that is not clearly visible.
3. For allergens and dietary_categories, use only what is explicitly stated on the label (e.g., "Contains: wheat, milk"). Do not infer.
4. If expiry_date is not clearly readable, set it to null.
5. Keep reasoning short (one plain-English sentence) explaining what you could and could not read.

Return exactly this JSON shape (no extra keys):
{
  "name": "product name or null",
  "brand": "brand name or null",
  "ingredients": ["ingredient1", "ingredient2"],
  "allergens": ["allergen1"],
  "dietary_categories": ["vegan", "gluten-free"],
  "expiry_date": "YYYY-MM-DD or null",
  "confidence": "high",
  "needs_human_review": false,
  "reasoning": "short plain-language note"
}`;

// Strip ```json ... ``` fences that Gemini sometimes wraps around output despite instructions.
function stripJsonFences(text) {
  const trimmed = text.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)```$/);
  return fenceMatch ? fenceMatch[1].trim() : trimmed;
}

// Map a raw Gemini JSON payload to the ShelfSight item fields we care about.
// Defensively normalises every field so bad model output never propagates.
function mapGeminiPayloadToItem(raw) {
  return {
    name: typeof raw.name === "string" && raw.name ? raw.name : "Unknown item",
    brand: typeof raw.brand === "string" && raw.brand ? raw.brand : null,
    ingredients: Array.isArray(raw.ingredients) ? raw.ingredients.filter((i) => typeof i === "string") : [],
    allergens: Array.isArray(raw.allergens) ? raw.allergens.filter((a) => typeof a === "string") : [],
    dietary_categories: Array.isArray(raw.dietary_categories)
      ? raw.dietary_categories.filter((d) => typeof d === "string")
      : [],
    expiry_date: typeof raw.expiry_date === "string" && raw.expiry_date ? raw.expiry_date : null,
    confidence: raw.confidence === "high" ? "high" : "low",
    needs_human_review: raw.needs_human_review === true,
    reasoning: typeof raw.reasoning === "string" && raw.reasoning ? raw.reasoning : "Label read by AI.",
  };
}

// Safe JSON parse: returns parsed object on success, null on any failure.
function safeParseJson(text) {
  try {
    const cleaned = stripJsonFences(text);
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}

// Build the needs_review fallback item used when parsing fails or the API errors.
function buildNeedsReviewItem(photoDataUrl) {
  return {
    photo: photoDataUrl,
    name: "Unread item",
    brand: null,
    ingredients: [],
    allergens: [],
    dietary_categories: [],
    expiry_date: null,
    confidence: "low",
    needs_human_review: true,
    reasoning: "Couldn't read automatically — review by hand.",
    recall: { matched: false, classification: null, reason: null, source_url: null },
    status: "needs_review",
    created_at: new Date().toISOString(),
  };
}

// Extract the base64 data from a data URL (strips the "data:image/jpeg;base64," prefix).
function dataUrlToBase64(dataUrl) {
  return dataUrl.split(",")[1];
}

// Extract MIME type from a data URL.
function dataUrlToMimeType(dataUrl) {
  const match = dataUrl.match(/^data:([^;]+);base64,/);
  return match ? match[1] : "image/jpeg";
}

// Call Gemini with the photo. Returns partial item fields on success, throws on network error.
async function callGemini(geminiKey, photoDataUrl) {
  const response = await fetch(`${GEMINI_ENDPOINT}?key=${geminiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              inlineData: {
                mimeType: dataUrlToMimeType(photoDataUrl),
                data: dataUrlToBase64(photoDataUrl),
              },
            },
            { text: GEMINI_PROMPT },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.1,
        maxOutputTokens: 1024,
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini API error ${response.status}`);
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? null;
  return rawText;
}

// Main export: tag a photo, then run openFDA recall lookup.
// Returns a complete item object ready to merge with id/created_at.
// Falls back gracefully on every failure path — never throws, never crashes the app.
export async function tagPhoto(photoDataUrl, geminiKey, demoMode) {
  // Demo mode or no key: use mock scan result + demo-mode recall lookup
  if (demoMode || !geminiKey) {
    const recall = await lookupRecall(MOCK_SCAN_RESULT.name, MOCK_SCAN_RESULT.brand, true);
    return {
      ...MOCK_SCAN_RESULT,
      photo: photoDataUrl,
      recall,
      created_at: new Date().toISOString(),
    };
  }

  try {
    const rawText = await callGemini(geminiKey, photoDataUrl);

    if (!rawText) {
      return buildNeedsReviewItem(photoDataUrl);
    }

    const parsed = safeParseJson(rawText);

    if (!parsed || typeof parsed !== "object") {
      return buildNeedsReviewItem(photoDataUrl);
    }

    const fields = mapGeminiPayloadToItem(parsed);

    // Query openFDA recall API by product name + brand (URL-encoded inside lookupRecall).
    // demoMode is false here — this is a live query.
    const recall = await lookupRecall(fields.name, fields.brand, false);

    return {
      ...fields,
      photo: photoDataUrl,
      recall,
      status: fields.needs_human_review ? "needs_review" : "pending",
      created_at: new Date().toISOString(),
    };
  } catch {
    return buildNeedsReviewItem(photoDataUrl);
  }
}

// Self-test helpers — used by the build-time verification below (not called in production).
// Exported so tests can import them directly.
export { safeParseJson, mapGeminiPayloadToItem, buildNeedsReviewItem };
