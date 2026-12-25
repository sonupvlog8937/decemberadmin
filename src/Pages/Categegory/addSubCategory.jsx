import React, { useContext, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import CircularProgress from '@mui/material/CircularProgress';
import { FiChevronRight, FiFolderPlus, FiLayers, FiSave } from 'react-icons/fi';
import { postData, deleteImages } from '../../utils/api';
import { MyContext } from '../../App';
import {
  ModalField,
  ModalMediaManager,
  crispInputStyle,
  crispSelectSx,
} from '../../Components/AdminModalKit';

const AddSubCategory = () => {
  const context = useContext(MyContext);
  const navigate = useNavigate();

  const [subParentId, setSubParentId] = useState('');
  const [subName, setSubName] = useState('');
  const [subImages, setSubImages] = useState([]);
  const [isLoadingSub, setIsLoadingSub] = useState(false);

  const [thirdParentId, setThirdParentId] = useState('');
  const [thirdName, setThirdName] = useState('');
  const [thirdImages, setThirdImages] = useState([]);
  const [isLoadingThird, setIsLoadingThird] = useState(false);

  const topCategories = useMemo(
    () => (Array.isArray(context?.catData) ? context.catData : []),
    [context?.catData]
  );

  const allSubCategories = useMemo(() => {
    const list = [];
    topCategories.forEach((cat) => {
      (cat?.children || []).forEach((sub) => {
        list.push({ ...sub, rootName: cat?.name || '' });
      });
    });
    return list;
  }, [topCategories]);

  const selectedTopCat = useMemo(
    () => topCategories.find((c) => c?._id === subParentId) || null,
    [topCategories, subParentId]
  );

  const selectedSubCat = useMemo(
    () => allSubCategories.find((s) => s?._id === thirdParentId) || null,
    [allSubCategories, thirdParentId]
  );

  const handleCreateSub = async (e) => {
    e.preventDefault();
    const cleanName = subName.trim();
    if (!subParentId) {
      context?.alertBox?.('error', 'Please select parent category');
      return;
    }
    if (!cleanName) {
      context?.alertBox?.('error', 'Please enter sub category name');
      return;
    }

    setIsLoadingSub(true);
    try {
      const res = await postData('/api/category/create', {
        name: cleanName,
        images: subImages,
        parentId: subParentId,
        parentCatName: selectedTopCat?.name || null,
      });

      if (res?.error === true) {
        context?.alertBox?.('error', res?.message || 'Failed to create sub category');
        return;
      }

      context?.alertBox?.('success', res?.message || 'Sub category created');
      context?.getCat?.();
      setSubName('');
      setSubImages([]);
      context?.setIsOpenFullScreenPanel?.({ open: false });
      navigate('/subCategory/list');
    } catch (err) {
      console.error('Create sub category error:', err);
      context?.alertBox?.('error', 'Unable to create sub category');
    } finally {
      setIsLoadingSub(false);
    }
  };

  const handleCreateThird = async (e) => {
    e.preventDefault();
    const cleanName = thirdName.trim();
    if (!thirdParentId) {
      context?.alertBox?.('error', 'Please select parent sub category');
      return;
    }
    if (!cleanName) {
      context?.alertBox?.('error', 'Please enter third level category name');
      return;
    }

    setIsLoadingThird(true);
    try {
      const res = await postData('/api/category/create', {
        name: cleanName,
        images: thirdImages,
        parentId: thirdParentId,
        parentCatName: selectedSubCat?.name || null,
      });

      if (res?.error === true) {
        context?.alertBox?.('error', res?.message || 'Failed to create third level category');
        return;
      }

      context?.alertBox?.('success', res?.message || 'Third level category created');
      context?.getCat?.();
      setThirdName('');
      setThirdImages([]);
      context?.setIsOpenFullScreenPanel?.({ open: false });
      navigate('/subCategory/list');
    } catch (err) {
      console.error('Create third level category error:', err);
      context?.alertBox?.('error', 'Unable to create third level category');
    } finally {
      setIsLoadingThird(false);
    }
  };

  return (
    <section
      className="ak-root"
      style={{
        background: 'linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)',
        minHeight: 'calc(100vh - 64px)',
        padding: '14px 16px 32px',
      }}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <header
          className="ak-hero"
          style={{
            '--ak-hg': 'linear-gradient(120deg, #4f46e5 0%, #0ea5e9 52%, #ec4899 100%)',
            borderRadius: 6,
            padding: '15px 18px',
            marginBottom: 14,
          }}
        >
          <div>
            <span className="ak-hero-badge" style={{ borderRadius: 4 }}>
              <FiLayers size={12} /> Category Hierarchy
            </span>
            <h1 className="ak-hero-title" style={{ fontSize: 19 }}>
              Add Sub &amp; Third Level Categories
            </h1>
            <p className="ak-hero-sub">
              Build clean multi-level catalog trees. Images are optional for sub and third level categories.
            </p>
          </div>
          <div className="ak-hero-meta" style={{ marginTop: 0 }}>
            <span className="ak-hero-pill">{topCategories.length} Top Categories</span>
            <span className="ak-hero-pill">{allSubCategories.length} Sub Categories</span>
          </div>
        </header>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
            gap: 14,
            alignItems: 'start',
          }}
        >
          {/* Level 2: Sub Category */}
          <form
            onSubmit={handleCreateSub}
            className="ak-card"
            style={{ '--cc': '#4f46e5', borderRadius: 6, marginBottom: 0 }}
          >
            <div className="ak-card-head">
              <div>
                <h2 className="ak-card-title">
                  <FiFolderPlus style={{ color: '#4f46e5' }} /> Level 2 — Sub Category
                </h2>
                <p className="ak-card-sub">Attach under a top-level category.</p>
              </div>
              <span className="ak-chip" style={{ borderRadius: 4 }}>Sub</span>
            </div>
            <div className="ak-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 5,
                  padding: '7px 10px',
                  borderRadius: 4,
                  background: '#eef2ff',
                  border: '1px solid #c7d2fe',
                  fontSize: 11.5,
                  fontWeight: 700,
                  color: '#3730a3',
                }}
              >
                <span>{selectedTopCat?.name || 'Select Parent'}</span>
                <FiChevronRight size={13} />
                <span style={{ color: subName.trim() ? '#0f172a' : '#94a3b8' }}>
                  {subName.trim() || 'Sub Category'}
                </span>
              </div>

              <ModalField label="Parent Category" required>
                <Select
                  size="small"
                  fullWidth
                  displayEmpty
                  value={subParentId}
                  onChange={(e) => setSubParentId(e.target.value)}
                  sx={crispSelectSx}
                >
                  <MenuItem value="">
                    <em>Select a top-level category</em>
                  </MenuItem>
                  {topCategories.map((item) => (
                    <MenuItem key={item?._id} value={item?._id}>
                      {item?.name}
                    </MenuItem>
                  ))}
                </Select>
              </ModalField>

              <ModalField label="Sub Category Name" required counter={`${subName.trim().length}/60`}>
                <input
                  type="text"
                  maxLength={60}
                  value={subName}
                  onChange={(e) => setSubName(e.target.value)}
                  placeholder="e.g. Men's T-Shirts, Smartphones"
                  style={crispInputStyle}
                />
              </ModalField>

              <ModalField label="Sub Category Image (Optional)">
                <ModalMediaManager
                  images={subImages}
                  onChange={setSubImages}
                  uploadUrl="/api/category/uploadImages"
                  deleteImageFn={deleteImages}
                  deleteUrlBase="/api/category/deteleImage"
                  multiple={true}
                  maxImages={4}
                  accent="#4f46e5"
                  label="Upload Sub Image"
                  alertBox={context?.alertBox}
                />
              </ModalField>

              <button
                type="submit"
                disabled={isLoadingSub}
                className="ak-btn primary"
                style={{
                  '--ak-btn-g': 'linear-gradient(120deg, #4f46e5, #0ea5e9)',
                  width: '100%',
                  height: 38,
                  borderRadius: 4,
                }}
              >
                {isLoadingSub ? (
                  <>
                    <CircularProgress size={16} color="inherit" /> Saving...
                  </>
                ) : (
                  <>
                    <FiSave /> Create Sub Category
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Level 3: Third Level Category */}
          <form
            onSubmit={handleCreateThird}
            className="ak-card"
            style={{ '--cc': '#ec4899', borderRadius: 6, marginBottom: 0 }}
          >
            <div className="ak-card-head">
              <div>
                <h2 className="ak-card-title">
                  <FiLayers style={{ color: '#ec4899' }} /> Level 3 — Third Level Category
                </h2>
                <p className="ak-card-sub">Attach under an existing sub category.</p>
              </div>
              <span className="ak-chip rose" style={{ borderRadius: 4 }}>Level 3</span>
            </div>
            <div className="ak-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 5,
                  padding: '7px 10px',
                  borderRadius: 4,
                  background: '#fdf2f8',
                  border: '1px solid #fbcfe8',
                  fontSize: 11.5,
                  fontWeight: 700,
                  color: '#9d174d',
                }}
              >
                <span>{selectedSubCat?.rootName || 'Root'}</span>
                <FiChevronRight size={13} />
                <span>{selectedSubCat?.name || 'Select Sub Category'}</span>
                <FiChevronRight size={13} />
                <span style={{ color: thirdName.trim() ? '#0f172a' : '#94a3b8' }}>
                  {thirdName.trim() || 'Third Level'}
                </span>
              </div>

              <ModalField label="Parent Sub Category" required>
                <Select
                  size="small"
                  fullWidth
                  displayEmpty
                  value={thirdParentId}
                  onChange={(e) => setThirdParentId(e.target.value)}
                  sx={crispSelectSx}
                >
                  <MenuItem value="">
                    <em>Select a sub category</em>
                  </MenuItem>
                  {allSubCategories.map((sub) => (
                    <MenuItem key={sub?._id} value={sub?._id}>
                      {sub?.name} {sub?.rootName ? `(${sub.rootName})` : ''}
                    </MenuItem>
                  ))}
                </Select>
              </ModalField>

              <ModalField label="Third Level Category Name" required counter={`${thirdName.trim().length}/60`}>
                <input
                  type="text"
                  maxLength={60}
                  value={thirdName}
                  onChange={(e) => setThirdName(e.target.value)}
                  placeholder="e.g. Oversized Tees, Gaming Phones"
                  style={crispInputStyle}
                />
              </ModalField>

              <ModalField label="Third Level Image (Optional)">
                <ModalMediaManager
                  images={thirdImages}
                  onChange={setThirdImages}
                  uploadUrl="/api/category/uploadImages"
                  deleteImageFn={deleteImages}
                  deleteUrlBase="/api/category/deteleImage"
                  multiple={true}
                  maxImages={4}
                  accent="#ec4899"
                  label="Upload Level 3 Image"
                  alertBox={context?.alertBox}
                />
              </ModalField>

              <button
                type="submit"
                disabled={isLoadingThird}
                className="ak-btn primary"
                style={{
                  '--ak-btn-g': 'linear-gradient(120deg, #ec4899, #7c3aed)',
                  width: '100%',
                  height: 38,
                  borderRadius: 4,
                }}
              >
                {isLoadingThird ? (
                  <>
                    <CircularProgress size={16} color="inherit" /> Saving...
                  </>
                ) : (
                  <>
                    <FiSave /> Create Third Level Category
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

export default AddSubCategory;
