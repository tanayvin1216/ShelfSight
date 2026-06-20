// ItemReviewCard — shown immediately after a scan completes.
// Displays the full AI result: photo, extracted tags, recall status, reasoning.
// NON-NEGOTIABLE (CLAUDE.md):
//   - Shows "Check the physical label to confirm." at all times.
//   - Low-confidence / needs_human_review items cannot reach "cleared" from here
//     without an explicit volunteer tap (rule 2 + rule 4).
//   - No element says "safe", "approved", or "cleared to eat".

const STATUS_COLOR = {
  pending: { bg: "#fff8e1", border: "#f0c040", text: "#7c5a00" },
  needs_review: { bg: "#fff3e0", border: "#f97316", text: "#92400e" },
  cleared: { bg: "#f0fdf4", border: "#22c55e", text: "#14532d" },
};

function classificationStyle(classification) {
  if (classification === "Class I") {
    return {
      background: "#7f1d1d",
      border: "2px solid #ef4444",
      labelColor: "#fff",
      reasonColor: "#fecaca",
      badge: { background: "#ef4444", color: "#fff" },
    };
  }
  if (classification === "Class II") {
    return {
      background: "#fef2f2",
      border: "1.5px solid #fca5a5",
      labelColor: "#991b1b",
      reasonColor: "#7f1d1d",
      badge: { background: "#fca5a5", color: "#7f1d1d" },
    };
  }
  return {
    background: "#fff7ed",
    border: "1.5px solid #fed7aa",
    labelColor: "#92400e",
    reasonColor: "#78350f",
    badge: { background: "#fed7aa", color: "#78350f" },
  };
}

function RecallSection({ recall }) {
  if (!recall || !recall.matched) {
    return (
      <p style={{ fontSize: "0.72rem", color: "#8a95a3", margin: "8px 0 0" }}>
        No recall match found
      </p>
    );
  }
  const s = classificationStyle(recall.classification);
  return (
    <div
      style={{
        background: s.background,
        border: s.border,
        borderRadius: 8,
        padding: "10px 12px",
        marginTop: 10,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
        <span
          style={{
            background: s.badge.background,
            color: s.badge.color,
            fontSize: "0.65rem",
            fontWeight: 800,
            padding: "2px 7px",
            borderRadius: 4,
            textTransform: "uppercase",
            letterSpacing: "0.06em",
          }}
        >
          {recall.classification}
        </span>
        <span style={{ fontSize: "0.75rem", fontWeight: 700, color: s.labelColor }}>
          Federal Recall
        </span>
      </div>
      {recall.reason && (
        <p style={{ fontSize: "0.7rem", color: s.reasonColor, margin: "0 0 6px", lineHeight: 1.4 }}>
          {recall.reason}
        </p>
      )}
      {recall.source_url && (
        <a
          href={recall.source_url}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            fontSize: "0.7rem",
            color: recall.classification === "Class I" ? "#fca5a5" : "#b91c1c",
            textDecoration: "underline",
            display: "block",
          }}
        >
          View FDA source
        </a>
      )}
    </div>
  );
}

function Pill({ label, bg, border, color }) {
  return (
    <span
      style={{
        background: bg,
        border: `1px solid ${border}`,
        color,
        fontSize: "0.7rem",
        fontWeight: 600,
        padding: "2px 8px",
        borderRadius: 999,
        textTransform: "capitalize",
        display: "inline-block",
        margin: "2px 3px 2px 0",
      }}
    >
      {label}
    </span>
  );
}

export default function ItemReviewCard({ item, onClearToShelf, onDone }) {
  const sc = STATUS_COLOR[item.status] || STATUS_COLOR.pending;
  const canClear = item.status === "pending" && !item.needs_human_review;
  const needsReview = item.needs_human_review || item.status === "needs_review";

  function handleClear() {
    onClearToShelf(item.id);
    onDone();
  }

  return (
    <div
      style={{
        background: "#fff",
        border: `1.5px solid ${sc.border}`,
        borderRadius: 14,
        overflow: "hidden",
      }}
    >
      {/* Photo */}
      {item.photo && (
        <img
          src={item.photo}
          alt="Scanned label"
          style={{
            width: "100%",
            maxHeight: 220,
            objectFit: "contain",
            display: "block",
            background: "#f0ede8",
          }}
        />
      )}

      <div style={{ padding: "16px" }}>
        {/* Status badge */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
          <span
            style={{
              background: sc.bg,
              color: sc.text,
              fontSize: "0.65rem",
              fontWeight: 700,
              padding: "3px 8px",
              borderRadius: 999,
              textTransform: "uppercase",
              letterSpacing: "0.04em",
            }}
          >
            {item.status === "pending" ? "Pending review" : item.status === "needs_review" ? "Needs volunteer review" : "On shelf"}
          </span>
          {item.confidence === "low" && (
            <span
              style={{
                background: "#fff7ed",
                color: "#92400e",
                fontSize: "0.65rem",
                fontWeight: 700,
                padding: "3px 8px",
                borderRadius: 999,
                textTransform: "uppercase",
                letterSpacing: "0.04em",
              }}
            >
              Low confidence
            </span>
          )}
        </div>

        {/* Name + brand */}
        <p
          style={{
            fontFamily: "'DM Serif Display', Georgia, serif",
            fontSize: "1.15rem",
            color: "var(--navy)",
            margin: "0 0 2px",
            lineHeight: 1.2,
          }}
        >
          {item.name}
        </p>
        {item.brand && (
          <p style={{ fontSize: "0.78rem", color: "var(--slate)", margin: "0 0 10px" }}>
            {item.brand}
          </p>
        )}

        {/* Needs human review gate — visible warning */}
        {needsReview && (
          <div
            style={{
              background: "#fff7ed",
              border: "1px solid #fed7aa",
              borderRadius: 8,
              padding: "8px 12px",
              marginBottom: 10,
            }}
          >
            <p style={{ fontSize: "0.78rem", color: "#92400e", fontWeight: 600, margin: 0 }}>
              ⚠ Needs volunteer review — label may be incomplete or unclear. Check the physical item before clearing.
            </p>
          </div>
        )}

        {/* AI reasoning */}
        {item.reasoning && (
          <p
            style={{
              fontSize: "0.75rem",
              color: "var(--slate)",
              margin: "0 0 10px",
              lineHeight: 1.5,
              fontStyle: "italic",
            }}
          >
            AI: {item.reasoning}
          </p>
        )}

        {/* Expiry */}
        {item.expiry_date && (
          <p style={{ fontSize: "0.75rem", color: "var(--slate)", margin: "0 0 6px" }}>
            Best by: <strong>{item.expiry_date}</strong>
          </p>
        )}

        {/* Allergens */}
        {item.allergens && item.allergens.length > 0 && (
          <div style={{ marginBottom: 6 }}>
            <p style={{ fontSize: "0.7rem", color: "var(--muted)", margin: "0 0 4px", fontWeight: 600 }}>
              LABEL LISTS / MAY CONTAIN
            </p>
            <div>
              {item.allergens.map((a) => (
                <Pill key={a} label={a} bg="#fef2f2" border="#fca5a5" color="#991b1b" />
              ))}
            </div>
          </div>
        )}

        {/* Dietary categories */}
        {item.dietary_categories && item.dietary_categories.length > 0 && (
          <div style={{ marginBottom: 8 }}>
            <p style={{ fontSize: "0.7rem", color: "var(--muted)", margin: "0 0 4px", fontWeight: 600 }}>
              DIETARY
            </p>
            <div>
              {item.dietary_categories.map((c) => (
                <Pill key={c} label={c} bg="#f0fdf4" border="#86efac" color="#166534" />
              ))}
            </div>
          </div>
        )}

        {/* Ingredients */}
        {item.ingredients && item.ingredients.length > 0 && (
          <details style={{ marginBottom: 8 }}>
            <summary
              style={{
                fontSize: "0.72rem",
                color: "var(--muted)",
                fontWeight: 600,
                cursor: "pointer",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                listStyle: "none",
              }}
            >
              Ingredients ({item.ingredients.length})
            </summary>
            <p style={{ fontSize: "0.72rem", color: "var(--slate)", margin: "6px 0 0", lineHeight: 1.6 }}>
              {item.ingredients.join(", ")}
            </p>
          </details>
        )}

        {/* Recall */}
        <RecallSection recall={item.recall} />

        {/* NON-NEGOTIABLE disclaimer — always shown */}
        <p
          style={{
            fontSize: "0.68rem",
            color: "var(--muted)",
            marginTop: 12,
            fontStyle: "italic",
            borderTop: "1px solid var(--border)",
            paddingTop: 8,
          }}
        >
          Check the physical label to confirm.
        </p>

        {/* Actions */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
          {canClear && (
            <button
              onClick={handleClear}
              style={{
                background: "var(--accent)",
                color: "#fff",
                border: "none",
                borderRadius: 10,
                padding: "14px 0",
                fontSize: "0.95rem",
                fontWeight: 700,
                cursor: "pointer",
                width: "100%",
              }}
            >
              Clear to shelf
            </button>
          )}

          {/* Gate: needs_human_review → volunteer must not auto-clear; button goes to inventory for review there */}
          {needsReview && (
            <button
              onClick={onDone}
              style={{
                background: "var(--navy)",
                color: "#fff",
                border: "none",
                borderRadius: 10,
                padding: "14px 0",
                fontSize: "0.95rem",
                fontWeight: 700,
                cursor: "pointer",
                width: "100%",
              }}
            >
              Go to Inventory to review
            </button>
          )}

          <button
            onClick={onDone}
            style={{
              background: "transparent",
              color: "var(--slate)",
              border: "1.5px solid var(--border)",
              borderRadius: 10,
              padding: "12px 0",
              fontSize: "0.88rem",
              fontWeight: 600,
              cursor: "pointer",
              width: "100%",
            }}
          >
            {canClear ? "Skip — review later in Inventory" : "Back to Inventory"}
          </button>
        </div>
      </div>
    </div>
  );
}
