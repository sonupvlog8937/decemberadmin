import React, { useEffect, useState } from 'react';
import { FiDownload, FiShare, FiSmartphone, FiX, FiCheck } from 'react-icons/fi';

/* Shared module-level PWA install state so Header button, Sidebar button, and Banner stay in sync */
let deferredPrompt = null;
let listeners = new Set();

const isStandaloneMode = () => {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
    window.navigator?.standalone === true
  );
};

const isIosDevice = () => {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent || '';
  return /iphone|ipad|ipod/i.test(ua) && !window.MSStream;
};

let pwaState = {
  canInstall: false,
  isInstalled: isStandaloneMode(),
  isIos: isIosDevice(),
};

const emit = () => {
  const snapshot = { ...pwaState };
  listeners.forEach((fn) => fn(snapshot));
};

if (typeof window !== 'undefined' && !window.__zdPwaListenersBound) {
  window.__zdPwaListenersBound = true;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    pwaState = { ...pwaState, canInstall: true, isInstalled: false };
    emit();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    pwaState = { ...pwaState, canInstall: false, isInstalled: true };
    emit();
  });

  window.matchMedia?.('(display-mode: standalone)')?.addEventListener?.('change', (e) => {
    if (e.matches) {
      deferredPrompt = null;
      pwaState = { ...pwaState, canInstall: false, isInstalled: true };
      emit();
    }
  });
}

export const usePwaInstall = () => {
  const [state, setState] = useState(pwaState);
  const [prompting, setPrompting] = useState(false);

  useEffect(() => {
    const handler = (next) => setState(next);
    listeners.add(handler);
    handler(pwaState);
    return () => {
      listeners.delete(handler);
    };
  }, []);

  const promptInstall = async () => {
    if (!deferredPrompt) return { outcome: 'unavailable' };
    setPrompting(true);
    try {
      deferredPrompt.prompt();
      const result = await deferredPrompt.userChoice;
      if (result?.outcome === 'accepted') {
        deferredPrompt = null;
        pwaState = { ...pwaState, canInstall: false, isInstalled: true };
        emit();
      }
      return result;
    } catch {
      return { outcome: 'error' };
    } finally {
      setPrompting(false);
    }
  };

  return { ...state, prompting, promptInstall };
};

const IosInstallModal = ({ open, onClose }) => {
  if (!open) return null;
  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        background: 'rgba(15,23,42,0.58)',
        backdropFilter: 'blur(4px)',
        display: 'grid',
        placeItems: 'center',
        padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 360,
          background: '#fff',
          borderRadius: 6,
          overflow: 'hidden',
          border: '1px solid #e2e8f0',
          boxShadow: '0 24px 60px rgba(15,23,42,0.32)',
        }}
      >
        <div
          style={{
            height: 4,
            background: 'linear-gradient(90deg, #4f46e5, #a855f7, #ec4899, #f97316)',
          }}
        />
        <div style={{ padding: '16px 18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <img
                src="/icons/icon-192.png"
                alt="ZeeDaddy Admin"
                style={{ width: 38, height: 38, borderRadius: 6 }}
              />
              <div>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#0f172a' }}>Install ZeeDaddy Admin</div>
                <div style={{ fontSize: 11, color: '#64748b' }}>Add to iPhone / iPad Home Screen</div>
              </div>
            </div>
            <button
              type="button"
              data-no-spin="true"
              onClick={onClose}
              style={{
                width: 28,
                height: 28,
                borderRadius: 4,
                border: '1px solid #e2e8f0',
                background: '#f8fafc',
                color: '#475569',
                display: 'grid',
                placeItems: 'center',
                cursor: 'pointer',
              }}
            >
              <FiX size={14} />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 11px', borderRadius: 5, background: '#eef2ff', border: '1px solid #c7d2fe', fontSize: 12, color: '#1e1b4b', fontWeight: 600 }}>
              <span style={{ width: 22, height: 22, borderRadius: 4, background: '#4f46e5', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 11, fontWeight: 800, flexShrink: 0 }}>1</span>
              <span>Tap the <FiShare style={{ display: 'inline', verticalAlign: '-2px', margin: '0 2px' }} /> <strong>Share</strong> icon in Safari</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 11px', borderRadius: 5, background: '#fdf2f8', border: '1px solid #fbcfe8', fontSize: 12, color: '#831843', fontWeight: 600 }}>
              <span style={{ width: 22, height: 22, borderRadius: 4, background: '#ec4899', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 11, fontWeight: 800, flexShrink: 0 }}>2</span>
              <span>Choose <strong>&ldquo;Add to Home Screen&rdquo;</strong> &amp; tap Add</span>
            </div>
          </div>
          <button
            type="button"
            data-no-spin="true"
            onClick={onClose}
            style={{
              width: '100%',
              height: 36,
              borderRadius: 4,
              border: 0,
              background: 'linear-gradient(120deg, #4f46e5, #7c3aed)',
              color: '#fff',
              fontSize: 12.5,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};

export const PwaInstallButton = ({ compact = false, className = '' }) => {
  const { canInstall, isInstalled, isIos, prompting, promptInstall } = usePwaInstall();
  const [iosOpen, setIosOpen] = useState(false);

  if (isInstalled || (!canInstall && !isIos)) return null;

  const handleClick = async () => {
    if (canInstall) {
      await promptInstall();
    } else if (isIos) {
      setIosOpen(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={prompting}
        data-no-spin={prompting ? 'true' : undefined}
        className={className}
        title="Install ZeeDaddy Admin App"
        style={
          compact
            ? {
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 7,
                padding: '7px 10px',
                marginBottom: 6,
                borderRadius: 4,
                border: 0,
                cursor: 'pointer',
                color: '#fff',
                fontSize: 11.5,
                fontWeight: 700,
                background: 'linear-gradient(120deg, #4f46e5, #7c3aed, #ec4899)',
                boxShadow: '0 6px 14px -8px rgba(79,70,229,0.55)',
              }
            : {
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                height: 32,
                padding: '0 11px',
                borderRadius: 4,
                border: 0,
                cursor: 'pointer',
                color: '#fff',
                fontSize: 11,
                fontWeight: 700,
                whiteSpace: 'nowrap',
                background: 'linear-gradient(120deg, #4f46e5, #7c3aed, #ec4899)',
                boxShadow: '0 4px 12px -4px rgba(79,70,229,0.45)',
              }
        }
      >
        {prompting ? (
          <span className="zd-inline-spin" />
        ) : (
          <FiDownload size={compact ? 14 : 13} />
        )}
        <span className={compact ? '' : 'hidden sm:inline'}>{prompting ? 'Installing...' : 'Install App'}</span>
      </button>
      <IosInstallModal open={iosOpen} onClose={() => setIosOpen(false)} />
    </>
  );
};

export const PwaInstallBanner = () => {
  const { canInstall, isInstalled, prompting, promptInstall } = usePwaInstall();
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem('zd:pwa-banner-dismissed') === '1';
    } catch {
      return false;
    }
  });
  const [swReady, setSwReady] = useState(null);

  useEffect(() => {
    const onSwUpdated = (e) => setSwReady(e.detail || null);
    window.addEventListener('zd:sw-updated', onSwUpdated);
    return () => window.removeEventListener('zd:sw-updated', onSwUpdated);
  }, []);

  const dismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem('zd:pwa-banner-dismissed', '1');
    } catch {
      // ignore storage errors
    }
  };

  if (swReady) {
    return (
      <div
        style={{
          position: 'fixed',
          left: 16,
          bottom: 16,
          zIndex: 9990,
          background: '#0f172a',
          color: '#fff',
          borderRadius: 6,
          padding: '10px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          boxShadow: '0 14px 36px rgba(15,23,42,0.32)',
          border: '1px solid rgba(99,102,241,0.4)',
          maxWidth: 'calc(100vw - 32px)',
        }}
      >
        <FiCheck size={16} color="#34d399" />
        <span style={{ fontSize: 12, fontWeight: 600 }}>New admin update ready</span>
        <button
          type="button"
          onClick={() => {
            swReady.waiting?.postMessage({ type: 'SKIP_WAITING' });
            setSwReady(null);
          }}
          style={{
            padding: '4px 10px',
            borderRadius: 4,
            border: 0,
            background: '#4f46e5',
            color: '#fff',
            fontSize: 11,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Apply
        </button>
        <button
          type="button"
          data-no-spin="true"
          onClick={() => setSwReady(null)}
          style={{
            background: 'transparent',
            border: 0,
            color: '#94a3b8',
            cursor: 'pointer',
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <FiX size={14} />
        </button>
      </div>
    );
  }

  if (isInstalled || !canInstall || dismissed) return null;

  return (
    <div
      className="zd-pwa-banner"
      style={{
        position: 'fixed',
        right: 16,
        bottom: 16,
        zIndex: 9990,
        width: 'min(340px, calc(100vw - 32px))',
        background: 'rgba(255,255,255,0.97)',
        backdropFilter: 'blur(12px)',
        borderRadius: 6,
        overflow: 'hidden',
        border: '1px solid #cbd5e1',
        boxShadow: '0 18px 46px -14px rgba(79,70,229,0.35)',
      }}
    >
      <div
        style={{
          height: 3.5,
          background: 'linear-gradient(90deg, #4f46e5, #7c3aed, #ec4899, #f97316)',
        }}
      />
      <div style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 11 }}>
        <img
          src="/icons/icon-192.png"
          alt="ZeeDaddy Admin"
          style={{
            width: 44,
            height: 44,
            borderRadius: 6,
            flexShrink: 0,
            boxShadow: '0 6px 14px -6px rgba(79,70,229,0.55)',
          }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 5 }}>
            <FiSmartphone size={13} color="#4f46e5" /> Install ZeeDaddy Admin
          </div>
          <div style={{ fontSize: 11, color: '#64748b', lineHeight: 1.35, marginTop: 2 }}>
            Fast app experience on desktop &amp; mobile with offline shell.
          </div>
        </div>
        <button
          type="button"
          data-no-spin="true"
          onClick={dismiss}
          aria-label="Dismiss install banner"
          style={{
            background: 'transparent',
            border: 0,
            color: '#94a3b8',
            cursor: 'pointer',
            padding: 2,
            alignSelf: 'flex-start',
          }}
        >
          <FiX size={15} />
        </button>
      </div>
      <div style={{ display: 'flex', gap: 8, padding: '0 14px 12px' }}>
        <button
          type="button"
          disabled={prompting}
          onClick={promptInstall}
          style={{
            flex: 1,
            height: 33,
            borderRadius: 4,
            border: 0,
            background: 'linear-gradient(120deg, #4f46e5, #7c3aed, #ec4899)',
            color: '#fff',
            fontSize: 12,
            fontWeight: 700,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
        >
          {prompting ? <span className="zd-inline-spin" /> : <FiDownload size={13} />}
          {prompting ? 'Installing...' : 'Install Now'}
        </button>
        <button
          type="button"
          data-no-spin="true"
          onClick={dismiss}
          style={{
            height: 33,
            padding: '0 12px',
            borderRadius: 4,
            border: '1px solid #cbd5e1',
            background: '#fff',
            color: '#475569',
            fontSize: 12,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Later
        </button>
      </div>
    </div>
  );
};

export default PwaInstallBanner;
