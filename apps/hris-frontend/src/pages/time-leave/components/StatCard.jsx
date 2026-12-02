import React from "react";

export default function StatCard({
  label,
  value,
  sub,
  color = "#1c1b18",
  accent = false
}) {
  return (
    <div
      className="rounded-lg p-5"
      style={{
        backgroundColor: accent ? "#ffffff" : "#ffffff",
        border: `1px solid ${accent ? "#dcd8cd" : "#e7e4dc"}`
      }}
    >
      <p
        className="text-xs uppercase tracking-widest text-[#77736a] mb-2"
        style={{ fontFamily: "system-ui,sans-serif" }}
      >
        {label}
      </p>

      <p
        className="text-2xl font-light mb-0.5"
        style={{ fontFamily: "monospace", color }}
      >
        {value}
      </p>

      {sub && (
        <p
          className="text-xs text-[#77736a]"
          style={{ fontFamily: "system-ui,sans-serif" }}
        >
          {sub}
        </p>
      )}
    </div>
  );
}