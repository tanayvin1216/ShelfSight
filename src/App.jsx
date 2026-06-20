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
  {
    id: "intake",
    label: "Intake",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="12" cy="13" r="4" stroke="currentColor" strokeWidth="1.7" />
      </svg>
    ),
  },
  {
    id: "inventory",
    label: "Inventory",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.7" />
        <path d="M7 8h10M7 12h10M7 16h6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "shelf",
    label: "Shelf",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M2 20h20M5 20V8l7-5 7 5v12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="9" y="14" width="6" height="6" rx="0.5" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    id: "settings",
    label: "Settings",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.7" />
        <path d="M12 2v2m0 16v2M4.22 4.22l1.42 1.42m12.72 12.72 1.42 1.42M2 12h2m16 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    ),
  },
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
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); if (tab.id !== "intake") setReviewItem(null); }}
                style={{
                  flex: 1,
                  background: "transparent",
                  border: "none",
                  borderBottom: isActive
                    ? "2px solid var(--accent)"
                    : "2px solid transparent",
                  color: isActive ? "#fff" : "rgba(255,255,255,0.45)",
                  fontSize: "0.68rem",
                  fontWeight: isActive ? 600 : 400,
                  padding: "7px 2px 9px",
                  cursor: "pointer",
                  transition: "color 0.15s",
                  letterSpacing: "0.01em",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 3,
                }}
              >
                {tab.icon}
                {tab.label}
              </button>
            );
          })}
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
