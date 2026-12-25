import React, { useContext, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import { FiGrid, FiImage, FiLayers } from 'react-icons/fi';
import { deleteImages, postData } from '../../utils/api';
import { MyContext } from '../../App';
import {
  ModalField,
  ModalFormShell,
  ModalMediaManager,
  crispSelectSx,
} from '../../Components/AdminModalKit';

export const BannerList2_AddBanner = () => {
  const [catId, setCatId] = useState('');
  const [subCatId, setSubCatId] = useState('');
  const [thirdsubCatId, setThirdsubCatId] = useState('');
  const [previews, setPreviews] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();
  const context = useContext(MyContext);

  const categories = useMemo(
    () => (Array.isArray(context?.catData) ? context.catData : []),
    [context?.catData]
  );

  const subCategories = useMemo(() => {
    if (catId) {
      const parent = categories.find((c) => c?._id === catId);
      return Array.isArray(parent?.children) ? parent.children : [];
    }
    return categories.flatMap((c) => (Array.isArray(c?.children) ? c.children : []));
  }, [categories, catId]);

  const thirdCategories = useMemo(() => {
    if (subCatId) {
      const sub = subCategories.find((s) => s?._id === subCatId);
      return Array.isArray(sub?.children) ? sub.children : [];
    }
    return subCategories.flatMap((s) => (Array.isArray(s?.children) ? s.children : []));
  }, [subCategories, subCatId]);

  const selectedLabel = useMemo(() => {
    const t = thirdCategories.find((x) => x?._id === thirdsubCatId);
    if (t) return t.name;
    const s = subCategories.find((x) => x?._id === subCatId);
    if (s) return s.name;
    const c = categories.find((x) => x?._id === catId);
    return c?.name || 'All Categories';
  }, [categories, subCategories, thirdCategories, catId, subCatId, thirdsubCatId]);

  const handleClose = () => {
    context?.setIsOpenFullScreenPanel?.({ open: false });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (previews.length === 0) {
      context?.alertBox?.('error', 'Please upload a banner image');
      return;
    }

    setIsLoading(true);
    try {
      const res = await postData('/api/bannerList2/add', {
        catId: catId || null,
        subCatId: subCatId || null,
        thirdsubCatId: thirdsubCatId || null,
        images: previews,
      });

      if (res?.error === true) {
        context?.alertBox?.('error', res?.message || 'Failed to add banner');
        return;
      }

      context?.alertBox?.('success', res?.message || 'Banner added successfully');
      context?.getCat?.();
      handleClose();
      navigate('/bannerlist2/List');
    } catch (err) {
      console.error('Add bannerList2 error:', err);
      context?.alertBox?.('error', 'Unable to save banner. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ModalFormShell
      badge="Banner List V2"
      badgeIcon={<FiLayers size={12} />}
      title="Add Category Banner (V2)"
      subtitle="Attach compact banner tiles directly to a category, sub category, or third level category."
      gradient="linear-gradient(120deg, #8b5cf6 0%, #ec4899 52%, #f59e0b 100%)"
      submitLabel="Publish Banner"
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onCancel={handleClose}
      onReset={() => {
        setCatId('');
        setSubCatId('');
        setThirdsubCatId('');
        setPreviews([]);
      }}
      footerInfo={`Target: ${selectedLabel} • ${previews.length} image${previews.length === 1 ? '' : 's'}`}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.4fr) minmax(260px, 1fr)',
          gap: 14,
          alignItems: 'start',
        }}
      >
        <div className="ak-card" style={{ '--cc': '#8b5cf6', borderRadius: 6, marginBottom: 0 }}>
          <div className="ak-card-head">
            <div>
              <h2 className="ak-card-title">
                <FiGrid style={{ color: '#8b5cf6' }} /> Banner Target &amp; Media
              </h2>
              <p className="ak-card-sub">Select destination category and upload artwork.</p>
            </div>
          </div>
          <div className="ak-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
              <ModalField label="Category">
                <Select
                  size="small"
                  fullWidth
                  displayEmpty
                  value={catId}
                  onChange={(e) => {
                    setCatId(e.target.value);
                    setSubCatId('');
                    setThirdsubCatId('');
                  }}
                  sx={crispSelectSx}
                >
                  <MenuItem value="">NONE</MenuItem>
                  {categories.map((cat) => (
                    <MenuItem value={cat?._id} key={cat?._id}>
                      {cat?.name}
                    </MenuItem>
                  ))}
                </Select>
              </ModalField>

              <ModalField label="Sub Category">
                <Select
                  size="small"
                  fullWidth
                  displayEmpty
                  value={subCatId}
                  onChange={(e) => {
                    setSubCatId(e.target.value);
                    setThirdsubCatId('');
                  }}
                  sx={crispSelectSx}
                >
                  <MenuItem value="">NONE</MenuItem>
                  {subCategories.map((sub) => (
                    <MenuItem value={sub?._id} key={sub?._id}>
                      {sub?.name}
                    </MenuItem>
                  ))}
                </Select>
              </ModalField>

              <ModalField label="Third Level Category">
                <Select
                  size="small"
                  fullWidth
                  displayEmpty
                  value={thirdsubCatId}
                  onChange={(e) => setThirdsubCatId(e.target.value)}
                  sx={crispSelectSx}
                >
                  <MenuItem value="">NONE</MenuItem>
                  {thirdCategories.map((t) => (
                    <MenuItem value={t?._id} key={t?._id}>
                      {t?.name}
                    </MenuItem>
                  ))}
                </Select>
              </ModalField>
            </div>

            <ModalField label="Banner Image" required>
              <ModalMediaManager
                images={previews}
                onChange={setPreviews}
                uploadUrl="/api/bannerList2/uploadImages"
                deleteImageFn={deleteImages}
                deleteUrlBase="/api/category/deteleImage"
                multiple={true}
                maxImages={4}
                accent="#8b5cf6"
                label="Upload Banner V2"
                aspectRatio="4 / 3"
                alertBox={context?.alertBox}
              />
            </ModalField>
          </div>
        </div>

        <div className="ak-card" style={{ '--cc': '#f59e0b', borderRadius: 6, marginBottom: 0 }}>
          <div className="ak-card-head">
            <div>
              <h2 className="ak-card-title">
                <FiImage style={{ color: '#f59e0b' }} /> Live Tile Preview
              </h2>
              <p className="ak-card-sub">Linked to: {selectedLabel}</p>
            </div>
          </div>
          <div className="ak-card-body">
            <div
              style={{
                aspectRatio: '4 / 3',
                borderRadius: 5,
                overflow: 'hidden',
                border: '1px solid #cbd5e1',
                background: 'linear-gradient(135deg, #f5f3ff, #fdf2f8)',
                display: 'grid',
                placeItems: 'center',
                position: 'relative',
              }}
            >
              {previews[0] ? (
                <img
                  src={previews[0]}
                  alt="Banner V2 preview"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <div style={{ textAlign: 'center', color: '#64748b' }}>
                  <FiImage size={30} style={{ margin: '0 auto 6px', opacity: 0.5 }} />
                  <div style={{ fontSize: 12, fontWeight: 700 }}>Banner preview</div>
                </div>
              )}
              <span
                className="ak-chip"
                style={{
                  position: 'absolute',
                  left: 8,
                  bottom: 8,
                  borderRadius: 4,
                  background: 'rgba(15,23,42,0.8)',
                  color: '#fff',
                  border: 0,
                }}
              >
                → {selectedLabel}
              </span>
            </div>
          </div>
        </div>
      </div>
    </ModalFormShell>
  );
};

export default BannerList2_AddBanner;
