import React, { useRef, useState } from 'react';
import Chip from '@mui/material/Chip';
import { IoMdClose } from 'react-icons/io';
import {
  FaCheckCircle, FaStar, FaRegStar, FaGripLinesVertical,
  FaChevronLeft, FaChevronRight, FaLink, FaExclamationCircle, FaBoxOpen,
} from 'react-icons/fa';
import { isValidImageUrl } from '../../utils/goMarketVerticals';
import UploadBox from '../../Components/UploadBox';

export const C = {
  basic: '#FF6B2B',
  seo: '#8B5CF6',
  category: '#3B82F6',
  price: '#10B981',
  variants: '#F59E0B',
  colour: '#EC4899',
  specs: '#14B8A6',
  options: '#6366F1',
  cover: '#7C3AED',
  images: '#F43F5E',
  banner: '#06B6D4',
};

export const SECTIONS = [
  { id: 'basic', label: 'Basic', color: C.basic },
  { id: 'seo', label: 'SEO', color: C.seo },
  { id: 'category', label: 'Category', color: C.category },
  { id: 'price', label: 'Price', color: C.price },
  { id: 'variants', label: 'Variants', color: C.variants },
  { id: 'colour', label: 'Colours', color: C.colour },
  { id: 'specs', label: 'Specs', color: C.specs },
  { id: 'options', label: 'Options', color: C.options },
  { id: 'cover', label: 'Cover', color: C.cover },
  { id: 'images', label: 'Photos', color: C.images },
  { id: 'banner', label: 'Banner', color: C.banner },
];

export const MARKETPLACE_FORM_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap');
.ep, .ep * { box-sizing: border-box; font-family: 'Outfit', system-ui, sans-serif; }
.ep { font-size: 12.5px; color: #1E293B; min-height: 100%; padding-bottom: 12px;
  background: linear-gradient(135deg, #FFF7F0 0%, #F5F3FF 40%, #ECFEFF 75%, #FFF1F5 100%); background-size: 300% 300%; animation: ep-bg 20s ease infinite; }
@keyframes ep-bg { 0%,100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
@keyframes ep-up { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
@keyframes ep-pop { from { opacity: 0; transform: scale(.88); } to { opacity: 1; transform: scale(1); } }
@keyframes ep-spin { to { transform: rotate(360deg); } }
@keyframes ep-shine { to { background-position: 200% center; } }
@keyframes ep-pulse { 0%,100% { box-shadow: 0 0 0 0 rgba(245,158,11,.5); } 50% { box-shadow: 0 0 0 6px rgba(245,158,11,0); } }

.ep-head { position: sticky; top: 0; z-index: 12; padding: 12px 16px 10px;
  background: rgba(255,255,255,.94); backdrop-filter: blur(10px); border-bottom: 1px solid #E2E8F0;
  transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease; will-change: transform; }
.ep-hero-bar {
  border-radius: 5px; padding: 14px 18px; color: #fff; margin-bottom: 10px;
  background: linear-gradient(120deg, #4f46e5 0%, #7c3aed 38%, #ec4899 72%, #f97316 100%);
  background-size: 220% 220%; animation: ep-bg 16s ease infinite;
  display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap;
  box-shadow: 0 10px 24px -16px rgba(79,70,229,.55);
}
.ep-hero-badge {
  display: inline-flex; align-items: center; gap: 5px; padding: 2.5px 9px; border-radius: 6px;
  font-size: 10px; font-weight: 800; letter-spacing: .04em; text-transform: uppercase;
  background: rgba(255,255,255,.2); border: 1px solid rgba(255,255,255,.32); margin-bottom: 5px;
}
.ep-title { font-size: 19px; font-weight: 800; letter-spacing: -.015em; margin: 0; color: #fff; }
.ep-sub { font-size: 11.5px; color: rgba(255,255,255,.9); margin: 2px 0 0; }
.ep-prog { min-width: 195px; background: rgba(255,255,255,.16); border: 1px solid rgba(255,255,255,.28); border-radius: 4px; padding: 8px 11px; }
.ep-prog-top { display: flex; justify-content: space-between; font-size: 11px; font-weight: 700; margin-bottom: 5px; color: #fff; }
.ep-track { height: 6px; border-radius: 99px; background: rgba(255,255,255,.28); overflow: hidden; }
.ep-fill { height: 100%; border-radius: 99px; background: linear-gradient(90deg, #34d399, #fde047, #fff); transition: width .5s cubic-bezier(.2,.8,.2,1); }
.ep-nav { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 2px; scrollbar-width: none; }
.ep-nav::-webkit-scrollbar { display: none; }
.ep-pill { --c: #FF6B2B; flex-shrink: 0; border: 1px solid color-mix(in srgb, var(--c) 32%, white); background: color-mix(in srgb, var(--c) 9%, white);
  color: var(--c); font-size: 11px; font-weight: 700; padding: 4.5px 11px; border-radius: 6px; cursor: pointer; transition: transform .18s, background .18s, color .18s; }
.ep-pill:hover { background: var(--c); color: #fff; transform: translateY(-1px); }

.ep-draft {
  max-width: 1320px; margin: 12px auto 0; padding: 10px 14px; border-radius: 5px;
  display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
  background: #fffbeb; border: 1px solid #fde68a; color: #92400e; font-size: 12px; font-weight: 600;
}
.ep-draft-btns { display: flex; gap: 7px; }
.ep-draft-btn {
  padding: 5px 11px; border-radius: 6px; font-size: 11.5px; font-weight: 700; cursor: pointer;
  border: 1px solid #fcd34d; background: #fff; color: #92400e;
}
.ep-draft-btn.danger { color: #b91c1c; border-color: #fecaca; }

.ep-layout {
  display: grid; grid-template-columns: minmax(0, 1fr) 310px; gap: 18px;
  max-width: 1320px; margin: 0 auto; padding: 14px 16px 0; align-items: start;
}
.ep-body { min-width: 0; }
.ep-aside { position: sticky; top: 132px; }

.ep-sec { --c: #FF6B2B; scroll-margin-top: 138px; background: rgba(255,255,255,.95); border: 1px solid #E2E8F0; border-radius: 5px; margin-bottom: 14px; overflow: hidden;
  box-shadow: inset 0 3px 0 var(--c), 0 4px 16px rgba(15,23,42,.05); animation: ep-up .45s cubic-bezier(.2,.8,.2,1) both; transition: box-shadow .25s; }
.ep-sec:hover { box-shadow: inset 0 3px 0 var(--c), 0 10px 24px rgba(15,23,42,.09); }
.ep-sec-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 13px 16px 11px; }
.ep-sec-head-l { display: flex; align-items: center; gap: 10px; min-width: 0; }
.ep-chip { width: 32px; height: 32px; border-radius: 6px; display: grid; place-items: center; font-size: 16px; color: var(--c);
  background: color-mix(in srgb, var(--c) 14%, white); flex-shrink: 0; }
.ep-sec-title { font-size: 13.5px; font-weight: 700; }
.ep-sec-sub { font-size: 11px; color: #64748B; }
.ep-sec-body { padding: 0 16px 16px; }

.ep-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px 14px; }
.ep-col { display: flex; flex-direction: column; gap: 12px; }
.ep-label { display: block; margin-bottom: 5px; font-size: 11px; font-weight: 700; color: #475569; }
.ep input:not([type=color]):not([type=file]):not(.MuiSelect-nativeInput), .ep textarea {
  width: 100%; border: 1px solid #CBD5E1; background: #fff; border-radius: 6px; font-size: 12.5px; color: #0F172A; outline: none;
  transition: border-color .2s, box-shadow .2s; }
.ep input:not([type=color]):not([type=file]):not(.MuiSelect-nativeInput) { height: 38px; padding: 0 11px; }
.ep textarea { padding: 9px 11px; resize: vertical; line-height: 1.5; }
.ep input::placeholder, .ep textarea::placeholder { color: #94A3B8; }
.ep-sec input:focus:not([type=color]), .ep-sec textarea:focus { border-color: var(--c); box-shadow: 0 0 0 3px color-mix(in srgb, var(--c) 16%, transparent); }
.ep input[readonly] { background: #F8FAFC; color: #64748B; cursor: not-allowed; }
.ep .MuiSelect-select, .ep .MuiMenuItem-root { font-size: 12.5px !important; }
.ep .MuiOutlinedInput-root { border-radius: 6px; background: #fff; }

.ep-card { display: flex; flex-direction: column; gap: 10px; padding: 11px; margin-bottom: 10px; border-radius: 4px; animation: ep-pop .25s ease both;
  background: color-mix(in srgb, var(--c) 5%, white); border: 1px solid color-mix(in srgb, var(--c) 20%, white); }
.ep-row3 { display: grid; grid-template-columns: 1fr 1fr auto; gap: 10px; align-items: end; }
.ep-add { align-self: flex-start; display: inline-flex; align-items: center; gap: 6px; padding: 7px 14px; border-radius: 6px; font-size: 12px; font-weight: 700; cursor: pointer;
  color: var(--c); background: color-mix(in srgb, var(--c) 8%, white); border: 1px dashed var(--c); transition: background .2s; }
.ep-add:hover { background: color-mix(in srgb, var(--c) 16%, white); }
.ep-del { width: 34px; height: 34px; border: 0; border-radius: 6px; display: grid; place-items: center; background: #FEE2E2; color: #DC2626; cursor: pointer; }
.ep-del:disabled { opacity: .4; cursor: not-allowed; }

.ep-imgs { display: grid; grid-template-columns: repeat(auto-fill, minmax(108px, 1fr)); gap: 11px; }
.ep-tile { position: relative; cursor: grab; animation: ep-pop .3s ease both; transition: transform .2s; }
.ep-tile.over { transform: scale(1.05); }
.ep-tile-frame { position: relative; height: 108px; border-radius: 4px; overflow: hidden; border: 2px solid color-mix(in srgb, var(--c) 25%, white); background: #F8FAFC; }
.ep-tile:hover .ep-tile-frame { border-color: var(--c); box-shadow: 0 8px 18px rgba(0,0,0,.12); }
.ep-tile-frame img { width: 100%; height: 100%; object-fit: cover; display: block; }
.ep-x { position: absolute; top: -6px; right: -6px; z-index: 4; width: 20px; height: 20px; border-radius: 50%; border: 2px solid #fff; background: #DC2626; color: #fff;
  display: grid; place-items: center; cursor: pointer; }
.ep-cover-badge {
  position: absolute; left: 5px; bottom: 5px; display: inline-flex; align-items: center; gap: 3px;
  padding: 2px 6px; border-radius: 5px; font-size: 9px; font-weight: 800; color: #fff;
  background: linear-gradient(90deg, #7c3aed, #ec4899);
}
.ep-makecover {
  position: absolute; left: 5px; right: 5px; bottom: 5px; padding: 2.5px 0; border: 0; border-radius: 5px;
  font-size: 9.5px; font-weight: 700; color: #fff; background: rgba(15,23,42,.72); cursor: pointer;
  opacity: 0; transition: opacity .18s;
}
.ep-tile:hover .ep-makecover { opacity: 1; }
.ep-grip {
  position: absolute; top: 5px; left: 5px; width: 18px; height: 18px; border-radius: 4px;
  display: grid; place-items: center; background: rgba(255,255,255,.88); color: #64748b; opacity: 0; transition: opacity .18s;
}
.ep-tile:hover .ep-grip { opacity: 1; }
.ep-arrows { display: none; justify-content: center; gap: 5px; margin-top: 4px; }
.ep-arrows button { width: 24px; height: 20px; display: grid; place-items: center; border: 1px solid #cbd5e1; border-radius: 4px; background: #fff; color: #475569; cursor: pointer; }
.ep-arrows button:disabled { opacity: .35; }
.ep-up { position: relative; height: 80px; border-radius: 6px; border: 1px dashed #CBD5E1; background: #F8FAFC; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px;
  color: #64748B; font-size: 10px; font-weight: 600; cursor: pointer; }
.ep-up:hover { border-color: var(--c); background: color-mix(in srgb, var(--c) 8%, white); color: var(--c); }
.ep-up input { position: absolute; inset: 0; opacity: 0; cursor: pointer; width: 100% !important; height: 100% !important; }

/* Inline URL adder */
.ep-url-add { display: flex; gap: 7px; margin-top: 11px; padding-top: 11px; border-top: 1px dashed #E2E8F0; align-items: center; flex-wrap: wrap; }
.ep-url-add input { flex: 1; min-width: 180px; height: 34px !important; font-size: 12px !important; }
.ep-url-btn {
  height: 34px; padding: 0 12px; border-radius: 6px; font-size: 11.5px; font-weight: 700; cursor: pointer;
  border: 1px solid color-mix(in srgb, var(--c, #7c3aed) 40%, #cbd5e1);
  background: color-mix(in srgb, var(--c, #7c3aed) 10%, white); color: var(--c, #6d28d9);
  display: inline-flex; align-items: center; gap: 5px;
}
.ep-url-btn:hover { background: var(--c, #7c3aed); color: #fff; }
.ep-url-err { display: flex; align-items: center; gap: 5px; font-size: 11px; font-weight: 600; color: #dc2626; margin-top: 5px; }

/* Quick bars (shared look with ProductFormKit) */
.ep .pf-qbar {
  margin-top: 12px; padding: 10px 12px; border-radius: 4px;
  background: linear-gradient(90deg, #ecfdf5, #f8fafc); border: 1px solid #d1fae5;
}
.ep .pf-qbar-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; margin-bottom: 7px; }
.ep .pf-qbar-lbl { font-size: 10.5px; font-weight: 800; color: #475569; text-transform: uppercase; letter-spacing: .04em; display: inline-flex; align-items: center; gap: 5px; }
.ep .pf-qchips { display: flex; flex-wrap: wrap; gap: 6px; }
.ep .pf-qchip {
  padding: 4px 10px; border-radius: 6px; font: inherit; font-size: 11px; font-weight: 700; cursor: pointer;
  border: 1px solid #cbd5e1; background: #fff; color: #334155; transition: all .15s;
}
.ep .pf-qchip:hover:not(:disabled) { border-color: #10b981; color: #059669; }
.ep .pf-qchip.active { background: #10b981; border-color: #10b981; color: #fff; }
.ep .pf-qchip.clear { color: #b91c1c; border-color: #fecaca; background: #fef2f2; }
.ep .pf-qchip.out { color: #b91c1c; border-color: #fca5a5; background: #fef2f2; }
.ep .pf-qchip.out.active { background: #dc2626; border-color: #dc2626; color: #fff; }
.ep .pf-qchip:disabled { opacity: .45; cursor: not-allowed; }
.ep .pf-stock-pill { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 6px; font-size: 10.5px; font-weight: 800; }
.ep .pf-stock-pill.ok { background: #dcfce7; color: #166534; }
.ep .pf-stock-pill.low { background: #fef3c7; color: #92400e; }
.ep .pf-stock-pill.out { background: #fee2e2; color: #991b1b; }
.ep .pf-autoseo-btn {
  display: inline-flex; align-items: center; gap: 5px; padding: 5px 11px; border: 0; border-radius: 6px;
  font: inherit; font-size: 11px; font-weight: 800; color: #fff; cursor: pointer;
  background: linear-gradient(120deg, #7c3aed, #ec4899, #0ea5e9); background-size: 180% 100%;
  box-shadow: 0 6px 14px -6px rgba(124,58,237,.55);
}
.ep .pf-autoseo-btn:disabled { opacity: .5; cursor: not-allowed; }

/* Sticky live preview card */
.ep-prev {
  background: #fff; border: 1px solid #E2E8F0; border-top: 3px solid #7c3aed; border-radius: 5px;
  padding: 14px; box-shadow: 0 6px 20px rgba(15,23,42,.06);
}
.ep-prev-lbl { font-size: 10.5px; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: .04em; margin-bottom: 10px; }
.ep-prev-card { border: 1px solid #e2e8f0; border-radius: 5px; overflow: hidden; background: #fff; margin-bottom: 12px; }
.ep-prev-img {
  position: relative; height: 175px; background: linear-gradient(135deg, #ede9fe, #e0f2fe);
  background-size: cover; background-position: center; display: grid; place-items: center; color: #8b5cf6; font-size: 40px;
}
.ep-prev-disc { position: absolute; top: 8px; left: 8px; padding: 3px 8px; border-radius: 5px; font-size: 10px; font-weight: 800; background: #dc2626; color: #fff; }
.ep-prev-feat { position: absolute; top: 8px; right: 8px; padding: 3px 8px; border-radius: 5px; font-size: 10px; font-weight: 800; background: #f59e0b; color: #fff; display: inline-flex; align-items: center; gap: 3px; }
.ep-prev-body { padding: 11px 12px; }
.ep-prev-crumb { font-size: 10px; font-weight: 700; color: #7c3aed; margin-bottom: 4px; display: flex; flex-wrap: wrap; gap: 5px; }
.ep-prev-name { font-size: 14px; font-weight: 700; color: #0f172a; line-height: 1.3; margin-bottom: 4px; overflow-wrap: anywhere; }
.ep-prev-desc { font-size: 11.5px; color: #64748b; line-height: 1.45; margin-bottom: 9px; min-height: 32px; }
.ep-prev-price { display: flex; align-items: baseline; flex-wrap: wrap; gap: 7px; margin-bottom: 7px; }
.ep-prev-price b { font-size: 18px; font-weight: 800; color: #0f172a; }
.ep-prev-price s { font-size: 12px; color: #94a3b8; }
.ep-prev-meta { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 8px; }
.ep-prev-chip { padding: 2px 7px; border-radius: 5px; font-size: 10px; font-weight: 700; background: #f1f5f9; color: #334155; }
.ep-prev-stock { font-size: 11px; font-weight: 800; }
.ep-prev-stock.ok { color: #15803d; } .ep-prev-stock.low { color: #b45309; } .ep-prev-stock.out { color: #dc2626; }
.ep-check { list-style: none; padding: 0; margin: 0; display: grid; gap: 6px; }
.ep-check li button {
  all: unset; display: flex; align-items: center; gap: 7px; width: 100%; font-size: 11.5px; color: #94a3b8; cursor: pointer;
}
.ep-check li.done button { color: #334155; font-weight: 600; }
.ep-check li.done svg { color: #10b981; }
.ep-check li button:hover { color: #4f46e5; }

.ep-bar { position: sticky; bottom: 0; z-index: 12; display: flex; align-items: center; gap: 10px; padding: 11px 16px calc(11px + env(safe-area-inset-bottom));
  background: rgba(255,255,255,.94); backdrop-filter: blur(10px); border-top: 1px solid #E2E8F0; margin-top: 10px; }
.ep-dirty { display: none; align-items: center; gap: 6px; font-size: 11px; font-weight: 700; color: #B45309; }
.ep-dirty i { width: 7px; height: 7px; border-radius: 50%; background: #F59E0B; animation: ep-pulse 1.6s ease infinite; }
.ep-discard {
  height: 42px; padding: 0 14px; border-radius: 6px; font-size: 12px; font-weight: 700; cursor: pointer;
  border: 1px solid #fecaca; background: #fff; color: #b91c1c;
}
.ep-discard:hover { background: #fef2f2; }
.ep-submit { flex: 1; height: 42px; border: 0; border-radius: 6px; cursor: pointer; color: #fff; font-size: 13.5px; font-weight: 700;
  display: flex; align-items: center; justify-content: center; gap: 9px;
  background-image: linear-gradient(135deg, #4f46e5, #ec4899, #f97316, #4f46e5); background-size: 250% auto;
  box-shadow: 0 8px 20px -6px rgba(79,70,229,.42); transition: transform .2s, background-position .5s; }
.ep-submit:hover:not(:disabled) { background-position: right center; transform: translateY(-1px); }
.ep-submit:disabled { opacity: .7; cursor: not-allowed; }
.ep-spinner { width: 16px; height: 16px; border: 2px solid rgba(255,255,255,.5); border-top-color: #fff; border-radius: 50%; animation: ep-spin .7s linear infinite; }
.ep-banner-box { background: color-mix(in srgb, var(--c) 6%, white); border: 1px solid color-mix(in srgb, var(--c) 22%, white); border-radius: 5px; padding: 14px; }
.ep-disc { display: inline-flex; align-items: center; margin-top: 10px; padding: 4px 10px; border-radius: 6px; font-size: 11.5px; font-weight: 700; color: #15803D; background: #DCFCE7; }

@media (min-width: 641px) { .ep-dirty.on { display: flex; } }
@media (max-width: 1080px) {
  .ep-layout { grid-template-columns: 1fr; }
  .ep-aside { position: static; }
}
@media (max-width: 640px) {
  .ep-head { padding: 8px 10px 7px; }
  .ep-hero-bar { padding: 11px 12px; gap: 8px; border-radius: 5px; }
  .ep-title { font-size: 16px; }
  .ep-sub { font-size: 11px; }
  .ep-prog { min-width: 100%; padding: 7px 10px; }
  .ep-layout { padding: 10px 10px 80px; gap: 12px; }
  .ep-sec { scroll-margin-top: 88px; margin-bottom: 11px; }
  .ep-sec-head { padding: 11px 12px 9px; flex-wrap: wrap; gap: 8px; }
  .ep-sec-body { padding: 0 12px 12px; }
  .ep-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .ep-imgs { grid-template-columns: repeat(auto-fill, minmax(90px, 1fr)); gap: 8px; }
  .ep-tile-frame { height: 90px; }
  .ep-row3 { grid-template-columns: 1fr; }
  .ep-row3 .ep-del { width: 100%; }
  .ep-arrows { display: flex; }
  .ep-makecover { opacity: 1; }
  .ep-bar { position: sticky; bottom: 0; padding: 9px 11px calc(9px + env(safe-area-inset-bottom)); gap: 8px; }
  .ep-submit { height: 40px; font-size: 13px; }
  .ep-discard { height: 40px; padding: 0 11px; font-size: 11.5px; }
  .ep .pf-qchips { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; padding-bottom: 2px; }
  .ep .pf-qchips::-webkit-scrollbar { display: none; }
  .ep .pf-qchip { flex-shrink: 0; white-space: nowrap; }
}
@media (max-width: 500px) {
  .ep-grid { grid-template-columns: 1fr; }
  .ep-url-add { flex-direction: column; align-items: stretch; }
  .ep-url-add input { min-width: 0; width: 100%; }
  .ep-url-btn { justify-content: center; width: 100%; }
}
@media (prefers-reduced-motion: reduce) { .ep, .ep * { animation: none !important; transition: none !important; } }
`;

export const Section = ({ id, color, icon, title, sub, right, delay = 0, children }) => (
  <div id={`ep-${id}`} className="ep-sec" style={{ '--c': color, animationDelay: `${delay}ms` }}>
    <div className="ep-sec-head">
      <div className="ep-sec-head-l">
        <div className="ep-chip">{icon}</div>
        <div><div className="ep-sec-title">{title}</div>{sub && <div className="ep-sec-sub">{sub}</div>}</div>
      </div>
      {right && <div>{right}</div>}
    </div>
    <div className="ep-sec-body">{children}</div>
  </div>
);

export const Fld = ({ label, children }) => (
  <div><label className="ep-label">{label}</label>{children}</div>
);

export const chips = (selected) => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
    {selected.map((v) => <Chip key={v} label={v} size="small" style={{ height: 20, fontSize: 11, borderRadius: 5 }} />)}
  </div>
);

export const csvToList = (s) => (s ? s.split(',').map((x) => x.trim()).filter(Boolean) : []);

/**
 * Upgraded Marketplace Gallery Image Manager:
 * drag-to-reorder, Make Cover (moves to coverImage or index 0), arrows on mobile,
 * delete image, UploadBox, and paste Image URL input.
 */
export const GalleryImageManager = ({
  list, setList, onRemove, onMakeCover, uploadUrl, uploadName = 'images', color = C.images, allowUrl = true,
}) => {
  const fromRef = useRef(null);
  const [over, setOver] = useState(null);
  const [urlInput, setUrlInput] = useState('');
  const [urlErr, setUrlErr] = useState('');

  const reorder = (a, b) => {
    if (a === null || b === null || a === b || b < 0 || b >= list.length) return;
    setList((prev) => {
      const next = [...prev];
      const [item] = next.splice(a, 1);
      next.splice(b, 0, item);
      return next;
    });
  };

  const addUrl = () => {
    const clean = urlInput.trim();
    if (!clean) return;
    if (!isValidImageUrl(clean)) {
      setUrlErr('Enter a valid http:// or https:// image URL');
      return;
    }
    setUrlErr('');
    setList((prev) => (prev.includes(clean) ? prev : [...prev, clean]));
    setUrlInput('');
  };

  return (
    <div style={{ '--c': color }}>
      <div className="ep-imgs">
        {list.map((image, index) => (
          <div
            className={`ep-tile${over === index && fromRef.current !== index ? ' over' : ''}`}
            key={image + index}
            draggable
            onDragStart={() => { fromRef.current = index; }}
            onDragOver={(e) => { e.preventDefault(); if (over !== index) setOver(index); }}
            onDrop={() => { reorder(fromRef.current, index); fromRef.current = null; setOver(null); }}
            onDragEnd={() => { fromRef.current = null; setOver(null); }}
          >
            <span className="ep-x" onClick={() => onRemove(image, index)}><IoMdClose size={12} /></span>
            <div className="ep-tile-frame">
              <img src={image} alt="" />
              <span className="ep-grip"><FaGripLinesVertical size={9} /></span>
              {index === 0 ? (
                <span className="ep-cover-badge"><FaStar size={8} /> MAIN</span>
              ) : (
                <button
                  type="button"
                  className="ep-makecover"
                  onClick={() => { reorder(index, 0); onMakeCover?.(image); }}
                >
                  <FaRegStar size={8} /> Make Cover
                </button>
              )}
            </div>
            <div className="ep-arrows">
              <button type="button" disabled={index === 0} onClick={() => reorder(index, index - 1)} aria-label="Move left"><FaChevronLeft size={9} /></button>
              <button type="button" disabled={index === list.length - 1} onClick={() => reorder(index, index + 1)} aria-label="Move right"><FaChevronRight size={9} /></button>
            </div>
          </div>
        ))}
        <UploadBox
          multiple={true}
          name={uploadName}
          url={uploadUrl}
          setPreviewsFun={(arr) => setList((p) => [...p, ...arr])}
        />
      </div>

      {allowUrl && (
        <>
          <div className="ep-url-add">
            <input
              type="url"
              value={urlInput}
              onChange={(e) => { setUrlInput(e.target.value); if (urlErr) setUrlErr(''); }}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addUrl(); } }}
              placeholder="Or paste an image URL (https://…)"
            />
            <button type="button" className="ep-url-btn" onClick={addUrl}><FaLink size={10} /> Add URL</button>
          </div>
          {urlErr && <div className="ep-url-err"><FaExclamationCircle size={11} /> {urlErr}</div>}
        </>
      )}
    </div>
  );
};

/** Sticky Live Storefront Preview Card for Standard Marketplace Add / Edit */
export const MarketplacePreviewCard = ({
  coverImage, previews = [], formFields, isGoMarketSeller, categoryName, checklist = [], onJump,
}) => {
  const f = formFields || {};
  const img = coverImage || previews[0] || '';
  const priceNum = Number(isGoMarketSeller ? (f.oldPrice || f.price) : f.price);
  const mrpNum = Number(isGoMarketSeller ? f.price : f.oldPrice);
  const showStrike = mrpNum > 0 && priceNum > 0 && mrpNum > priceNum;
  const discPct = showStrike ? Math.round(((mrpNum - priceNum) / mrpNum) * 100) : Number(f.discount) || 0;
  const hasStock = f.countInStock !== '' && f.countInStock !== null && f.countInStock !== undefined;
  const stockNum = hasStock ? Number(f.countInStock) : 0;
  const stockCls = !hasStock ? 'out' : stockNum === 0 ? 'out' : stockNum <= 5 ? 'low' : 'ok';
  const stockLabel = !hasStock ? 'Stock not set' : stockNum === 0 ? 'Out of stock' : stockNum <= 5 ? `Low stock: ${stockNum} left` : `${stockNum} in stock`;
  const colourCount = (f.colorOptions || []).filter((c) => c.name?.trim()).length;

  return (
    <aside className="ep-aside">
      <div className="ep-prev">
        <div className="ep-prev-lbl">Live Storefront Preview</div>
        <div className="ep-prev-card">
          <div className="ep-prev-img" style={img ? { backgroundImage: `url("${img}")` } : undefined}>
            {!img && <FaBoxOpen />}
            {discPct > 0 && <span className="ep-prev-disc">{discPct}% OFF</span>}
            {(f.isFeatured === true || f.isFeatured === 'true') && (
              <span className="ep-prev-feat"><FaStar size={9} /> Featured</span>
            )}
          </div>
          <div className="ep-prev-body">
            <div className="ep-prev-crumb">
              {f.brand && <span>{f.brand}</span>}
              {f.brand && categoryName && <span>•</span>}
              {categoryName && <span>{categoryName}</span>}
            </div>
            <div className="ep-prev-name">{f.name || 'Product name preview'}</div>
            <div className="ep-prev-desc">
              {f.description ? `${f.description.slice(0, 88)}${f.description.length > 88 ? '…' : ''}` : 'Product description appears here…'}
            </div>
            <div className="ep-prev-price">
              <b>{priceNum > 0 ? `₹${priceNum.toLocaleString('en-IN')}` : '₹—'}</b>
              {showStrike && <s>₹{mrpNum.toLocaleString('en-IN')}</s>}
            </div>
            <div className="ep-prev-meta">
              {previews.length > 0 && <span className="ep-prev-chip">{previews.length} photo{previews.length > 1 ? 's' : ''}</span>}
              {colourCount > 0 && <span className="ep-prev-chip">{colourCount} colour{colourCount > 1 ? 's' : ''}</span>}
              {(f.size || []).length > 0 && <span className="ep-prev-chip">{f.size.length} sizes</span>}
              {(f.productRam || []).length > 0 && <span className="ep-prev-chip">{f.productRam.length} RAM</span>}
            </div>
            <div className={`ep-prev-stock ${stockCls}`}>{stockLabel}</div>
          </div>
        </div>
        <ul className="ep-check">
          {checklist.map((item) => (
            <li key={item.id + item.label} className={item.done ? 'done' : ''}>
              <button type="button" onClick={() => onJump?.(item.id)}>
                <FaCheckCircle size={13} /> {item.label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
};
