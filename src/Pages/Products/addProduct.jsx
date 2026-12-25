import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import GroceryAddProduct from './GroceryAddProduct';
import RestaurantAddProduct from './RestaurantAddProduct';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Switch from '@mui/material/Switch';
import UploadBox from '../../Components/UploadBox';
import ProductOptionsWithPrice from '../../Components/ProductOptionsWithPrice';
import { QuickDiscountBar, StockQuickBar, AutoSeoButton } from '../../Components/ProductFormKit';
import { IoMdClose } from 'react-icons/io';
import { FaCloudUploadAlt, FaUndo, FaTrash, FaClock, FaStore } from 'react-icons/fa';
import { MdImage, MdInfo, MdLocalOffer, MdCategory, MdSell } from 'react-icons/md';
import { TbColorFilter, TbListDetails, TbSeo, TbSettings } from 'react-icons/tb';
import { MyContext } from '../../App';
import { deleteImages, fetchDataFromApi, postData } from '../../utils/api';
import { compressImageFile } from '../../utils/compressImage';
import { GO_MARKET_SHOP_ROLES, calcDiscountPercent, generateAutoSeo } from '../../utils/goMarketVerticals';
import { useNavigate } from 'react-router-dom';
import {
  C, SECTIONS, MARKETPLACE_FORM_CSS, Section, Fld, chips, csvToList,
  GalleryImageManager, MarketplacePreviewCard,
} from './MarketplaceFormParts';

const DRAFT_KEY = 'mkt_add_product_draft';

const EMPTY_FIELDS = {
  name: '', description: '', images: [], brand: '', keywords: '',
  price: '', oldPrice: '', category: '', catName: '', catId: '',
  subCatId: '', subCat: '', thirdsubCat: '', thirdsubCatId: '',
  countInStock: '', isFeatured: false, discount: '', sale: 0,
  productRam: [], size: [], productWeight: [],
  colorOptions: [{ name: '', code: '', images: '' }],
  productOptions: [],
  specifications: [{ key: '', value: '' }],
  bannerTitleName: '', bannerimages: [], isDisplayOnHomeBanner: false,
  tags: '', searchKeywords: '', seoDescription: '', attributes: '', title: '', productType: '',
};

const MarketplaceAddProduct = () => {
  const context = useContext(MyContext);
  const userRole = context?.userData?.role || '';
  const isAdmin = userRole === 'ADMIN';
  const isRestaurantSeller = userRole === 'RESTAURANT_SELLER';
  const isGoMarketSeller = isRestaurantSeller;
  const goMarketCategoryType = isRestaurantSeller ? 'restaurant' : '';
  const history = useNavigate();

  const [formFields, setFormFields] = useState(EMPTY_FIELDS);
  const [productCat, setProductCat] = useState('');
  const [productSubCat, setProductSubCat] = useState('');
  const [productThirdLavelCat, setProductThirdLavelCat] = useState('');
  const [productFeatured, setProductFeatured] = useState('');
  const [productRams, setProductRams] = useState([]);
  const [productRamsData, setProductRamsData] = useState([]);
  const [productWeight, setProductWeight] = useState([]);
  const [productWeightData, setProductWeightData] = useState([]);
  const [productSize, setProductSize] = useState([]);
  const [productSizeData, setProductSizeData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [previews, setPreviews] = useState([]);
  const [coverImage, setCoverImage] = useState('');
  const [bannerPreviews, setBannerPreviews] = useState([]);
  const [checkedSwitch, setCheckedSwitch] = useState(false);

  const [goMarketCategories, setGoMarketCategories] = useState([]);
  const [goMarketSubCategories, setGoMarketSubCategories] = useState([]);
  const [goMarketCategoryId, setGoMarketCategoryId] = useState('');
  const [goMarketSubCategoryId, setGoMarketSubCategoryId] = useState('');

  const [draftBanner, setDraftBanner] = useState(false);
  const [savedTick, setSavedTick] = useState(false);
  const pendingDraftRef = useRef(null);
  const saveTimerRef = useRef(null);

  const selectedCategory = context?.catData?.find((cat) => cat?._id === productCat);
  const availableSubCategories = selectedCategory?.children || [];
  const selectedSubCategory = availableSubCategories.find((sc) => sc?._id === productSubCat);
  const availableThirdLevelCategories = selectedSubCategory?.children || [];
  const activeCategoryName = isGoMarketSeller
    ? (goMarketCategories.find((c) => c._id === goMarketCategoryId)?.name || '')
    : (selectedCategory?.name || formFields.catName || '');

  useEffect(() => {
    if (!isGoMarketSeller) {
      fetchDataFromApi('/api/product/productRAMS/get').then((res) => { if (res?.error === false) setProductRamsData(res?.data); });
      fetchDataFromApi('/api/product/productWeight/get').then((res) => { if (res?.error === false) setProductWeightData(res?.data); });
      fetchDataFromApi('/api/product/productSize/get').then((res) => { if (res?.error === false) setProductSizeData(res?.data); });
    }
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && (parsed.formFields?.name || parsed.previews?.length || parsed.coverImage)) {
          pendingDraftRef.current = parsed;
          setDraftBanner(true);
        }
      }
    } catch (_) { /* ignore corrupt draft */ }
  }, [isGoMarketSeller]);

  useEffect(() => {
    if (!isGoMarketSeller || !goMarketCategoryType) return;
    fetchDataFromApi(`/api/go-market/categories?type=${goMarketCategoryType}&limit=100&status=active`).then((res) => {
      setGoMarketCategories(res?.data || []);
    });
  }, [isGoMarketSeller, goMarketCategoryType]);

  useEffect(() => {
    if (!goMarketCategoryId) {
      setGoMarketSubCategories([]);
      setGoMarketSubCategoryId('');
      return;
    }
    fetchDataFromApi(`/api/go-market/subcategories?parentId=${goMarketCategoryId}&limit=100&status=active`).then((res) => {
      setGoMarketSubCategories(res?.data || []);
    });
  }, [goMarketCategoryId]);

  /* ---------- draft auto-save ---------- */
  useEffect(() => {
    if (draftBanner) return undefined;
    const hasContent = formFields.name?.trim() || formFields.description?.trim() || previews.length > 0 || coverImage;
    if (!hasContent) return undefined;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({
          formFields, productCat, productSubCat, productThirdLavelCat, productFeatured,
          productRams, productWeight, productSize, previews, coverImage, bannerPreviews, checkedSwitch,
          savedAt: Date.now(),
        }));
        setSavedTick(true);
        setTimeout(() => setSavedTick(false), 1500);
      } catch (_) { /* storage full */ }
    }, 800);
    return () => clearTimeout(saveTimerRef.current);
  }, [formFields, productCat, productSubCat, productThirdLavelCat, productFeatured, productRams, productWeight, productSize, previews, coverImage, bannerPreviews, checkedSwitch, draftBanner]);

  const applyDraft = () => {
    const d = pendingDraftRef.current;
    if (!d) return;
    setFormFields({ ...EMPTY_FIELDS, ...(d.formFields || {}) });
    setProductCat(d.productCat || '');
    setProductSubCat(d.productSubCat || '');
    setProductThirdLavelCat(d.productThirdLavelCat || '');
    setProductFeatured(d.productFeatured ?? '');
    setProductRams(d.productRams || []);
    setProductWeight(d.productWeight || []);
    setProductSize(d.productSize || []);
    setPreviews(d.previews || []);
    setCoverImage(d.coverImage || '');
    setBannerPreviews(d.bannerPreviews || []);
    setCheckedSwitch(!!d.checkedSwitch);
    setDraftBanner(false);
  };
  const discardDraft = () => {
    try { localStorage.removeItem(DRAFT_KEY); } catch (_) { /* noop */ }
    pendingDraftRef.current = null;
    setDraftBanner(false);
  };
  const clearDraft = () => { try { localStorage.removeItem(DRAFT_KEY); } catch (_) { /* noop */ } };

  const patch = (obj) => setFormFields((p) => ({ ...p, ...obj }));

  const handleChangeProductCat = (e) => {
    const id = e.target.value;
    const cat = context?.catData?.find((c) => c?._id === id);
    setProductCat(id); setProductSubCat(''); setProductThirdLavelCat('');
    patch({ catId: id, category: id, catName: cat?.name || '', subCatId: '', subCat: '', thirdsubCatId: '', thirdsubCat: '' });
  };
  const handleChangeProductSubCat = (e) => {
    const id = e.target.value;
    const sc = availableSubCategories.find((s) => s?._id === id);
    setProductSubCat(id); setProductThirdLavelCat('');
    patch({ subCatId: id, subCat: sc?.name || '', thirdsubCatId: '', thirdsubCat: '' });
  };
  const handleChangeProductThirdLavelCat = (e) => {
    const id = e.target.value;
    const tc = availableThirdLevelCategories.find((t) => t?._id === id);
    setProductThirdLavelCat(id);
    patch({ thirdsubCatId: id, thirdsubCat: tc?.name || '' });
  };
  const handleChangeProductFeatured = (e) => { setProductFeatured(e.target.value); patch({ isFeatured: e.target.value }); };
  const multi = (setter, key) => (e) => {
    const v = e.target.value;
    const arr = typeof v === 'string' ? v.split(',') : v;
    setter(arr);
    patch({ [key]: arr });
  };

  const onChangeInput = (e) => {
    const { name, value } = e.target;
    setFormFields((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === 'price' || name === 'oldPrice') {
        updated.discount = isGoMarketSeller
          ? calcDiscountPercent(updated.price, updated.oldPrice)
          : calcDiscountPercent(updated.oldPrice, updated.price);
      }
      return updated;
    });
  };

  const handleAutoSeo = () => {
    if (!formFields.name.trim()) {
      context.alertBox('error', 'Please enter a product name first to auto-fill SEO.');
      document.getElementById('ep-basic')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const generated = generateAutoSeo({
      name: formFields.name,
      brand: formFields.brand,
      description: formFields.description,
      categoryName: activeCategoryName,
      productType: formFields.productType,
      verticalLabel: 'marketplace',
    });
    patch({
      title: formFields.title?.trim() ? formFields.title : generated.title,
      keywords: generated.keywords,
      tags: generated.tags,
      searchKeywords: generated.searchKeywords,
      seoDescription: generated.seoDescription,
    });
    context.alertBox('success', 'SEO fields auto-generated!');
  };

  const handleChangeSwitch = (e) => setCheckedSwitch(e.target.checked);

  const updateList = (key, i, field, value) => {
    setFormFields((p) => {
      const arr = [...p[key]];
      arr[i] = { ...arr[i], [field]: value };
      return { ...p, [key]: arr };
    });
  };
  const addItem = (key, item) => setFormFields((p) => ({ ...p, [key]: [...p[key], item] }));
  const removeItem = (key, i) => setFormFields((p) => ({ ...p, [key]: p[key].filter((_, idx) => idx !== i) }));

  const setCoverImageFun = (arr) => { if (Array.isArray(arr) && arr[0]) setCoverImage(arr[0]); };
  const removeImg = (image, index) => {
    deleteImages(`/api/category/deteleImage?img=${image}`).then(() => setPreviews((p) => p.filter((_, i) => i !== index)));
  };
  const removeCoverImg = () => {
    if (!coverImage) return;
    deleteImages(`/api/category/deteleImage?img=${coverImage}`).then(() => setCoverImage(''));
  };
  const removeBannerImg = (image, index) => {
    deleteImages(`/api/category/deteleImage?img=${image}`).then(() => setBannerPreviews((p) => p.filter((_, i) => i !== index)));
  };

  const uploadColorImages = async (index, colorItem, files) => {
    if (!files.length) return;
    const fd = new FormData();
    for (const file of files) {
      try {
        const compressed = await compressImageFile(file, { minKB: 100, maxKB: 200 });
        fd.append('images', compressed);
      } catch {
        fd.append('images', file);
      }
    }
    fetch(`${import.meta.env.VITE_API_URL}/api/product/uploadImages`, {
      method: 'POST', headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }, body: fd,
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.images) updateList('colorOptions', index, 'images', [...csvToList(colorItem.images), ...data.images].join(', '));
      })
      .catch((err) => console.error('Upload error:', err));
  };

  const hasStock = formFields.countInStock !== '' && formFields.countInStock !== null && formFields.countInStock !== undefined;
  const hasAnyImage = previews.length > 0 || Boolean(coverImage);

  const checklist = useMemo(() => {
    const f = formFields;
    if (isGoMarketSeller) {
      return [
        { id: 'basic', label: 'Product name', done: !!f.name?.trim() },
        { id: 'basic', label: 'Description', done: !!f.description?.trim() },
        { id: 'category', label: activeCategoryName || 'Category selected', done: !!goMarketCategoryId },
        { id: 'price', label: 'Price set', done: !!f.price && Number(f.price) > 0 },
        { id: 'images', label: 'Photo added', done: hasAnyImage },
      ];
    }
    return [
      { id: 'basic', label: 'Product name', done: !!f.name?.trim() },
      { id: 'basic', label: 'Description', done: !!f.description?.trim() },
      { id: 'category', label: activeCategoryName || 'Category', done: !!f.catId },
      { id: 'price', label: 'Brand name', done: !!f.brand?.trim() },
      { id: 'price', label: 'Selling price & MRP', done: !!f.price && Number(f.price) > 0 && !!f.oldPrice && Number(f.oldPrice) > 0 },
      { id: 'price', label: hasStock ? `Stock: ${f.countInStock}` : 'Stock count', done: hasStock },
      { id: 'images', label: hasAnyImage ? 'Images added' : 'Cover / gallery photo', done: hasAnyImage },
    ];
  }, [formFields, goMarketCategoryId, activeCategoryName, hasStock, hasAnyImage, isGoMarketSeller]);

  const completion = Math.round((checklist.filter((c) => c.done).length / checklist.length) * 100);

  const handleSubmitg = (e) => {
    e.preventDefault();
    const f = formFields;
    const checks = isGoMarketSeller
      ? [
        [!f.name?.trim(), 'Please enter product name'],
        [!f.description?.trim(), 'Please enter product description'],
        [!goMarketCategoryId, 'Please select Go Market category'],
        [!f.price, 'Please enter product price'],
        [isRestaurantSeller && !hasStock, 'Please enter product stock'],
        [!hasAnyImage, 'Please add product images'],
      ]
      : [
        [!f.name?.trim(), 'Please enter product name'],
        [!f.description?.trim(), 'Please enter product description'],
        [!f.catId, 'Please select product category'],
        [!f.price, 'Please enter product price'],
        [!f.oldPrice, 'Please enter product MRP price'],
        [!hasStock, 'Please enter product stock'],
        [!f.brand?.trim(), 'Please enter product brand'],
        [!hasAnyImage, 'Please add product images or a cover image'],
      ];
    for (const [cond, msg] of checks) { if (cond) { context.alertBox('error', msg); return false; } }

    const finalImages = previews.length > 0 ? previews : (coverImage ? [coverImage] : []);
    const payload = {
      ...f,
      coverImage: coverImage || '',
      images: finalImages,
      bannerimages: bannerPreviews,
      isDisplayOnHomeBanner: checkedSwitch,
      goMarketCategoryId: goMarketCategoryId || undefined,
      goMarketSubCategoryId: goMarketSubCategoryId || undefined,
      oldPrice: isGoMarketSeller ? (f.oldPrice || f.price) : f.oldPrice,
      colorOptions: (f.colorOptions || [])
        .map((item) => ({ ...item, images: csvToList(item.images) }))
        .filter((item) => item.name),
      productOptions: (f.productOptions || [])
        .filter((opt) => opt.name && opt.values && opt.values.length > 0)
        .map((opt) => ({
          name: opt.name,
          values: opt.values.filter((v) => v.value && v.price).map((v) => ({ value: v.value, price: Number(v.price), mrp: Number(v.mrp) || 0 })),
        })),
      specifications: (f.specifications || []).filter((item) => item.key && item.value),
      keywords: csvToList(f.keywords),
      tags: csvToList(f.tags),
      searchKeywords: f.searchKeywords || '',
      seoDescription: f.seoDescription || '',
      attributes: f.attributes || '',
      title: f.title || f.name,
      productType: f.productType || '',
    };

    setIsLoading(true);
    postData('/api/product/create', payload).then((res) => {
      if (res?.error === false) {
        clearDraft();
        context.alertBox('success', res?.message);
        setTimeout(() => { setIsLoading(false); context.setIsOpenFullScreenPanel({ open: false }); history('/products'); }, 1000);
      } else {
        setIsLoading(false);
        context.alertBox('error', res?.message);
      }
    }).catch(() => setIsLoading(false));
  };

  const go = (id) => document.getElementById(`ep-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const f = formFields;
  const visibleSections = SECTIONS.filter((s) => !(isGoMarketSeller && s.id === 'variants'));

  return (
    <section className="ep">
      <style>{MARKETPLACE_FORM_CSS}</style>

      {/* Sticky vibrant header */}
      <div className="ep-head">
        <div className="ep-hero-bar">
          <div>
            <span className="ep-hero-badge"><FaStore size={10} /> {isAdmin ? 'Admin Catalog' : 'Seller Catalog'}</span>
            <h1 className="ep-title">Add New Product</h1>
            <p className="ep-sub">Create a rich listing with quick discount presets, auto-SEO & live storefront preview</p>
          </div>
          <div className="ep-prog">
            <div className="ep-prog-top"><span>Completion</span><span>{completion}%</span></div>
            <div className="ep-track"><div className="ep-fill" style={{ width: `${completion}%` }} /></div>
            {savedTick && (
              <div style={{ fontSize: 10, color: '#bbf7d0', marginTop: 4, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <FaClock size={9} /> Draft saved locally
              </div>
            )}
          </div>
        </div>
        <div className="ep-nav">
          {visibleSections.map((s) => (
            <button key={s.id} type="button" className="ep-pill" style={{ '--c': s.color }} onClick={() => go(s.id)}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {draftBanner && (
        <div style={{ padding: '0 16px' }}>
          <div className="ep-draft">
            <span><FaUndo size={11} style={{ marginRight: 6 }} />Unsaved product draft found. Do you want to restore it?</span>
            <div className="ep-draft-btns">
              <button type="button" className="ep-draft-btn" onClick={applyDraft}><FaUndo size={10} /> Restore Draft</button>
              <button type="button" className="ep-draft-btn danger" onClick={discardDraft}><FaTrash size={10} /> Discard</button>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmitg}>
        <div className="ep-layout">
          <div className="ep-body">

            <Section id="basic" color={C.basic} icon={<MdInfo />} title="Basic Information" sub="Name, display title, description and keywords" delay={0}>
              <div className="ep-col">
                <Fld label="Product Name *"><input type="text" name="name" value={f.name} onChange={onChangeInput} placeholder="e.g. iPhone 15 Pro Max 256GB" /></Fld>
                <Fld label="Display Title (product page)"><input type="text" name="title" value={f.title} onChange={onChangeInput} placeholder="Leave blank to use product name" /></Fld>
                <Fld label="Product Description *"><textarea name="description" rows={5} value={f.description} onChange={onChangeInput} placeholder="Detailed product description…" /></Fld>
                <Fld label="Search Keywords (comma separated)"><input type="text" name="keywords" value={f.keywords} onChange={onChangeInput} placeholder="e.g. tshirt, cotton, summer wear" /></Fld>
              </div>
            </Section>

            <Section
              id="seo" color={C.seo} icon={<TbSeo />} title="SEO & Search Optimization" sub="Improve product discoverability across search" delay={40}
              right={<AutoSeoButton onClick={handleAutoSeo} disabled={!f.name?.trim()} />}
            >
              <div className="ep-col">
                <Fld label="Product Tags (comma separated)"><input type="text" name="tags" value={f.tags} onChange={onChangeInput} placeholder="e.g. trending, new, bestseller" /></Fld>
                <Fld label="Search Keywords"><input type="text" name="searchKeywords" value={f.searchKeywords} onChange={onChangeInput} placeholder="Additional search terms for better matching" /></Fld>
                <Fld label="SEO Description"><textarea name="seoDescription" rows={3} value={f.seoDescription} onChange={onChangeInput} placeholder="Short description for search engines" /></Fld>
                <div className="ep-grid">
                  <Fld label="Product Attributes"><input type="text" name="attributes" value={f.attributes} onChange={onChangeInput} placeholder="e.g. waterproof, wireless" /></Fld>
                  <Fld label="Product Type"><input type="text" name="productType" value={f.productType} onChange={onChangeInput} placeholder="e.g. Electronics, Clothing" /></Fld>
                </div>
              </div>
            </Section>

            <Section id="category" color={C.category} icon={<MdCategory />} title="Category" sub={isGoMarketSeller ? 'Select category added by admin' : 'Assign product to categories'} delay={80}>
              {isGoMarketSeller ? (
                <div className="ep-grid">
                  <Fld label="Go Market Category *">
                    <Select size="small" fullWidth displayEmpty value={goMarketCategoryId} onChange={(e) => { setGoMarketCategoryId(e.target.value); setGoMarketSubCategoryId(''); }}>
                      <MenuItem value="" disabled>Select category</MenuItem>
                      {goMarketCategories.map((cat) => <MenuItem key={cat._id} value={cat._id}>{cat.name}</MenuItem>)}
                    </Select>
                  </Fld>
                  <Fld label="Sub Category">
                    <Select size="small" fullWidth displayEmpty disabled={!goMarketCategoryId} value={goMarketSubCategoryId} onChange={(e) => setGoMarketSubCategoryId(e.target.value)}>
                      <MenuItem value="">Select sub category (optional)</MenuItem>
                      {goMarketSubCategories.map((sc) => <MenuItem key={sc._id} value={sc._id}>{sc.name}</MenuItem>)}
                    </Select>
                  </Fld>
                </div>
              ) : (
                <div className="ep-grid">
                  <Fld label="Category *">
                    <Select size="small" fullWidth displayEmpty value={productCat} onChange={handleChangeProductCat}>
                      <MenuItem value="" disabled>Select category</MenuItem>
                      {context?.catData?.map((cat) => <MenuItem key={cat._id} value={cat._id}>{cat.name}</MenuItem>)}
                    </Select>
                  </Fld>
                  <Fld label="Sub Category">
                    <Select size="small" fullWidth displayEmpty disabled={!productCat} value={productSubCat} onChange={handleChangeProductSubCat}>
                      <MenuItem value="">Select sub category</MenuItem>
                      {availableSubCategories.map((sc) => <MenuItem key={sc._id} value={sc._id}>{sc.name}</MenuItem>)}
                    </Select>
                  </Fld>
                  <Fld label="Third Level Category">
                    <Select size="small" fullWidth displayEmpty disabled={!productSubCat} value={productThirdLavelCat} onChange={handleChangeProductThirdLavelCat}>
                      <MenuItem value="">Select third level</MenuItem>
                      {availableThirdLevelCategories.map((tc) => <MenuItem key={tc._id} value={tc._id}>{tc.name}</MenuItem>)}
                    </Select>
                  </Fld>
                </div>
              )}
            </Section>

            <Section id="price" color={C.price} icon={<MdLocalOffer />} title="Pricing & Inventory" sub="Selling price, MRP, quick discount presets & stock" delay={120}>
              <div className="ep-grid">
                <Fld label={isGoMarketSeller ? 'MRP Price *' : 'Selling Price (₹) *'}><input type="number" min="0" name="price" value={f.price} onChange={onChangeInput} placeholder="0.00" /></Fld>
                {!isGoMarketSeller ? (
                  <>
                    <Fld label="MRP Price (₹) *"><input type="number" min="0" name="oldPrice" value={f.oldPrice} onChange={onChangeInput} placeholder="0.00" /></Fld>
                    <Fld label="Discount % (Auto)"><input type="number" name="discount" value={f.discount} readOnly placeholder="Auto-calculated" /></Fld>
                  </>
                ) : (
                  <Fld label="Discount Price (₹)"><input type="number" min="0" name="oldPrice" value={f.oldPrice} onChange={onChangeInput} placeholder="Optional discounted price" /></Fld>
                )}
                {(!isGoMarketSeller || isRestaurantSeller) && (
                  <Fld label="Stock Count *"><input type="number" min="0" name="countInStock" value={f.countInStock} onChange={onChangeInput} placeholder="0" /></Fld>
                )}
                {!isGoMarketSeller && (
                  <>
                    <Fld label="Sales Count"><input type="number" min="0" name="sale" value={f.sale} onChange={onChangeInput} placeholder="0" /></Fld>
                    <Fld label="Brand *"><input type="text" name="brand" value={f.brand} onChange={onChangeInput} placeholder="e.g. Apple" /></Fld>
                    {isAdmin && (
                      <Fld label="Is Featured?">
                        <Select size="small" fullWidth displayEmpty value={productFeatured} onChange={handleChangeProductFeatured}>
                          <MenuItem value="">Select</MenuItem>
                          <MenuItem value={true}>Yes — Featured</MenuItem>
                          <MenuItem value={false}>No</MenuItem>
                        </Select>
                      </Fld>
                    )}
                  </>
                )}
              </div>

              {!isGoMarketSeller ? (
                <QuickDiscountBar
                  mrp={f.oldPrice}
                  selling={f.price}
                  onApplySelling={(val) => {
                    const nextPrice = String(val);
                    const nextDisc = calcDiscountPercent(f.oldPrice, nextPrice);
                    patch({ price: nextPrice, discount: nextDisc });
                  }}
                />
              ) : (
                <QuickDiscountBar
                  mrp={f.price}
                  selling={f.oldPrice}
                  onApplySelling={(val) => patch({ oldPrice: String(val) })}
                />
              )}

              {(!isGoMarketSeller || isRestaurantSeller) && (
                <StockQuickBar
                  value={f.countInStock}
                  onChange={(qty) => patch({ countInStock: String(qty) })}
                />
              )}
              {!isGoMarketSeller && Number(f.discount) > 0 && <span className="ep-disc">{f.discount}% off for customers</span>}
            </Section>

            {!isGoMarketSeller && (
              <Section id="variants" color={C.variants} icon={<MdSell />} title="Product Variants" sub="RAM, size, weight options" delay={160}>
                <div className="ep-grid">
                  {productRamsData.length > 0 && (
                    <Fld label="RAM Options">
                      <Select multiple size="small" fullWidth value={productRams} onChange={multi(setProductRams, 'productRam')} renderValue={chips}>
                        {productRamsData.map((item, i) => <MenuItem key={i} value={item.name}>{item.name}</MenuItem>)}
                      </Select>
                    </Fld>
                  )}
                  {productWeightData.length > 0 && (
                    <Fld label="Weight Options">
                      <Select multiple size="small" fullWidth value={productWeight} onChange={multi(setProductWeight, 'productWeight')} renderValue={chips}>
                        {productWeightData.map((item, i) => <MenuItem key={i} value={item.name}>{item.name}</MenuItem>)}
                      </Select>
                    </Fld>
                  )}
                  {productSizeData.length > 0 && (
                    <Fld label="Size Options">
                      <Select multiple size="small" fullWidth value={productSize} onChange={multi(setProductSize, 'size')} renderValue={chips}>
                        {productSizeData.map((item, i) => <MenuItem key={i} value={item.name}>{item.name}</MenuItem>)}
                      </Select>
                    </Fld>
                  )}
                  {!productRamsData.length && !productWeightData.length && !productSizeData.length && (
                    <p style={{ color: '#94A3B8', margin: 0 }}>No variant options available yet.</p>
                  )}
                </div>
              </Section>
            )}

            <Section id="colour" color={C.colour} icon={<TbColorFilter />} title="Colour Options" sub="Colour variants with images" delay={180}>
              {f.colorOptions.map((colorItem, index) => (
                <div key={index} className="ep-card" style={{ '--c': C.colour }}>
                  <div className="ep-row3">
                    <Fld label="Colour Name"><input placeholder="Red" value={colorItem.name} onChange={(e) => updateList('colorOptions', index, 'name', e.target.value)} /></Fld>
                    <Fld label="Colour Code">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <input type="color" value={colorItem.code || '#000000'} onChange={(e) => updateList('colorOptions', index, 'code', e.target.value)}
                          style={{ width: 38, height: 38, borderRadius: 6, border: '1px solid #CBD5E1', cursor: 'pointer', padding: 2, flexShrink: 0 }} />
                        <input placeholder="#ff0000" value={colorItem.code} onChange={(e) => updateList('colorOptions', index, 'code', e.target.value)} />
                      </div>
                    </Fld>
                    <button type="button" className="ep-del" disabled={f.colorOptions.length === 1} onClick={() => removeItem('colorOptions', index)}><IoMdClose size={15} /></button>
                  </div>
                  <div>
                    <label className="ep-label">Colour Images</label>
                    <div className="ep-imgs" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(76px, 1fr))', gap: 8 }}>
                      {csvToList(colorItem.images).map((img, imgIdx) => (
                        <div key={imgIdx} className="ep-tile" style={{ '--c': C.colour }}>
                          <span className="ep-x" onClick={() => {
                            const imgs = csvToList(colorItem.images); imgs.splice(imgIdx, 1);
                            updateList('colorOptions', index, 'images', imgs.join(', '));
                          }}><IoMdClose size={11} /></span>
                          <div className="ep-tile-frame" style={{ height: 76 }}><img src={img} alt="" /></div>
                        </div>
                      ))}
                      <div className="ep-up" style={{ '--c': C.colour }}>
                        <MdImage size={22} /><span>Upload</span>
                        <input type="file" accept="image/*" multiple onChange={(e) => { uploadColorImages(index, colorItem, Array.from(e.target.files)); e.target.value = ''; }} />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              <button type="button" className="ep-add" style={{ '--c': C.colour }} onClick={() => addItem('colorOptions', { name: '', code: '', images: '' })}>+ Add Colour</button>
            </Section>

            <Section id="specs" color={C.specs} icon={<TbListDetails />} title="Specifications" sub="Display size, battery, material etc." delay={200}>
              {f.specifications.map((spec, index) => (
                <div key={index} className="ep-card" style={{ '--c': C.specs }}>
                  <div className="ep-row3">
                    <Fld label="Spec Key"><input placeholder="Display Size" value={spec.key} onChange={(e) => updateList('specifications', index, 'key', e.target.value)} /></Fld>
                    <Fld label="Spec Value"><input placeholder="6.7 inch OLED" value={spec.value} onChange={(e) => updateList('specifications', index, 'value', e.target.value)} /></Fld>
                    <button type="button" className="ep-del" disabled={f.specifications.length === 1} onClick={() => removeItem('specifications', index)}><IoMdClose size={15} /></button>
                  </div>
                </div>
              ))}
              <button type="button" className="ep-add" style={{ '--c': C.specs }} onClick={() => addItem('specifications', { key: '', value: '' })}>+ Add Specification</button>
            </Section>

            <Section id="options" color={C.options} icon={<TbSettings />} title="Product Options" sub="Options with individual prices" delay={220}>
              <ProductOptionsWithPrice value={f.productOptions} onChange={(opts) => patch({ productOptions: opts })} />
            </Section>

            <Section id="cover" color={C.cover} icon={<MdImage />} title="Cover Image" sub="Main thumbnail shown on homepage & product cards (auto-compressed 100–200 KB)" delay={240}>
              <div className="ep-imgs" style={{ gridTemplateColumns: coverImage ? '150px 1fr' : '1fr', alignItems: 'stretch' }}>
                {coverImage && (
                  <div className="ep-tile" style={{ '--c': C.cover }}>
                    <span className="ep-x" onClick={removeCoverImg}><IoMdClose size={12} /></span>
                    <div className="ep-tile-frame" style={{ height: 150, position: 'relative' }}>
                      <img src={coverImage} alt="Product cover" />
                      <span className="ep-cover-badge">COVER</span>
                    </div>
                  </div>
                )}
                <UploadBox
                  multiple={false}
                  name="images"
                  label={coverImage ? 'Change Cover Image' : 'Upload Cover Image'}
                  subLabel="Shown as main cover photo • 100–200 KB"
                  url="/api/product/uploadImages"
                  setPreviewsFun={setCoverImageFun}
                />
              </div>
            </Section>

            <Section id="images" color={C.images} icon={<MdImage />} title="Product Images *" sub="Drag tiles to reorder, Make Cover, or paste an image URL" delay={260}>
              <GalleryImageManager
                list={previews}
                setList={setPreviews}
                onRemove={removeImg}
                onMakeCover={(img) => setCoverImage(img)}
                uploadUrl="/api/product/uploadImages"
                uploadName="images"
                color={C.images}
              />
            </Section>

            <Section id="banner" color={C.banner} icon={<MdImage />} title="Banner Images" sub="Home banner display (optional)" delay={280}>
              <div className="ep-banner-box" style={{ '--c': C.banner }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>Display on Home Banner</div>
                    <div style={{ fontSize: 11.5, color: '#64748B' }}>Show this product on the home page banner slider</div>
                  </div>
                  <Switch onChange={handleChangeSwitch} checked={checkedSwitch} sx={{ ml: 'auto' }} />
                </div>
                <div style={{ marginBottom: 14 }}>
                  <GalleryImageManager
                    list={bannerPreviews}
                    setList={setBannerPreviews}
                    onRemove={removeBannerImg}
                    uploadUrl="/api/product/uploadBannerImages"
                    uploadName="bannerimages"
                    color={C.banner}
                    allowUrl={true}
                  />
                </div>
                <Fld label="Banner Title">
                  <input type="text" name="bannerTitleName" value={f.bannerTitleName} onChange={onChangeInput} placeholder="e.g. New Arrivals — Summer Collection" />
                </Fld>
              </div>
            </Section>
          </div>

          <MarketplacePreviewCard
            coverImage={coverImage}
            previews={previews}
            formFields={f}
            isGoMarketSeller={isGoMarketSeller}
            categoryName={activeCategoryName}
            checklist={checklist}
            onJump={go}
          />
        </div>

        {/* Sticky action bar */}
        <div className="ep-bar">
          <button type="submit" disabled={isLoading} className="ep-submit">
            {isLoading ? <><span className="ep-spinner" /> Publishing…</> : <><FaCloudUploadAlt size={17} /> Publish Product</>}
          </button>
        </div>
      </form>
    </section>
  );
};

const AddProduct = () => {
  const context = useContext(MyContext);
  const role = context?.userData?.role;

  if (GO_MARKET_SHOP_ROLES.includes(role)) return <GroceryAddProduct />;
  if (role === 'RESTAURANT_SELLER') return <RestaurantAddProduct />;
  return <MarketplaceAddProduct />;
};

export default AddProduct;
