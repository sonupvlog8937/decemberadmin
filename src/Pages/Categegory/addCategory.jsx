import React, { useContext, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiAlertTriangle, FiCheckCircle, FiFolderPlus, FiGrid, FiImage } from 'react-icons/fi';
import { deleteImages, postData } from '../../utils/api';
import { MyContext } from '../../App';
import {
  ModalField,
  ModalFormShell,
  ModalMediaManager,
  crispInputStyle,
} from '../../Components/AdminModalKit';

const AddCategory = () => {
  const [name, setName] = useState('');
  const [previews, setPreviews] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const context = useContext(MyContext);

  const isDuplicate = useMemo(() => {
    const clean = name.trim().toLowerCase();
    if (!clean) return false;
    return (context?.catData || []).some(
      (cat) => String(cat?.name || '').trim().toLowerCase() === clean
    );
  }, [name, context?.catData]);

  const handleClose = () => {
    context?.setIsOpenFullScreenPanel?.({ open: false });
  };

  const handleReset = () => {
    setName('');
    setPreviews([]);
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
    context?.setProgress?.(50);

    try {
      const res = await postData('/api/category/create', {
        name: cleanName,
        images: previews,
      });

      if (res?.error === true) {
        context?.alertBox?.('error', res?.message || 'Failed to create category');
        return;
      }

      context?.alertBox?.('success', res?.message || 'Category created successfully');
      context?.getCat?.();
      handleClose();
      navigate('/category/list');
    } catch (err) {
      console.error('Create category error:', err);
      context?.alertBox?.('error', 'Unable to create category. Please try again.');
    } finally {
      setIsLoading(false);
      context?.setProgress?.(100);
    }
  };

  return (
    <ModalFormShell
      badge="Catalog Management"
      badgeIcon={<FiFolderPlus size={12} />}
      title="Add New Category"
      subtitle="Create a top-level storefront category with cover imagery and live preview."
      gradient="linear-gradient(120deg, #4f46e5 0%, #7c3aed 48%, #ec4899 100%)"
      submitLabel="Create Category"
      isLoading={isLoading}
      onSubmit={handleSubmit}
      onCancel={handleClose}
      onReset={handleReset}
      footerInfo={`${previews.length} image${previews.length === 1 ? '' : 's'} attached${isDuplicate ? ' • Duplicate name warning' : ''}`}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 14,
          alignItems: 'start',
        }}
      >
        <div className="ak-card" style={{ '--cc': '#4f46e5', borderRadius: 6, marginBottom: 0 }}>
          <div className="ak-card-head">
            <div>
              <h2 className="ak-card-title">
                <FiGrid style={{ color: '#4f46e5' }} /> Category Details
              </h2>
              <p className="ak-card-sub">Clear, concise names improve search &amp; navigation.</p>
            </div>
          </div>
          <div className="ak-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <ModalField
              label="Category Name"
              required
              counter={`${name.trim().length}/60`}
              error={isDuplicate ? 'A category with this name already exists.' : ''}
              hint="Shown in app menus, storefront header, and commission rules."
            >
              <input
                type="text"
                maxLength={60}
                name="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Fashion, Electronics, Home Decor"
                style={{
                  ...crispInputStyle,
                  borderColor: isDuplicate ? '#f59e0b' : '#cbd5e1',
                }}
              />
            </ModalField>

            <ModalField
              label="Category Image"
              required
              hint="Upload square or landscape artwork (JPG, PNG, WebP). First image is used as the cover."
            >
              <ModalMediaManager
                images={previews}
                onChange={setPreviews}
                uploadUrl="/api/category/uploadImages"
                deleteImageFn={deleteImages}
                deleteUrlBase="/api/category/deteleImage"
                multiple={true}
                maxImages={6}
                accent="#4f46e5"
                label="Upload Category Image"
                alertBox={context?.alertBox}
              />
            </ModalField>
          </div>
        </div>

        <div className="ak-card" style={{ '--cc': '#ec4899', borderRadius: 6, marginBottom: 0 }}>
          <div className="ak-card-head">
            <div>
              <h2 className="ak-card-title">
                <FiImage style={{ color: '#ec4899' }} /> Live Storefront Preview
              </h2>
              <p className="ak-card-sub">How this category appears to customers.</p>
            </div>
            <span className={`ak-chip ${name.trim() && previews.length ? 'green' : 'amber'}`}>
              {name.trim() && previews.length ? (
                <>
                  <FiCheckCircle /> Ready
                </>
              ) : (
                <>
                  <FiAlertTriangle /> Incomplete
                </>
              )}
            </span>
          </div>
          <div className="ak-card-body">
            <div
              style={{
                border: '1px solid #e2e8f0',
                borderRadius: 5,
                padding: 18,
                background: 'linear-gradient(135deg, #eef2ff 0%, #fdf2f8 100%)',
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
                  boxShadow: '0 8px 20px -10px rgba(79,70,229,0.45)',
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
              <span className="ak-chip slate" style={{ borderRadius: 4 }}>
                Top-Level Category • {previews.length} {previews.length === 1 ? 'image' : 'images'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </ModalFormShell>
  );
};

export default AddCategory;
