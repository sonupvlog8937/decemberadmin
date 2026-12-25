import React, { useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import CircularProgress from '@mui/material/CircularProgress';
import { FiEdit3, FiGrid, FiImage } from 'react-icons/fi';
import { deleteImages, editData, fetchDataFromApi } from '../../utils/api';
import { MyContext } from '../../App';
import {
  ModalField,
  ModalFormShell,
  ModalMediaManager,
  crispSelectSx,
} from '../../Components/AdminModalKit';

export const BannerList2_Edit_Banner = () => {
  const [catId, setCatId] = useState('');
  const [subCatId, setSubCatId] = useState('');
  const [thirdsubCatId, setThirdsubCatId] = useState('');
  const [previews, setPreviews] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  const navigate = useNavigate();
  const context = useContext(MyContext);
  const bannerId = context?.isOpenFullScreenPanel?.id;

  useEffect(() => {
    if (!bannerId) {
      setIsFetching(false);
      return;
    }
    let cancelled = false;
    setIsFetching(true);

    fetchDataFromApi(`/api/bannerList2/${bannerId}`)
      .then((res) => {
        if (cancelled) return;
        const b = res?.banner;
        if (b) {
          setCatId(b.catId || '');
          setSubCatId(b.subCatId || '');
          setThirdsubCatId(b.thirdsubCatId || '');
          setPreviews(Array.isArray(b.images) ? b.images : []);
        } else {
          context?.alertBox?.('error', 'Failed to load banner details');
        }
      })
      .catch(() => {
        if (!cancelled) context?.alertBox?.('error', 'Failed to load banner details');
      })
      .finally(() => {
        if (!cancelled) setIsFetching(false);
      });

    return () => {
      cancelled = true;
    };
  }, [bannerId]);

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
      const res = await editData(`/api/bannerList2/${bannerId}`, {
        catId: catId || null,
        subCatId: subCatId || null,
        thirdsubCatId: thirdsubCatId || null,
        images: previews,
      });

      if (res?.error === true || res?.data?.error === true) {
        context?.alertBox?.('error', res?.data?.message || res?.message || 'Failed to update banner');
        return;
      }

      context?.alertBox?.('success', res?.data?.message || 'Banner updated successfully');
      context?.getCat?.();
      handleClose();
      navigate('/bannerlist2/List');
    } catch (err) {
      console.error('Update bannerList2 error:', err);
      context?.alertBox?.('error', 'Unable to update banner');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ModalFormShell
      badge="Edit Banner V2"
      badgeIcon={<FiEdit3 size={12} />}
      title="Edit Category Banner (V2)"
      subtitle="Update the target category link or swap the banner tile artwork."
      gradient="linear-gradient(120deg, #ec4899 0%, #8b5cf6 52%, #0ea5e9 100%)"
      submitLabel="Save Changes"
      isLoading={isLoading || isFetching}
      onSubmit={handleSubmit}
      onCancel={handleClose}
      footerInfo={`Target: ${selectedLabel} • ${previews.length} image${previews.length === 1 ? '' : 's'}`}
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
          <CircularProgress size={30} style={{ color: '#8b5cf6' }} />
          <span style={{ fontSize: 12.5, fontWeight: 700, color: '#64748b' }}>
            Loading banner details...
          </span>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.4fr) minmax(260px, 1fr)',
            gap: 14,
            alignItems: 'start',
          }}
        >
          <div className="ak-card" style={{ '--cc': '#ec4899', borderRadius: 6, marginBottom: 0 }}>
            <div className="ak-card-head">
              <div>
                <h2 className="ak-card-title">
                  <FiGrid style={{ color: '#ec4899' }} /> Banner Target &amp; Media
                </h2>
                <p className="ak-card-sub">Edit destination category or swap artwork.</p>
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
                  accent="#ec4899"
                  label="Upload Banner V2"
                  aspectRatio="4 / 3"
                  alertBox={context?.alertBox}
                />
              </ModalField>
            </div>
          </div>

          <div className="ak-card" style={{ '--cc': '#0ea5e9', borderRadius: 6, marginBottom: 0 }}>
            <div className="ak-card-head">
              <div>
                <h2 className="ak-card-title">
                  <FiImage style={{ color: '#0ea5e9' }} /> Live Tile Preview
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
                  background: 'linear-gradient(135deg, #fdf2f8, #e0f2fe)',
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
                  <FiImage size={30} color="#94a3b8" />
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
      )}
    </ModalFormShell>
  );
};

export default BannerList2_Edit_Banner;
