import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CircularProgress from '@mui/material/CircularProgress';
import { FiEdit3, FiImage, FiMonitor, FiSmartphone } from 'react-icons/fi';
import { deleteImages, editData, fetchDataFromApi } from '../../utils/api';
import { MyContext } from '../../App';
import {
  ModalField,
  ModalFormShell,
  ModalMediaManager,
} from '../../Components/AdminModalKit';

const EditHomeSlide = () => {
  const [previews, setPreviews] = useState([]);
  const [device, setDevice] = useState('desktop');
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  const context = useContext(MyContext);
  const navigate = useNavigate();
  const slideId = context?.isOpenFullScreenPanel?.id;

  useEffect(() => {
    if (!slideId) {
      setIsFetching(false);
      return;
    }
    let cancelled = false;
    setIsFetching(true);

    fetchDataFromApi(`/api/homeSlides/${slideId}`)
      .then((res) => {
        if (cancelled) return;
        const imgs = Array.isArray(res?.slide?.images) ? res.slide.images : [];
        setPreviews(imgs);
      })
      .catch(() => {
        if (!cancelled) context?.alertBox?.('error', 'Failed to load slider details');
      })
      .finally(() => {
        if (!cancelled) setIsFetching(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slideId]);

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
      const res = await editData(`/api/homeSlides/${slideId}`, { images: previews });
      if (res?.error === true || res?.data?.error === true) {
        context?.alertBox?.('error', res?.data?.message || res?.message || 'Failed to update home slide');
        return;
      }

      context?.alertBox?.('success', res?.data?.message || 'Home slide updated successfully');
      handleClose();
      navigate('/homeSlider/list');
    } catch (err) {
      console.error('Update home slide error:', err);
      context?.alertBox?.('error', 'Unable to update home slide');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ModalFormShell
      badge="Edit Hero Slide"
      badgeIcon={<FiEdit3 size={12} />}
      title="Edit Home Slider Banner"
      subtitle="Swap the homepage hero banner artwork and inspect desktop/mobile framing."
      gradient="linear-gradient(120deg, #ec4899 0%, #7c3aed 52%, #0ea5e9 100%)"
      submitLabel="Save Slide"
      isLoading={isLoading || isFetching}
      onSubmit={handleSubmit}
      onCancel={handleClose}
      footerInfo={previews.length ? 'Banner ready to save' : 'Upload a replacement image'}
    >
      {isFetching ? (
        <div
          className="ak-card"
          style={{
            borderRadius: 6,
            padding: 48,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <CircularProgress size={30} style={{ color: '#7c3aed' }} />
          <span style={{ fontSize: 12.5, fontWeight: 700, color: '#64748b' }}>
            Loading slider banner...
          </span>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="ak-card" style={{ '--cc': '#ec4899', borderRadius: 6, marginBottom: 0 }}>
            <div className="ak-card-head">
              <div>
                <h2 className="ak-card-title">
                  <FiImage style={{ color: '#ec4899' }} /> Slide Artwork
                </h2>
                <p className="ak-card-sub">Remove current banner to upload a new one.</p>
              </div>
              <span className="ak-chip rose" style={{ borderRadius: 4 }}>1920 × 600 px recommended</span>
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
                  accent="#ec4899"
                  label="Upload New Slide"
                  aspectRatio="16 / 6"
                  alertBox={context?.alertBox}
                />
              </ModalField>
            </div>
          </div>

          <div className="ak-card" style={{ '--cc': '#0ea5e9', borderRadius: 6, marginBottom: 0 }}>
            <div className="ak-card-head">
              <div>
                <h2 className="ak-card-title">Live Carousel Preview</h2>
                <p className="ak-card-sub">Preview desktop and mobile hero framing.</p>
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
                  background: '#f1f5f9',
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
                  <FiImage size={34} color="#94a3b8" />
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </ModalFormShell>
  );
};

export default EditHomeSlide;
