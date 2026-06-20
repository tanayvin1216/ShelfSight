// SettingsTab — volunteer settings screen.
// Lets the user paste a free Gemini API key (from aistudio.google.com).
// Key is stored in localStorage only — never sent anywhere except directly to Google.
// NEVER hardcode a key here or anywhere else in the source.

import { useState } from "react";

const STORAGE_KEY = "shelfsight_gemini_key";

export function loadGeminiKey() {
  try {
    return localStorage.getItem(STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

function saveGeminiKey(key) {
  try {
    if (key) {
      localStorage.setItem(STORAGE_KEY, key);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // localStorage unavailable — silently ignore; key won't persist
  }
}

export default function SettingsTab({ geminiKey, onKeyChange }) {
  const [draft, setDraft] = useState(geminiKey);
  const [saved, setSaved] = useState(false);

  function handleSave() {
    const trimmed = draft.trim();
    saveGeminiKey(trimmed);
    onKeyChange(trimmed);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function handleClear() {
    setDraft("");
    saveGeminiKey("");
    onKeyChange("");
    setSaved(false);
  }

  const hasKey = geminiKey.length > 0;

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
        Settings
      </h2>
      <p style={{ fontSize: "0.85rem", color: "var(--slate)", margin: "0 0 28px" }}>
        Configure your Gemini API key to enable real AI label reading.
      </p>

      {/* Key status indicator */}
      <div
        style={{
          background: hasKey ? "#f0fdf4" : "#fff8e1",
          border: `1px solid ${hasKey ? "#86efac" : "#f0c040"}`,
          borderRadius: 10,
          padding: "10px 14px",
          marginBottom: 24,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <span style={{ fontSize: "0.85rem" }}>{hasKey ? "✓" : "○"}</span>
        <p style={{ fontSize: "0.78rem", color: hasKey ? "#14532d" : "#7c5a00", margin: 0, fontWeight: 500 }}>
          {hasKey
            ? "Gemini key saved — real AI analysis active when Demo mode is off."
            : "No key set — app uses mock results. Disable Demo mode and add a key to use real AI."}
        </p>
      </div>

      {/* Key input */}
      <div style={{ marginBottom: 16 }}>
        <label
          htmlFor="gemini-key"
          style={{
            display: "block",
            fontSize: "0.78rem",
            fontWeight: 600,
            color: "var(--navy)",
            marginBottom: 6,
          }}
        >
          Gemini API key
        </label>
        <input
          id="gemini-key"
          type="password"
          value={draft}
          onChange={(e) => { setDraft(e.target.value); setSaved(false); }}
          placeholder="Paste your free Gemini key here"
          style={{
            width: "100%",
            padding: "12px 14px",
            fontSize: "0.88rem",
            border: "1.5px solid var(--border)",
            borderRadius: 10,
            background: "#fff",
            color: "var(--navy)",
            outline: "none",
            fontFamily: "monospace",
            boxSizing: "border-box",
          }}
        />
        <p style={{ fontSize: "0.7rem", color: "var(--muted)", margin: "6px 0 0", lineHeight: 1.5 }}>
          Get a free key at{" "}
          <a
            href="https://aistudio.google.com"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "var(--accent)", textDecoration: "underline" }}
          >
            aistudio.google.com
          </a>
          . The key stays in your browser only — it is never sent to our servers.
        </p>
      </div>

      {/* Save / Clear buttons */}
      <div style={{ display: "flex", gap: 10, marginBottom: 28 }}>
        <button
          onClick={handleSave}
          disabled={draft.trim() === geminiKey}
          style={{
            flex: 2,
            background: draft.trim() === geminiKey ? "var(--border)" : "var(--navy)",
            color: draft.trim() === geminiKey ? "var(--muted)" : "#fff",
            border: "none",
            borderRadius: 10,
            padding: "13px 0",
            fontSize: "0.9rem",
            fontWeight: 600,
            cursor: draft.trim() === geminiKey ? "default" : "pointer",
          }}
        >
          {saved ? "Saved!" : "Save key"}
        </button>
        {hasKey && (
          <button
            onClick={handleClear}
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
            Clear key
          </button>
        )}
      </div>

      {/* How it works info box */}
      <div
        style={{
          background: "var(--cream)",
          border: "1px solid var(--border)",
          borderRadius: 10,
          padding: "14px 16px",
        }}
      >
        <p
          style={{
            fontSize: "0.78rem",
            fontWeight: 600,
            color: "var(--navy)",
            margin: "0 0 8px",
          }}
        >
          How AI tagging works
        </p>
        <ul
          style={{
            fontSize: "0.72rem",
            color: "var(--slate)",
            margin: 0,
            paddingLeft: 16,
            lineHeight: 1.8,
          }}
        >
          <li>Gemini Flash reads the label photo directly from your browser.</li>
          <li>It extracts name, brand, ingredients, allergens, and expiry date.</li>
          <li>If anything is unclear, it flags the item for volunteer review.</li>
          <li>The AI never clears items to the shelf — that's always your call.</li>
          <li>Turn on Demo mode to use sample data with no key required.</li>
        </ul>
      </div>
    </div>
  );
}
