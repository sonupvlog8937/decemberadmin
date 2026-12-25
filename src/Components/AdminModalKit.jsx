import React, { useState } from 'react';
import CircularProgress from '@mui/material/CircularProgress';
import { IoMdClose } from 'react-icons/io';
import {
  FiArrowLeft,
  FiArrowRight,
  FiCheck,
  FiEye,
  FiLink2,
  FiPlus,
  FiSave,
  FiTrash2,
  FiX,
} from 'react-icons/fi';
import UploadBox from './UploadBox';
import './admin-kit.css';

export const isValidHttpUrl = (val = '') => {
  try {
    const parsed = new URL(String(val).trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const ModalFormShell = ({
  badgeIcon,
  badge,
  title,
  subtitle,
  gradient = 'linear-gradient(120deg, #4f46e5 0%, #7c3aed 45%, #ec4899 100%)',
  submitLabel = 'Publish & View',
  submitIcon,
  isLoading = false,
  onSubmit,
  onCancel,
  onReset,
  footerInfo,
  headerRight,
  maxWidth = 1180,
  children,
}) => (
  <section
    className="ak-root"
    style={{
      background: 'linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)',
      minHeight: 'calc(100vh - 64px)',
      padding: '14px 16px 84px',
    }}
  >
    <form onSubmit={onSubmit} style={{ maxWidth, margin: '0 auto' }}>
      <header
        className="ak-hero"
        style={{
          '--ak-hg': gradient,
          borderRadius: 6,
          padding: '15px 18px',
          marginBottom: 12,
        }}
      >
        <div>
          {badge && (
            <span className="ak-hero-badge" style={{ borderRadius: 4 }}>
              {badgeIcon}
              {badge}
            </span>
          )}
          <h1 className="ak-hero-title" style={{ fontSize: 19 }}>
            {title}
          </h1>
          {subtitle && <p className="ak-hero-sub">{subtitle}</p>}
        </div>
        <div className="ak-hero-actions">
          {headerRight}
          {onCancel && (
            <button
              type="button"
              className="ak-hbtn"
              onClick={onCancel}
              style={{ borderRadius: 4 }}
            >
              <FiX /> Close
            </button>
          )}
        </div>
      </header>

      {children}

      <div
        className="ak-modal-footer"
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 60,
          background: 'rgba(255,255,255,0.96)',
          borderTop: '1px solid #e2e8f0',
          backdropFilter: 'blur(10px)',
          padding: '10px 14px calc(10px + env(safe-area-inset-bottom))',
          boxShadow: '0 -8px 24px -16px rgba(15,23,42,0.22)',
        }}
      >
        <div
          style={{
            maxWidth,
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <div className="ak-modal-footer-info">
            {footerInfo || 'Changes validate instantly before saving.'}
          </div>
          <div className="ak-modal-footer-actions" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {onReset && (
              <button
                type="button"
                className="ak-btn sm"
                disabled={isLoading}
                onClick={onReset}
                style={{ borderRadius: 4 }}
              >
                Reset
              </button>
            )}
            {onCancel && (
              <button
                type="button"
                className="ak-btn sm"
                disabled={isLoading}
                onClick={onCancel}
                style={{ borderRadius: 4 }}
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={isLoading}
              className="ak-btn primary"
              style={{
                '--ak-btn-g': gradient,
                borderRadius: 4,
                minWidth: 165,
                height: 36,
              }}
            >
              {isLoading ? (
                <>
                  <CircularProgress size={16} color="inherit" /> Saving...
                </>
              ) : (
                <>
                  {submitIcon || <FiSave />} {submitLabel}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  </section>
);

export const ModalField = ({
  label,
  required,
  hint,
  error,
  counter,
  children,
  style,
}) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 5, ...style }}>
    {(label || counter) && (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        <label
          style={{
            fontSize: 12,
            fontWeight: 700,
            color: error ? '#dc2626' : '#1e293b',
          }}
        >
          {label}
          {required && <span style={{ color: '#ef4444', marginLeft: 3 }}>*</span>}
        </label>
        {counter && (
          <span style={{ fontSize: 10.5, fontWeight: 600, color: '#64748b' }}>
            {counter}
          </span>
        )}
      </div>
    )}
    {children}
    {error ? (
      <span style={{ fontSize: 11, fontWeight: 600, color: '#dc2626' }}>
        {error}
      </span>
    ) : hint ? (
      <span style={{ fontSize: 11, color: '#64748b' }}>{hint}</span>
    ) : null}
  </div>
);

export const ModalMediaManager = ({
  images = [],
  onChange,
  uploadUrl,
  deleteImageFn,
  deleteUrlBase,
  multiple = true,
  maxImages = 10,
  name = 'images',
  accent = '#4f46e5',
  label = 'Upload Image',
  subLabel = 'JPG, PNG or WebP (auto-compressed)',
  aspectRatio = '1 / 1',
  allowUrlPaste = true,
  alertBox,
}) => {
  const [urlInput, setUrlInput] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [removingIdx, setRemovingIdx] = useState(-1);

  const handleUploaded = (uploadedArr = []) => {
    if (!Array.isArray(uploadedArr) || !uploadedArr.length) return;
    if (!multiple) {
      onChange([uploadedArr[uploadedArr.length - 1]]);
      return;
    }
    const merged = [...images, ...uploadedArr].filter(Boolean).slice(0, maxImages);
    onChange(merged);
  };

  const handleAddUrl = () => {
    const clean = urlInput.trim();
    if (!clean) return;
    if (!isValidHttpUrl(clean)) {
      alertBox?.('error', 'Please enter a valid http:// or https:// image URL');
      return;
    }
    if (!multiple) {
      onChange([clean]);
    } else if (images.length >= maxImages) {
      alertBox?.('error', `Maximum ${maxImages} images allowed`);
      return;
    } else if (!images.includes(clean)) {
      onChange([...images, clean]);
    }
    setUrlInput('');
  };

  const handleRemove = async (img, idx) => {
    setRemovingIdx(idx);
    try {
      if (deleteImageFn && deleteUrlBase && img) {
        await Promise.resolve(deleteImageFn(`${deleteUrlBase}?img=${encodeURIComponent(img)}`)).catch(() => {});
      }
    } finally {
      onChange(images.filter((_, i) => i !== idx));
      setRemovingIdx(-1);
    }
  };

  const move = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next);
  };

  const canAddMore = multiple ? images.length < maxImages : images.length === 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(128px, 1fr))',
          gap: 10,
        }}
      >
        {images.map((img, idx) => (
          <div
            key={`${img}-${idx}`}
            style={{
              position: 'relative',
              borderRadius: 5,
              border: idx === 0 ? `2px solid ${accent}` : '1px solid #cbd5e1',
              background: '#f8fafc',
              overflow: 'hidden',
              aspectRatio,
              minHeight: 112,
              opacity: removingIdx === idx ? 0.45 : 1,
              transition: 'opacity .15s, border-color .15s',
            }}
          >
            <img
              src={img}
              alt={`Upload ${idx + 1}`}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: 'block',
              }}
            />
            {idx === 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: 5,
                  left: 5,
                  padding: '2px 6px',
                  borderRadius: 3,
                  background: accent,
                  color: '#fff',
                  fontSize: 9.5,
                  fontWeight: 800,
                  letterSpacing: '0.03em',
                }}
              >
                <FiCheck style={{ display: 'inline', marginRight: 2, verticalAlign: '-1px' }} />
                COVER
              </span>
            )}
            <button
              type="button"
              onClick={() => handleRemove(img, idx)}
              title="Remove image"
              style={{
                position: 'absolute',
                top: 5,
                right: 5,
                width: 22,
                height: 22,
                borderRadius: 4,
                border: 0,
                background: '#dc2626',
                color: '#fff',
                display: 'grid',
                placeItems: 'center',
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(0,0,0,0.28)',
              }}
            >
              <IoMdClose size={13} />
            </button>
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 4,
                padding: '4px 5px',
                background: 'linear-gradient(180deg, transparent, rgba(15,23,42,0.72))',
              }}
            >
              <div style={{ display: 'flex', gap: 3 }}>
                {multiple && idx > 0 && (
                  <button
                    type="button"
                    onClick={() => move(idx, -1)}
                    title="Move left"
                    style={miniActionStyle}
                  >
                    <FiArrowLeft size={11} />
                  </button>
                )}
                {multiple && idx < images.length - 1 && (
                  <button
                    type="button"
                    onClick={() => move(idx, 1)}
                    title="Move right"
                    style={miniActionStyle}
                  >
                    <FiArrowRight size={11} />
                  </button>
                )}
              </div>
              <div style={{ display: 'flex', gap: 3 }}>
                <button
                  type="button"
                  onClick={() => setPreviewUrl(img)}
                  title="Preview full size"
                  style={miniActionStyle}
                >
                  <FiEye size={11} />
                </button>
                <button
                  type="button"
                  onClick={() => handleRemove(img, idx)}
                  title="Delete"
                  style={{ ...miniActionStyle, background: 'rgba(220,38,38,0.88)' }}
                >
                  <FiTrash2 size={11} />
                </button>
              </div>
            </div>
          </div>
        ))}

        {canAddMore && uploadUrl && (
          <div style={{ minHeight: 112 }}>
            <UploadBox
              multiple={multiple}
              name={name}
              url={uploadUrl}
              label={label}
              subLabel={subLabel}
              setPreviewsFun={handleUploaded}
            />
          </div>
        )}
      </div>

      {allowUrlPaste && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <FiLink2
              size={13}
              style={{
                position: 'absolute',
                left: 9,
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#94a3b8',
              }}
            />
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddUrl();
                }
              }}
              placeholder="Or paste direct image URL (https://...) and click Add"
              className="ak-input"
              style={{ width: '100%', paddingLeft: 29, borderRadius: 4, height: 34 }}
            />
          </div>
          <button
            type="button"
            className="ak-btn sm"
            onClick={handleAddUrl}
            style={{
              height: 34,
              borderRadius: 4,
              borderColor: accent,
              color: accent,
              background: '#fff',
            }}
          >
            <FiPlus /> Add URL
          </button>
        </div>
      )}

      {previewUrl && (
        <div
          onClick={() => setPreviewUrl('')}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99999,
            background: 'rgba(15,23,42,0.82)',
            display: 'grid',
            placeItems: 'center',
            padding: 20,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              maxWidth: '90vw',
              maxHeight: '86vh',
              background: '#fff',
              padding: 8,
              borderRadius: 6,
            }}
          >
            <button
              type="button"
              onClick={() => setPreviewUrl('')}
              style={{
                position: 'absolute',
                top: -12,
                right: -12,
                width: 28,
                height: 28,
                borderRadius: 4,
                border: 0,
                background: '#dc2626',
                color: '#fff',
                display: 'grid',
                placeItems: 'center',
                cursor: 'pointer',
              }}
            >
              <FiX />
            </button>
            <img
              src={previewUrl}
              alt="Preview"
              style={{
                maxWidth: '84vw',
                maxHeight: '78vh',
                display: 'block',
                borderRadius: 4,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

const miniActionStyle = {
  width: 21,
  height: 21,
  borderRadius: 3,
  border: 0,
  background: 'rgba(15,23,42,0.68)',
  color: '#fff',
  display: 'grid',
  placeItems: 'center',
  cursor: 'pointer',
};

export const crispInputStyle = {
  width: '100%',
  height: 38,
  border: '1px solid #cbd5e1',
  borderRadius: 4,
  padding: '0 11px',
  fontSize: 13,
  color: '#0f172a',
  background: '#fff',
  outline: 'none',
  fontFamily: 'inherit',
};

export const crispSelectSx = {
  borderRadius: '4px',
  backgroundColor: '#fff',
  '& .MuiOutlinedInput-notchedOutline': { borderColor: '#cbd5e1' },
  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#6366f1' },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#4f46e5' },
};
