import React from "react";

const GRADIENTS = {
  success: "linear-gradient(90deg, #10b981, #14b8a6)",
  warning: "linear-gradient(90deg, #f59e0b, #f97316)",
  error: "linear-gradient(90deg, #f43f5e, #ec4899)",
  info: "linear-gradient(90deg, #4f46e5, #0ea5e9)",
};

const Progress = ({ value = 0, type = "info", showLabel = false, width = 100 }) => {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  const bg = GRADIENTS[type] || GRADIENTS.info;

  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
      <div
        style={{
          width: typeof width === "number" ? `${width}px` : width,
          height: 7,
          overflow: "hidden",
          borderRadius: 99,
          background: "#e2e8f0",
        }}
      >
        <div
          style={{
            width: `${clamped}%`,
            height: "100%",
            borderRadius: 99,
            background: bg,
            transition: "width .45s cubic-bezier(.22,1,.36,1)",
          }}
        />
      </div>
      {showLabel && (
        <span style={{ fontSize: 10.5, fontWeight: 700, color: "#475569" }}>
          {Math.round(clamped)}%
        </span>
      )}
    </div>
  );
};

export default Progress;
