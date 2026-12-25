import React from "react";

const PALETTE = ["#059669", "#6366f1", "#ec4899", "#f59e0b", "#0ea5e9", "#8b5cf6"];

const SPEC_TEMPLATES = [
  {
    id: "general",
    label: "General",
    color: "#4f46e5",
    items: [
      { key: "Brand", value: "" },
      { key: "Material", value: "" },
      { key: "Weight", value: "" },
      { key: "Warranty", value: "" },
    ],
  },
  {
    id: "electronics",
    label: "Electronics",
    color: "#0ea5e9",
    items: [
      { key: "Model", value: "" },
      { key: "Battery", value: "" },
      { key: "Connectivity", value: "" },
      { key: "Warranty", value: "" },
    ],
  },
  {
    id: "fashion",
    label: "Fashion",
    color: "#ec4899",
    items: [
      { key: "Fabric", value: "" },
      { key: "Fit", value: "" },
      { key: "Pattern", value: "" },
      { key: "Wash Care", value: "" },
    ],
  },
  {
    id: "grocery",
    label: "Grocery",
    color: "#059669",
    items: [
      { key: "Shelf Life", value: "" },
      { key: "FSSAI No.", value: "" },
      { key: "Origin", value: "India" },
      { key: "Storage", value: "Store in cool, dry place" },
    ],
  },
];

const CSS = `
@keyframes pseIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
@keyframes pseRow { from { opacity: 0; transform: translateX(-6px); } to { opacity: 1; transform: translateX(0); } }

.pse, .pse * { box-sizing: border-box; }
.pse {
  font-family: inherit; max-width: 100%; margin-bottom: 14px; padding: 12px; border-radius: 6px;
  background: linear-gradient(135deg, #ecfdf5 0%, #eff6ff 55%, #fdf4ff 100%);
  border: 1px solid #d1fae5; animation: pseIn .3s ease both;
}
.pse-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px; }
.pse-head label { font-size: 12.5px; font-weight: 800; color: #064e3b; display: flex; align-items: center; gap: 7px; }
.pse-head label::before { content: ''; width: 8px; height: 8px; border-radius: 50%; background: linear-gradient(135deg, var(--accent), #ec4899); }
.pse-count { font-size: 10.5px; font-weight: 800; padding: 2px 7px; border-radius: 4px; background: #fff; color: var(--accent); border: 1px solid #cbd5e1; }
.pse-hint { margin: 0 0 8px; font-size: 11px; line-height: 1.4; color: #64748b; }

.pse-templates { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-bottom: 10px; }
.pse-tpl-lbl { font-size: 10.5px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: .04em; margin-right: 2px; }
.pse-tpl-btn {
  border: 1px solid color-mix(in srgb, var(--tc) 38%, #cbd5e1);
  background: #fff; color: var(--tc); cursor: pointer; font-family: inherit;
  padding: 3px 9px; font-size: 11px; font-weight: 700; border-radius: 4px;
  transition: all .15s ease;
}
.pse-tpl-btn:hover { background: var(--tc); color: #fff; border-color: var(--tc); transform: translateY(-1px); }

.pse-add {
  border: none; cursor: pointer; flex-shrink: 0; white-space: nowrap; color: #fff; font-family: inherit;
  padding: 6px 12px; font-size: 11.5px; font-weight: 700; border-radius: 4px;
  background: linear-gradient(135deg, var(--accent), #0ea5e9);
  box-shadow: 0 6px 14px -6px rgba(5,150,105,.55);
  transition: transform .15s ease, filter .15s ease;
}
.pse-add:hover { transform: translateY(-1px); filter: brightness(1.06); }
.pse-add:active { transform: scale(.97); }

.pse-row {
  display: grid; grid-template-columns: minmax(0,1fr) minmax(0,1fr) 32px; gap: 6px; align-items: center;
  margin-bottom: 7px; padding: 6px 6px 6px 9px; background: #fff; border-radius: 5px;
  border: 1px solid color-mix(in srgb, var(--c) 22%, #e2e8f0);
  border-left: 3px solid var(--c);
  animation: pseRow .22s ease both;
}
.pse-row:hover { border-color: color-mix(in srgb, var(--c) 55%, #cbd5e1); }

.pse-input {
  width: 100%; min-width: 0; height: 34px; padding: 0 10px; font-size: 12px; font-family: inherit; color: #0f172a;
  background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 4px; outline: none;
  transition: border-color .15s ease, box-shadow .15s ease, background .15s ease;
}
.pse-input::placeholder { color: #94a3b8; }
.pse-input:hover { background: #fff; }
.pse-input:focus { background: #fff; border-color: var(--c); box-shadow: 0 0 0 2px color-mix(in srgb, var(--c) 18%, transparent); }
.pse-input.key { font-weight: 700; }

.pse-del {
  width: 32px; height: 32px; min-width: 32px; padding: 0; cursor: pointer; font-size: 15px; font-weight: 700; line-height: 1; font-family: inherit;
  color: #ef4444; background: #fff1f2; border: 1px solid #fecdd3; border-radius: 4px;
  transition: background .15s ease, color .15s ease;
}
.pse-del:hover { background: #ef4444; color: #fff; border-color: #ef4444; }

@media (max-width: 520px) {
  .pse { padding: 10px; border-radius: 6px; }
  .pse-add { width: 100%; padding: 8px 12px; }
  .pse-row { grid-template-columns: minmax(0,1fr) 32px; grid-template-areas: 'key del' 'val val'; }
  .pse-row .key { grid-area: key; }
  .pse-row .val { grid-area: val; }
  .pse-row .pse-del { grid-area: del; }
}
`;

const ProductSpecsEditor = ({ value = [], onChange, accent = "#059669" }) => {
  const rows = value?.length ? value : [{ key: "", value: "" }];
  const filledCount = rows.filter((r) => String(r?.key || "").trim()).length;

  const updateRow = (index, field, fieldValue) => {
    const next = rows.map((row, i) => (i === index ? { ...row, [field]: fieldValue } : row));
    onChange(next);
  };

  const addRow = () => onChange([...rows, { key: "", value: "" }]);

  const applyTemplate = (tpl) => {
    const nonEmpty = rows.filter((r) => String(r?.key || "").trim() || String(r?.value || "").trim());
    const existingKeys = new Set(nonEmpty.map((r) => String(r.key || "").trim().toLowerCase()));
    const additions = tpl.items.filter((item) => !existingKeys.has(item.key.toLowerCase()));
    if (!additions.length) return;
    onChange([...nonEmpty, ...additions]);
  };

  const removeRow = (index) => {
    const next = rows.filter((_, i) => i !== index);
    onChange(next.length ? next : [{ key: "", value: "" }]);
  };

  return (
    <div className="pse" style={{ "--accent": accent }}>
      <style>{CSS}</style>

      <div className="pse-head">
        <label>
          Specifications
          <span className="pse-count">{filledCount} added</span>
        </label>
        <button type="button" className="pse-add" onClick={addRow}>
          + Add row
        </button>
      </div>
      <p className="pse-hint">
        Add product specs (weight, brand, fabric, shelf life, warranty, etc.) shown on the product page.
      </p>

      <div className="pse-templates">
        <span className="pse-tpl-lbl">Quick fill:</span>
        {SPEC_TEMPLATES.map((tpl) => (
          <button
            key={tpl.id}
            type="button"
            className="pse-tpl-btn"
            style={{ "--tc": tpl.color }}
            onClick={() => applyTemplate(tpl)}
          >
            + {tpl.label}
          </button>
        ))}
      </div>

      {rows.map((row, index) => (
        <div key={index} className="pse-row" style={{ "--c": PALETTE[index % PALETTE.length] }}>
          <input
            className="pse-input key"
            placeholder="Label (e.g. Weight)"
            value={row.key}
            onChange={(e) => updateRow(index, "key", e.target.value)}
          />
          <input
            className="pse-input val"
            placeholder="Value (e.g. 500 g)"
            value={row.value}
            onChange={(e) => updateRow(index, "value", e.target.value)}
          />
          <button
            type="button"
            className="pse-del"
            onClick={() => removeRow(index)}
            aria-label="Remove specification"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
};

export default ProductSpecsEditor;
