import React, { useContext, useEffect, useState } from 'react';
import CircularProgress from '@mui/material/CircularProgress';
import { FiCheckCircle, FiEdit3, FiGrid, FiImage } from 'react-icons/fi';
import { deleteImages, editData, fetchDataFromApi } from '../../utils/api';
import { MyContext } from '../../App';
import {
  ModalField,
  ModalFormShell,
  ModalMediaManager,
  crispInputStyle,
} from '../../Components/AdminModalKit';

const EditCategory = () => {
  const [name, setName] = useState('');
  const [previews, setPreviews] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  const context = useContext(MyContext);
  const categoryId = context?.isOpenFullScreenPanel?.id;

  useEffect(() => {
    if (!categoryId) {
      setIsFetching(false);
      return;
    }
    let cancelled = false;
    setIsFetching(true);

    fetchDataFromApi(`/api/category/${categoryId}`)
      .then((res) => {
        if (cancelled) return;
        const cat = res?.category;
        if (cat) {
          setName(cat.name || '');
          setPreviews(Array.isArray(cat.images) ? cat.images : []);
        } else {
          context?.alertBox?.('error', 'Failed to load category details');
        }
      })
      .catch(() => {
        if (!cancelled) context?.alertBox?.('error', 'Failed to load category details');
      })
      .finally(() => {
        if (!cancelled) setIsFetching(false);
      });

    return () => {
      cancelled = true;
    };
  }, [categoryId]);

  const handleClose = () => {
    context?.setIsOpenFullScreenPanel?.({ open: false });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = name.trim();

    if (!cleanName) {
      context?.alertBox?.('error', 'Please enter category name');
      return;
    }
    if (previews.length === 0) {
      context?.alertBox?.('error', 'Please upload at least one category image');
      return;
    }

    setIsLoading(true);
    try {
      const res = await editData(`/api/category/${categoryId}`, {
        name: cleanName,
        images: previews,
      });

      if (res?.error === true || res?.data?.error === true) {
        context?.alertBox?.('error', res?.data?.message || res?.message || 'Failed to update category');
        return;
      }

      context?.alertBox?.('success', res?.data?.message || 'Category updated successfully');
      context?.getCat?.();
      handleClose();
    } catch (err) {
      console.error('Update category error:', err);
      context?.alertBox?.('error', 'Unable to update category. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ModalFormShell
      badge="Edit Category"
      badgeIcon={<FiEdit3 size={12} />}
      title={`Edit Category${name ? `: ${name}` : ''}`}
      subtitle="Update the category title and cover gallery. Changes sync across storefront & filters."
      gradient="linear-gradient(120deg, #0ea5e9 0%, #4f46e5 52%, #7c3aed 100%)"
      submitLabel="Save Changes"
      isLoading={isLoading || isFetching}
      onSubmit={handleSubmit}
      onCancel={handleClose}
      footerInfo={`${previews.length} image${previews.length === 1 ? '' : 's'} attached`}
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
          <CircularProgress size={30} style={{ color: '#4f46e5' }} />
          <span style={{ fontSize: 12.5, fontWeight: 700, color: '#64748b' }}>
            Loading category details...
          </span>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 14,
            alignItems: 'start',
          }}
        >
          <div className="ak-card" style={{ '--cc': '#0ea5e9', borderRadius: 6, marginBottom: 0 }}>
            <div className="ak-card-head">
              <div>
                <h2 className="ak-card-title">
                  <FiGrid style={{ color: '#0ea5e9' }} /> Category Details
                </h2>
                <p className="ak-card-sub">Edit display name and manage uploaded artwork.</p>
              </div>
            </div>
            <div className="ak-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <ModalField
                label="Category Name"
                required
                counter={`${name.trim().length}/60`}
                hint="Displayed across navigation menus, filters, and commission setup."
              >
                <input
                  type="text"
                  maxLength={60}
                  name="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter category name"
                  style={crispInputStyle}
                />
              </ModalField>

              <ModalField
                label="Category Image"
                required
                hint="Reorder images to set the cover image (#1 COVER)."
              >
                <ModalMediaManager
                  images={previews}
                  onChange={setPreviews}
                  uploadUrl="/api/category/uploadImages"
                  deleteImageFn={deleteImages}
                  deleteUrlBase="/api/category/deteleImage"
                  multiple={true}
                  maxImages={6}
                  accent="#0ea5e9"
                  label="Upload Image"
                  alertBox={context?.alertBox}
                />
              </ModalField>
            </div>
          </div>

          <div className="ak-card" style={{ '--cc': '#7c3aed', borderRadius: 6, marginBottom: 0 }}>
            <div className="ak-card-head">
              <div>
                <h2 className="ak-card-title">
                  <FiImage style={{ color: '#7c3aed' }} /> Live Storefront Preview
                </h2>
                <p className="ak-card-sub">Preview of the updated category tile.</p>
              </div>
              <span className="ak-chip green">
                <FiCheckCircle /> Editing
              </span>
            </div>
            <div className="ak-card-body">
              <div
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: 5,
                  padding: 18,
                  background: 'linear-gradient(135deg, #e0f2fe 0%, #ede9fe 100%)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 10,
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    width: 96,
                    height: 96,
                    borderRadius: 5,
                    overflow: 'hidden',
                    border: '2px solid #fff',
                    boxShadow: '0 8px 20px -10px rgba(79,70,229,0.4)',
                    background: '#fff',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  {previews[0] ? (
                    <img
                      src={previews[0]}
                      alt={name || 'Category'}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <FiImage size={30} color="#94a3b8" />
                  )}
                </div>
                <div style={{ fontSize: 15, fontWeight: 800, color: '#0f172a' }}>
                  {name.trim() || 'Category Name'}
                </div>
                <span className="ak-chip sky" style={{ borderRadius: 4 }}>
                  ID: {String(categoryId || '').slice(-6)} • {previews.length} {previews.length === 1 ? 'image' : 'images'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </ModalFormShell>
  );
};

export default EditCategory;
