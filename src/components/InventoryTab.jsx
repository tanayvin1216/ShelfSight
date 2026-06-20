// InventoryTab — shows ALL items grouped by status.
// Volunteer can clear pending/needs_review items or remove any item.

import ItemCard from "./ItemCard.jsx";

const STATUS_ORDER = ["needs_review", "pending", "cleared"];
const STATUS_HEADING = {
  needs_review: "Needs Review",
  pending: "Pending",
  cleared: "On Shelf",
};

export default function InventoryTab({ items, onClear, onRemove }) {
  if (items.length === 0) {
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
          Inventory
        </h2>
        <p style={{ fontSize: "0.85rem", color: "var(--slate)", margin: "0 0 32px" }}>
          No items yet. Use Intake to scan your first donation.
        </p>
      </div>
    );
  }

  const grouped = STATUS_ORDER.reduce((acc, status) => {
    const group = items.filter((i) => i.status === status);
    if (group.length > 0) acc[status] = group;
    return acc;
  }, {});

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
        Inventory
      </h2>
      <p style={{ fontSize: "0.85rem", color: "var(--slate)", margin: "0 0 20px" }}>
        {items.length} item{items.length !== 1 ? "s" : ""} total
      </p>

      {STATUS_ORDER.map((status) => {
        const group = grouped[status];
        if (!group) return null;
        return (
          <div key={status} style={{ marginBottom: 24 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 10,
              }}
            >
              <h3
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  color: "var(--muted)",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  margin: 0,
                }}
              >
                {STATUS_HEADING[status]}
              </h3>
              <span
                style={{
                  background: "var(--border)",
                  color: "var(--slate)",
                  fontSize: "0.68rem",
                  fontWeight: 700,
                  padding: "1px 7px",
                  borderRadius: 999,
                }}
              >
                {group.length}
              </span>
            </div>
            {group.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                onClear={onClear}
                onRemove={onRemove}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}
