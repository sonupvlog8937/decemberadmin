import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import MenuItem from '@mui/material/MenuItem';
import {
  FaStore, FaImage, FaRupeeSign, FaBoxes, FaTag, FaCloudUploadAlt,
  FaExclamationCircle, FaUndo, FaTrash, FaClock,
} from 'react-icons/fa';
import { MdCategory, MdInfo, MdSearch } from 'react-icons/md';
import { MyContext } from '../../App';
import { fetchDataFromApi, postData } from '../../utils/api';
import {
  getGoMarketVertical, mergeVerticalUnits, calcDiscountPercent, generateAutoSeo,
} from '../../utils/goMarketVerticals';
import { useNavigate } from 'react-router-dom';
import ProductSpecsEditor from '../../Components/ProductSpecsEditor';
import ProductOptionsEditor, { normalizeProductOptionsForSubmit } from '../../Components/ProductOptionsEditor';
import {
  FormShell, SectionNav, Card, Field, Input, TextArea, Pick, ShopBanner, SeoFields, seoFilled,
  CategoryFields, PhotoGrid, PreviewCard, ActionBar, FormSkeleton, EmptyState,
  QuickDiscountBar, StockQuickBar, AutoSeoButton,
} from '../../Components/ProductFormKit';

const DRAFT_KEY_PREFIX = 'gm_add_draft_';
const DESCRIPTION_LIMIT = 500;

const emptyForm = {
  name: '', title: '', description: '', price: '', oldPrice: '', countInStock: '', unit: 'piece',
  isFeatured: 'no', keywords: '', tags: '', searchKeywords: '', seoDescription: '', attributes: '', productType: '',
};

const GroceryAddProduct = () => {
  const context = useContext(MyContext);
  const userRole = context?.userData?.role || localStorage.getItem('userRole') || 'GROCERY_SELLER';
  const vertical = useMemo(() => getGoMarketVertical(userRole), [userRole]);
  const units = useMemo(() => mergeVerticalUnits(vertical), [vertical]);
  const history = useNavigate();
  const draftKey = `${DRAFT_KEY_PREFIX}${userRole || 'GROCERY_SELLER'}`;

  const [shop, setShop] = useState(null);
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [subSubCategories, setSubSubCategories] = useState([]);
  const [categoryId, setCategoryId] = useState('');
  const [subCategoryId, setSubCategoryId] = useState('');
  const [subSubCategoryId, setSubSubCategoryId] = useState('');
  const [previews, setPreviews] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [errors, setErrors] = useState({});
  const [seoOpen, setSeoOpen] = useState(false);
  const [draftBanner, setDraftBanner] = useState(false);
  const [savedTick, setSavedTick] = useState(false);

  const [form, setForm] = useState(() => ({ ...emptyForm, unit: units[0]?.value || 'piece' }));
  const [specifications, setSpecifications] = useState([{ key: '', value: '' }]);
  const [productOptions, setProductOptions] = useState([{ name: '', label: '', values: [] }]);

  const pendingDraft = useRef(null);
  const saveTimer = useRef(null);
  const refs = useRef({});
  const reg = (k) => (el) => { refs.current[k] = el; };

  /* ---------- load shop + categories + draft ---------- */
  useEffect(() => {
    setLoadingMeta(true);
    Promise.all([
      fetchDataFromApi('/api/go-market/seller/grocery-shop'),
      fetchDataFromApi(`/api/go-market/categories?type=${vertical.categoryType}&limit=100&status=active`),
    ]).then(([shopRes, catRes]) => {
      setShop(shopRes?.shop || null);
      setCategories(catRes?.data || []);
      setLoadingMeta(false);
      try {
        const raw = localStorage.getItem(draftKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && (parsed.form?.name || parsed.previews?.length)) {
            pendingDraft.current = parsed;
            setDraftBanner(true);
          }
        }
      } catch (_) { /* corrupt draft */ }
    }).catch(() => setLoadingMeta(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vertical.categoryType, draftKey]);

  useEffect(() => {
    if (!categoryId) {
      setSubCategories([]); setSubCategoryId(''); setSubSubCategories([]); setSubSubCategoryId('');
      return;
    }
    fetchDataFromApi(`/api/go-market/subcategories?parentId=${categoryId}&limit=100&status=active`)
      .then((res) => setSubCategories(res?.data || []));
  }, [categoryId]);

  useEffect(() => {
    if (!subCategoryId) { setSubSubCategories([]); setSubSubCategoryId(''); return; }
    fetchDataFromApi(`/api/go-market/subcategories?parentId=${subCategoryId}&limit=100&status=active`)
      .then((res) => setSubSubCategories(res?.data || []));
  }, [subCategoryId]);

  /* ---------- debounced draft autosave ---------- */
  useEffect(() => {
    if (loadingMeta || draftBanner) return undefined;
    const hasContent = form.name.trim() || form.description.trim() || previews.length > 0;
    if (!hasContent) return undefined;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      try {
        localStorage.setItem(draftKey, JSON.stringify({
          form, specifications, productOptions, previews, categoryId, subCategoryId, subSubCategoryId, savedAt: Date.now(),
        }));
        setSavedTick(true);
        setTimeout(() => setSavedTick(false), 1500);
      } catch (_) { /* storage full */ }
    }, 700);
    return () => clearTimeout(saveTimer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, specifications, productOptions, previews, categoryId, subCategoryId, subSubCategoryId, loadingMeta, draftBanner, draftKey]);

  const applyDraft = () => {
    const d = pendingDraft.current;
    if (!d) return;
    setForm({ ...emptyForm, ...d.form });
    setSpecifications(d.specifications?.length ? d.specifications : [{ key: '', value: '' }]);
    setProductOptions(d.productOptions?.length ? d.productOptions : [{ name: '', label: '', values: [] }]);
    setPreviews(d.previews || []);
    setCategoryId(d.categoryId || '');
    setSubCategoryId(d.subCategoryId || '');
    setSubSubCategoryId(d.subSubCategoryId || '');
    setDraftBanner(false);
  };
  const discardDraft = () => {
    localStorage.removeItem(draftKey);
    pendingDraft.current = null;
    setDraftBanner(false);
  };
  const clearDraftStorage = () => { try { localStorage.removeItem(draftKey); } catch (_) { /* noop */ } };

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  /* ---------- derived ---------- */
  const unitLabel = units.find((u) => u.value === form.unit)?.label?.replace('Per ', '') || form.unit;
  const categoryName = categories.find((c) => c._id === categoryId)?.name || '';
  const hasStock = form.countInStock !== '' && form.countInStock !== null && form.countInStock !== undefined;
  const stockNum = hasStock ? Number(form.countInStock) : 0;
  const discountPercent = useMemo(() => calcDiscountPercent(form.price, form.oldPrice), [form.price, form.oldPrice]);

  const checklist = useMemo(() => ([
    { key: 'name', label: 'Product name', done: !!form.name.trim() },
    { key: 'description', label: 'Description', done: !!form.description.trim() },
    { key: 'category', label: categoryName || 'Select category', done: !!categoryId },
    { key: 'price', label: form.price ? 'MRP & price set' : 'Set MRP price', done: !!form.price && Number(form.price) > 0 },
    { key: 'countInStock', label: hasStock ? `Stock: ${stockNum}` : 'Set stock qty', done: hasStock && stockNum >= 0 },
    { key: 'images', label: previews.length ? `${previews.length} photo${previews.length > 1 ? 's' : ''} added` : 'Add photo', done: previews.length > 0 },
  ]), [form.name, form.description, form.price, categoryId, categoryName, hasStock, stockNum, previews.length]);

  const percent = Math.round((checklist.filter((c) => c.done).length / checklist.length) * 100);
  const seoCount = seoFilled(form);

  const sectionNav = useMemo(() => ([
    { id: 'sec-details', label: 'Details', done: !!form.name.trim() && !!form.description.trim() },
    { id: 'sec-seo', label: 'SEO', done: seoCount >= 2 },
    { id: 'sec-category', label: 'Category', done: !!categoryId },
    { id: 'sec-price', label: 'Price & Stock', done: !!form.price && hasStock },
    { id: 'sec-photos', label: 'Photos', done: previews.length > 0 },
  ]), [form.name, form.description, form.price, seoCount, categoryId, hasStock, previews.length]);

  const scrollTo = (k) => refs.current[k]?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
  const jumpToSection = (id) => document.getElementById(id)?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });

  const handleAutoSeo = () => {
    if (!form.name.trim()) {
      context.alertBox('error', 'Enter a product name first to auto-fill SEO.');
      scrollTo('name');
      return;
    }
    const generated = generateAutoSeo({
      name: form.name,
      description: form.description,
      categoryName,
      productType: form.productType,
      verticalLabel: vertical.label,
    });
    setForm((prev) => ({
      ...prev,
      title: prev.title.trim() ? prev.title : generated.title,
      searchKeywords: generated.searchKeywords,
      tags: generated.tags,
      keywords: generated.keywords,
      seoDescription: generated.seoDescription,
    }));
    setSeoOpen(true);
    context.alertBox('success', 'SEO fields auto-generated!');
  };

  /* ---------- submit ---------- */
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!shop) {
      context.alertBox('error', `Your ${vertical.label} shop is not set up. Please contact support or complete registration.`);
      return;
    }
    const next = {};
    if (!form.name.trim()) next.name = 'Enter product name';
    if (!form.description.trim()) next.description = 'Enter product description';
    if (!categoryId) next.category = 'Select a category';
    if (!form.price || Number(form.price) <= 0) next.price = 'Enter valid MRP / price';
    if (!hasStock || stockNum < 0) next.countInStock = 'Enter stock quantity (0 or more)';
    if (previews.length === 0) next.images = 'Upload at least one product image';
    if (Object.keys(next).length > 0) {
      setErrors(next);
      const first = Object.keys(next)[0];
      scrollTo(first);
      context.alertBox('error', next[first]);
      return;
    }

    const sellingPrice = form.oldPrice || form.price;
    const specRows = specifications.filter((s) => s.key?.trim() && s.value?.trim());
    if (unitLabel) specRows.push({ key: 'Unit', value: unitLabel });
    const payload = {
      shopId: shop._id,
      name: form.name.trim(),
      title: (form.title || form.name).trim(),
      description: form.description.trim(),
      specifications: specRows,
      productOptions: normalizeProductOptionsForSubmit(productOptions),
      price: Number(form.price),
      discountPrice: Number(sellingPrice),
      stock: Number(form.countInStock),
      image: previews[0],
      images: previews,
      categoryId: categoryId || undefined,
      subCategoryId: subCategoryId || undefined,
      subSubCategoryId: subSubCategoryId || undefined,
      isFeatured: form.isFeatured === 'yes',
      keywords: form.keywords.trim(),
      tags: form.tags.trim(),
      searchKeywords: form.searchKeywords.trim(),
      seoDescription: form.seoDescription.trim(),
      attributes: form.attributes.trim(),
      productType: form.productType.trim(),
    };

    setIsLoading(true);
    postData('/api/go-market/products', payload).then((res) => {
      setIsLoading(false);
      if (res?.error === false || res?.success === true) {
        context.alertBox('success', res?.message || `${vertical.badge} product added to your shop!`);
        clearDraftStorage();
        context.setIsOpenFullScreenPanel({ open: false });
        history('/products');
      } else {
        context.alertBox('error', res?.message || 'Could not add product');
      }
    }).catch(() => {
      setIsLoading(false);
      context.alertBox('error', 'Could not add product. Please try again.');
    });
  };

  const showForm = !loadingMeta && shop;

  return (
    <FormShell
      theme={vertical.theme}
      accent={vertical.accent}
      accent2={vertical.accent2}
      heroGradient={vertical.heroGradient}
      badgeIcon={<FaStore size={10} />}
      badge={vertical.badge}
      title={vertical.addTitle}
      subtitle={vertical.addSub}
      percent={showForm ? percent : undefined}
      extra={<span className={`pf-saved${savedTick ? ' show' : ''}`}><FaClock size={10} /> Draft auto-saved</span>}
    >
      {draftBanner && (
        <div className="pf-banner-draft">
          <span><FaUndo size={11} style={{ marginRight: 6 }} />Unsaved draft found for {vertical.badge}. Restore it?</span>
          <div>
            <button type="button" className="pf-btn-ghost sm" onClick={applyDraft}><FaUndo size={10} /> Restore</button>
            <button type="button" className="pf-btn-ghost sm danger" onClick={discardDraft}><FaTrash size={10} /> Discard</button>
          </div>
        </div>
      )}

      {loadingMeta ? <FormSkeleton /> : !shop ? (
        <EmptyState
          icon={<FaExclamationCircle size={38} />}
          title={`${vertical.shopFallback} not found`}
          text="Complete seller registration with a market to create your shop first."
        />
      ) : (
        <div className="pf-layout">
          <form className="pf-main" onSubmit={handleSubmit} noValidate>
            <ShopBanner
              icon={<FaStore />}
              eyebrow="Listing in shop"
              name={shop.shopName || vertical.shopFallback}
              address={shop.address || `Go Market ${vertical.label} store`}
            />

            <SectionNav sections={sectionNav} onJump={jumpToSection} />

            <Card id="sec-details" icon={<MdInfo size={17} />} title="Product details" sub={`Name, description, unit & ${vertical.label} specs`}>
              <div className="pf-row2" style={{ marginBottom: 14 }}>
                <Field label="Product name *" error={errors.name} innerRef={reg('name')}>
                  <Input name="name" value={form.name} onChange={onChange} error={errors.name} placeholder={vertical.namePlaceholder} />
                </Field>
                <Field label="Display title" hint="Blank = product name">
                  <Input name="title" value={form.title} onChange={onChange} placeholder="Shown on product page" />
                </Field>
              </div>
              <Field label="Description *" error={errors.description} count={form.description.length} limit={DESCRIPTION_LIMIT} innerRef={reg('description')}>
                <TextArea name="description" value={form.description} onChange={onChange} error={errors.description} maxLength={DESCRIPTION_LIMIT} placeholder={vertical.descPlaceholder} />
              </Field>
              <div className="pf-row3" style={{ marginBottom: 14 }}>
                <Field label="Sold as *">
                  <Pick name="unit" value={form.unit} onChange={onChange}>
                    {units.map((u) => <MenuItem key={u.value} value={u.value}>{u.label}</MenuItem>)}
                  </Pick>
                </Field>
                <Field label="Featured">
                  <Pick name="isFeatured" value={form.isFeatured} onChange={onChange}>
                    <MenuItem value="no">No</MenuItem>
                    <MenuItem value="yes">Yes — Highlight</MenuItem>
                  </Pick>
                </Field>
                <Field label="Product type">
                  <Input name="productType" value={form.productType} onChange={onChange} placeholder={vertical.typePlaceholder} />
                </Field>
              </div>
              <ProductSpecsEditor value={specifications} onChange={setSpecifications} accent={vertical.accent} />
              <div style={{ marginTop: 16 }}>
                <ProductOptionsEditor value={productOptions} onChange={setProductOptions} accent={vertical.accent} />
              </div>
            </Card>

            <Card
              id="sec-seo"
              icon={<MdSearch size={18} />} title="SEO & search" sub="Help customers discover your product faster"
              collapsible open={seoOpen} onToggle={() => setSeoOpen((v) => !v)}
              right={(
                <>
                  <AutoSeoButton onClick={handleAutoSeo} disabled={!form.name.trim()} />
                  {seoCount > 0 && <span className="pf-pill">{seoCount}/5</span>}
                </>
              )}
            >
              <SeoFields form={form} onChange={onChange} ph={vertical.seoPh} />
            </Card>

            <Card id="sec-category" icon={<MdCategory size={18} />} title="Category" sub={`Go Market ${vertical.label} categories`} error={errors.category}>
              <CategoryFields
                categories={categories} subCategories={subCategories} subSubCategories={subSubCategories}
                categoryId={categoryId} subCategoryId={subCategoryId} subSubCategoryId={subSubCategoryId}
                onCategory={(v) => { setCategoryId(v); setSubCategoryId(''); setSubSubCategoryId(''); if (errors.category) setErrors((p) => ({ ...p, category: undefined })); }}
                onSub={setSubCategoryId} onSubSub={setSubSubCategoryId}
                error={errors.category} innerRef={reg('category')}
                emptyText={<>No categories yet for <strong>{vertical.label}</strong>. Ask the <strong>admin</strong> to add {vertical.label} categories.</>}
              />
            </Card>

            <Card id="sec-price" icon={<FaRupeeSign size={15} />} title="Price & stock" sub="MRP, selling price, quick discounts and availability">
              <div className="pf-row3">
                <Field label="MRP (₹) *" error={errors.price} innerRef={reg('price')}>
                  <Input type="number" min="0" name="price" value={form.price} onChange={onChange} error={errors.price} placeholder="100" />
                </Field>
                <Field label="Selling price (₹)" hint="Blank = same as MRP">
                  <Input type="number" min="0" name="oldPrice" value={form.oldPrice} onChange={onChange} placeholder="Same as MRP" />
                </Field>
                <Field label="Stock qty *" error={errors.countInStock} innerRef={reg('countInStock')}>
                  <Input type="number" min="0" name="countInStock" value={form.countInStock} onChange={onChange} error={errors.countInStock} placeholder="50" />
                </Field>
              </div>
              <QuickDiscountBar
                mrp={form.price}
                selling={form.oldPrice}
                onApplySelling={(val) => setForm((p) => ({ ...p, oldPrice: String(val) }))}
              />
              <StockQuickBar
                value={form.countInStock}
                onChange={(val) => {
                  setForm((p) => ({ ...p, countInStock: String(val) }));
                  if (errors.countInStock) setErrors((p) => ({ ...p, countInStock: undefined }));
                }}
              />
              {discountPercent > 0 && <div className="pf-discount"><FaTag size={11} /> {discountPercent}% off for customers</div>}
            </Card>

            <Card
              id="sec-photos"
              icon={<FaImage size={15} />} title="Product photos *" sub="Upload or paste image URL • Drag tiles to reorder"
              error={errors.images} innerRef={reg('images')}
              right={previews.length > 0 && <span className="pf-pill">{previews.length} added</span>}
            >
              <PhotoGrid
                previews={previews} setPreviews={setPreviews} error={errors.images}
                onChanged={() => errors.images && setErrors((p) => ({ ...p, images: undefined }))}
              />
            </Card>

            <ActionBar percent={percent} saving={isLoading} label="Publish to my shop" icon={<FaCloudUploadAlt size={16} />} />
          </form>

          <PreviewCard
            image={previews[0]} fallbackIcon={<FaBoxes />}
            categoryName={categoryName}
            discountPercent={discountPercent}
            featured={form.isFeatured === 'yes'}
            title={form.name || 'Product name'}
            desc={form.description ? form.description.slice(0, 88) + (form.description.length > 88 ? '…' : '') : 'Description appears here'}
            price={`₹${form.oldPrice || form.price || '—'}`}
            strike={form.oldPrice && form.price && Number(form.oldPrice) < Number(form.price) ? `₹${form.price}` : null}
            unit={`/ ${unitLabel || 'unit'}`}
            footer={!hasStock ? 'Stock not set' : stockNum > 0 ? `${stockNum} in stock` : 'Out of stock'}
            footerOk={hasStock && stockNum > 0}
            checklist={checklist}
            onChecklistClick={scrollTo}
          />
        </div>
      )}
    </FormShell>
  );
};

export default GroceryAddProduct;
