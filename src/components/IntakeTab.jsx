// IntakeTab — volunteer intake screen.
// In demo mode: shows a "Mock Scan" button that returns a realistic tagged item.
// In real mode: shows a camera file input (Phase 2+).

import { MOCK_SCAN_RESULT } from "../data/demoInventory.js";

function generateId() {
  return "item-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7);
}

export default function IntakeTab({ demoMode, onItemScanned }) {
  function handleMockScan() {
    const item = {
      ...MOCK_SCAN_RESULT,
      id: generateId(),
      created_at: new Date().toISOString(),
    };
    onItemScanned(item);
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

      {demoMode ? (
        <div
          style={{
            background: "#fff",
            border: "2px dashed var(--border)",
            borderRadius: 14,
            padding: "32px 20px",
            textAlign: "center",
          }}
        >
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
              <path d="M12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7Z" fill="#f7f4ef" />
              <path d="M2 7h2a2 2 0 0 0 2-2V3" stroke="#f7f4ef" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M22 7h-2a2 2 0 0 1-2-2V3" stroke="#f7f4ef" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M2 17h2a2 2 0 0 1 2 2v2" stroke="#f7f4ef" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M22 17h-2a2 2 0 0 0-2 2v2" stroke="#f7f4ef" strokeWidth="1.5" strokeLinecap="round" />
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
            Demo mode active
          </p>
          <p style={{ fontSize: "0.8rem", color: "var(--slate)", margin: "0 0 20px" }}>
            No camera needed. Tap below to simulate scanning a label with AI.
          </p>
          <button
            onClick={handleMockScan}
            style={{
              background: "var(--navy)",
              color: "#fff",
              border: "none",
              borderRadius: 10,
              padding: "14px 28px",
              fontSize: "0.95rem",
              fontWeight: 600,
              cursor: "pointer",
              width: "100%",
              maxWidth: 280,
              letterSpacing: "0.01em",
            }}
          >
            Mock Scan
          </button>
          <p style={{ fontSize: "0.7rem", color: "var(--muted)", marginTop: 12 }}>
            Simulates AI reading a Progresso Lentil Soup label
          </p>
        </div>
      ) : (
        <div
          style={{
            background: "#fff",
            border: "2px dashed var(--border)",
            borderRadius: 14,
            padding: "32px 20px",
            textAlign: "center",
          }}
        >
          <p
            style={{
              fontFamily: "'DM Serif Display', Georgia, serif",
              fontSize: "1.1rem",
              color: "var(--navy)",
              margin: "0 0 6px",
            }}
          >
            Scan a label
          </p>
          <p style={{ fontSize: "0.8rem", color: "var(--slate)", margin: "0 0 20px" }}>
            Add your Gemini API key in Settings to enable live scanning.
          </p>
          <label
            style={{
              background: "var(--navy)",
              color: "#fff",
              border: "none",
              borderRadius: 10,
              padding: "14px 28px",
              fontSize: "0.95rem",
              fontWeight: 600,
              cursor: "pointer",
              display: "inline-block",
            }}
          >
            Take photo
            <input
              type="file"
              accept="image/*"
              capture="environment"
              style={{ display: "none" }}
              onChange={() => {
                // Phase 2: wire to Gemini API
              }}
            />
          </label>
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
          <strong>How it works:</strong> AI reads the label → checks federal recall database → you review and clear to shelf. The AI never auto-clears items.
        </p>
      </div>
    </div>
  );
}
