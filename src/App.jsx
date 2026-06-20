import { useState, useEffect } from "react";
import "./App.css";
import { DEMO_ITEMS } from "./data/demoInventory.js";
import IntakeTab from "./components/IntakeTab.jsx";
import InventoryTab from "./components/InventoryTab.jsx";
import ShelfTab from "./components/ShelfTab.jsx";
import SettingsTab, { loadGeminiKey } from "./components/SettingsTab.jsx";
import LandingScreen from "./components/LandingScreen.jsx";

const SEEN_LANDING_KEY = "shelfsight_seen_landing";

const ITEMS_STORAGE_KEY = "shelfsight_items";

const TABS = [
  { id: "intake", label: "Intake" },
  { id: "inventory", label: "Inventory" },
  { id: "shelf", label: "Shelf" },
  { id: "settings", label: "Settings" },
];

function generateId() {
  return "item-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7);
}

export default function App() {
  const [showLanding, setShowLanding] = useState(() => {
    try {
      return !localStorage.getItem(SEEN_LANDING_KEY);
    } catch {
      return true;
    }
  });
  const [activeTab, setActiveTab] = useState("inventory");
  const [demoMode, setDemoMode] = useState(true);
  const [reviewItem, setReviewItem] = useState(null);
  const [items, setItems] = useState(() => {
    // In demo mode on first load, always use demo items.
    // In non-demo, restore from localStorage if available.
    try {
      const stored = localStorage.getItem(ITEMS_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [...DEMO_ITEMS];
    } catch {
      return [...DEMO_ITEMS];
    }
  });
  const [geminiKey, setGeminiKey] = useState(() => loadGeminiKey());

  // Persist items to localStorage on every change so they survive page refreshes.
  useEffect(() => {
    try {
      localStorage.setItem(ITEMS_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // localStorage full or unavailable — silently ignore
    }
  }, [items]);

  function handleClearToShelf(id) {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: "cleared" } : item
      )
    );
  }

  function handleRemove(id) {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  function handleItemScanned(newItem) {
    const item = { ...newItem, id: newItem.id || generateId() };
    setItems((prev) => [item, ...prev]);
    // Show the focused review card in the intake tab before going to inventory.
    setReviewItem(item);
    setActiveTab("intake");
  }

  function handleReviewDone() {
    setReviewItem(null);
    setActiveTab("inventory");
  }

  function handleDemoToggle() {
    const next = !demoMode;
    setDemoMode(next);
    if (next) {
      setItems([...DEMO_ITEMS]);
    }
  }

  function handleReset() {
    setItems([...DEMO_ITEMS]);
  }

  function handleEnterApp() {
    try {
      localStorage.setItem(SEEN_LANDING_KEY, "1");
    } catch {
      // ignore
    }
    setShowLanding(false);
  }

  if (showLanding) {
    return <LandingScreen onEnter={handleEnterApp} />;
  }

  return (
    <div
      style={{
        background: "var(--cream)",
        minHeight: "100svh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Top bar */}
      <header
        style={{
          background: "var(--navy)",
          padding: "12px 16px 0",
          position: "sticky",
          top: 0,
          zIndex: 10,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 12,
          }}
        >
          {/* Logo + name */}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div
              style={{
                width: 32,
                height: 32,
                background: "var(--accent)",
                borderRadius: 8,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <svg width="18" height="18" viewBox="0 0 36 36" fill="none" aria-hidden="true">
                <rect x="6" y="8" width="24" height="3" rx="1.5" fill="#f7f4ef" />
                <rect x="6" y="14" width="18" height="3" rx="1.5" fill="#f7f4ef" />
                <rect x="6" y="20" width="21" height="3" rx="1.5" fill="#f7f4ef" />
                <circle cx="27" cy="28" r="5" fill="#fff" opacity="0.9" />
                <path d="M24.5 28l1.5 1.5 3-3" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <span
              style={{
                fontFamily: "'DM Serif Display', Georgia, serif",
                fontSize: "1.2rem",
                color: "#fff",
                fontWeight: 400,
                letterSpacing: "-0.01em",
              }}
            >
              ShelfSight
            </span>
          </div>

          {/* Demo toggle */}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: "0.7rem", color: "rgba(255,255,255,0.65)", fontWeight: 500 }}>
              Demo
            </span>
            <button
              onClick={handleDemoToggle}
              aria-label={demoMode ? "Turn off demo mode" : "Turn on demo mode"}
              style={{
                width: 40,
                height: 22,
                borderRadius: 11,
                background: demoMode ? "var(--accent)" : "rgba(255,255,255,0.2)",
                border: "none",
                cursor: "pointer",
                position: "relative",
                transition: "background 0.2s",
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  position: "absolute",
                  top: 2,
                  left: demoMode ? 20 : 2,
                  width: 18,
                  height: 18,
                  borderRadius: "50%",
                  background: "#fff",
                  transition: "left 0.2s",
                }}
              />
            </button>
          </div>
        </div>

        {/* Tab bar */}
        <nav style={{ display: "flex", gap: 0 }}>
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); if (tab.id !== "intake") setReviewItem(null); }}
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                borderBottom: activeTab === tab.id
                  ? "2px solid var(--accent)"
                  : "2px solid transparent",
                color: activeTab === tab.id ? "#fff" : "rgba(255,255,255,0.5)",
                fontSize: "0.78rem",
                fontWeight: activeTab === tab.id ? 600 : 400,
                padding: "8px 2px 10px",
                cursor: "pointer",
                transition: "color 0.15s",
                letterSpacing: "0.01em",
              }}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </header>

      {/* Demo mode banner */}
      {demoMode && (
        <div
          style={{
            background: "#fff8e1",
            borderBottom: "1px solid #f0c040",
            padding: "8px 16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <p style={{ fontSize: "0.72rem", color: "#7c5a00", margin: 0, fontWeight: 500 }}>
            Demo mode — sample inventory loaded
          </p>
          <button
            onClick={handleReset}
            style={{
              background: "transparent",
              border: "1px solid #f0c040",
              borderRadius: 6,
              padding: "4px 10px",
              fontSize: "0.68rem",
              color: "#7c5a00",
              cursor: "pointer",
              fontWeight: 600,
              whiteSpace: "nowrap",
            }}
          >
            Clear all / reset
          </button>
        </div>
      )}

      {/* Tab content — key on activeTab so the fade animation fires on every switch */}
      <main style={{ flex: 1 }}>
        <div key={activeTab} className="tab-panel">
          {activeTab === "intake" && (
            <IntakeTab
              demoMode={demoMode}
              geminiKey={geminiKey}
              onItemScanned={handleItemScanned}
              reviewItem={reviewItem}
              onReviewDone={handleReviewDone}
              onClearToShelf={handleClearToShelf}
            />
          )}
          {activeTab === "inventory" && (
            <InventoryTab
              items={items}
              onClear={handleClearToShelf}
              onRemove={handleRemove}
            />
          )}
          {activeTab === "shelf" && (
            <ShelfTab items={items} />
          )}
          {activeTab === "settings" && (
            <SettingsTab
              geminiKey={geminiKey}
              onKeyChange={setGeminiKey}
            />
          )}
        </div>
      </main>
    </div>
  );
}
