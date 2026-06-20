// ItemCard — shared card used in both Inventory and Shelf tabs.
// NON-NEGOTIABLE: always shows "Check the physical label to confirm."
// Never says "safe", "approved", or "cleared to eat".

const STATUS_LABEL = {
  pending: "Pending review",
  needs_review: "Needs volunteer review",
  cleared: "On shelf",
};

const STATUS_COLOR = {
  pending: { bg: "#fff8e1", border: "#f0c040", text: "#7c5a00" },
  needs_review: { bg: "#fff3e0", border: "#f97316", text: "#92400e" },
  cleared: { bg: "#f0fdf4", border: "#22c55e", text: "#14532d" },
};

function AllergenPills({ allergens }) {
  if (!allergens || allergens.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1 mt-2">
      {allergens.map((a) => (
        <span
          key={a}
          style={{
            background: "#fef2f2",
            border: "1px solid #fca5a5",
            color: "#991b1b",
            fontSize: "0.7rem",
            fontWeight: 600,
            padding: "2px 8px",
            borderRadius: 999,
            textTransform: "capitalize",
          }}
        >
          {a}
        </span>
      ))}
    </div>
  );
}

function DietPills({ categories }) {
  if (!categories || categories.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1 mt-1">
      {categories.map((c) => (
        <span
          key={c}
          style={{
            background: "#f0fdf4",
            border: "1px solid #86efac",
            color: "#166534",
            fontSize: "0.7rem",
            fontWeight: 500,
            padding: "2px 8px",
            borderRadius: 999,
            textTransform: "capitalize",
          }}
        >
          {c}
        </span>
      ))}
    </div>
  );
}

function ExpiryLine({ date }) {
  if (!date) return null;
  const today = new Date();
  const exp = new Date(date);
  const daysLeft = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
  const isNear = daysLeft >= 0 && daysLeft <= 14;
  const isExpired = daysLeft < 0;

  const color = isExpired ? "#991b1b" : isNear ? "#92400e" : "#4a5568";
  const label = isExpired
    ? `Expired ${Math.abs(daysLeft)} day${Math.abs(daysLeft) !== 1 ? "s" : ""} ago`
    : isNear
    ? `Expires in ${daysLeft} day${daysLeft !== 1 ? "s" : ""}`
    : `Best by ${date}`;

  return (
    <p style={{ fontSize: "0.75rem", color, marginTop: 4, fontWeight: isNear || isExpired ? 600 : 400 }}>
      {isExpired ? "⚠ " : isNear ? "⚠ " : ""}{label}
    </p>
  );
}

// Classification severity order for visual weight: Class I gets the loudest treatment.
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
  // Class III
  return {
    background: "#fff7ed",
    border: "1.5px solid #fed7aa",
    labelColor: "#92400e",
    reasonColor: "#78350f",
    badge: { background: "#fed7aa", color: "#78350f" },
  };
}

function RecallBadge({ recall }) {
  // NON-NEGOTIABLE (CLAUDE.md rule 5): no match must show EXACTLY this phrase — never "safe"
  if (!recall || !recall.matched) {
    return (
      <p style={{ fontSize: "0.7rem", color: "#8a95a3", marginTop: 6 }}>
        No recall match found
      </p>
    );
  }

  const style = classificationStyle(recall.classification);

  return (
    <div
      style={{
        background: style.background,
        border: style.border,
        borderRadius: 8,
        padding: "10px 12px",
        marginTop: 8,
      }}
    >
      {/* Classification badge — Class I is loudest */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
        <span
          style={{
            background: style.badge.background,
            color: style.badge.color,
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
        <span style={{ fontSize: "0.75rem", fontWeight: 700, color: style.labelColor }}>
          Federal Recall
        </span>
      </div>
      {recall.reason && (
        <p style={{ fontSize: "0.7rem", color: style.reasonColor, margin: "0 0 6px", lineHeight: 1.4 }}>
          {recall.reason}
        </p>
      )}
      {/* Always show FDA source link on any match */}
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

export default function ItemCard({ item, onClear, onRemove }) {
  const sc = STATUS_COLOR[item.status] || STATUS_COLOR.pending;

  return (
    <div
      style={{
        background: "#fff",
        border: `1px solid ${sc.border}`,
        borderRadius: 12,
        padding: "14px 16px",
        marginBottom: 12,
        position: "relative",
      }}
    >
      {/* Status badge */}
      <span
        style={{
          position: "absolute",
          top: 12,
          right: 12,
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
        {STATUS_LABEL[item.status] || item.status}
      </span>

      {/* Name + brand */}
      <p
        style={{
          fontFamily: "'DM Serif Display', Georgia, serif",
          fontSize: "1.05rem",
          color: "var(--navy)",
          margin: "0 56px 2px 0",
          lineHeight: 1.2,
        }}
      >
        {item.name}
      </p>
      <p style={{ fontSize: "0.75rem", color: "var(--slate)", margin: 0 }}>{item.brand}</p>

      <ExpiryLine date={item.expiry_date} />

      {/* Confidence gate — low confidence or needs_human_review: visible flag (CLAUDE.md rule 4) */}
      {(item.needs_human_review || item.confidence === "low") && (
        <p
          style={{
            fontSize: "0.75rem",
            color: "#92400e",
            fontWeight: 600,
            marginTop: 6,
            background: "#fff7ed",
            padding: "4px 8px",
            borderRadius: 6,
          }}
        >
          ⚠ Needs volunteer review — label may be incomplete
        </p>
      )}

      <AllergenPills allergens={item.allergens} />
      <DietPills categories={item.dietary_categories} />
      <RecallBadge recall={item.recall} />

      {/* NON-NEGOTIABLE disclaimer — always shown */}
      <p
        style={{
          fontSize: "0.68rem",
          color: "var(--muted)",
          marginTop: 10,
          fontStyle: "italic",
          borderTop: "1px solid var(--border)",
          paddingTop: 8,
        }}
      >
        Check the physical label to confirm.
      </p>

      {/* Actions */}
      <div className="flex gap-2 mt-3">
        {item.status === "pending" && !item.needs_human_review && onClear && (
          <button
            onClick={() => onClear(item.id)}
            style={{
              background: "var(--accent)",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              padding: "8px 16px",
              fontSize: "0.8rem",
              fontWeight: 600,
              cursor: "pointer",
              flex: 1,
            }}
          >
            Clear to shelf
          </button>
        )}
        {item.status === "needs_review" && onClear && (
          <button
            onClick={() => onClear(item.id)}
            style={{
              background: "var(--navy)",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              padding: "8px 16px",
              fontSize: "0.8rem",
              fontWeight: 600,
              cursor: "pointer",
              flex: 1,
            }}
          >
            Reviewed — Clear to shelf
          </button>
        )}
        {onRemove && (
          <button
            onClick={() => onRemove(item.id)}
            style={{
              background: "transparent",
              color: "var(--muted)",
              border: "1px solid var(--border)",
              borderRadius: 8,
              padding: "8px 12px",
              fontSize: "0.8rem",
              cursor: "pointer",
            }}
          >
            Remove
          </button>
        )}
      </div>
    </div>
  );
}
