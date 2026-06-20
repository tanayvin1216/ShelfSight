// LandingScreen — shown once on first visit.
// Sets the scene for both users: the overwhelmed volunteer and the family
// searching for food a diabetic grandmother can safely eat.
// Tapping "Get started" writes a flag to localStorage so it won't show again.

export default function LandingScreen({ onEnter }) {
  return (
    <div
      style={{
        minHeight: "100svh",
        background: "var(--navy)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 28px",
        textAlign: "center",
      }}
    >
      {/* Logo mark */}
      <div
        style={{
          width: 56,
          height: 56,
          background: "var(--accent)",
          borderRadius: 14,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 24,
          flexShrink: 0,
        }}
      >
        <svg width="30" height="30" viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <rect x="6" y="8" width="24" height="3" rx="1.5" fill="#f7f4ef" />
          <rect x="6" y="14" width="18" height="3" rx="1.5" fill="#f7f4ef" />
          <rect x="6" y="20" width="21" height="3" rx="1.5" fill="#f7f4ef" />
          <circle cx="27" cy="28" r="5" fill="#fff" opacity="0.9" />
          <path
            d="M24.5 28l1.5 1.5 3-3"
            stroke="var(--accent)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Name */}
      <h1
        style={{
          fontFamily: "'DM Serif Display', Georgia, serif",
          fontSize: "2.6rem",
          color: "#fff",
          margin: "0 0 6px",
          lineHeight: 1.1,
          letterSpacing: "-0.02em",
        }}
      >
        ShelfSight
      </h1>

      {/* Tagline */}
      <p
        style={{
          fontSize: "0.95rem",
          color: "rgba(255,255,255,0.55)",
          margin: "0 0 40px",
          letterSpacing: "0.04em",
          textTransform: "uppercase",
          fontWeight: 500,
        }}
      >
        Food pantry · AI label reader
      </p>

      {/* The human story — why this exists */}
      <div
        style={{
          background: "rgba(255,255,255,0.05)",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: 16,
          padding: "24px 22px",
          maxWidth: 360,
          marginBottom: 36,
          textAlign: "left",
        }}
      >
        {/* Volunteer scene */}
        <div style={{ marginBottom: 20 }}>
          <p
            style={{
              fontSize: "0.65rem",
              fontWeight: 700,
              color: "var(--accent)",
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              margin: "0 0 8px",
            }}
          >
            The volunteer
          </p>
          <p
            style={{
              fontSize: "0.88rem",
              color: "rgba(255,255,255,0.82)",
              margin: 0,
              lineHeight: 1.65,
            }}
          >
            Hundreds of donated cans, boxes, and jars pile in every week. A
            single volunteer hand-reads each label, scribbles expiry dates on
            sticky notes, and tries to remember which ones got pulled in last
            month's recall.
          </p>
        </div>

        <div
          style={{
            height: 1,
            background: "rgba(255,255,255,0.08)",
            marginBottom: 20,
          }}
        />

        {/* Family scene */}
        <div>
          <p
            style={{
              fontSize: "0.65rem",
              fontWeight: 700,
              color: "#f0c040",
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              margin: "0 0 8px",
            }}
          >
            The family
          </p>
          <p
            style={{
              fontSize: "0.88rem",
              color: "rgba(255,255,255,0.82)",
              margin: 0,
              lineHeight: 1.65,
            }}
          >
            A grandson arrives searching for food his diabetic grandmother can
            eat. He can't find anything that says whether there's added sugar,
            milk, or wheat — so he leaves empty-handed rather than risk it.
          </p>
        </div>
      </div>

      {/* What ShelfSight does */}
      <p
        style={{
          fontSize: "0.82rem",
          color: "rgba(255,255,255,0.6)",
          margin: "0 0 36px",
          lineHeight: 1.7,
          maxWidth: 320,
        }}
      >
        ShelfSight gives volunteers a phone camera and AI to read every label in
        seconds — and gives families a searchable shelf they can actually trust.
      </p>

      {/* CTA */}
      <button
        onClick={onEnter}
        style={{
          background: "var(--accent)",
          color: "#fff",
          border: "none",
          borderRadius: 12,
          padding: "16px 0",
          fontSize: "1rem",
          fontWeight: 700,
          cursor: "pointer",
          width: "100%",
          maxWidth: 320,
          letterSpacing: "0.01em",
        }}
      >
        Get started
      </button>

      {/* Responsible-AI note */}
      <p
        style={{
          fontSize: "0.65rem",
          color: "rgba(255,255,255,0.3)",
          marginTop: 24,
          lineHeight: 1.6,
          maxWidth: 300,
        }}
      >
        ShelfSight assists volunteers — it never makes the final safety call.
        Allergen info comes from printed labels. Always check the physical item.
      </p>
    </div>
  );
}
