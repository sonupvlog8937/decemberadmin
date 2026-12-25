import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Switch from '@mui/material/Switch';
import { IoMdClose } from 'react-icons/io';
import { FaCloudUploadAlt, FaStore, FaUndo } from 'react-icons/fa';
import { MdImage, MdInfo, MdLocalOffer, MdCategory, MdSell } from 'react-icons/md';
import { TbColorFilter, TbListDetails, TbSeo, TbSettings } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import UploadBox from '../../Components/UploadBox';
import ProductOptionsWithPrice from '../../Components/ProductOptionsWithPrice';
import { QuickDiscountBar, StockQuickBar, AutoSeoButton } from '../../Components/ProductFormKit';
import { MyContext } from '../../App';
import { deleteImages, editData, fetchDataFromApi } from '../../utils/api';
import { compressImageFile } from '../../utils/compressImage';
import { GO_MARKET_SHOP_ROLES, calcDiscountPercent, generateAutoSeo } from '../../utils/goMarketVerticals';
import GroceryEditProduct from './GroceryEditProduct';
import RestaurantEditProduct from './RestaurantEditProduct';
import {
  C, SECTIONS, MARKETPLACE_FORM_CSS, Section, Fld, chips, csvToList,
  GalleryImageManager, MarketplacePreviewCard,
} from './MarketplaceFormParts';

const emptyVal = (v) => v === '' || v === undefined || v === null;

const EditProduct = () => {
  const [formFields, setFormFields] = useState({
    name: '', description: '', images: [], brand: '', keywords: '', price: '', oldPrice: '',
    category: '', catName: '', catId: '', subCatId: '', subCat: '', thirdsubCat: '', thirdsubCatId: '',
    countInStock: '', isFeatured: false, discount: '', productRam: [], sale: 0, size: [], productWeight: [],
    colorOptions: [{ name: '', code: '', images: '' }], specifications: [{ key: '', value: '' }], productOptions: [],
    bannerTitleName: '', bannerimages: [], isDisplayOnHomeBanner: false,
    tags: '', searchKeywords: '', seoDescription: '', attributes: '', title: '', productType: '',
  });

  const [productCat, setProductCat] = useState('');
  const [productSubCat, setProductSubCat] = useState('');
  const [productThirdLavelCat, setProductThirdLavelCat] = useState('');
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
  const [dirty, setDirty] = useState(false);
  const snapshotRef = useRef(null);

  const history = useNavigate();
  const context = useContext(MyContext);
  const selectedCategory = context?.catData?.find((cat) => cat?._id === productCat);
  const availableSubCategories = selectedCategory?.children || [];
  const selectedSubCategory = availableSubCategories.find((s) => s?._id === productSubCat);
  const availableThirdLevelCategories = selectedSubCategory?.children || [];
  const activeCategoryName = selectedCategory?.name || formFields.catName || '';

  useEffect(() => {
    fetchDataFromApi('/api/product/productRAMS/get').then((res) => { if (res?.error === false) setProductRamsData(res?.data); });
    fetchDataFromApi('/api/product/productWeight/get').then((res) => { if (res?.error === false) setProductWeightData(res?.data); });
    fetchDataFromApi('/api/product/productSize/get').then((res) => { if (res?.error === false) setProductSizeData(res?.data); });

    fetchDataFromApi(`/api/product/${context?.isOpenFullScreenPanel?.id}`).then((res) => {
      const p = res?.product || {};
      const nextFields = {
        name: p.name || '', description: p.description || '', images: p.images || [], brand: p.brand || '',
        keywords: (p.keywords || []).join(', '), price: p.price ?? '', oldPrice: p.oldPrice ?? '',
        category: p.category, catName: p.catName, catId: p.catId || '', subCatId: p.subCatId || '', subCat: p.subCat,
        thirdsubCat: p.thirdsubCat, thirdsubCatId: p.thirdsubCatId || '', countInStock: p.countInStock ?? '',
        isFeatured: p.isFeatured, discount: p.discount ?? '', sale: p.sale || 0,
        productRam: p.productRam || [], size: p.size || [], productWeight: p.productWeight || [],
        colorOptions: (p.colorOptions || []).length !== 0
          ? p.colorOptions.map((item) => ({ ...item, images: (item.images || []).join(', ') }))
          : [{ name: '', code: '', images: '' }],
        specifications: (p.specifications || []).length !== 0 ? p.specifications : [{ key: '', value: '' }],
        productOptions: (p.productOptions || []).length !== 0 ? p.productOptions : [],
        bannerTitleName: p.bannerTitleName || '', bannerimages: p.bannerimages || [],
        isDisplayOnHomeBanner: p.isDisplayOnHomeBanner,
        tags: (p.tags || []).join(', '), searchKeywords: p.searchKeywords || '', seoDescription: p.seoDescription || '',
        attributes: p.attributes || '', title: p.title || '', productType: p.productType || '',
      };
      setFormFields(nextFields);
      setProductCat(p.catId || '');
      setProductSubCat(p.subCatId || '');
      setProductThirdLavelCat(p.thirdsubCatId || '');
      setProductRams(p.productRam || []);
      setProductSize(p.size || []);
      setProductWeight(p.productWeight || []);
      setCheckedSwitch(!!p.isDisplayOnHomeBanner);
      setPreviews(p.images || []);
      setCoverImage(p.coverImage || '');
      setBannerPreviews(p.bannerimages || []);

      snapshotRef.current = {
        formFields: nextFields,
        productCat: p.catId || '',
        productSubCat: p.subCatId || '',
        productThirdLavelCat: p.thirdsubCatId || '',
        productRams: p.productRam || [],
        productSize: p.size || [],
        productWeight: p.productWeight || [],
        checkedSwitch: !!p.isDisplayOnHomeBanner,
        previews: p.images || [],
        coverImage: p.coverImage || '',
        bannerPreviews: p.bannerimages || [],
      };
      setDirty(false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const discardChanges = () => {
    const s = snapshotRef.current;
    if (!s) return;
    setFormFields(JSON.parse(JSON.stringify(s.formFields)));
    setProductCat(s.productCat);
    setProductSubCat(s.productSubCat);
    setProductThirdLavelCat(s.productThirdLavelCat);
    setProductRams([...s.productRams]);
    setProductSize([...s.productSize]);
    setProductWeight([...s.productWeight]);
    setCheckedSwitch(s.checkedSwitch);
    setPreviews([...s.previews]);
    setCoverImage(s.coverImage);
    setBannerPreviews([...s.bannerPreviews]);
    setDirty(false);
  };

  const patch = (obj) => { setFormFields((p) => ({ ...p, ...obj })); setDirty(true); };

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
  const multi = (setter, key) => (e) => {
    const v = e.target.value;
    const arr = typeof v === 'string' ? v.split(',') : v;
    setter(arr);
    patch({ [key]: arr });
  };

  const onChangeInput = (e) => {
    const { name, value } = e.target;
    setDirty(true);
    setFormFields((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === 'price' || name === 'oldPrice') {
        updated.discount = calcDiscountPercent(updated.oldPrice, updated.price);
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

  const updateList = (key, i, field, value) => {
    setFormFields((p) => {
      const arr = [...p[key]];
      arr[i] = { ...arr[i], [field]: value };
      return { ...p, [key]: arr };
    });
    setDirty(true);
  };
  const addItem = (key, item) => patch({ [key]: [...formFields[key], item] });
  const removeItem = (key, i) => patch({ [key]: formFields[key].filter((_, idx) => idx !== i) });

  const setCoverImageFun = (arr) => {
    if (Array.isArray(arr) && arr[0]) {
      setCoverImage(arr[0]);
      setDirty(true);
    }
  };
  const removeImg = (image, index) => {
    deleteImages(`/api/category/deteleImage?img=${image}`).then(() => { setPreviews((p) => p.filter((_, i) => i !== index)); setDirty(true); });
  };
  const removeCoverImg = () => {
    if (!coverImage) return;
    deleteImages(`/api/category/deteleImage?img=${coverImage}`).then(() => { setCoverImage(''); setDirty(true); });
  };
  const removeBannerImg = (image, index) => {
    deleteImages(`/api/category/deteleImage?img=${image}`).then(() => { setBannerPreviews((p) => p.filter((_, i) => i !== index)); setDirty(true); });
  };
  const handleChangeSwitch = (e) => { setCheckedSwitch(e.target.checked); setDirty(true); };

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

  const hasStock = !emptyVal(formFields.countInStock);
  const hasAnyImage = previews.length > 0 || Boolean(coverImage);

  const checklist = useMemo(() => ([
    { id: 'basic', label: 'Product name', done: !emptyVal(formFields.name) },
    { id: 'basic', label: 'Description', done: !emptyVal(formFields.description) },
    { id: 'category', label: activeCategoryName || 'Category', done: !emptyVal(formFields.catId) },
    { id: 'price', label: 'Brand name', done: !emptyVal(formFields.brand) },
    { id: 'price', label: 'Selling price & MRP', done: !emptyVal(formFields.price) && !emptyVal(formFields.oldPrice) },
    { id: 'price', label: hasStock ? `Stock: ${formFields.countInStock}` : 'Stock count', done: hasStock },
    { id: 'images', label: hasAnyImage ? 'Images added' : 'Cover / gallery photo', done: hasAnyImage },
  ]), [formFields, activeCategoryName, hasStock, hasAnyImage]);

  const completion = Math.round((checklist.filter((c) => c.done).length / checklist.length) * 100);

  const handleSubmitg = (e) => {
    e.preventDefault();
    const checks = [
      [emptyVal(formFields.name), 'Please enter product name'],
      [emptyVal(formFields.description), 'Please enter product description'],
      [emptyVal(formFields.catId), 'Please select product category'],
      [emptyVal(formFields.price), 'Please enter product price'],
      [emptyVal(formFields.oldPrice), 'Please enter product MRP Price'],
      [emptyVal(formFields.countInStock), 'Please enter product stock'],
      [emptyVal(formFields.brand), 'Please enter product brand'],
      [!hasAnyImage, 'Please select product images or a cover image'],
    ];
    for (const [fail, msg] of checks) {
      if (fail) { context.alertBox('error', msg); return false; }
    }

    const finalImages = previews.length > 0 ? previews : (coverImage ? [coverImage] : []);
    const payload = {
      ...formFields,
      coverImage: coverImage || '',
      images: finalImages,
      bannerimages: bannerPreviews,
      isDisplayOnHomeBanner: checkedSwitch,
      rating: undefined,
      colorOptions: (formFields.colorOptions || [])
        .map((item) => ({ ...item, images: csvToList(item.images) }))
        .filter((item) => item.name),
      specifications: (formFields.specifications || []).filter((item) => item.key && item.value),
      productOptions: (formFields.productOptions || [])
        .filter((opt) => opt.name && opt.values && opt.values.length > 0)
        .map((opt) => ({
          name: opt.name,
          values: opt.values.filter((v) => v.value && v.price).map((v) => ({ value: v.value, price: Number(v.price), mrp: Number(v.mrp) || 0 })),
        })),
      keywords: csvToList(formFields.keywords),
      tags: csvToList(formFields.tags),
      searchKeywords: formFields.searchKeywords || '',
      seoDescription: formFields.seoDescription || '',
      attributes: formFields.attributes || '',
      title: formFields.title || formFields.name,
      productType: formFields.productType || '',
    };

    setIsLoading(true);
    editData(`/api/product/updateProduct/${context?.isOpenFullScreenPanel?.id}`, payload).then((res) => {
      if (res?.data?.error === false) {
        context.alertBox('success', res?.data?.message);
        setDirty(false);
        setTimeout(() => {
          setIsLoading(false);
          context.setIsOpenFullScreenPanel({ open: false });
          history('/products');
        }, 1000);
      } else {
        setIsLoading(false);
        context.alertBox('error', res?.data?.message);
      }
    }).catch(() => setIsLoading(false));
  };

  const go = (id) => document.getElementById(`ep-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const f = formFields;

  return (
    <section className="ep">
      <style>{MARKETPLACE_FORM_CSS}</style>

      {/* Sticky vibrant header */}
      <div className="ep-head">
        <div className="ep-hero-bar">
          <div>
            <span className="ep-hero-badge"><FaStore size={10} /> Edit Listing</span>
            <h1 className="ep-title">Edit Product</h1>
            <p className="ep-sub">Update pricing, stock, SEO, variants and photos with live storefront preview</p>
          </div>
          <div className="ep-prog">
            <div className="ep-prog-top"><span>Completion</span><span>{completion}%</span></div>
            <div className="ep-track"><div className="ep-fill" style={{ width: `${completion}%` }} /></div>
          </div>
        </div>
        <div className="ep-nav">
          {SECTIONS.map((s) => (
            <button key={s.id} type="button" className="ep-pill" style={{ '--c': s.color }} onClick={() => go(s.id)}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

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

            <Section id="category" color={C.category} icon={<MdCategory />} title="Category" sub="Assign product to categories" delay={80}>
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
            </Section>

            <Section id="price" color={C.price} icon={<MdLocalOffer />} title="Pricing & Inventory" sub="Selling price, MRP, quick discount presets & stock" delay={120}>
              <div className="ep-grid">
                <Fld label="Selling Price (₹) *"><input type="number" min="0" name="price" value={f.price} onChange={onChangeInput} placeholder="0.00" /></Fld>
                <Fld label="MRP Price (₹) *"><input type="number" min="0" name="oldPrice" value={f.oldPrice} onChange={onChangeInput} placeholder="0.00" /></Fld>
                <Fld label="Discount % (Auto)"><input type="number" name="discount" value={f.discount} readOnly placeholder="Auto-calculated" /></Fld>
                <Fld label="Stock Count *"><input type="number" min="0" name="countInStock" value={f.countInStock} onChange={onChangeInput} placeholder="0" /></Fld>
                <Fld label="Sales Count"><input type="number" min="0" name="sale" value={f.sale} onChange={onChangeInput} placeholder="0" /></Fld>
                <Fld label="Brand *"><input type="text" name="brand" value={f.brand} onChange={onChangeInput} placeholder="e.g. Apple" /></Fld>
              </div>
              <QuickDiscountBar
                mrp={f.oldPrice}
                selling={f.price}
                onApplySelling={(val) => {
                  const nextPrice = String(val);
                  patch({ price: nextPrice, discount: calcDiscountPercent(f.oldPrice, nextPrice) });
                }}
              />
              <StockQuickBar
                value={f.countInStock}
                onChange={(qty) => patch({ countInStock: String(qty) })}
              />
              {Number(f.discount) > 0 && <span className="ep-disc">{f.discount}% off for customers</span>}
            </Section>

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
                setList={(updater) => { setPreviews(updater); setDirty(true); }}
                onRemove={removeImg}
                onMakeCover={(img) => { setCoverImage(img); setDirty(true); }}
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
                    setList={(updater) => { setBannerPreviews(updater); setDirty(true); }}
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
            isGoMarketSeller={false}
            categoryName={activeCategoryName}
            checklist={checklist}
            onJump={go}
          />
        </div>

        {/* Sticky action bar */}
        <div className="ep-bar">
          <span className={`ep-dirty${dirty ? ' on' : ''}`}><i /> Unsaved changes</span>
          {dirty && snapshotRef.current && (
            <button type="button" className="ep-discard" onClick={discardChanges} disabled={isLoading}>
              <FaUndo size={11} style={{ marginRight: 5 }} /> Discard
            </button>
          )}
          <button type="submit" disabled={isLoading} className="ep-submit">
            {isLoading ? <><span className="ep-spinner" /> Saving…</> : <><FaCloudUploadAlt size={17} /> Save &amp; Update Product</>}
          </button>
        </div>
      </form>
    </section>
  );
};

const EditProductRoute = () => {
  const context = useContext(MyContext);
  const role = context?.userData?.role;

  if (GO_MARKET_SHOP_ROLES.includes(role)) return <GroceryEditProduct />;
  if (role === 'RESTAURANT_SELLER') return <RestaurantEditProduct />;
  return <EditProduct />;
};

export default EditProductRoute;
