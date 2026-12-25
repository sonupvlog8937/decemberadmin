import React from "react";

const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  confirm: "bg-sky-100 text-sky-800 border-sky-200",
  confirmed: "bg-sky-100 text-sky-800 border-sky-200",
  processing: "bg-indigo-100 text-indigo-800 border-indigo-200",
  packed: "bg-violet-100 text-violet-800 border-violet-200",
  shipped: "bg-blue-100 text-blue-800 border-blue-200",
  out_for_delivery: "bg-cyan-100 text-cyan-800 border-cyan-200",
  delivered: "bg-emerald-100 text-emerald-800 border-emerald-200",
  cancelled: "bg-rose-100 text-rose-800 border-rose-200",
  canceled: "bg-rose-100 text-rose-800 border-rose-200",
  returned: "bg-orange-100 text-orange-800 border-orange-200",
  refunded: "bg-pink-100 text-pink-800 border-pink-200",
  active: "bg-emerald-100 text-emerald-800 border-emerald-200",
  inactive: "bg-slate-100 text-slate-700 border-slate-200",
  approved: "bg-emerald-100 text-emerald-800 border-emerald-200",
  rejected: "bg-rose-100 text-rose-800 border-rose-200",
  in_stock: "bg-emerald-100 text-emerald-800 border-emerald-200",
  low_stock: "bg-amber-100 text-amber-800 border-amber-200",
  out_of_stock: "bg-rose-100 text-rose-800 border-rose-200",
};

const DOT_COLORS = {
  pending: "#f59e0b",
  confirm: "#0284c7",
  confirmed: "#0284c7",
  processing: "#4f46e5",
  packed: "#7c3aed",
  shipped: "#2563eb",
  out_for_delivery: "#0891b2",
  delivered: "#059669",
  cancelled: "#e11d48",
  canceled: "#e11d48",
  returned: "#ea580c",
  refunded: "#db2777",
  active: "#10b981",
  inactive: "#64748b",
  approved: "#10b981",
  rejected: "#e11d48",
  in_stock: "#10b981",
  low_stock: "#f59e0b",
  out_of_stock: "#e11d48",
};

const Badge = ({ status = "", className = "" }) => {
  const key = String(status).trim().toLowerCase().replace(/[\s-]+/g, "_");
  const cls = STATUS_STYLES[key] || "bg-indigo-50 text-indigo-700 border-indigo-200";
  const dot = DOT_COLORS[key] || "#6366f1";
  const label = String(status || "—").replace(/_/g, " ");

  return (
    <span
      className={`inline-flex items-center gap-1.5 py-0.5 px-2.5 rounded-[6px] border text-[11px] font-bold capitalize whitespace-nowrap ${cls} ${className}`}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: dot,
          flexShrink: 0,
        }}
      />
      {label}
    </span>
  );
};

export default Badge;
