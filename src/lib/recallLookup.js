// recallLookup.js — queries the openFDA Food Enforcement API to check if a product is recalled.
//
// openFDA Food Enforcement endpoint (free, no key required):
//   GET https://api.fda.gov/food/enforcement.json?search=...&limit=10
//
// Query strategy: search product_description for the product name AND recalling_firm for the brand.
// We URL-encode the query and combine fields with AND. If brand is unknown we search name only.
// The API returns results sorted by recall date descending by default.
//
// Response fields we use:
//   classification  — "Class I" | "Class II" | "Class III" (Class I = most serious)
//   reason_for_recall — human-readable reason string
//   product_description — matched product text
//   report_date — when the recall was reported
//
// NON-NEGOTIABLE (CLAUDE.md rule 5):
//   - A match → show recall flag with classification + reason + FDA source link
//   - No match → show EXACTLY "No recall match found" — never "safe"

// Demo mock recall used when demoMode is ON or the network is unavailable.
// Matches the pre-seeded demo-010 "Fresh Express" salad kit to show the recall flag in action.
const DEMO_RECALL_MATCH = {
  matched: true,
  classification: "Class I",
  reason:
    "Possible Listeria monocytogenes contamination. Class I recall — potential for serious adverse health consequences.",
  source_url: "https://www.fda.gov/safety/recalls-market-withdrawals-safety-alerts",
};

const DEMO_RECALL_NO_MATCH = {
  matched: false,
  classification: null,
  reason: null,
  source_url: null,
};

// Brands that trigger a demo recall match so the pitch always has a visible red flag.
const DEMO_RECALLED_BRANDS = ["fresh express"];

// openFDA base URL for food enforcement recalls
const FDA_BASE_URL = "https://api.fda.gov/food/enforcement.json";

// Build the openFDA search query string from product name and optional brand.
// Searches product_description for the name and recalling_firm for the brand.
// Returns a URL-encoded query suitable for the `search` param.
function buildFdaQuery(name, brand) {
  const namePart = `product_description:"${name}"`;
  if (brand) {
    const brandPart = `recalling_firm:"${brand}"`;
    return encodeURIComponent(`(${namePart}) AND (${brandPart})`);
  }
  return encodeURIComponent(namePart);
}

// Map a single openFDA enforcement record to the ShelfSight recall shape.
function mapFdaRecord(record) {
  const classification = record.classification || null;
  const reason = record.reason_for_recall || null;
  return {
    matched: true,
    classification,
    reason,
    // Always link to the FDA safety page — openFDA doesn't provide a direct recall permalink
    source_url: "https://www.fda.gov/safety/recalls-market-withdrawals-safety-alerts",
  };
}

// Pick the most severe recall from a list of openFDA results.
// Class I > Class II > Class III — return the first Class I found, else Class II, else first result.
function pickMostSevere(results) {
  const classI = results.find((r) => r.classification === "Class I");
  if (classI) return classI;
  const classII = results.find((r) => r.classification === "Class II");
  if (classII) return classII;
  return results[0];
}

// Query openFDA and return a recall object matching the ShelfSight data model.
// Never throws — returns no-match on any network or parse error.
async function queryOpenFda(name, brand) {
  const query = buildFdaQuery(name, brand);
  const url = `${FDA_BASE_URL}?search=${query}&limit=10`;

  try {
    const response = await fetch(url);

    // 404 from openFDA means zero results (not a server error)
    if (response.status === 404) {
      return DEMO_RECALL_NO_MATCH;
    }

    if (!response.ok) {
      return DEMO_RECALL_NO_MATCH;
    }

    const data = await response.json();
    const results = data?.results;

    if (!Array.isArray(results) || results.length === 0) {
      return DEMO_RECALL_NO_MATCH;
    }

    const best = pickMostSevere(results);
    return mapFdaRecord(best);
  } catch {
    // Network failure, JSON parse error, etc. — fail safe, no match shown
    return DEMO_RECALL_NO_MATCH;
  }
}

// Main export: look up a recall for a product by name + brand.
// demoMode ON → return mock match for recalled brands, no-match for everything else.
// demoMode OFF → live openFDA query; falls back to no-match on any error.
export async function lookupRecall(name, brand, demoMode) {
  if (demoMode) {
    // Check if this brand is in the demo recalled list to show the flag in the demo
    const brandLower = (brand || "").toLowerCase();
    if (DEMO_RECALLED_BRANDS.some((b) => brandLower.includes(b))) {
      return DEMO_RECALL_MATCH;
    }
    return DEMO_RECALL_NO_MATCH;
  }

  if (!name) {
    return DEMO_RECALL_NO_MATCH;
  }

  return queryOpenFda(name, brand);
}
