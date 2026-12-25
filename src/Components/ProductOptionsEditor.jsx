import React from 'react';
import { FiPlus, FiTrash2, FiTag } from 'react-icons/fi';

const asValueRows = (values = []) => (Array.isArray(values) ? values : String(values || '').split(','))
  .map((value, index) => {
    if (value && typeof value === 'object') {
      const label = String(value.label || value.value || value.name || '').trim();
      return { label, value: String(value.value || label).trim(), price: value.price ?? '', oldPrice: value.oldPrice ?? '', isDefault: Boolean(value.isDefault) || index === 0 };
    }
    const label = String(value || '').trim();
    return { label, value: label, price: '', oldPrice: '', isDefault: index === 0 };
  });

const cleanRows = (rows = []) => rows.map((row) => ({
  name: String(row?.name || row?.label || '').trim(),
  label: String(row?.label || row?.name || '').trim(),
  values: asValueRows(row?.values),
}));

export const normalizeProductOptionsForSubmit = (rows = []) =>
  cleanRows(rows).map((row) => ({
    name: row.name,
    label: row.label || row.name,
    values: row.values
      .map((v, index) => ({ label: String(v.label || v.value || '').trim(), value: String(v.value || v.label || '').trim(), price: Math.max(0, Number(v.price) || 0), oldPrice: Math.max(0, Number(v.oldPrice) || 0), isDefault: Boolean(v.isDefault) || index === 0 }))
      .filter((v) => v.label),
  })).filter((row) => row.name && row.values.length > 0);

const PALETTE = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#0ea5e9', '#8b5cf6'];

const OPTION_PRESETS = [
  {
    label: 'Weight (250g / 500g / 1kg)',
    name: 'Weight',
    color: '#059669',
    values: ['250g', '500g', '1kg'],
  },
  {
    label: 'Size (S / M / L / XL)',
    name: 'Size',
    color: '#6366f1',
    values: ['S', 'M', 'L', 'XL'],
  },
  {
    label: 'Pack (1 / 2 / 4)',
    name: 'Pack',
    color: '#f59e0b',
    values: ['Single', 'Pack of 2', 'Pack of 4'],
  },
];

const calcOff = (price, oldPrice) => {
  const p = Number(price);
  const o = Number(oldPrice);
  if (!Number.isFinite(p) || !Number.isFinite(o) || o <= 0 || p <= 0 || p >= o) return 0;
  return Math.round(((o - p) / o) * 100);
};

const CSS = `
@keyframes poeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
@keyframes poeRow { from { opacity: 0; transform: translateX(-6px); } to { opacity: 1; transform: translateX(0); } }

.poe, .poe * { box-sizing: border-box; }
.poe {
  font-family: inherit; max-width: 100%; padding: 12px; border-radius: 6px;
  background: linear-gradient(135deg, #eef2ff 0%, #fdf2f8 50%, #ecfdf5 100%);
  border: 1px solid #e0e7ff; animation: poeIn .3s ease both;
}
.poe-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 10px; }
.poe-title { min-width: 0; flex: 1 1 180px; }
.poe-title h4 { margin: 0; font-size: 13px; font-weight: 800; color: #1e1b4b; display: flex; align-items: center; gap: 6px; }
.poe-title p { margin: 3px 0 0; font-size: 11px; line-height: 1.4; color: #64748b; }

.poe-presets { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-bottom: 10px; }
.poe-preset-lbl { font-size: 10.5px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: .04em; }
.poe-preset {
  border: 1px solid color-mix(in srgb, var(--pc) 38%, #cbd5e1);
  background: #fff; color: var(--pc); font-family: inherit; font-size: 11px; font-weight: 700;
  padding: 3px 8px; border-radius: 4px; cursor: pointer; transition: all .15s ease;
}
.poe-preset:hover { background: var(--pc); color: #fff; border-color: var(--pc); }

.poe-btn {
  border: none; cursor: pointer; font-weight: 700; font-size: 11.5px; border-radius: 4px; font-family: inherit;
  display: inline-flex; align-items: center; justify-content: center; gap: 5px; white-space: nowrap;
  transition: transform .15s ease, filter .15s ease, background .15s ease, color .15s ease;
}
.poe-btn:hover { transform: translateY(-1px); }
.poe-btn:active { transform: scale(.97); }
.poe-add {
  flex-shrink: 0; padding: 7px 12px; color: #fff;
  background: linear-gradient(135deg, var(--accent), #ec4899);
  box-shadow: 0 6px 14px -6px rgba(99,102,241,.55);
}
.poe-add:hover { filter: brightness(1.06); }

.poe-list { display: grid; gap: 10px; }
.poe-card {
  position: relative; background: #fff; border-radius: 5px; padding: 10px 10px 10px 13px;
  border: 1px solid color-mix(in srgb, var(--c) 24%, #e2e8f0);
  animation: poeIn .25s ease both;
  overflow: hidden;
}
.poe-card::before {
  content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 3px;
  background: var(--c);
}

.poe-name-row { display: grid; grid-template-columns: minmax(0,1fr) auto 32px; gap: 8px; align-items: center; margin-bottom: 9px; }
.poe-badge {
  font-size: 10.5px; font-weight: 800; padding: 3px 8px; border-radius: 4px; color: #fff;
  background: var(--c); white-space: nowrap;
}
.poe-values { display: grid; gap: 7px; }
.poe-value-row {
  display: grid; gap: 6px; align-items: center; animation: poeRow .22s ease both;
  grid-template-columns: minmax(0,1.2fr) minmax(0,.75fr) minmax(0,.75fr) auto 32px;
  grid-template-areas: 'label price mrp off del';
}
.poe-value-row .f-label { grid-area: label; }
.poe-value-row .f-price { grid-area: price; }
.poe-value-row .f-mrp { grid-area: mrp; }
.poe-value-row .f-off { grid-area: off; }
.poe-value-row .f-del { grid-area: del; }
.poe-off {
  font-size: 10px; font-weight: 800; padding: 3px 6px; border-radius: 4px;
  background: #dcfce7; color: #15803d; border: 1px solid #86efac; white-space: nowrap;
}

.poe-input {
  width: 100%; min-width: 0; height: 34px; padding: 0 10px; font-size: 12px; font-family: inherit; color: #0f172a;
  background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 4px; outline: none;
  transition: border-color .15s ease, box-shadow .15s ease, background .15s ease;
}
.poe-input::placeholder { color: #94a3b8; }
.poe-input:hover { background: #fff; }
.poe-input:focus { background: #fff; border-color: var(--c); box-shadow: 0 0 0 2px color-mix(in srgb, var(--c) 18%, transparent); }
.poe-input.name { font-weight: 700; font-size: 12.5px; }
.poe-input.price:focus { border-color: #10b981; box-shadow: 0 0 0 2px rgba(16,185,129,.18); }
.poe-input.mrp:focus { border-color: #f59e0b; box-shadow: 0 0 0 2px rgba(245,158,11,.18); }
.poe-input[type=number]::-webkit-outer-spin-button, .poe-input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
.poe-input[type=number] { -moz-appearance: textfield; }

.poe-del {
  width: 32px; height: 32px; min-width: 32px; padding: 0; font-size: 13px; color: #ef4444;
  background: #fff1f2; border: 1px solid #fecdd3;
}
.poe-del:hover { background: #ef4444; color: #fff; border-color: #ef4444; }
.poe-del.small { height: 34px; }

.poe-addval {
  width: 100%; padding: 8px; color: var(--c); font-size: 11.5px;
  background: color-mix(in srgb, var(--c) 6%, #fff); border: 1px dashed color-mix(in srgb, var(--c) 45%, #cbd5e1);
}
.poe-addval:hover { background: color-mix(in srgb, var(--c) 12%, #fff); }

@media (max-width: 560px) {
  .poe { padding: 10px; border-radius: 6px; }
  .poe-add { width: 100%; padding: 8px 12px; }
  .poe-value-row {
    grid-template-columns: minmax(0,1fr) minmax(0,1fr) 32px;
    grid-template-areas: 'label label del' 'price mrp off';
  }
}
`;

const ProductOptionsEditor = ({ value = [], onChange, accent = '#6366f1' }) => {
  const rows = cleanRows(value.length ? value : [{ name: '', label: '', values: [] }]);

  const setRow = (index, patch) => onChange(rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  const setValue = (rowIndex, valueIndex, patch) => setRow(rowIndex, { values: rows[rowIndex].values.map((v, i) => (i === valueIndex ? { ...v, ...patch } : v)) });
  const addValue = (rowIndex) => setRow(rowIndex, { values: [...rows[rowIndex].values, { label: '', value: '', price: '', oldPrice: '', isDefault: rows[rowIndex].values.length === 0 }] });

  const applyPreset = (preset) => {
    const newGroup = {
      name: preset.name,
      label: preset.name,
      values: preset.values.map((lbl, idx) => ({
        label: lbl,
        value: lbl,
        price: '',
        oldPrice: '',
        isDefault: idx === 0,
      })),
    };
    const nonEmpty = rows.filter((r) => r.name || r.values.length > 0);
    onChange([...nonEmpty, newGroup]);
  };

  return (
    <div className="poe" style={{ '--accent': accent }}>
      <style>{CSS}</style>

      <div className="poe-head">
        <div className="poe-title">
          <h4><FiTag style={{ color: '#ec4899' }} /> Product options with prices</h4>
          <p>Example: Weight → 500g ₹500, 1kg ₹950. Customer price updates dynamically.</p>
        </div>
        <button type="button" className="poe-btn poe-add" onClick={() => onChange([...rows, { name: '', label: '', values: [] }])}>
          <FiPlus /> Add option
        </button>
      </div>

      <div className="poe-presets">
        <span className="poe-preset-lbl">Quick presets:</span>
        {OPTION_PRESETS.map((preset) => (
          <button
            key={preset.name}
            type="button"
            className="poe-preset"
            style={{ '--pc': preset.color }}
            onClick={() => applyPreset(preset)}
          >
            + {preset.label}
          </button>
        ))}
      </div>

      <div className="poe-list">
        {rows.map((row, rowIndex) => {
          const color = PALETTE[rowIndex % PALETTE.length];
          return (
            <div key={rowIndex} className="poe-card" style={{ '--c': color }}>
              <div className="poe-name-row">
                <input
                  className="poe-input name"
                  value={row.name}
                  onChange={(e) => setRow(rowIndex, { name: e.target.value, label: e.target.value })}
                  placeholder="Option name e.g. Weight"
                />
                <span className="poe-badge">{row.values.length} {row.values.length === 1 ? 'value' : 'values'}</span>
                <button type="button" className="poe-btn poe-del" title="Remove option" aria-label="Remove option" onClick={() => onChange(rows.filter((_, i) => i !== rowIndex))}>
                  <FiTrash2 />
                </button>
              </div>

              <div className="poe-values">
                {row.values.map((v, valueIndex) => {
                  const off = calcOff(v.price, v.oldPrice);
                  return (
                    <div key={valueIndex} className="poe-value-row">
                      <input className="poe-input f-label" value={v.label} onChange={(e) => setValue(rowIndex, valueIndex, { label: e.target.value, value: e.target.value })} placeholder="500g" />
                      <input className="poe-input price f-price" type="number" inputMode="decimal" value={v.price} onChange={(e) => setValue(rowIndex, valueIndex, { price: e.target.value })} placeholder="Price ₹" />
                      <input className="poe-input mrp f-mrp" type="number" inputMode="decimal" value={v.oldPrice} onChange={(e) => setValue(rowIndex, valueIndex, { oldPrice: e.target.value })} placeholder="MRP ₹" />
                      <span className="f-off">
                        {off > 0 ? <span className="poe-off">{off}% OFF</span> : null}
                      </span>
                      <button type="button" className="poe-btn poe-del small f-del" title="Remove value" aria-label="Remove value" onClick={() => setRow(rowIndex, { values: row.values.filter((_, i) => i !== valueIndex) })}>
                        <FiTrash2 />
                      </button>
                    </div>
                  );
                })}
                <button type="button" className="poe-btn poe-addval" onClick={() => addValue(rowIndex)}>
                  <FiPlus /> Add value and price
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProductOptionsEditor;
