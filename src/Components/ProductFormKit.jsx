import React, { useRef, useState } from 'react';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import CircularProgress from '@mui/material/CircularProgress';
import { IoMdClose } from 'react-icons/io';
import {
  FaExclamationCircle, FaCheckCircle, FaStar, FaRegStar, FaGripLinesVertical,
  FaChevronDown, FaChevronLeft, FaChevronRight, FaTag, FaMagic, FaLink, FaBoxes,
} from 'react-icons/fa';
import { deleteImages } from '../utils/api';
import { calcDiscountPercent, calcSellingFromDiscount, isValidImageUrl } from '../utils/goMarketVerticals';
import UploadBox from './UploadBox';
import './productUi.css';

/* ---------- page shell + vibrant hero header ---------- */
export const FormShell = ({
  theme = 'green', accent, accent2, heroGradient,
  badgeIcon, badge, title, subtitle, percent, extra, children,
}) => {
  const vars = {};
  if (accent) vars['--a'] = accent;
  if (accent2) vars['--b'] = accent2;
  if (heroGradient) vars['--pf-hg'] = heroGradient;
  return (
    <section className={`pf-root pf-${theme}`} style={vars}>
      <div className="pf-wrap">
        <header className="pf-hero">
          <div>
            <span className="pf-badge">{badgeIcon}{badge}</span>
            <h1 className="pf-title">{title}</h1>
            <p className="pf-sub">{subtitle}</p>
          </div>
          {percent !== undefined && (
            <div className="pf-prog">
              <div className="pf-prog-top">
                <span>Completion</span>
                <b className={`pf-chip${percent === 100 ? ' done' : ''}`}>
                  {percent === 100 && <FaCheckCircle size={10} />} {percent}%
                </b>
              </div>
              <div className="pf-track"><div className="pf-fill" style={{ width: `${percent}%` }} /></div>
              {extra}
            </div>
          )}
        </header>
        {children}
      </div>
    </section>
  );
};

/* ---------- sticky section jump nav ---------- */
export const SectionNav = ({ sections = [], onJump, activeId }) => {
  if (!sections.length) return null;
  return (
    <nav className="pf-nav" aria-label="Form sections">
      {sections.map((s) => (
        <button
          key={s.id}
          type="button"
          className={`${activeId === s.id ? 'on' : ''}${s.done ? ' is-done' : ''}`}
          onClick={() => onJump?.(s.id)}
        >
          {s.done ? '✓ ' : ''}{s.label}
        </button>
      ))}
    </nav>
  );
};

/* ---------- cards ---------- */
export const Card = ({ id, icon, title, sub, right, error, innerRef, collapsible, open, onToggle, children, className = '' }) => {
  const Head = collapsible ? 'button' : 'div';
  const headProps = collapsible ? { type: 'button', onClick: onToggle, 'aria-expanded': open } : {};
  return (
    <div id={id} ref={innerRef} className={`pf-card${error ? ' pf-card-err' : ''} ${className}`}>
      {title && (
        <Head className={`pf-card-head${collapsible ? ' pf-collapsible' : ''}`} {...headProps}>
          <span className="pf-card-left">
            <span className="pf-ico">{icon}</span>
            <span>
              <span className="pf-card-title">{title}</span>
              {sub && <span className="pf-card-sub">{sub}</span>}
            </span>
          </span>
          <span className="pf-card-right">
            {right}
            {collapsible && <FaChevronDown size={12} className={`pf-chev${open ? ' open' : ''}`} />}
          </span>
        </Head>
      )}
      {(!collapsible || open) && <div className={title ? 'pf-card-body' : ''}>{children}</div>}
    </div>
  );
};

export const ShopBanner = ({ icon, eyebrow, name, address }) => (
  <div className="pf-card pf-banner">
    <div className="pf-banner-ico">{icon}</div>
    <div>
      <div className="pf-eyebrow">{eyebrow}</div>
      <div className="pf-banner-name">{name}</div>
      <div className="pf-banner-addr">{address}</div>
    </div>
  </div>
);

/* ---------- inputs ---------- */
export const Field = ({ label, error, hint, count, limit, innerRef, children, className = '' }) => (
  <div ref={innerRef} className={`pf-field ${className}`}>
    {label && (
      <div className="pf-lrow">
        <label className="pf-label">{label}</label>
        {limit && <span className={`pf-count${count > limit ? ' warn' : ''}`}>{count}/{limit}</span>}
      </div>
    )}
    {children}
    {error && <div className="pf-err"><FaExclamationCircle size={11} /> {error}</div>}
    {hint && !error && <div className="pf-hint">{hint}</div>}
  </div>
);

export const Input = ({ error, className = '', ...p }) => (
  <input className={`pf-input${error ? ' has-err' : ''} ${className}`} {...p} />
);
export const TextArea = ({ error, className = '', ...p }) => (
  <textarea className={`pf-input pf-textarea${error ? ' has-err' : ''} ${className}`} {...p} />
);
export const Pick = ({ error, children, ...p }) => (
  <Select size="small" fullWidth displayEmpty error={!!error} {...p}>{children}</Select>
);

export const Toggle = ({ name, checked, onChange, label, hint }) => (
  <label className="pf-toggle">
    <input type="checkbox" name={name} checked={checked} onChange={onChange} />
    <span className="pf-switch" />
    <span><b>{label}</b>{hint && <em>{hint}</em>}</span>
  </label>
);

/* ---------- quick discount calculator ---------- */
const DISCOUNT_PRESETS = [5, 10, 15, 20, 25, 30, 50];

export const QuickDiscountBar = ({ mrp, selling, onApplySelling, labelPrefix = 'Quick discount' }) => {
  const mrpNum = Number(mrp);
  const sellNum = Number(selling);
  const hasMrp = Number.isFinite(mrpNum) && mrpNum > 0;
  const discPct = calcDiscountPercent(mrp, selling);
  const savings = hasMrp && sellNum > 0 && mrpNum > sellNum ? Math.round(mrpNum - sellNum) : 0;
  const overMrp = hasMrp && sellNum > 0 && sellNum > mrpNum;

  return (
    <div className="pf-qbar">
      <div className="pf-qbar-top">
        <span className="pf-qbar-lbl"><FaTag size={10} /> {labelPrefix}</span>
        {savings > 0 && (
          <span className="pf-stock-pill ok">Customers save ₹{savings.toLocaleString('en-IN')} ({discPct}% OFF)</span>
        )}
        {overMrp && (
          <span className="pf-stock-pill out">Selling price is higher than MRP</span>
        )}
        {!hasMrp && <span style={{ fontSize: 10.5, color: '#94a3b8', fontWeight: 600 }}>Enter MRP first to apply discount</span>}
      </div>
      <div className="pf-qchips">
        {DISCOUNT_PRESETS.map((pct) => {
          const isActive = hasMrp && discPct === pct;
          return (
            <button
              key={pct}
              type="button"
              disabled={!hasMrp}
              className={`pf-qchip${isActive ? ' active' : ''}`}
              onClick={() => {
                const next = calcSellingFromDiscount(mrpNum, pct);
                if (next !== '') onApplySelling?.(next);
              }}
            >
              {pct}% OFF
            </button>
          );
        })}
        <button
          type="button"
          disabled={!hasMrp}
          className="pf-qchip clear"
          onClick={() => onApplySelling?.(hasMrp ? Math.round(mrpNum) : '')}
        >
          No Discount
        </button>
      </div>
    </div>
  );
};

/* ---------- quick stock presets & status pill ---------- */
const STOCK_PRESETS = [0, 10, 25, 50, 100];

export const StockQuickBar = ({ value, onChange }) => {
  const hasVal = value !== '' && value !== null && value !== undefined;
  const num = hasVal ? Math.max(0, Number(value) || 0) : 0;
  const status = !hasVal ? null : num === 0 ? { cls: 'out', lbl: 'Out of stock' } : num <= 5 ? { cls: 'low', lbl: `Low stock (${num})` } : { cls: 'ok', lbl: `In stock (${num})` };

  return (
    <div className="pf-qbar">
      <div className="pf-qbar-top">
        <span className="pf-qbar-lbl"><FaBoxes size={10} /> Quick stock</span>
        {status && <span className={`pf-stock-pill ${status.cls}`}>{status.lbl}</span>}
      </div>
      <div className="pf-qchips">
        {STOCK_PRESETS.map((qty) => (
          <button
            key={qty}
            type="button"
            className={`pf-qchip${qty === 0 ? ' out' : ''}${hasVal && num === qty ? ' active' : ''}`}
            onClick={() => onChange?.(qty)}
          >
            {qty === 0 ? '0 (Out)' : qty}
          </button>
        ))}
        <button type="button" className="pf-qchip" onClick={() => onChange?.(num + 10)}>+10</button>
        <button type="button" className="pf-qchip" disabled={num <= 0} onClick={() => onChange?.(Math.max(0, num - 1))}>−1</button>
      </div>
    </div>
  );
};

/* ---------- auto SEO helper button ---------- */
export const AutoSeoButton = ({ onClick, disabled, label = 'Auto-fill SEO' }) => (
  <button
    type="button"
    className="pf-autoseo-btn"
    disabled={disabled}
    onClick={(e) => { e.stopPropagation(); onClick?.(); }}
    title="Generate title, tags, keywords & SEO description from product details"
  >
    <FaMagic size={10} /> {label}
  </button>
);

/* ---------- SEO block ---------- */
export const SEO_KEYS = ['searchKeywords', 'tags', 'keywords', 'seoDescription', 'attributes'];
export const seoFilled = (form) => SEO_KEYS.filter((k) => form[k]?.trim()).length;

export const SeoFields = ({ form, onChange, ph = {}, descLimit = 160 }) => (
  <>
    <Field label="Search keywords" hint="Words people might search to find this item">
      <Input name="searchKeywords" value={form.searchKeywords} onChange={onChange} placeholder={ph.searchKeywords} />
    </Field>
    <div className="pf-row2" style={{ marginBottom: 14 }}>
      <Field label="Tags"><Input name="tags" value={form.tags} onChange={onChange} placeholder={ph.tags} /></Field>
      <Field label="SEO keywords"><Input name="keywords" value={form.keywords} onChange={onChange} placeholder={ph.keywords} /></Field>
    </div>
    <Field label="SEO description" count={form.seoDescription.length} limit={descLimit}>
      <TextArea name="seoDescription" value={form.seoDescription} onChange={onChange} placeholder={ph.seoDescription} style={{ minHeight: 70 }} />
    </Field>
    <Field label="Attributes" hint="key: value format, one per line">
      <TextArea name="attributes" value={form.attributes} onChange={onChange} placeholder={ph.attributes} style={{ minHeight: 70 }} />
    </Field>
  </>
);

/* ---------- category block ---------- */
export const CategoryFields = ({
  categories, subCategories, subSubCategories, categoryId, subCategoryId, subSubCategoryId,
  onCategory, onSub, onSubSub, error, emptyText, innerRef,
}) => {
  if (!categories.length) return <div className="pf-warn">{emptyText}</div>;
  return (
    <>
      <div className="pf-row2">
        <Field label="Category *" error={error} innerRef={innerRef}>
          <Pick value={categoryId} onChange={(e) => onCategory(e.target.value)} error={error}>
            <MenuItem value="" disabled>Select category</MenuItem>
            {categories.map((c) => <MenuItem key={c._id} value={c._id}>{c.name}</MenuItem>)}
          </Pick>
        </Field>
        <Field label="Sub category">
          <Pick value={subCategoryId} onChange={(e) => onSub(e.target.value)} disabled={!categoryId}>
            <MenuItem value="">Optional</MenuItem>
            {subCategories.map((c) => <MenuItem key={c._id} value={c._id}>{c.name}</MenuItem>)}
          </Pick>
        </Field>
      </div>
      {subSubCategories && subCategories.length > 0 && (
        <div style={{ marginTop: 14 }}>
          <Field label="Sub-sub category">
            <Pick value={subSubCategoryId} onChange={(e) => onSubSub(e.target.value)} disabled={!subCategoryId}>
              <MenuItem value="">Optional</MenuItem>
              {subSubCategories.map((c) => <MenuItem key={c._id} value={c._id}>{c.name}</MenuItem>)}
            </Pick>
          </Field>
        </div>
      )}
    </>
  );
};

/* ---------- photos (drag, arrows, make cover, paste URL) ---------- */
export const PhotoGrid = ({ previews, setPreviews, max, error, onChanged, allowUrl = true }) => {
  const from = useRef(null);
  const [over, setOver] = useState(null);
  const [urlInput, setUrlInput] = useState('');
  const [urlErr, setUrlErr] = useState('');
  const changed = () => onChanged && onChanged();

  const add = (arr) => {
    setPreviews((p) => {
      const next = [...new Set([...p, ...arr])];
      return max ? next.slice(0, max) : next;
    });
    changed();
  };
  const addUrl = () => {
    const clean = urlInput.trim();
    if (!clean) return;
    if (!isValidImageUrl(clean)) {
      setUrlErr('Enter a valid http:// or https:// image URL');
      return;
    }
    if (max && previews.length >= max) {
      setUrlErr(`Maximum ${max} photos allowed`);
      return;
    }
    setUrlErr('');
    add([clean]);
    setUrlInput('');
  };
  const remove = (img, i) =>
    deleteImages(`/api/category/deteleImage?img=${img}`).then(() => {
      setPreviews((p) => p.filter((_, x) => x !== i));
      changed();
    });
  const reorder = (a, b) => {
    if (a === null || b === null || a === b || b < 0) return;
    setPreviews((p) => {
      if (b >= p.length) return p;
      const n = [...p];
      const [m] = n.splice(a, 1);
      n.splice(b, 0, m);
      return n;
    });
    changed();
  };

  return (
    <>
      <div className="pf-photos">
        {previews.map((img, i) => (
          <div
            key={img + i}
            className={`pf-tile${over === i && from.current !== i ? ' over' : ''}`}
            draggable
            onDragStart={() => { from.current = i; }}
            onDragOver={(e) => { e.preventDefault(); if (over !== i) setOver(i); }}
            onDrop={() => { reorder(from.current, i); from.current = null; setOver(null); }}
            onDragEnd={() => { from.current = null; setOver(null); }}
          >
            <button type="button" className="pf-tile-x" onClick={() => remove(img, i)} aria-label="Remove photo">
              <IoMdClose size={13} />
            </button>
            <div className="pf-tile-frame">
              <img src={img} alt="" />
              {i === 0
                ? <span className="pf-cover"><FaStar size={8} /> Cover</span>
                : <button type="button" className="pf-makecover" onClick={() => reorder(i, 0)}><FaRegStar size={9} /> Make cover</button>}
              <span className="pf-grip"><FaGripLinesVertical size={10} /></span>
            </div>
            <div className="pf-arrows">
              <button type="button" disabled={i === 0} onClick={() => reorder(i, i - 1)} aria-label="Move left"><FaChevronLeft size={9} /></button>
              <button type="button" disabled={i === previews.length - 1} onClick={() => reorder(i, i + 1)} aria-label="Move right"><FaChevronRight size={9} /></button>
            </div>
          </div>
        ))}
        {(!max || previews.length < max) && (
          <UploadBox multiple name="images" url="/api/product/uploadImages" setPreviewsFun={add} />
        )}
      </div>

      {allowUrl && (!max || previews.length < max) && (
        <div className="pf-url-add">
          <Input
            type="url"
            value={urlInput}
            onChange={(e) => { setUrlInput(e.target.value); if (urlErr) setUrlErr(''); }}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addUrl(); } }}
            placeholder="Or paste an image URL (https://…)"
          />
          <button type="button" className="pf-url-btn" onClick={addUrl}><FaLink size={10} /> Add URL</button>
        </div>
      )}
      {urlErr && <div className="pf-err" style={{ marginTop: 6 }}><FaExclamationCircle size={11} /> {urlErr}</div>}
      {error && <div className="pf-err" style={{ marginTop: 10 }}><FaExclamationCircle size={11} /> {error}</div>}
    </>
  );
};

/* ---------- live preview ---------- */
export const PreviewCard = ({
  image, fallbackIcon, title, tag, tagTone, desc, price, strike, unit,
  footer, footerOk, checklist, discountPercent, featured, categoryName, onChecklistClick,
}) => (
  <aside className="pf-aside">
    <div className="pf-card pf-prev">
      <div className="pf-prev-eyebrow">Live storefront preview</div>
      <div className="pf-prev-media">
        <div className="pf-prev-img" style={image ? { backgroundImage: `url("${image}")` } : undefined}>
          {!image && fallbackIcon}
          {discountPercent > 0 && <span className="pf-prev-disc">{discountPercent}% OFF</span>}
          {featured && <span className="pf-prev-feat"><FaStar size={9} /> Featured</span>}
        </div>
        <div className="pf-prev-body">
          {categoryName && <span className="pf-prev-cat">{categoryName}</span>}
          <div className="pf-prev-name">{title}{tag && <span className={`pf-tag ${tagTone || ''}`}>{tag}</span>}</div>
          <div className="pf-prev-desc">{desc}</div>
          <div className="pf-prev-price">
            <b>{price}</b>{strike && <s>{strike}</s>}{unit && <i>{unit}</i>}
          </div>
          {footer && <div className={`pf-prev-foot ${footerOk ? 'ok' : 'bad'}`}>{footer}</div>}
        </div>
      </div>
      <ul className="pf-check">
        {checklist.map((c, i) => (
          <li key={i} className={c.done ? 'done' : ''}>
            {onChecklistClick && c.key ? (
              <button type="button" onClick={() => onChecklistClick(c.key)}>
                <FaCheckCircle size={13} /> {c.label}
              </button>
            ) : (
              <><FaCheckCircle size={13} /> {c.label}</>
            )}
          </li>
        ))}
      </ul>
    </div>
  </aside>
);

/* ---------- sticky action bar (put INSIDE the <form>) ---------- */
export const ActionBar = ({ percent, saving, saved, label, icon, onCancel, cancelIcon }) => (
  <div className="pf-bar">
    <div className="pf-bar-prog">
      <span>{percent}% complete</span>
      <div className="pf-track"><div className="pf-fill" style={{ width: `${percent}%` }} /></div>
    </div>
    {onCancel && (
      <button type="button" className="pf-btn-ghost" onClick={onCancel}>{cancelIcon}<span>Cancel</span></button>
    )}
    <button type="submit" disabled={saving} className={`pf-btn${saved ? ' saved' : ''}`}>
      {saving ? <CircularProgress size={18} sx={{ color: '#fff' }} /> : saved ? <><FaCheckCircle size={14} /> Saved</> : <>{icon} {label}</>}
    </button>
  </div>
);

/* ---------- loading / empty ---------- */
export const FormSkeleton = () => (
  <div>
    <div className="pf-skel" /><div className="pf-skel" /><div className="pf-skel" style={{ height: 190 }} />
  </div>
);

export const EmptyState = ({ icon, title, text }) => (
  <div className="pf-card pf-empty">{icon}<h3>{title}</h3><p>{text}</p></div>
);
