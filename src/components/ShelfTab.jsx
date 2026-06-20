// ShelfTab — family-facing view of cleared inventory.
// Shows only status="cleared" items.
// Filters: allergen exclusions (label does NOT list X) + dietary categories.
// NON-NEGOTIABLE: every item card shows "Check the physical label to confirm."
// Absence of an allergen on the label is NOT a safety guarantee — phrased accordingly.

import { useState } from "react";

// The eight major allergens tracked + a catch-all for oats (common in pantries).
const ALLERGEN_FILTERS = [
  { id: "peanuts",   label: "No peanuts listed" },
  { id: "tree nuts", label: "No tree nuts listed" },
  { id: "milk",      label: "No milk listed" },
  { id: "eggs",      label: "No eggs listed" },
  { id: "soy",       label: "No soy listed" },
  { id: "wheat",     label: "No wheat / gluten listed" },
  { id: "shellfish", label: "No shellfish listed" },
];

const DIET_FILTERS = [
  { id: "vegetarian", label: "Vegetarian" },
  { id: "vegan",      label: "Vegan" },
  { id: "gluten-free", label: "Gluten-free" },
  { id: "halal",      label: "Halal (if labeled)" },
  { id: "kosher",     label: "Kosher (if labeled)" },
  { id: "low-sugar",  label: "Low-sugar (if labeled)" },
];

function FilterPill({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: active ? "var(--navy)" : "#fff",
        color: active ? "#fff" : "var(--slate)",
        border: `1.5px solid ${active ? "var(--navy)" : "var(--border)"}`,
        borderRadius: 999,
        padding: "7px 13px",
        fontSize: "0.78rem",
        fontWeight: active ? 600 : 400,
        cursor: "pointer",
        whiteSpace: "nowrap",
        transition: "background 0.15s, color 0.15s, border-color 0.15s",
        minHeight: 36,
      }}
    >
      {label}
    </button>
  );
}

function AllergenPills({ allergens }) {
  if (!allergens || allergens.length === 0) return null;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 6 }}>
      {allergens.map((a) => (
        <span
          key={a}
          style={{
            background: "#fef2f2",
            border: "1px solid #fca5a5",
            color: "#991b1b",
            fontSize: "0.68rem",
            fontWeight: 600,
            padding: "2px 7px",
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
    <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 4 }}>
      {categories.map((c) => (
        <span
          key={c}
          style={{
            background: "#f0fdf4",
            border: "1px solid #86efac",
            color: "#166534",
            fontSize: "0.68rem",
            fontWeight: 500,
            padding: "2px 7px",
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
  const isExpired = daysLeft < 0;
  const isNear = !isExpired && daysLeft <= 14;
  const color = isExpired ? "#991b1b" : isNear ? "#92400e" : "#4a5568";
  const label = isExpired
    ? `Expired ${Math.abs(daysLeft)} day${Math.abs(daysLeft) !== 1 ? "s" : ""} ago`
    : isNear
    ? `Expires in ${daysLeft} day${daysLeft !== 1 ? "s" : ""}`
    : `Best by ${date}`;
  return (
    <p style={{ fontSize: "0.72rem", color, marginTop: 4, fontWeight: isNear || isExpired ? 600 : 400 }}>
      {isExpired || isNear ? "⚠ " : ""}{label}
    </p>
  );
}

// A shelf item card — lighter than the full ItemCard in InventoryTab.
// Emphasizes what the FAMILY needs: name, contents, allergen tags, expiry.
function ShelfItemCard({ item }) {
  const [open, setOpen] = useState(false);

  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid var(--border)",
        borderRadius: 12,
        padding: "14px 16px",
        marginBottom: 10,
      }}
    >
      {/* Name */}
      <p
        style={{
          fontFamily: "'DM Serif Display', Georgia, serif",
          fontSize: "1.05rem",
          color: "var(--navy)",
          margin: "0 0 2px",
          lineHeight: 1.2,
        }}
      >
        {item.name}
      </p>
      <p style={{ fontSize: "0.72rem", color: "var(--slate)", margin: 0 }}>{item.brand}</p>

      <ExpiryLine date={item.expiry_date} />

      {/* Allergen tags */}
      {item.allergens && item.allergens.length > 0 ? (
        <div style={{ marginTop: 8 }}>
          <p style={{ fontSize: "0.65rem", fontWeight: 700, color: "var(--muted)", margin: "0 0 2px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Label lists / may contain
          </p>
          <AllergenPills allergens={item.allergens} />
        </div>
      ) : (
        <p style={{ fontSize: "0.68rem", color: "var(--muted)", marginTop: 6 }}>
          No allergens listed on label
        </p>
      )}

      <DietPills categories={item.dietary_categories} />

      {/* Collapsible ingredients */}
      {item.ingredients && item.ingredients.length > 0 && (
        <button
          onClick={() => setOpen((v) => !v)}
          style={{
            background: "transparent",
            border: "none",
            padding: 0,
            marginTop: 8,
            fontSize: "0.68rem",
            color: "var(--accent)",
            cursor: "pointer",
            fontWeight: 600,
            textDecoration: "underline",
          }}
        >
          {open ? "Hide ingredients" : `Show ingredients (${item.ingredients.length})`}
        </button>
      )}
      {open && (
        <p style={{ fontSize: "0.7rem", color: "var(--slate)", margin: "6px 0 0", lineHeight: 1.6 }}>
          {item.ingredients.join(", ")}
        </p>
      )}

      {/* NON-NEGOTIABLE disclaimer — always shown on every card */}
      <p
        style={{
          fontSize: "0.65rem",
          color: "var(--muted)",
          marginTop: 10,
          fontStyle: "italic",
          borderTop: "1px solid var(--border)",
          paddingTop: 8,
        }}
      >
        Check the physical label to confirm.
      </p>
    </div>
  );
}

// Returns true when the item passes all active filters.
// Allergen exclusion: "no peanuts" means allergens array does NOT contain "peanuts".
// Phrased as "label does not list X" — never "peanut-free" or "safe".
function itemMatchesFilters(item, activeAllergens, activeDiets) {
  for (const allergenId of activeAllergens) {
    const listed = (item.allergens || []).some(
      (a) => a.toLowerCase().includes(allergenId.toLowerCase())
    );
    if (listed) return false;
  }
  for (const dietId of activeDiets) {
    const has = (item.dietary_categories || []).some(
      (c) => c.toLowerCase().includes(dietId.toLowerCase())
    );
    if (!has) return false;
  }
  return true;
}

// How ShelfSight works — info panel for family users.
function HowItWorksPanel() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      style={{
        background: "var(--cream)",
        border: "1px solid var(--border)",
        borderRadius: 10,
        marginBottom: 20,
        overflow: "hidden",
      }}
    >
      <button
        onClick={() => setExpanded((v) => !v)}
        style={{
          width: "100%",
          background: "transparent",
          border: "none",
          padding: "12px 14px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          cursor: "pointer",
        }}
      >
        <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--navy)" }}>
          How ShelfSight works
        </span>
        <span style={{ fontSize: "0.78rem", color: "var(--muted)" }}>{expanded ? "▲" : "▼"}</span>
      </button>

      {expanded && (
        <div style={{ padding: "0 14px 14px" }}>
          {/* Flow: input → AI → recall → human clears → family queries */}
          <ol
            style={{
              fontSize: "0.72rem",
              color: "var(--slate)",
              margin: "0 0 10px",
              paddingLeft: 18,
              lineHeight: 1.9,
            }}
          >
            <li>A volunteer photographs the food label on each donated item.</li>
            <li>AI reads the label — extracting name, ingredients, allergens, and expiry.</li>
            <li>The app checks the FDA recall database for matching products.</li>
            <li>The volunteer reviews the result and taps "Clear to shelf" if everything checks out.</li>
            <li>Families use the filters on this screen to find items that match their needs.</li>
          </ol>
          <div
            style={{
              background: "#fff8e1",
              border: "1px solid #f0c040",
              borderRadius: 8,
              padding: "8px 10px",
            }}
          >
            <p style={{ fontSize: "0.68rem", color: "#7c5a00", margin: 0, lineHeight: 1.6 }}>
              <strong>ShelfSight assists volunteers — it never makes the final safety call.</strong>{" "}
              Allergen tags come from the printed label. Always check the physical item before choosing.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ShelfTab({ items }) {
  const [activeAllergens, setActiveAllergens] = useState([]);
  const [activeDiets, setActiveDiets] = useState([]);

  const clearedItems = items.filter((i) => i.status === "cleared");
  const matchingItems = clearedItems.filter((i) =>
    itemMatchesFilters(i, activeAllergens, activeDiets)
  );

  const hasFilters = activeAllergens.length > 0 || activeDiets.length > 0;

  function toggleAllergen(id) {
    setActiveAllergens((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  }

  function toggleDiet(id) {
    setActiveDiets((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]
    );
  }

  function clearFilters() {
    setActiveAllergens([]);
    setActiveDiets([]);
  }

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
      <p style={{ fontSize: "0.85rem", color: "var(--slate)", margin: "0 0 16px" }}>
        Volunteer-cleared items. Use filters to find what works for your family.
      </p>

      <HowItWorksPanel />

      {/* Allergen exclusion filters */}
      <div style={{ marginBottom: 14 }}>
        <p
          style={{
            fontSize: "0.65rem",
            fontWeight: 700,
            color: "var(--muted)",
            textTransform: "uppercase",
            letterSpacing: "0.07em",
            margin: "0 0 8px",
          }}
        >
          Exclude items where label lists…
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {ALLERGEN_FILTERS.map((f) => (
            <FilterPill
              key={f.id}
              label={f.label}
              active={activeAllergens.includes(f.id)}
              onClick={() => toggleAllergen(f.id)}
            />
          ))}
        </div>
      </div>

      {/* Dietary category filters */}
      <div style={{ marginBottom: 16 }}>
        <p
          style={{
            fontSize: "0.65rem",
            fontWeight: 700,
            color: "var(--muted)",
            textTransform: "uppercase",
            letterSpacing: "0.07em",
            margin: "0 0 8px",
          }}
        >
          Show items labeled as…
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {DIET_FILTERS.map((f) => (
            <FilterPill
              key={f.id}
              label={f.label}
              active={activeDiets.includes(f.id)}
              onClick={() => toggleDiet(f.id)}
            />
          ))}
        </div>
      </div>

      {/* Clear filters row */}
      {hasFilters && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <p style={{ fontSize: "0.72rem", color: "var(--slate)", margin: 0 }}>
            {matchingItems.length} of {clearedItems.length} item{clearedItems.length !== 1 ? "s" : ""} match
          </p>
          <button
            onClick={clearFilters}
            style={{
              background: "transparent",
              border: "none",
              fontSize: "0.72rem",
              color: "var(--accent)",
              fontWeight: 600,
              cursor: "pointer",
              textDecoration: "underline",
              padding: 0,
            }}
          >
            Clear filters
          </button>
        </div>
      )}

      {/* Allergen disclaimer — always visible when allergen filters are active */}
      {activeAllergens.length > 0 && (
        <div
          style={{
            background: "#fff8e1",
            border: "1px solid #f0c040",
            borderRadius: 10,
            padding: "10px 14px",
            marginBottom: 16,
          }}
        >
          <p style={{ fontSize: "0.7rem", color: "#7c5a00", margin: 0, lineHeight: 1.6 }}>
            These results show items where the label does not list the selected allergen(s).
            This is not a guarantee of absence — always check the physical label, and watch
            for "may contain" or shared-facility warnings.
          </p>
        </div>
      )}

      {/* Items list */}
      {clearedItems.length === 0 ? (
        <div style={{ textAlign: "center", marginTop: 40 }}>
          <p style={{ fontSize: "0.9rem", color: "var(--slate)", margin: "0 0 8px" }}>
            Nothing on the shelf yet.
          </p>
          <p style={{ fontSize: "0.78rem", color: "var(--muted)", margin: 0 }}>
            A volunteer will review and clear items from the Inventory tab.
          </p>
        </div>
      ) : matchingItems.length === 0 && hasFilters ? (
        <div
          style={{
            background: "var(--cream)",
            border: "1px solid var(--border)",
            borderRadius: 12,
            padding: "28px 20px",
            textAlign: "center",
            marginTop: 8,
          }}
        >
          <p style={{ fontSize: "0.9rem", color: "var(--navy)", margin: "0 0 8px", fontWeight: 600 }}>
            No items match these filters right now.
          </p>
          <p style={{ fontSize: "0.78rem", color: "var(--slate)", margin: "0 0 14px" }}>
            Try removing some filters, or ask a volunteer — more items may be coming.
          </p>
          <button
            onClick={clearFilters}
            style={{
              background: "var(--navy)",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              padding: "10px 20px",
              fontSize: "0.82rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div>
          {!hasFilters && (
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
              {clearedItems.length} item{clearedItems.length !== 1 ? "s" : ""} on shelf
            </p>
          )}
          {matchingItems.map((item) => (
            <ShelfItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
