import React, { useCallback, useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  MdOutlinePercent,
  MdRefresh,
  MdSave,
  MdSearch,
  MdClose,
  MdStorefront,
  MdCategory,
  MdAdminPanelSettings,
  MdRestore,
  MdBolt,
  MdShield,
} from "react-icons/md";
import { MyContext } from "../../App";
import { editData, fetchDataFromApi } from "../../utils/api";
import "../../Components/ui-theme.css";

const DEFAULT_RATE = 20;

const GO_MARKET_TYPE_LABELS = {
  grocery: "Grocery",
  restaurant: "Restaurant",
  fashion: "Fashion",
  electronics: "Electronics",
  medical: "Medical",
  beauty: "Beauty",
  home_kitchen: "Home & Kitchen",
  gifts_toys: "Gifts & Toys",
  books_stationery: "Books & Stationery",
  jewellery: "Jewellery",
  hardware: "Hardware",
  automobile: "Automobile",
};

const GO_MARKET_TYPE_COLORS = {
  grocery: "#10b981",
  restaurant: "#f97316",
  fashion: "#ec4899",
  electronics: "#3b82f6",
  medical: "#06b6d4",
  beauty: "#d946ef",
  home_kitchen: "#f59e0b",
  gifts_toys: "#a855f7",
  books_stationery: "#6366f1",
  jewellery: "#eab308",
  hardware: "#64748b",
  automobile: "#ef4444",
};

const GO_MARKET_TYPE_TO_ROLE = {
  grocery: "GROCERY_SELLER",
  restaurant: "RESTAURANT_SELLER",
  fashion: "FASHION_SELLER",
  electronics: "ELECTRONICS_SELLER",
  medical: "MEDICAL_SELLER",
  beauty: "BEAUTY_SELLER",
  home_kitchen: "HOME_KITCHEN_SELLER",
  gifts_toys: "GIFTS_TOYS_SELLER",
  books_stationery: "BOOKS_STATIONERY_SELLER",
  jewellery: "JEWELLERY_SELLER",
  hardware: "HARDWARE_SELLER",
  automobile: "AUTOMOBILE_SELLER",
};

const formatTypeLabel = (type) =>
  GO_MARKET_TYPE_LABELS[type] || String(type || "").replace(/_/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());

const toStringMap = (obj) => {
  const out = {};
  if (!obj || typeof obj !== "object") return out;
  Object.entries(obj).forEach(([k, v]) => {
    if (v !== null && v !== undefined && v !== "") {
      out[k] = String(v);
    }
  });
  return out;
};

const parseValidRate = (raw) => {
  if (raw === null || raw === undefined || String(raw).trim() === "") return null;
  const num = Number(raw);
  if (!Number.isFinite(num) || num < 0 || num > 100) return undefined;
  return Number(num.toFixed(2));
};

const mapToPayload = (strMap) => {
  const out = {};
  Object.entries(strMap || {}).forEach(([k, v]) => {
    const trimmed = String(v ?? "").trim();
    if (trimmed === "") return;
    const num = Number(trimmed);
    if (Number.isFinite(num) && num >= 0 && num <= 100) {
      out[k] = Number(num.toFixed(2));
    }
  });
  return out;
};

const makeInitialDraft = (config = null) => ({
  defaultRate:
    config?.defaultRate !== undefined && config?.defaultRate !== null && config?.defaultRate !== ""
      ? String(config.defaultRate)
      : String(DEFAULT_RATE),
  roleRates: toStringMap(config?.roleRates),
  goMarketCategoryRates: toStringMap(config?.goMarketCategoryRates),
  goMarketSubCategoryRates: toStringMap(config?.goMarketSubCategoryRates),
  goMarketSubSubCategoryRates: toStringMap(config?.goMarketSubSubCategoryRates),
  standardCategoryRates: toStringMap(config?.standardCategoryRates),
});

const serializeDraft = (draft) =>
  JSON.stringify({
    defaultRate: String(draft.defaultRate ?? "").trim(),
    roleRates: mapToPayload(draft.roleRates),
    goMarketCategoryRates: mapToPayload(draft.goMarketCategoryRates),
    goMarketSubCategoryRates: mapToPayload(draft.goMarketSubCategoryRates),
    goMarketSubSubCategoryRates: mapToPayload(draft.goMarketSubSubCategoryRates),
    standardCategoryRates: mapToPayload(draft.standardCategoryRates),
  });

const countCustom = (map) =>
  Object.values(map || {}).filter((v) => String(v ?? "").trim() !== "").length;

const formatRate = (rate) => `${Number(rate).toString()}%`;

const PAGE_CSS = `
.cc-page { max-width: 1180px; margin: 0 auto; padding: 14px 16px 88px; }
.cc-hero {
  position: relative; overflow: hidden; border-radius: 5px; padding: 22px 24px; margin-bottom: 16px; color: #fff;
  background: linear-gradient(125deg, #4f46e5 0%, #7c3aed 40%, #ec4899 78%, #f97316 100%);
  background-size: 260% 260%; animation: dxGrad 18s ease-in-out infinite, dxUp .5s var(--ease) both;
  box-shadow: 0 18px 38px -18px rgba(79,70,229,.55);
}
.cc-hero::before {
  content: ""; position: absolute; width: 260px; height: 260px; right: -60px; top: -110px; border-radius: 50%;
  background: radial-gradient(circle, rgba(255,255,255,.35), transparent 68%); pointer-events: none;
}
.cc-hero-row { position: relative; z-index: 1; display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; flex-wrap: wrap; }
.cc-admin-pill {
  display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 999px; font-size: 10.5px; font-weight: 700;
  background: rgba(255,255,255,.2); border: 1px solid rgba(255,255,255,.35); margin-bottom: 8px;
}
.cc-hero h1 { margin: 0 0 4px; font-size: clamp(19px, 2.5vw, 24px); font-weight: 800; letter-spacing: -.4px; }
.cc-hero p { margin: 0; font-size: 12px; opacity: .94; max-width: 680px; line-height: 1.5; }
.cc-hero-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.cc-btn {
  display: inline-flex; align-items: center; gap: 6px; padding: 9px 15px; border-radius: 5px; font-size: 12px; font-weight: 700;
  border: none; cursor: pointer; transition: transform .2s var(--ease), box-shadow .2s, background .2s, opacity .2s;
}
.cc-btn:hover:not(:disabled) { transform: translateY(-1px); }
.cc-btn:disabled { opacity: .65; cursor: not-allowed; }
.cc-btn-glass { background: rgba(255,255,255,.18); color: #fff; border: 1px solid rgba(255,255,255,.35); backdrop-filter: blur(8px); }
.cc-btn-glass:hover:not(:disabled) { background: rgba(255,255,255,.28); }
.cc-btn-white { background: #fff; color: #4f46e5; box-shadow: 0 10px 20px -12px rgba(15,23,42,.35); }
.cc-btn-primary { background: linear-gradient(120deg, #4f46e5, #7c3aed); color: #fff; box-shadow: 0 10px 20px -12px #4f46e5; }
.cc-btn-soft { background: #f1f5f9; color: #334155; border: 1px solid #e2e8f0; }
.cc-btn-soft:hover:not(:disabled) { background: #e2e8f0; }

.cc-top-grid { display: grid; grid-template-columns: minmax(260px, 340px) 1fr; gap: 14px; margin-bottom: 16px; }
.cc-card {
  background: #fff; border: 1px solid var(--line); border-radius: 5px; padding: 16px 18px;
  box-shadow: 0 1px 2px rgba(15,23,42,.04), 0 10px 26px -20px rgba(15,23,42,.22);
}
.cc-default-card { border-top: 3px solid #6366f1; }
.cc-default-card label { display: block; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: .06em; color: #4f46e5; margin-bottom: 6px; }
.cc-default-row { display: flex; align-items: center; gap: 8px; }
.cc-default-hint { font-size: 11px; color: var(--mute); margin: 7px 0 0; line-height: 1.45; }

.cc-kpis { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.cc-kpi {
  background: #fff; border: 1px solid var(--line); border-radius: 5px; padding: 14px 16px;
  display: flex; flex-direction: column; justify-content: center; gap: 3px;
  border-top: 3px solid var(--kc, #6366f1);
  box-shadow: 0 1px 2px rgba(15,23,42,.04), 0 10px 26px -20px rgba(15,23,42,.18);
}
.cc-kpi small { font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: var(--mute); }
.cc-kpi strong { font-size: 22px; font-weight: 800; color: var(--ink); line-height: 1.15; }
.cc-kpi span { font-size: 11px; color: var(--soft); }

.cc-tabs {
  display: inline-flex; flex-wrap: wrap; gap: 6px; padding: 5px; background: #eef2ff; border-radius: 4px;
  border: 1px solid #e0e7ff; margin-bottom: 14px;
}
.cc-tab {
  display: inline-flex; align-items: center; gap: 7px; padding: 8px 14px; border-radius: 5px; border: none;
  background: transparent; color: #475569; font-size: 12px; font-weight: 700; cursor: pointer; transition: all .2s;
}
.cc-tab:hover { color: #1e293b; background: rgba(255,255,255,.6); }
.cc-tab.active { background: #fff; color: #4f46e5; box-shadow: 0 4px 12px -4px rgba(79,70,229,.28); }
.cc-tab-badge { font-size: 10px; font-weight: 800; padding: 2px 7px; border-radius: 999px; background: #e2e8f0; color: #334155; }
.cc-tab.active .cc-tab-badge { background: #eef2ff; color: #4f46e5; }

.cc-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 12px; }
.cc-search { position: relative; flex: 1 1 220px; min-width: 190px; }
.cc-search svg { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: var(--soft); font-size: 16px; pointer-events: none; }
.cc-search input {
  width: 100%; height: 36px; border: 1px solid #dbe2f0; border-radius: 5px; padding: 0 12px 0 32px;
  font-size: 12px; background: #f8fafc; color: var(--ink);
}
.cc-search input:focus { outline: none; border-color: #6366f1; background: #fff; box-shadow: 0 0 0 3px rgba(99,102,241,.14); }
.cc-select {
  height: 36px; border: 1px solid #dbe2f0; border-radius: 5px; padding: 0 10px; font-size: 12px;
  background: #f8fafc; color: var(--ink); font-weight: 600;
}
.cc-toggle-pill {
  display: inline-flex; align-items: center; gap: 6px; height: 36px; padding: 0 12px; border-radius: 5px;
  border: 1px solid #dbe2f0; background: #f8fafc; font-size: 11.5px; font-weight: 700; color: #475569; cursor: pointer;
}
.cc-toggle-pill.on { background: #eef2ff; border-color: #6366f1; color: #4f46e5; }

.cc-bulk {
  display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 9px 12px; border-radius: 4px;
  background: linear-gradient(120deg, #f5f3ff, #eff6ff); border: 1px dashed #c7d2fe; margin-bottom: 12px;
}
.cc-bulk-lbl { display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; font-weight: 700; color: #4338ca; margin-right: 2px; }
.cc-bulk-input {
  width: 82px; height: 32px; border: 1px solid #c7d2fe; border-radius: 5px; padding: 0 8px; font-size: 12px;
  font-weight: 700; background: #fff; color: #1e293b;
}

.cc-pills { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
.cc-pill {
  display: inline-flex; align-items: center; gap: 6px; padding: 5px 11px; border-radius: 999px;
  border: 1px solid #e2e8f0; background: #f8fafc; color: #475569; font-size: 11px; font-weight: 700; cursor: pointer; transition: all .18s;
}
.cc-pill:hover { border-color: #cbd5e1; background: #fff; }
.cc-pill.active { background: var(--pc, #4f46e5); border-color: var(--pc, #4f46e5); color: #fff; }
.cc-pill small { opacity: .8; font-weight: 700; }

.cc-section-title {
  display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
  font-size: 12px; font-weight: 800; color: #334155; text-transform: uppercase; letter-spacing: .05em;
  margin: 14px 0 8px;
}
.cc-section-title:first-child { margin-top: 2px; }

.cc-table-wrap { overflow-x: auto; border: 1px solid var(--line); border-radius: 4px; background: #fff; }
.cc-table { width: 100%; border-collapse: collapse; min-width: 680px; }
.cc-table th {
  text-align: left; padding: 10px 12px; font-size: 10.5px; font-weight: 800; text-transform: uppercase;
  letter-spacing: .05em; color: var(--mute); background: #f8fafc; border-bottom: 1px solid var(--line);
}
.cc-table td { padding: 10px 12px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; font-size: 12px; }
.cc-table tr:last-child td { border-bottom: none; }
.cc-table tr:hover td { background: #fafbff; }
.cc-name { font-weight: 700; color: #0f172a; }
.cc-crumb { font-size: 11px; color: #64748b; margin-top: 2px; }

.cc-badge {
  display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px; border-radius: 999px;
  font-size: 10.5px; font-weight: 700; white-space: nowrap;
}
.cc-badge-type { background: color-mix(in srgb, var(--bc, #6366f1) 12%, #fff); color: var(--bc, #4f46e5); border: 1px solid color-mix(in srgb, var(--bc, #6366f1) 28%, transparent); }
.cc-badge-lvl { background: #f1f5f9; color: #334155; border: 1px solid #e2e8f0; }
.cc-badge-custom { background: #dcfce7; color: #166534; border: 1px solid #bbf7d0; }
.cc-badge-inherit { background: #eff6ff; color: #1e40af; border: 1px solid #bfdbfe; }
.cc-badge-role { background: #f5f3ff; color: #5b21b6; border: 1px solid #ddd6fe; }
.cc-badge-default { background: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; }

.cc-rate-cell { display: flex; align-items: center; gap: 6px; }
.cc-rate-wrap { position: relative; display: inline-flex; align-items: center; }
.cc-rate-input {
  width: 96px; height: 34px; border: 1px solid #cbd5e1; border-radius: 5px; padding: 0 24px 0 10px;
  font-size: 12.5px; font-weight: 700; color: #0f172a; background: #fff; transition: border-color .2s, box-shadow .2s;
}
.cc-rate-input:focus { outline: none; border-color: #6366f1; box-shadow: 0 0 0 3px rgba(99,102,241,.16); }
.cc-rate-input.is-custom { border-color: #10b981; background: #f0fdf4; color: #14532d; }
.cc-rate-input.is-invalid { border-color: #ef4444; background: #fef2f2; color: #991b1b; }
.cc-rate-pct { position: absolute; right: 9px; font-size: 11px; font-weight: 800; color: #64748b; pointer-events: none; }
.cc-clear-btn {
  width: 26px; height: 26px; border-radius: 5px; border: 1px solid #e2e8f0; background: #fff; color: #64748b;
  display: inline-flex; align-items: center; justify-content: center; cursor: pointer; padding: 0;
}
.cc-clear-btn:hover { background: #fee2e2; border-color: #fecaca; color: #dc2626; }

.cc-role-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 11px; }
.cc-role-card {
  border: 1px solid var(--line); border-radius: 4px; padding: 13px 14px; background: #fff;
  display: flex; flex-direction: column; gap: 10px; transition: border-color .2s, box-shadow .2s;
}
.cc-role-card:hover { border-color: #c7d2fe; box-shadow: 0 10px 22px -18px rgba(79,70,229,.45); }
.cc-role-card.is-custom { border-color: #86efac; background: linear-gradient(155deg, #f0fdf4, #fff 55%); }
.cc-role-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
.cc-role-name { font-size: 13px; font-weight: 700; color: #0f172a; }
.cc-role-code { font-size: 10.5px; color: #64748b; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; margin-top: 2px; }
.cc-role-bot { display: flex; align-items: center; justify-content: space-between; gap: 10px; }

.cc-empty { text-align: center; padding: 34px 16px; color: #64748b; font-size: 12.5px; border: 1px dashed #cbd5e1; border-radius: 4px; background: #f8fafc; }
.cc-sticky {
  position: fixed; left: 50%; bottom: 18px; transform: translateX(-50%); z-index: 60;
  display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
  padding: 10px 14px 10px 16px; border-radius: 5px; background: #0f172a; color: #fff;
  box-shadow: 0 18px 40px -12px rgba(15,23,42,.55); border: 1px solid rgba(255,255,255,.12);
}
.cc-sticky-dot { width: 8px; height: 8px; border-radius: 50%; background: #f59e0b; box-shadow: 0 0 10px #f59e0b; }
.cc-denied { max-width: 500px; margin: 60px auto; text-align: center; background: #fff; border: 1px solid #fee2e2; border-radius: 5px; padding: 40px 28px; box-shadow: 0 12px 30px -16px rgba(220,38,38,.25); }
.cc-meta { font-size: 11px; color: rgba(255,255,255,.85); margin-top: 6px; }
.cc-spin { animation: dxSpin .8s linear infinite; }

@media (max-width: 900px) {
  .cc-top-grid { grid-template-columns: 1fr; }
  .cc-kpis { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 640px) {
  .cc-page { padding: 10px 10px 110px; }
  .cc-kpis { grid-template-columns: 1fr; }
  .cc-role-grid { grid-template-columns: 1fr; }
  .cc-sticky { left: 12px; right: 12px; transform: none; justify-content: space-between; }
}
`;

// Helper functions outside component to prevent re-mount/focus loss
const resolveRoleEffective = (draft, role) => {
  const raw = draft.roleRates?.[role];
  const parsed = parseValidRate(raw);
  if (parsed !== null && parsed !== undefined) {
    return { rate: parsed, source: "Custom", badgeClass: "cc-badge-custom", isCustom: true };
  }
  const def = parseValidRate(draft.defaultRate);
  const safeDef = def !== null && def !== undefined ? def : DEFAULT_RATE;
  return { rate: safeDef, source: "Global Default", badgeClass: "cc-badge-default", isCustom: false };
};

const resolveGoMarketEffective = (draft, item) => {
  const selfMap =
    item.level === 3
      ? draft.goMarketSubSubCategoryRates
      : item.level === 2
      ? draft.goMarketSubCategoryRates
      : draft.goMarketCategoryRates;

  const selfVal = parseValidRate(selfMap?.[item._id]);
  if (selfVal !== null && selfVal !== undefined) {
    return { rate: selfVal, source: "Custom", badgeClass: "cc-badge-custom", isCustom: true };
  }

  if (item.level === 3 && item.subCategoryId) {
    const subVal = parseValidRate(draft.goMarketSubCategoryRates?.[item.subCategoryId]);
    if (subVal !== null && subVal !== undefined) {
      return { rate: subVal, source: "From Parent Sub", badgeClass: "cc-badge-inherit", isCustom: false };
    }
  }

  if (item.level >= 2 && item.categoryId) {
    const catVal = parseValidRate(draft.goMarketCategoryRates?.[item.categoryId]);
    if (catVal !== null && catVal !== undefined) {
      return { rate: catVal, source: "From Parent Cat", badgeClass: "cc-badge-inherit", isCustom: false };
    }
  }

  const mappedRole = GO_MARKET_TYPE_TO_ROLE[item.type];
  if (mappedRole) {
    const roleVal = parseValidRate(draft.roleRates?.[mappedRole]);
    if (roleVal !== null && roleVal !== undefined) {
      return { rate: roleVal, source: `From ${mappedRole.replace("_SELLER", "")} Role`, badgeClass: "cc-badge-role", isCustom: false };
    }
  }

  const def = parseValidRate(draft.defaultRate);
  return {
    rate: def !== null && def !== undefined ? def : DEFAULT_RATE,
    source: "From Default",
    badgeClass: "cc-badge-default",
    isCustom: false,
  };
};

const resolveStandardEffective = (draft, item) => {
  const selfVal = parseValidRate(draft.standardCategoryRates?.[item._id]);
  if (selfVal !== null && selfVal !== undefined) {
    return { rate: selfVal, source: "Custom", badgeClass: "cc-badge-custom", isCustom: true };
  }

  if (item.level === 3 && item.subId && item.subId !== item._id) {
    const subVal = parseValidRate(draft.standardCategoryRates?.[item.subId]);
    if (subVal !== null && subVal !== undefined) {
      return { rate: subVal, source: "From Parent Sub", badgeClass: "cc-badge-inherit", isCustom: false };
    }
  }

  if (item.level >= 2 && item.rootId && item.rootId !== item._id) {
    const rootVal = parseValidRate(draft.standardCategoryRates?.[item.rootId]);
    if (rootVal !== null && rootVal !== undefined) {
      return { rate: rootVal, source: "From Parent Cat", badgeClass: "cc-badge-inherit", isCustom: false };
    }
  }

  const sellerRoleVal = parseValidRate(draft.roleRates?.SELLER);
  if (sellerRoleVal !== null && sellerRoleVal !== undefined) {
    return { rate: sellerRoleVal, source: "From SELLER Role", badgeClass: "cc-badge-role", isCustom: false };
  }

  const def = parseValidRate(draft.defaultRate);
  return {
    rate: def !== null && def !== undefined ? def : DEFAULT_RATE,
    source: "From Default",
    badgeClass: "cc-badge-default",
    isCustom: false,
  };
};

const CommissionConfigPage = () => {
  const context = useContext(MyContext);
  const isAdmin = context?.userData?.role === "ADMIN";

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [meta, setMeta] = useState({ updatedAt: null, updatedBy: null });
  const [catalog, setCatalog] = useState({
    roles: [],
    goMarketTypes: [],
    goMarketCategories: [],
    goMarketSubCategories: [],
    goMarketSubSubCategories: [],
    standardCategories: [],
  });
  const [draft, setDraft] = useState(() => makeInitialDraft(null));
  const [savedSnapshot, setSavedSnapshot] = useState(() => serializeDraft(makeInitialDraft(null)));
  const [savedDraft, setSavedDraft] = useState(() => makeInitialDraft(null));

  const [activeTab, setActiveTab] = useState("roles");

  // Roles bulk input
  const [bulkRoleRate, setBulkRoleRate] = useState("");

  // Go Market filters
  const [gmTypeFilter, setGmTypeFilter] = useState("all");
  const [gmLevelFilter, setGmLevelFilter] = useState("all");
  const [gmSearch, setGmSearch] = useState("");
  const [gmCustomOnly, setGmCustomOnly] = useState(false);
  const [bulkGmRate, setBulkGmRate] = useState("");

  // Outside Go Market filters
  const [stdLevelFilter, setStdLevelFilter] = useState("all");
  const [stdSearch, setStdSearch] = useState("");
  const [stdCustomOnly, setStdCustomOnly] = useState(false);
  const [bulkStdRate, setBulkStdRate] = useState("");

  const loadConfig = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const res = await fetchDataFromApi("/api/commission-config");
      if (res?.success && res?.data) {
        const nextDraft = makeInitialDraft(res.data.config);
        setDraft(nextDraft);
        setSavedDraft(nextDraft);
        setSavedSnapshot(serializeDraft(nextDraft));
        setMeta({
          updatedAt: res.data.config?.updatedAt || null,
          updatedBy: res.data.config?.updatedBy || null,
        });
        setCatalog({
          roles: res.data.catalog?.roles || [],
          goMarketTypes: res.data.catalog?.goMarketTypes || [],
          goMarketCategories: res.data.catalog?.goMarketCategories || [],
          goMarketSubCategories: res.data.catalog?.goMarketSubCategories || [],
          goMarketSubSubCategories: res.data.catalog?.goMarketSubSubCategories || [],
          standardCategories: res.data.catalog?.standardCategories || [],
        });
      } else {
        toast.error(res?.message || "Failed to load commission configuration");
      }
    } catch (err) {
      toast.error(err?.message || "Failed to load commission configuration");
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) loadConfig();
    else setLoading(false);
  }, [isAdmin, loadConfig]);

  const isDirty = useMemo(() => serializeDraft(draft) !== savedSnapshot, [draft, savedSnapshot]);

  const setMapRate = (mapKey, id, value) => {
    setDraft((prev) => {
      const nextMap = { ...(prev[mapKey] || {}) };
      if (value === "" || value === null || value === undefined) {
        delete nextMap[id];
      } else {
        nextMap[id] = value;
      }
      return { ...prev, [mapKey]: nextMap };
    });
  };

  const applyBulkToMap = (mapKey, ids, rawValue, label) => {
    const parsed = parseValidRate(rawValue);
    if (parsed === undefined || parsed === null) {
      toast.error("Enter a valid rate between 0 and 100");
      return;
    }
    if (!ids.length) {
      toast.error(`No visible ${label} to update`);
      return;
    }
    setDraft((prev) => {
      const nextMap = { ...(prev[mapKey] || {}) };
      ids.forEach((id) => {
        nextMap[id] = String(parsed);
      });
      return { ...prev, [mapKey]: nextMap };
    });
    toast.success(`Applied ${parsed}% to ${ids.length} ${label} (click Save to persist)`);
  };

  const allGoMarketItems = useMemo(() => {
    const cats = (catalog.goMarketCategories || []).map((c) => ({
      ...c,
      level: 1,
      levelLabel: "Category",
      mapKey: "goMarketCategoryRates",
      breadcrumb: `${formatTypeLabel(c.type)} › ${c.name}`,
    }));
    const subs = (catalog.goMarketSubCategories || []).map((s) => ({
      ...s,
      level: 2,
      levelLabel: "Sub Category",
      mapKey: "goMarketSubCategoryRates",
      breadcrumb: [formatTypeLabel(s.type), s.categoryName, s.name].filter(Boolean).join(" › "),
    }));
    const subSubs = (catalog.goMarketSubSubCategories || []).map((ss) => ({
      ...ss,
      level: 3,
      levelLabel: "Sub-Sub Category",
      mapKey: "goMarketSubSubCategoryRates",
      breadcrumb: [formatTypeLabel(ss.type), ss.categoryName, ss.subCategoryName, ss.name].filter(Boolean).join(" › "),
    }));
    return [...cats, ...subs, ...subSubs].sort((a, b) => a.breadcrumb.localeCompare(b.breadcrumb));
  }, [catalog.goMarketCategories, catalog.goMarketSubCategories, catalog.goMarketSubSubCategories]);

  const gmTypeCounts = useMemo(() => {
    const counts = { all: allGoMarketItems.length };
    (catalog.goMarketTypes || []).forEach((t) => {
      counts[t] = 0;
    });
    allGoMarketItems.forEach((item) => {
      counts[item.type] = (counts[item.type] || 0) + 1;
    });
    return counts;
  }, [allGoMarketItems, catalog.goMarketTypes]);

  const filteredGmItems = useMemo(() => {
    const q = gmSearch.trim().toLowerCase();
    return allGoMarketItems.filter((item) => {
      if (gmTypeFilter !== "all" && item.type !== gmTypeFilter) return false;
      if (gmLevelFilter !== "all" && String(item.level) !== gmLevelFilter) return false;
      if (q && !item.name.toLowerCase().includes(q) && !item.breadcrumb.toLowerCase().includes(q)) return false;
      if (gmCustomOnly) {
        const raw = draft[item.mapKey]?.[item._id];
        if (raw === undefined || String(raw).trim() === "") return false;
      }
      return true;
    });
  }, [allGoMarketItems, gmTypeFilter, gmLevelFilter, gmSearch, gmCustomOnly, draft]);

  const filteredStdItems = useMemo(() => {
    const q = stdSearch.trim().toLowerCase();
    return (catalog.standardCategories || []).filter((item) => {
      if (stdLevelFilter !== "all" && String(item.level) !== stdLevelFilter) return false;
      if (q && !item.name.toLowerCase().includes(q) && !item.breadcrumb.toLowerCase().includes(q)) return false;
      if (stdCustomOnly) {
        const raw = draft.standardCategoryRates?.[item._id];
        if (raw === undefined || String(raw).trim() === "") return false;
      }
      return true;
    });
  }, [catalog.standardCategories, stdLevelFilter, stdSearch, stdCustomOnly, draft.standardCategoryRates]);

  const roleCustomCount = countCustom(draft.roleRates);
  const gmCustomCount =
    countCustom(draft.goMarketCategoryRates) +
    countCustom(draft.goMarketSubCategoryRates) +
    countCustom(draft.goMarketSubSubCategoryRates);
  const stdCustomCount = countCustom(draft.standardCategoryRates);

  const standardRoles = useMemo(
    () => (catalog.roles || []).filter((r) => r.group === "standard" || !r.goMarketType),
    [catalog.roles]
  );
  const goMarketRoles = useMemo(
    () => (catalog.roles || []).filter((r) => r.group === "go_market" && r.goMarketType),
    [catalog.roles]
  );

  const validateBeforeSave = () => {
    const defVal = parseValidRate(draft.defaultRate);
    if (defVal === undefined || defVal === null) {
      return "Global default commission must be a number between 0 and 100";
    }
    const maps = [
      ["Role commission", draft.roleRates],
      ["Go Market category commission", draft.goMarketCategoryRates],
      ["Go Market sub-category commission", draft.goMarketSubCategoryRates],
      ["Go Market sub-sub-category commission", draft.goMarketSubSubCategoryRates],
      ["Outside Go Market category commission", draft.standardCategoryRates],
    ];
    for (const [label, map] of maps) {
      for (const [, raw] of Object.entries(map || {})) {
        const parsed = parseValidRate(raw);
        if (parsed === undefined) {
          return `${label} contains an invalid value "${raw}". All rates must be between 0 and 100.`;
        }
      }
    }
    return null;
  };

  const handleSave = async () => {
    const errMsg = validateBeforeSave();
    if (errMsg) {
      toast.error(errMsg);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        defaultRate: Number(Number(draft.defaultRate).toFixed(2)),
        roleRates: mapToPayload(draft.roleRates),
        goMarketCategoryRates: mapToPayload(draft.goMarketCategoryRates),
        goMarketSubCategoryRates: mapToPayload(draft.goMarketSubCategoryRates),
        goMarketSubSubCategoryRates: mapToPayload(draft.goMarketSubSubCategoryRates),
        standardCategoryRates: mapToPayload(draft.standardCategoryRates),
      };

      const res = await editData("/api/commission-config", payload);
      const body = res?.data || res;
      if (body?.success) {
        const nextDraft = makeInitialDraft(body.data);
        setDraft(nextDraft);
        setSavedDraft(nextDraft);
        setSavedSnapshot(serializeDraft(nextDraft));
        setMeta({
          updatedAt: body.data?.updatedAt || new Date().toISOString(),
          updatedBy: body.data?.updatedBy || meta.updatedBy,
        });
        toast.success("Commission configuration saved successfully!");
      } else {
        toast.error(body?.message || "Failed to save commission configuration");
      }
    } catch (err) {
      toast.error(err?.message || "Failed to save commission configuration");
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = () => {
    setDraft(savedDraft);
    toast.success("Unsaved changes discarded");
  };

  const applyBulkGoMarketVisible = () => {
    const parsed = parseValidRate(bulkGmRate);
    if (parsed === undefined || parsed === null) {
      toast.error("Enter a valid rate between 0 and 100");
      return;
    }
    if (!filteredGmItems.length) {
      toast.error("No visible Go Market categories to update");
      return;
    }
    setDraft((prev) => {
      const next = {
        ...prev,
        goMarketCategoryRates: { ...prev.goMarketCategoryRates },
        goMarketSubCategoryRates: { ...prev.goMarketSubCategoryRates },
        goMarketSubSubCategoryRates: { ...prev.goMarketSubSubCategoryRates },
      };
      filteredGmItems.forEach((item) => {
        next[item.mapKey][item._id] = String(parsed);
      });
      return next;
    });
    toast.success(`Applied ${parsed}% to ${filteredGmItems.length} visible Go Market categories`);
  };

  const renderRateInput = (mapKey, id, value, placeholder) => {
    const isCustom = value !== undefined && String(value).trim() !== "";
    const isInvalid = isCustom && parseValidRate(value) === undefined;
    return (
      <div className="cc-rate-cell">
        <div className="cc-rate-wrap">
          <input
            type="number"
            min="0"
            max="100"
            step="0.5"
            className={`cc-rate-input${isCustom ? " is-custom" : ""}${isInvalid ? " is-invalid" : ""}`}
            value={isCustom ? value : ""}
            placeholder={placeholder !== undefined ? String(placeholder) : "Inherit"}
            onChange={(e) => setMapRate(mapKey, id, e.target.value)}
            aria-label={`Commission rate for ${id}`}
          />
          <span className="cc-rate-pct">%</span>
        </div>
        {isCustom && (
          <button
            type="button"
            className="cc-clear-btn"
            title="Clear custom rate (inherit)"
            onClick={() => setMapRate(mapKey, id, "")}
          >
            <MdClose size={14} />
          </button>
        )}
      </div>
    );
  };

  if (!isAdmin) {
    return (
      <div className="dx">
        <style>{PAGE_CSS}</style>
        <div className="cc-denied">
          <MdShield size={44} color="#dc2626" style={{ marginBottom: 12 }} />
          <h2 style={{ margin: "0 0 8px", fontSize: 20, fontWeight: 800, color: "#0f172a" }}>
            Admin Access Required
          </h2>
          <p style={{ margin: 0, fontSize: 13, color: "#64748b", lineHeight: 1.6 }}>
            Commission Configuration is restricted strictly to ADMIN accounts. Sellers, Vice Admins, and Delivery Riders cannot view or edit platform commission rates.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="cc-page dx">
      <style>{PAGE_CSS}</style>

      {/* Hero Header */}
      <div className="cc-hero">
        <div className="cc-hero-row">
          <div>
            <div className="cc-admin-pill">
              <MdShield size={13} /> ADMIN ONLY CONFIGURATION
            </div>
            <h1>Commission Configuration</h1>
            <p>
              Set commission percentages (0%–100%) for all seller role categories, all Go Market categories, and all outside Go Market categories.
              Precedence: <strong>Sub-Sub Category → Sub Category → Category → Seller Role → Global Default</strong>.
            </p>
            {meta.updatedAt && (
              <div className="cc-meta">
                Last updated: {new Date(meta.updatedAt).toLocaleString()}
                {meta.updatedBy?.name ? ` by ${meta.updatedBy.name}` : ""}
              </div>
            )}
          </div>
          <div className="cc-hero-actions">
            <button type="button" className="cc-btn cc-btn-glass" onClick={loadConfig} disabled={loading || saving}>
              <MdRefresh size={15} className={loading ? "cc-spin" : ""} /> Refresh
            </button>
            <button type="button" className="cc-btn cc-btn-white" onClick={handleSave} disabled={saving || loading || !isDirty}>
              <MdSave size={15} /> {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </div>

      {/* Global Default + KPIs */}
      <div className="cc-top-grid">
        <div className="cc-card cc-default-card">
          <label htmlFor="cc-global-default">Global Default Commission (%)</label>
          <div className="cc-default-row">
            <div className="cc-rate-wrap">
              <input
                id="cc-global-default"
                type="number"
                min="0"
                max="100"
                step="0.5"
                className={`cc-rate-input${parseValidRate(draft.defaultRate) === undefined ? " is-invalid" : " is-custom"}`}
                style={{ width: 120, height: 40, fontSize: 15 }}
                value={draft.defaultRate}
                onChange={(e) => setDraft((prev) => ({ ...prev, defaultRate: e.target.value }))}
              />
              <span className="cc-rate-pct">%</span>
            </div>
            <span className="cc-badge cc-badge-default">Fallback Rate</span>
          </div>
          <p className="cc-default-hint">
            Applied automatically whenever no category or role-specific commission is set. Leave any row blank to inherit.
          </p>
        </div>

        <div className="cc-kpis">
          <div className="cc-kpi" style={{ "--kc": "#6366f1" }}>
            <small>Role Categories</small>
            <strong>
              {roleCustomCount} / {catalog.roles.length || 14}
            </strong>
            <span>Custom role rates active</span>
          </div>
          <div className="cc-kpi" style={{ "--kc": "#f97316" }}>
            <small>Go Market Categories</small>
            <strong>
              {gmCustomCount} / {allGoMarketItems.length}
            </strong>
            <span>Across {catalog.goMarketTypes.length || 12} vertical types</span>
          </div>
          <div className="cc-kpi" style={{ "--kc": "#10b981" }}>
            <small>Outside Go Market</small>
            <strong>
              {stdCustomCount} / {catalog.standardCategories.length}
            </strong>
            <span>Main, Sub &amp; 3rd level</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="cc-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "roles"}
          className={`cc-tab${activeTab === "roles" ? " active" : ""}`}
          onClick={() => setActiveTab("roles")}
        >
          <MdAdminPanelSettings size={16} /> Role Categories
          <span className="cc-tab-badge">{catalog.roles.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "gomarket"}
          className={`cc-tab${activeTab === "gomarket" ? " active" : ""}`}
          onClick={() => setActiveTab("gomarket")}
        >
          <MdStorefront size={16} /> Go Market Categories
          <span className="cc-tab-badge">{allGoMarketItems.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "standard"}
          className={`cc-tab${activeTab === "standard" ? " active" : ""}`}
          onClick={() => setActiveTab("standard")}
        >
          <MdCategory size={16} /> Outside Go Market Categories
          <span className="cc-tab-badge">{catalog.standardCategories.length}</span>
        </button>
      </div>

      {loading ? (
        <div className="cc-card" style={{ padding: 48, textAlign: "center", color: "#64748b" }}>
          <MdOutlinePercent size={28} className="cc-spin" style={{ marginBottom: 8, color: "#6366f1" }} />
          <div style={{ fontWeight: 700, fontSize: 13 }}>Loading all roles and categories...</div>
        </div>
      ) : activeTab === "roles" ? (
        <div className="cc-card">
          <div className="cc-bulk">
            <span className="cc-bulk-lbl">
              <MdBolt size={15} /> Bulk Apply to Go Market Roles ({goMarketRoles.length}):
            </span>
            <input
              type="number"
              min="0"
              max="100"
              step="0.5"
              className="cc-bulk-input"
              placeholder="e.g. 12"
              value={bulkRoleRate}
              onChange={(e) => setBulkRoleRate(e.target.value)}
            />
            <button
              type="button"
              className="cc-btn cc-btn-primary"
              style={{ padding: "6px 12px", fontSize: 11.5 }}
              onClick={() => applyBulkToMap("roleRates", goMarketRoles.map((r) => r.role), bulkRoleRate, "Go Market roles")}
            >
              Apply %
            </button>
          </div>

          <div className="cc-section-title">
            <span>Outside Go Market &amp; Platform Roles ({standardRoles.length})</span>
          </div>
          <div className="cc-role-grid">
            {standardRoles.map((item) => {
              const eff = resolveRoleEffective(draft, item.role);
              return (
                <div key={item.role} className={`cc-role-card${eff.isCustom ? " is-custom" : ""}`}>
                  <div className="cc-role-top">
                    <div>
                      <div className="cc-role-name">{item.label}</div>
                      <div className="cc-role-code">{item.role}</div>
                    </div>
                    <span className={`cc-badge ${eff.badgeClass}`}>
                      {eff.isCustom ? `Custom: ${formatRate(eff.rate)}` : `Inherited: ${formatRate(eff.rate)}`}
                    </span>
                  </div>
                  <div className="cc-role-bot">
                    <span style={{ fontSize: 11, color: "#64748b", fontWeight: 600 }}>
                      {eff.isCustom ? "Overrides default" : "Uses global default"}
                    </span>
                    {renderRateInput("roleRates", item.role, draft.roleRates?.[item.role], draft.defaultRate || DEFAULT_RATE)}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="cc-section-title" style={{ marginTop: 22 }}>
            <span>Go Market Role Categories ({goMarketRoles.length})</span>
          </div>
          <div className="cc-role-grid">
            {goMarketRoles.map((item) => {
              const eff = resolveRoleEffective(draft, item.role);
              const color = GO_MARKET_TYPE_COLORS[item.goMarketType] || "#6366f1";
              return (
                <div key={item.role} className={`cc-role-card${eff.isCustom ? " is-custom" : ""}`}>
                  <div className="cc-role-top">
                    <div>
                      <div className="cc-role-name" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ width: 9, height: 9, borderRadius: "50%", background: color, display: "inline-block" }} />
                        {item.label}
                      </div>
                      <div className="cc-role-code">{item.role}</div>
                    </div>
                    <span className={`cc-badge ${eff.badgeClass}`}>
                      {eff.isCustom ? `Custom: ${formatRate(eff.rate)}` : `Inherited: ${formatRate(eff.rate)}`}
                    </span>
                  </div>
                  <div className="cc-role-bot">
                    <span className="cc-badge cc-badge-type" style={{ "--bc": color }}>
                      {formatTypeLabel(item.goMarketType)}
                    </span>
                    {renderRateInput("roleRates", item.role, draft.roleRates?.[item.role], draft.defaultRate || DEFAULT_RATE)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : activeTab === "gomarket" ? (
        <div className="cc-card">
          {/* Type filter pills */}
          <div className="cc-pills">
            <button
              type="button"
              className={`cc-pill${gmTypeFilter === "all" ? " active" : ""}`}
              style={{ "--pc": "#4f46e5" }}
              onClick={() => setGmTypeFilter("all")}
            >
              All <small>({gmTypeCounts.all || 0})</small>
            </button>
            {(catalog.goMarketTypes || []).map((type) => (
              <button
                key={type}
                type="button"
                className={`cc-pill${gmTypeFilter === type ? " active" : ""}`}
                style={{ "--pc": GO_MARKET_TYPE_COLORS[type] || "#4f46e5" }}
                onClick={() => setGmTypeFilter(type)}
              >
                {formatTypeLabel(type)} <small>({gmTypeCounts[type] || 0})</small>
              </button>
            ))}
          </div>

          <div className="cc-toolbar">
            <div className="cc-search">
              <MdSearch />
              <input
                type="text"
                placeholder="Search Go Market category, sub-category, or parent..."
                value={gmSearch}
                onChange={(e) => setGmSearch(e.target.value)}
              />
            </div>
            <select className="cc-select" value={gmLevelFilter} onChange={(e) => setGmLevelFilter(e.target.value)}>
              <option value="all">All Levels</option>
              <option value="1">Categories</option>
              <option value="2">Sub Categories</option>
              <option value="3">Sub-Sub Categories</option>
            </select>
            <button
              type="button"
              className={`cc-toggle-pill${gmCustomOnly ? " on" : ""}`}
              onClick={() => setGmCustomOnly((v) => !v)}
            >
              <MdOutlinePercent size={14} /> Custom Only
            </button>
          </div>

          <div className="cc-bulk">
            <span className="cc-bulk-lbl">
              <MdBolt size={15} /> Bulk Apply to Visible ({filteredGmItems.length}):
            </span>
            <input
              type="number"
              min="0"
              max="100"
              step="0.5"
              className="cc-bulk-input"
              placeholder="e.g. 10"
              value={bulkGmRate}
              onChange={(e) => setBulkGmRate(e.target.value)}
            />
            <button
              type="button"
              className="cc-btn cc-btn-primary"
              style={{ padding: "6px 12px", fontSize: 11.5 }}
              onClick={applyBulkGoMarketVisible}
            >
              Apply to Visible
            </button>
          </div>

          {filteredGmItems.length === 0 ? (
            <div className="cc-empty">
              No Go Market categories match the current filters.
            </div>
          ) : (
            <div className="cc-table-wrap">
              <table className="cc-table">
                <thead>
                  <tr>
                    <th>Category &amp; Hierarchy</th>
                    <th>Go Market Type</th>
                    <th>Level</th>
                    <th>Custom Commission (%)</th>
                    <th>Effective Rate &amp; Source</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredGmItems.map((item) => {
                    const eff = resolveGoMarketEffective(draft, item);
                    const rawVal = draft[item.mapKey]?.[item._id];
                    const typeColor = GO_MARKET_TYPE_COLORS[item.type] || "#6366f1";
                    return (
                      <tr key={`${item.mapKey}-${item._id}`}>
                        <td>
                          <div className="cc-name">{item.name}</div>
                          <div className="cc-crumb">{item.breadcrumb}</div>
                        </td>
                        <td>
                          <span className="cc-badge cc-badge-type" style={{ "--bc": typeColor }}>
                            {formatTypeLabel(item.type)}
                          </span>
                        </td>
                        <td>
                          <span className="cc-badge cc-badge-lvl">{item.levelLabel}</span>
                        </td>
                        <td>
                          {renderRateInput(item.mapKey, item._id, rawVal, eff.isCustom ? undefined : eff.rate)}
                        </td>
                        <td>
                          <span className={`cc-badge ${eff.badgeClass}`}>
                            {formatRate(eff.rate)} · {eff.source}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="cc-card">
          <div className="cc-toolbar">
            <div className="cc-search">
              <MdSearch />
              <input
                type="text"
                placeholder="Search outside Go Market categories or breadcrumb..."
                value={stdSearch}
                onChange={(e) => setStdSearch(e.target.value)}
              />
            </div>
            <select className="cc-select" value={stdLevelFilter} onChange={(e) => setStdLevelFilter(e.target.value)}>
              <option value="all">All Levels</option>
              <option value="1">Main Categories</option>
              <option value="2">Sub Categories</option>
              <option value="3">3rd Level Categories</option>
            </select>
            <button
              type="button"
              className={`cc-toggle-pill${stdCustomOnly ? " on" : ""}`}
              onClick={() => setStdCustomOnly((v) => !v)}
            >
              <MdOutlinePercent size={14} /> Custom Only
            </button>
          </div>

          <div className="cc-bulk">
            <span className="cc-bulk-lbl">
              <MdBolt size={15} /> Bulk Apply to Visible ({filteredStdItems.length}):
            </span>
            <input
              type="number"
              min="0"
              max="100"
              step="0.5"
              className="cc-bulk-input"
              placeholder="e.g. 15"
              value={bulkStdRate}
              onChange={(e) => setBulkStdRate(e.target.value)}
            />
            <button
              type="button"
              className="cc-btn cc-btn-primary"
              style={{ padding: "6px 12px", fontSize: 11.5 }}
              onClick={() =>
                applyBulkToMap(
                  "standardCategoryRates",
                  filteredStdItems.map((c) => c._id),
                  bulkStdRate,
                  "outside Go Market categories"
                )
              }
            >
              Apply to Visible
            </button>
          </div>

          {filteredStdItems.length === 0 ? (
            <div className="cc-empty">
              No outside Go Market categories match the current filters.
            </div>
          ) : (
            <div className="cc-table-wrap">
              <table className="cc-table">
                <thead>
                  <tr>
                    <th>Category &amp; Hierarchy</th>
                    <th>Level</th>
                    <th>Custom Commission (%)</th>
                    <th>Effective Rate &amp; Source</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStdItems.map((item) => {
                    const eff = resolveStandardEffective(draft, item);
                    const rawVal = draft.standardCategoryRates?.[item._id];
                    const levelLabel =
                      item.level === 3 ? "3rd Level" : item.level === 2 ? "Sub Category" : "Main Category";
                    return (
                      <tr key={item._id}>
                        <td>
                          <div className="cc-name">{item.name}</div>
                          <div className="cc-crumb">{item.breadcrumb}</div>
                        </td>
                        <td>
                          <span className="cc-badge cc-badge-lvl">{levelLabel}</span>
                        </td>
                        <td>
                          {renderRateInput("standardCategoryRates", item._id, rawVal, eff.isCustom ? undefined : eff.rate)}
                        </td>
                        <td>
                          <span className={`cc-badge ${eff.badgeClass}`}>
                            {formatRate(eff.rate)} · {eff.source}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Sticky Save Bar */}
      {isDirty && (
        <div className="cc-sticky" role="status">
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 700 }}>
            <span className="cc-sticky-dot" />
            <span>You have unsaved commission changes</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button type="button" className="cc-btn cc-btn-soft" style={{ padding: "7px 12px" }} onClick={handleDiscard} disabled={saving}>
              <MdRestore size={14} /> Discard
            </button>
            <button type="button" className="cc-btn cc-btn-primary" style={{ padding: "7px 14px" }} onClick={handleSave} disabled={saving}>
              <MdSave size={14} /> {saving ? "Saving..." : "Save Configuration"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CommissionConfigPage;
