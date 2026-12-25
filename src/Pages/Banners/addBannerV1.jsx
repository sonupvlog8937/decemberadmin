import React, { useContext, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import { FiAlignLeft, FiAlignRight, FiImage, FiTag } from 'react-icons/fi';
import { deleteImages, postData } from '../../utils/api';
import { MyContext } from '../../App';
import {
  ModalField,
  ModalFormShell,
  ModalMediaManager,
  crispInputStyle,
  crispSelectSx,
} from '../../Components/AdminModalKit';

export const AddBannerV1 = () => {
  const [bannerTitle, setBannerTitle] = useState('');
  const [price, setPrice] = useState('');
  const [catId, setCatId] = useState('');
  const [subCatId, setSubCatId] = useState('');
  const [thirdsubCatId, setThirdsubCatId] = useState('');
  const [alignInfo, setAlignInfo] = useState('left');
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

  const handleClose = () => {
    context?.setIsOpenFullScreenPanel?.({ open: false });
  };

  const handleReset = () => {
    setBannerTitle('');
    setPrice('');
    setCatId('');
    setSubCatId('');
    setThirdsubCatId('');
    setAlignInfo('left');
    setPreviews([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!bannerTitle.trim()) {
      context?.alertBox?.('error', 'Please enter banner title');
      return;
    }
    if (!String(price).trim()) {
      context?.alertBox?.('error', 'Please enter starting price');
      return;
    }
    if (previews.length === 0) {
      context?.alertBox?.('error', 'Please upload a banner image');
      return;
    }

    setIsLoading(true);
    try {
      const res = await postData('/api/bannerV1/add', {
        bannerTitle: bannerTitle.trim(),
        price,
        catId: catId || null,
        subCatId: subCatId || null,
        thirdsubCatId: thirdsubCatId || null,
        alignInfo,
        images: previews,
      });

      if (res?.error === true) {
        context?.alertBox?.('error', res?.message || 'Failed to create banner');
        return;
      }

      context?.alertBox?.('success', res?.message || 'Promotional banner created');
      context?.getCat?.();
      handleClose();
      navigate('/bannerV1/list');
    } catch (err) {
      console.error('Create banner V1 error:', err);
      context?.alertBox?.('error', 'Unable to save banner. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ModalFormShell
      badge="Promo Banner V1"
      badgeIcon={<FiTag size={12} />}
      title="Add Promotional Banner"
      subtitle="Link a promotional banner card to any category level with custom price badge & text alignment."
      gradient="linear-gradient(120deg, #10b981 0%, #0ea5e9 52%, #4f46e5 100%)"
      submitLabel="Publish Banner"
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onCancel={handleClose}
      onReset={handleReset}
      footerInfo={`Align: ${alignInfo.toUpperCase()} • ${previews.length} image${previews.length === 1 ? '' : 's'}`}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.45fr) minmax(280px, 1fr)',
          gap: 14,
          alignItems: 'start',
        }}
      >
        <div className="ak-card" style={{ '--cc': '#10b981', borderRadius: 6, marginBottom: 0 }}>
          <div className="ak-card-head">
            <div>
              <h2 className="ak-card-title">Banner Configuration</h2>
              <p className="ak-card-sub">Smart cascading dropdowns filter child categories automatically.</p>
            </div>
          </div>
          <div className="ak-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              <ModalField label="Banner Title" required>
                <input
                  type="text"
                  value={bannerTitle}
                  onChange={(e) => setBannerTitle(e.target.value)}
                  placeholder="e.g. Summer Fashion Sale"
                  style={crispInputStyle}
                />
              </ModalField>

              <ModalField label="Starting Price (₹)" required>
                <input
                  type="number"
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g. 499"
                  style={crispInputStyle}
                />
              </ModalField>
            </div>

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

            <ModalField label="Text Alignment">
              <div style={{ display: 'flex', gap: 8 }}>
                {[
                  { value: 'left', label: 'Left Align', icon: <FiAlignLeft /> },
                  { value: 'right', label: 'Right Align', icon: <FiAlignRight /> },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setAlignInfo(opt.value)}
                    className={`ak-tab${alignInfo === opt.value ? ' active' : ''}`}
                    style={{
                      borderRadius: 4,
                      '--ak-tab-g': 'linear-gradient(120deg, #10b981, #0ea5e9)',
                    }}
                  >
                    {opt.icon} {opt.label}
                  </button>
                ))}
              </div>
            </ModalField>

            <ModalField label="Banner Image" required>
              <ModalMediaManager
                images={previews}
                onChange={setPreviews}
                uploadUrl="/api/bannerV1/uploadImages"
                deleteImageFn={deleteImages}
                deleteUrlBase="/api/category/deteleImage"
                multiple={true}
                maxImages={4}
                accent="#10b981"
                label="Upload Banner"
                aspectRatio="16 / 9"
                alertBox={context?.alertBox}
              />
            </ModalField>
          </div>
        </div>

        <div className="ak-card" style={{ '--cc': '#0ea5e9', borderRadius: 6, marginBottom: 0 }}>
          <div className="ak-card-head">
            <div>
              <h2 className="ak-card-title">
                <FiImage style={{ color: '#0ea5e9' }} /> Live Banner Preview
              </h2>
              <p className="ak-card-sub">Shows text alignment &amp; price overlay.</p>
            </div>
          </div>
          <div className="ak-card-body">
            <div
              style={{
                position: 'relative',
                aspectRatio: '16 / 9',
                borderRadius: 5,
                overflow: 'hidden',
                border: '1px solid #cbd5e1',
                background: 'linear-gradient(135deg, #ecfdf5 0%, #e0f2fe 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: alignInfo === 'right' ? 'flex-end' : 'flex-start',
                padding: 18,
              }}
            >
              {previews[0] && (
                <img
                  src={previews[0]}
                  alt={bannerTitle || 'Banner preview'}
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                />
              )}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    alignInfo === 'right'
                      ? 'linear-gradient(270deg, rgba(15,23,42,0.72) 0%, transparent 72%)'
                      : 'linear-gradient(90deg, rgba(15,23,42,0.72) 0%, transparent 72%)',
                }}
              />
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  color: '#fff',
                  textAlign: alignInfo === 'right' ? 'right' : 'left',
                  maxWidth: '68%',
                }}
              >
                <div style={{ fontSize: 16, fontWeight: 800, lineHeight: 1.2 }}>
                  {bannerTitle.trim() || 'Banner Title Here'}
                </div>
                <div style={{ fontSize: 12, opacity: 0.9, marginTop: 4 }}>
                  Starting at{' '}
                  <strong style={{ color: '#fde047', fontSize: 15 }}>
                    ₹{price || '0'}
                  </strong>
                </div>
                <span
                  style={{
                    display: 'inline-block',
                    marginTop: 9,
                    padding: '4px 10px',
                    borderRadius: 4,
                    background: '#fff',
                    color: '#0f172a',
                    fontSize: 10.5,
                    fontWeight: 800,
                  }}
                >
                  SHOP NOW
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ModalFormShell>
  );
};

export default AddBannerV1;
