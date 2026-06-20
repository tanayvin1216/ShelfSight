// ShelfTab — family-facing view of cleared items.
// Shows only status="cleared" items. Filter by allergen/diet comes in a later phase.
// NON-NEGOTIABLE: every card shows "Check the physical label to confirm."

import ItemCard from "./ItemCard.jsx";

export default function ShelfTab({ items }) {
  const clearedItems = items.filter((i) => i.status === "cleared");

  return (
    <div style={{ padding: "20px 16px" }}>
      <h2
        style={{
          fontFamily: "'DM Serif Display', Georgia, serif",
          fontSize: "1.4rem",
          color: "var(--navy)",
          margin: "0 0 4px",
        }}
      >
        The Shelf
      </h2>
      <p style={{ fontSize: "0.85rem", color: "var(--slate)", margin: "0 0 6px" }}>
        Items cleared by a volunteer. Filter by dietary need coming soon.
      </p>

      {/* Allergen reminder */}
      <div
        style={{
          background: "#fff8e1",
          border: "1px solid #f0c040",
          borderRadius: 10,
          padding: "10px 14px",
          marginBottom: 20,
        }}
      >
        <p style={{ fontSize: "0.72rem", color: "#7c5a00", margin: 0, lineHeight: 1.6 }}>
          Allergen and dietary tags are read from the label. Always check the physical item before choosing.
        </p>
      </div>

      {clearedItems.length === 0 ? (
        <p style={{ fontSize: "0.85rem", color: "var(--slate)", textAlign: "center", marginTop: 40 }}>
          No items on the shelf yet. A volunteer will clear items from Inventory.
        </p>
      ) : (
        <div>
          <p
            style={{
              fontSize: "0.72rem",
              fontWeight: 700,
              color: "var(--muted)",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              margin: "0 0 10px",
            }}
          >
            {clearedItems.length} item{clearedItems.length !== 1 ? "s" : ""} available
          </p>
          {clearedItems.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
