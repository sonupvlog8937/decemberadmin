import React, { useState, useContext, useEffect } from 'react';
import CircularProgress from '@mui/material/CircularProgress';
import { FaCloudUploadAlt, FaImage, FaSync, FaSun, FaMoon } from 'react-icons/fa';
import { IoMdClose } from 'react-icons/io';
import { MyContext } from '../../App';
import { fetchDataFromApi, postData, editData, deleteImages } from '../../utils/api';
import UploadBox from '../../Components/UploadBox';
import { AdminHero, AdminCard } from '../../Components/AdminPageKit';

const ManageLogo = () => {
  const [previews, setPreviews] = useState([]);
  const [logoId, setLogoId] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const context = useContext(MyContext);

  const loadLogo = () => {
    setLoading(true);
    fetchDataFromApi('/api/logo')
      .then((res) => {
        const list = res?.logo || [];
        const imgs = list.map((l) => l?.logo).filter(Boolean);
        setPreviews(imgs);
        if (list[0]?._id) {
          setEditMode(true);
          setLogoId(list[0]._id);
        } else {
          setEditMode(false);
          setLogoId('');
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadLogo(); }, []);

  const setPreviewsFun = (arr) => {
    if (!Array.isArray(arr) || !arr.length) return;
    setPreviews((prev) => [...prev, ...arr]);
  };

  const removeImg = (image, index) => {
    if (context?.userData?.role !== 'ADMIN') {
      context.alertBox('error', 'Only admin can delete logo images');
      return;
    }
    deleteImages(`/api/logo/deteleImage?img=${image}`).then(() => {
      setPreviews((prev) => prev.filter((_, i) => i !== index));
    });
  };

  const saveLogo = async (e) => {
    e.preventDefault();
    const activeLogo = previews[0] || '';
    if (!activeLogo) {
      context.alertBox('error', 'Please upload a logo image first');
      return;
    }
    setIsLoading(true);
    try {
      if (editMode && logoId) {
        await editData(`/api/logo/${logoId}`, { logo: activeLogo });
        context.alertBox('success', 'Logo updated successfully');
      } else {
        const res = await postData('/api/logo/add', { logo: activeLogo });
        if (res?.logo?._id) setLogoId(res.logo._id);
        setEditMode(true);
        context.alertBox('success', 'Logo saved successfully');
      }
      localStorage.setItem('logo', activeLogo);
    } catch (_) {
      context.alertBox('error', 'Could not save logo. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const activeLogo = previews[0] || '';

  return (
    <div className="ak-root">
      <AdminHero
        badgeIcon={<FaImage size={12} />}
        badge="Brand Identity"
        title="Manage Storefront & Admin Logo"
        subtitle="Upload your crisp PNG or SVG logo and preview it live against both light and dark headers."
        gradient="linear-gradient(120deg, #e11d48 0%, #ec4899 45%, #7c3aed 100%)"
        meta={[editMode ? 'Live logo configured' : 'No logo uploaded']}
        actions={(
          <button type="button" className="ak-hbtn primary" onClick={loadLogo} disabled={loading}>
            <FaSync size={11} className={loading ? 'ak-spin' : ''} /> Refresh
          </button>
        )}
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 14, alignItems: 'start' }}>
        <AdminCard title="Upload Logo" subtitle="Recommended: transparent PNG or SVG, horizontal aspect ratio" color="#e11d48">
          <form onSubmit={saveLogo} style={{ display: 'grid', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 12 }}>
              {previews.map((img, idx) => (
                <div key={img + idx} style={{ position: 'relative', border: idx === 0 ? '2px solid #e11d48' : '1px solid #e2e8f0', borderRadius: 5, padding: 10, background: '#f8fafc', height: 140, display: 'grid', placeItems: 'center' }}>
                  <button
                    type="button"
                    onClick={() => removeImg(img, idx)}
                    style={{ position: 'absolute', top: -7, right: -7, width: 22, height: 22, borderRadius: '50%', border: '2px solid #fff', background: '#dc2626', color: '#fff', display: 'grid', placeItems: 'center', cursor: 'pointer' }}
                  >
                    <IoMdClose size={13} />
                  </button>
                  <img src={img} alt="Logo" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                  {idx === 0 && (
                    <span className="ak-chip rose" style={{ position: 'absolute', left: 6, bottom: 6, fontSize: 9 }}>ACTIVE</span>
                  )}
                </div>
              ))}
              <UploadBox multiple={false} name="images" url="/api/logo/uploadImages" setPreviewsFun={setPreviewsFun} />
            </div>

            <button type="submit" disabled={isLoading} className="ak-btn primary" style={{ width: '100%', height: 42, '--ak-btn-g': 'linear-gradient(120deg,#e11d48,#7c3aed)' }}>
              {isLoading ? <CircularProgress size={18} sx={{ color: '#fff' }} /> : <><FaCloudUploadAlt size={17} /> {editMode ? 'Update Live Logo' : 'Publish Logo'}</>}
            </button>
          </form>
        </AdminCard>

        <AdminCard title="Live Header Previews" subtitle="How your brand logo appears across light & dark surfaces" color="#7c3aed">
          <div style={{ display: 'grid', gap: 12 }}>
            <div style={{ border: '1px solid #e2e8f0', borderRadius: 5, padding: '14px 18px', background: '#ffffff' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10.5, fontWeight: 700, color: '#64748b', marginBottom: 10 }}>
                <FaSun size={11} color="#f59e0b" /> Light Header Preview
              </div>
              {activeLogo ? (
                <img src={activeLogo} alt="Light preview" style={{ maxHeight: 46, maxWidth: 200, objectFit: 'contain' }} />
              ) : (
                <div style={{ color: '#94a3b8', fontSize: 12 }}>Upload a logo to preview</div>
              )}
            </div>

            <div style={{ border: '1px solid #1e293b', borderRadius: 5, padding: '14px 18px', background: '#0f172a' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10.5, fontWeight: 700, color: '#94a3b8', marginBottom: 10 }}>
                <FaMoon size={11} color="#38bdf8" /> Dark Header Preview
              </div>
              {activeLogo ? (
                <img src={activeLogo} alt="Dark preview" style={{ maxHeight: 46, maxWidth: 200, objectFit: 'contain' }} />
              ) : (
                <div style={{ color: '#64748b', fontSize: 12 }}>Upload a logo to preview</div>
              )}
            </div>
          </div>
        </AdminCard>
      </div>
    </div>
  );
};

export default ManageLogo;
