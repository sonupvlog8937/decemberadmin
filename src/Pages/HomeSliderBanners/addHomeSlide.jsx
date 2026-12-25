import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiImage, FiMonitor, FiSliders, FiSmartphone } from 'react-icons/fi';
import { deleteImages, postData } from '../../utils/api';
import { MyContext } from '../../App';
import {
  ModalField,
  ModalFormShell,
  ModalMediaManager,
} from '../../Components/AdminModalKit';

const AddHomeSlide = () => {
  const [previews, setPreviews] = useState([]);
  const [device, setDevice] = useState('desktop');
  const [isLoading, setIsLoading] = useState(false);

  const context = useContext(MyContext);
  const navigate = useNavigate();

  const handleClose = () => {
    context?.setIsOpenFullScreenPanel?.({ open: false });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (previews.length === 0) {
      context?.alertBox?.('error', 'Please upload a slider banner image');
      return;
    }

    setIsLoading(true);
    try {
      const res = await postData('/api/homeSlides/add', { images: previews });
      if (res?.error === true) {
        context?.alertBox?.('error', res?.message || 'Failed to add home slide');
        return;
      }

      context?.alertBox?.('success', res?.message || 'Home slide published successfully');
      handleClose();
      navigate('/homeSlider/list');
    } catch (err) {
      console.error('Add home slide error:', err);
      context?.alertBox?.('error', 'Unable to save home slide. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ModalFormShell
      badge="Homepage Hero"
      badgeIcon={<FiSliders size={12} />}
      title="Add Home Slider Banner"
      subtitle="Upload a high-impact hero banner for the homepage carousel. Recommended: 1920 × 600 px."
      gradient="linear-gradient(120deg, #f97316 0%, #ec4899 52%, #6366f1 100%)"
      submitLabel="Publish Slide"
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onCancel={handleClose}
      onReset={() => setPreviews([])}
      footerInfo={previews.length ? 'Banner ready to publish' : 'Upload or paste a banner URL'}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="ak-card" style={{ '--cc': '#f97316', borderRadius: 6, marginBottom: 0 }}>
          <div className="ak-card-head">
            <div>
              <h2 className="ak-card-title">
                <FiImage style={{ color: '#f97316' }} /> Slide Artwork
              </h2>
              <p className="ak-card-sub">Supports JPG, PNG, WebP or direct CDN image URLs.</p>
            </div>
            <span className="ak-chip amber" style={{ borderRadius: 4 }}>1920 × 600 px recommended</span>
          </div>
          <div className="ak-card-body">
            <ModalField label="Slider Banner Image" required>
              <ModalMediaManager
                images={previews}
                onChange={setPreviews}
                uploadUrl="/api/homeSlides/uploadImages"
                deleteImageFn={deleteImages}
                deleteUrlBase="/api/homeSlides/deteleImage"
                multiple={false}
                accent="#f97316"
                label="Upload Hero Slide"
                subLabel="Landscape 16:5 ratio works best"
                aspectRatio="16 / 6"
                alertBox={context?.alertBox}
              />
            </ModalField>
          </div>
        </div>

        <div className="ak-card" style={{ '--cc': '#6366f1', borderRadius: 6, marginBottom: 0 }}>
          <div className="ak-card-head">
            <div>
              <h2 className="ak-card-title">Live Carousel Preview</h2>
              <p className="ak-card-sub">Check cropping across desktop and mobile viewports.</p>
            </div>
            <div className="ak-vtoggle" style={{ borderRadius: 4 }}>
              <button
                type="button"
                className={`ak-vbtn${device === 'desktop' ? ' active' : ''}`}
                onClick={() => setDevice('desktop')}
              >
                <FiMonitor size={13} /> Desktop
              </button>
              <button
                type="button"
                className={`ak-vbtn${device === 'mobile' ? ' active' : ''}`}
                onClick={() => setDevice('mobile')}
              >
                <FiSmartphone size={13} /> Mobile
              </button>
            </div>
          </div>
          <div className="ak-card-body" style={{ display: 'flex', justifyContent: 'center' }}>
            <div
              style={{
                width: device === 'desktop' ? '100%' : 360,
                maxWidth: '100%',
                aspectRatio: device === 'desktop' ? '16 / 5' : '16 / 8',
                borderRadius: 5,
                overflow: 'hidden',
                border: '1px solid #cbd5e1',
                position: 'relative',
                background: 'linear-gradient(135deg, #fff7ed 0%, #fdf2f8 50%, #eef2ff 100%)',
                display: 'grid',
                placeItems: 'center',
                transition: 'width .2s ease',
              }}
            >
              {previews[0] ? (
                <img
                  src={previews[0]}
                  alt="Hero slide preview"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <div style={{ textAlign: 'center', color: '#64748b' }}>
                  <FiImage size={34} style={{ margin: '0 auto 6px', opacity: 0.55 }} />
                  <div style={{ fontSize: 12.5, fontWeight: 700 }}>Upload a banner to preview</div>
                </div>
              )}
              <div
                style={{
                  position: 'absolute',
                  bottom: 10,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  display: 'flex',
                  gap: 6,
                }}
              >
                <span style={{ width: 18, height: 6, borderRadius: 3, background: '#fff', boxShadow: '0 1px 4px rgba(0,0,0,0.4)' }} />
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'rgba(255,255,255,0.55)' }} />
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'rgba(255,255,255,0.55)' }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </ModalFormShell>
  );
};

export default AddHomeSlide;
