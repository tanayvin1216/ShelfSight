// IntakeTab — volunteer intake screen.
// Camera: <input type="file" accept="image/*" capture="environment"> opens rear camera on phones.
// On desktop the same input accepts any image file — used for self-testing without a device.
// Demo mode ON or no Gemini key → mock scan result returned immediately.
// Real mode (Gemini key set, demo OFF) → photo sent to Gemini Flash for label extraction.
// After a scan, shows ItemReviewCard (reviewItem prop) before returning to inventory.

import { useState, useRef } from "react";
import { MOCK_SCAN_RESULT } from "../data/demoInventory.js";
import { tagPhoto } from "../lib/geminiTag.js";
import ItemReviewCard from "./ItemReviewCard.jsx";

function generateId() {
  return "item-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7);
}

// Read a File object → base64 data URL string
function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });
}

export default function IntakeTab({ demoMode, geminiKey, onItemScanned, reviewItem, onReviewDone, onClearToShelf }) {
  const [photoDataUrl, setPhotoDataUrl] = useState(null);
  const [photoState, setPhotoState] = useState("idle"); // "idle" | "preview" | "analyzing"
  const [readError, setReadError] = useState(null);
  const fileInputRef = useRef(null);

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setReadError(null);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setPhotoDataUrl(dataUrl);
      setPhotoState("preview");
    } catch {
      setReadError("Couldn't read the image — try again.");
    }
    // Reset input so the same file can be re-selected after "Retake"
    e.target.value = "";
  }

  function handleRetake() {
    setPhotoDataUrl(null);
    setPhotoState("idle");
    setReadError(null);
  }

  async function handleUsePhoto() {
    setPhotoState("analyzing");
    try {
      const taggedFields = await tagPhoto(photoDataUrl, geminiKey, demoMode);
      const item = { ...taggedFields, id: generateId() };
      onItemScanned(item);
    } catch {
      // tagPhoto is designed to never throw, but guard here just in case
      const fallback = {
        ...MOCK_SCAN_RESULT,
        id: generateId(),
        photo: photoDataUrl,
        name: "Unread item",
        reasoning: "Couldn't read automatically — review by hand.",
        confidence: "low",
        needs_human_review: true,
        status: "needs_review",
        created_at: new Date().toISOString(),
      };
      onItemScanned(fallback);
    }
    setPhotoDataUrl(null);
    setPhotoState("idle");
  }

  function handleMockScan() {
    const item = {
      ...MOCK_SCAN_RESULT,
      id: generateId(),
      created_at: new Date().toISOString(),
    };
    onItemScanned(item);
  }

  const isAnalyzing = photoState === "analyzing";
  const usingRealAI = !demoMode && geminiKey;

  // Post-scan: show the review card for the just-scanned item.
  if (reviewItem) {
    return (
      <div style={{ padding: "20px 16px" }}>
        <div style={{ marginBottom: 16 }}>
          <p
            style={{
              fontFamily: "'DM Serif Display', Georgia, serif",
              fontSize: "1.1rem",
              color: "var(--navy)",
              margin: "0 0 4px",
            }}
          >
            Review scan result
          </p>
          <p style={{ fontSize: "0.8rem", color: "var(--slate)", margin: 0 }}>
            AI result below. Check the physical label, then decide.
          </p>
        </div>
        <ItemReviewCard
          item={reviewItem}
          onClearToShelf={onClearToShelf}
          onDone={onReviewDone}
        />
      </div>
    );
  }

  return (
    <div style={{ padding: "20px 16px" }}>
      <h2
        style={{
          fontFamily: "'DM Serif Display', Georgia, serif",
          fontSize: "1.4rem",
          color: "var(--navy)",
          margin: "0 0 6px",
        }}
      >
        Intake
      </h2>
      <p style={{ fontSize: "0.85rem", color: "var(--slate)", margin: "0 0 24px" }}>
        Scan a donated item to check its label, allergens, and recall status.
      </p>

      {/* --- PHOTO PREVIEW / ANALYZING STATE --- */}
      {photoState !== "idle" && photoDataUrl ? (
        <div
          style={{
            background: "#fff",
            border: "1px solid var(--border)",
            borderRadius: 14,
            overflow: "hidden",
          }}
        >
          <img
            src={photoDataUrl}
            alt="Captured label"
            style={{
              width: "100%",
              maxHeight: 320,
              objectFit: "contain",
              display: "block",
              background: "#f0ede8",
              opacity: isAnalyzing ? 0.5 : 1,
              transition: "opacity 0.2s",
            }}
          />
          <div style={{ padding: "16px" }}>
            {isAnalyzing ? (
              <div style={{ textAlign: "center", padding: "8px 0" }}>
                <p
                  style={{
                    fontSize: "0.9rem",
                    color: "var(--navy)",
                    fontWeight: 600,
                    margin: "0 0 6px",
                  }}
                >
                  Reading label…
                </p>
                <p style={{ fontSize: "0.78rem", color: "var(--slate)", margin: 0 }}>
                  {usingRealAI
                    ? "Gemini is analyzing the photo, then checking the FDA recall database."
                    : "Loading mock result and checking recall status."}
                </p>
              </div>
            ) : (
              <>
                <p
                  style={{
                    fontSize: "0.82rem",
                    color: "var(--slate)",
                    margin: "0 0 14px",
                    lineHeight: 1.5,
                  }}
                >
                  {demoMode
                    ? "Looks good? Tap Use this photo to add it (demo mode — mock AI result)."
                    : usingRealAI
                    ? "Looks good? Tap Use this photo to run Gemini AI analysis."
                    : "Looks good? Add a Gemini key in Settings for real AI, or this will use mock results."}
                </p>
                <div style={{ display: "flex", gap: 10 }}>
                  <button
                    onClick={handleRetake}
                    style={{
                      flex: 1,
                      background: "transparent",
                      border: "1.5px solid var(--border)",
                      borderRadius: 10,
                      padding: "13px 0",
                      fontSize: "0.9rem",
                      fontWeight: 600,
                      color: "var(--slate)",
                      cursor: "pointer",
                    }}
                  >
                    Retake
                  </button>
                  <button
                    onClick={handleUsePhoto}
                    style={{
                      flex: 2,
                      background: "var(--navy)",
                      border: "none",
                      borderRadius: 10,
                      padding: "13px 0",
                      fontSize: "0.9rem",
                      fontWeight: 600,
                      color: "#fff",
                      cursor: "pointer",
                    }}
                  >
                    Use this photo
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        /* --- CAPTURE STATE --- */
        <div
          style={{
            background: "#fff",
            border: "2px dashed var(--border)",
            borderRadius: 14,
            padding: "32px 20px",
            textAlign: "center",
          }}
        >
          {/* Camera icon */}
          <div
            style={{
              width: 56,
              height: 56,
              background: "var(--navy)",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px",
            }}
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"
                stroke="#f7f4ef"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="13" r="4" stroke="#f7f4ef" strokeWidth="1.6" />
            </svg>
          </div>

          <p
            style={{
              fontFamily: "'DM Serif Display', Georgia, serif",
              fontSize: "1.1rem",
              color: "var(--navy)",
              margin: "0 0 6px",
            }}
          >
            {demoMode ? "Demo mode active" : usingRealAI ? "AI scanning ready" : "Scan a label"}
          </p>
          <p style={{ fontSize: "0.8rem", color: "var(--slate)", margin: "0 0 20px" }}>
            {demoMode
              ? "Point at a label or choose a photo — or tap Mock Scan to skip."
              : usingRealAI
              ? "Point the camera at a food label. Gemini will read it automatically."
              : "Point the camera at a label. Add a Gemini key in Settings for real AI."}
          </p>

          {readError && (
            <p style={{ fontSize: "0.8rem", color: "#c0392b", margin: "0 0 14px" }}>
              {readError}
            </p>
          )}

          {/* Big primary camera button */}
          <label
            style={{
              background: "var(--navy)",
              color: "#fff",
              borderRadius: 12,
              padding: "16px 0",
              fontSize: "1rem",
              fontWeight: 700,
              cursor: "pointer",
              display: "block",
              width: "100%",
              maxWidth: 320,
              margin: "0 auto",
              letterSpacing: "0.01em",
              userSelect: "none",
            }}
          >
            Take photo / Choose image
            {/* capture="environment" opens rear camera on phones; fallback to file picker on desktop */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              style={{ display: "none" }}
              onChange={handleFileChange}
            />
          </label>

          {/* Demo mode secondary: mock scan still available */}
          {demoMode && (
            <>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  margin: "16px auto",
                  maxWidth: 320,
                  color: "var(--muted)",
                  fontSize: "0.75rem",
                }}
              >
                <span style={{ flex: 1, height: 1, background: "var(--border)" }} />
                or
                <span style={{ flex: 1, height: 1, background: "var(--border)" }} />
              </div>
              <button
                onClick={handleMockScan}
                style={{
                  background: "transparent",
                  border: "1.5px solid var(--border)",
                  borderRadius: 10,
                  padding: "12px 0",
                  fontSize: "0.9rem",
                  fontWeight: 600,
                  color: "var(--slate)",
                  cursor: "pointer",
                  display: "block",
                  width: "100%",
                  maxWidth: 320,
                  margin: "0 auto",
                }}
              >
                Mock Scan
              </button>
              <p style={{ fontSize: "0.7rem", color: "var(--muted)", marginTop: 10 }}>
                Simulates AI reading a Progresso Lentil Soup label
              </p>
            </>
          )}
        </div>
      )}

      {/* Flow reminder */}
      <div
        style={{
          marginTop: 24,
          padding: "12px 16px",
          background: "var(--cream)",
          borderRadius: 10,
          border: "1px solid var(--border)",
        }}
      >
        <p style={{ fontSize: "0.72rem", color: "var(--slate)", margin: 0, lineHeight: 1.6 }}>
          <strong>How it works:</strong> AI reads the label → queries the openFDA recall database → you review and clear to shelf. The AI never auto-clears items.
        </p>
      </div>
    </div>
  );
}
