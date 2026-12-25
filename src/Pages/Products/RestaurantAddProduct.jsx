import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import MenuItem from '@mui/material/MenuItem';
import {
  FaUtensils, FaStore, FaImage, FaRupeeSign, FaCloudUploadAlt,
  FaExclamationCircle, FaArrowLeft, FaTag, FaUndo, FaTrash, FaClock,
} from 'react-icons/fa';
import { MdCategory, MdInfo, MdRestaurantMenu, MdSearch } from 'react-icons/md';
import { MyContext } from '../../App';
import { fetchDataFromApi, postData } from '../../utils/api';
import { getGoMarketVertical, calcDiscountPercent, generateAutoSeo } from '../../utils/goMarketVerticals';
import { useNavigate } from 'react-router-dom';
import ProductSpecsEditor from '../../Components/ProductSpecsEditor';
import ProductOptionsEditor, { normalizeProductOptionsForSubmit } from '../../Components/ProductOptionsEditor';
import {
  FormShell, SectionNav, Card, Field, Input, TextArea, Pick, ShopBanner, SeoFields, seoFilled,
  CategoryFields, PhotoGrid, PreviewCard, ActionBar, FormSkeleton, EmptyState,
  QuickDiscountBar, AutoSeoButton,
} from '../../Components/ProductFormKit';

const FOOD_TYPES = [
  { value: 'Veg', label: 'Veg', cls: 'veg' },
  { value: 'Non-Veg', label: 'Non-Veg', cls: 'nonveg' },
  { value: 'Egg', label: 'Egg', cls: 'egg' },
  { value: '', label: 'Not specified', cls: 'none' },
];

const DRAFT_KEY = 'gm_restaurant_add_draft';
const DESCRIPTION_LIMIT = 500;
const MAX_IMAGES = 8;

const emptyForm = {
  name: '', title: '', description: '', isFeatured: 'no', price: '', oldPrice: '', foodType: '',
  keywords: '', tags: '', searchKeywords: '', seoDescription: '', attributes: '', productType: '',
};

const RestaurantAddProduct = () => {
  const context = useContext(MyContext);
  const vertical = useMemo(() => getGoMarketVertical('RESTAURANT_SELLER'), []);
  const history = useNavigate();
  const refs = useRef({});
  const reg = (k) => (el) => { refs.current[k] = el; };
  const pendingDraft = useRef(null);
  const saveTimer = useRef(null);

  const [restaurant, setRestaurant] = useState(null);
  const [menus, setMenus] = useState([]);
  const [menuId, setMenuId] = useState('');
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
  const [isDirty, setIsDirty] = useState(false);
  const [seoOpen, setSeoOpen] = useState(false);
  const [draftBanner, setDraftBanner] = useState(false);
  const [savedTick, setSavedTick] = useState(false);

  const [form, setForm] = useState(emptyForm);
  const [specifications, setSpecifications] = useState([{ key: '', value: '' }]);
  const [productOptions, setProductOptions] = useState([{ name: '', label: '', values: [] }]);

  /* ---------- load ---------- */
  useEffect(() => {
    Promise.all([
      fetchDataFromApi('/api/go-market/restaurants?limit=1'),
      fetchDataFromApi('/api/go-market/categories?type=restaurant&limit=100&status=active'),
    ]).then(([restaurantRes, catRes]) => {
      const rest = restaurantRes?.data?.[0] || null;
      setRestaurant(rest);
      setCategories(catRes?.data || []);
      const checkDraft = () => {
        try {
          const raw = localStorage.getItem(DRAFT_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && (parsed.form?.name || parsed.previews?.length)) {
              pendingDraft.current = parsed;
              setDraftBanner(true);
            }
          }
        } catch (_) { /* ignore corrupt draft */ }
      };
      if (rest?._id) {
        fetchDataFromApi(`/api/go-market/menus/restaurant/${rest._id}?limit=50`).then((menuRes) => {
          const list = menuRes?.data || [];
          setMenus(list);
          if (list[0]?._id) setMenuId(list[0]._id);
          setLoadingMeta(false);
          checkDraft();
        });
      } else {
        setLoadingMeta(false);
      }
    }).catch(() => setLoadingMeta(false));
  }, []);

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

  /* ---------- draft auto-save ---------- */
  useEffect(() => {
    if (loadingMeta || draftBanner) return undefined;
    const hasContent = form.name.trim() || form.description.trim() || previews.length > 0;
    if (!hasContent) return undefined;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({
          form, specifications, productOptions, previews, categoryId, subCategoryId, subSubCategoryId, menuId, savedAt: Date.now(),
        }));
        setSavedTick(true);
        setTimeout(() => setSavedTick(false), 1500);
      } catch (_) { /* storage full */ }
    }, 700);
    return () => clearTimeout(saveTimer.current);
  }, [form, specifications, productOptions, previews, categoryId, subCategoryId, subSubCategoryId, menuId, loadingMeta, draftBanner]);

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
    if (d.menuId) setMenuId(d.menuId);
    setDraftBanner(false);
    setIsDirty(true);
  };
  const discardDraft = () => {
    try { localStorage.removeItem(DRAFT_KEY); } catch (_) { /* noop */ }
    pendingDraft.current = null;
    setDraftBanner(false);
  };
  const clearDraftStorage = () => { try { localStorage.removeItem(DRAFT_KEY); } catch (_) { /* noop */ } };

  useEffect(() => {
    const handler = (e) => { if (!isDirty) return; e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isDirty]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setIsDirty(true);
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const photosChanged = () => {
    setIsDirty(true);
    setErrors((p) => (p.photos ? { ...p, photos: undefined } : p));
  };

  /* ---------- derived ---------- */
  const categoryName = categories.find((c) => c._id === categoryId)?.name || '';
  const discountPercent = useMemo(() => calcDiscountPercent(form.price, form.oldPrice), [form.price, form.oldPrice]);
  const tagTone = form.foodType === 'Veg' ? 'veg' : form.foodType === 'Egg' ? 'egg' : form.foodType === 'Non-Veg' ? 'nonveg' : '';

  const checklist = useMemo(() => ([
    { key: 'name', done: !!form.name.trim(), label: 'Dish name entered' },
    { key: 'description', done: !!form.description.trim(), label: 'Description added' },
    { key: 'category', done: !!categoryId, label: categoryName || 'Category selected' },
    { key: 'price', done: !!form.price && Number(form.price) > 0, label: form.price ? `Price: ₹${form.price}` : 'Price set' },
    { key: 'photos', done: previews.length > 0, label: previews.length ? `${previews.length} photo${previews.length > 1 ? 's' : ''}` : 'Photo added' },
  ]), [form.name, form.description, categoryId, categoryName, form.price, previews.length]);

  const percent = Math.round((checklist.filter((c) => c.done).length / checklist.length) * 100);
  const seoCount = seoFilled(form);

  const sectionNav = useMemo(() => ([
    { id: 'sec-details', label: 'Dish Details', done: !!form.name.trim() && !!form.description.trim() },
    { id: 'sec-seo', label: 'SEO', done: seoCount >= 2 },
    { id: 'sec-menu', label: 'Menu & Category', done: !!categoryId },
    { id: 'sec-price', label: 'Pricing', done: !!form.price },
    { id: 'sec-photos', label: 'Food Photos', done: previews.length > 0 },
  ]), [form.name, form.description, seoCount, categoryId, form.price, previews.length]);

  const scrollTo = (k) => refs.current[k]?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
  const jumpToSection = (id) => document.getElementById(id)?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });

  const handleAutoSeo = () => {
    if (!form.name.trim()) {
      context.alertBox('error', 'Enter a dish name first to auto-fill SEO.');
      scrollTo('name');
      return;
    }
    const generated = generateAutoSeo({
      name: form.name,
      description: form.description,
      categoryName,
      productType: form.productType,
      foodType: form.foodType,
      verticalLabel: 'restaurant food',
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
    setIsDirty(true);
    context.alertBox('success', 'SEO fields auto-generated!');
  };

  /* ---------- submit ---------- */
  const handleSubmit = (e) => {
    e.preventDefault();
    const checks = [
      [!restaurant, 'Your restaurant is not set up. Please complete registration with a market first.', null],
      [!form.name.trim(), 'Enter dish / item name', 'name'],
      [!form.description.trim(), 'Enter item description', 'description'],
      [!categoryId, 'Select a category', 'category'],
      [!form.price || Number(form.price) <= 0, 'Enter a valid price', 'price'],
      [previews.length === 0, 'Upload at least one food image', 'photos'],
    ];
    const next = {};
    let firstKey = null;
    let firstMsg = null;
    checks.forEach(([fail, msg, key]) => {
      if (!fail) return;
      if (key) next[key] = msg;
      if (!firstMsg) { firstMsg = msg; firstKey = key; }
    });
    if (firstMsg) {
      setErrors(next);
      context.alertBox('error', firstMsg);
      if (firstKey) scrollTo(firstKey);
      return;
    }

    const specRows = specifications.filter((s) => s.key?.trim() && s.value?.trim());
    if (form.foodType) specRows.push({ key: 'Food type', value: form.foodType });
    const payload = {
      restaurantId: restaurant._id,
      menuId: menuId || undefined,
      itemName: form.name.trim(),
      title: (form.title || form.name).trim(),
      description: form.description.trim(),
      specifications: specRows,
      productOptions: normalizeProductOptionsForSubmit(productOptions),
      price: Number(form.price),
      discountPrice: form.oldPrice ? Number(form.oldPrice) : 0,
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
      foodType: form.foodType,
    };

    setIsLoading(true);
    postData('/api/go-market/items', payload)
      .then((res) => {
        setIsLoading(false);
        if (res?.error === false || res?.success === true) {
          setIsDirty(false);
          clearDraftStorage();
          context.alertBox('success', res?.message || 'Menu item added to your restaurant!');
          context.setIsOpenFullScreenPanel({ open: false });
          history('/products');
        } else {
          context.alertBox('error', res?.message || 'Could not add menu item');
        }
      })
      .catch(() => {
        setIsLoading(false);
        context.alertBox('error', 'Could not add item. Please try again.');
      });
  };

  const handleCancel = () => {
    if (isDirty && !window.confirm('Discard unsaved changes?')) return;
    context.setIsOpenFullScreenPanel({ open: false });
    history('/products');
  };

  const showForm = !loadingMeta && restaurant;

  return (
    <FormShell
      theme={vertical.theme}
      accent={vertical.accent}
      accent2={vertical.accent2}
      heroGradient={vertical.heroGradient}
      badgeIcon={<FaUtensils size={10} />}
      badge={vertical.badge}
      title={vertical.addTitle}
      subtitle={vertical.addSub}
      percent={showForm ? percent : undefined}
      extra={(
        <>
          {isDirty && <span className="pf-dirty"><i /> Unsaved changes</span>}
          <span className={`pf-saved${savedTick ? ' show' : ''}`}><FaClock size={10} /> Draft auto-saved</span>
        </>
      )}
    >
      {draftBanner && (
        <div className="pf-banner-draft">
          <span><FaUndo size={11} style={{ marginRight: 6 }} />Unsaved menu dish draft found. Restore it?</span>
          <div>
            <button type="button" className="pf-btn-ghost sm" onClick={applyDraft}><FaUndo size={10} /> Restore</button>
            <button type="button" className="pf-btn-ghost sm danger" onClick={discardDraft}><FaTrash size={10} /> Discard</button>
          </div>
        </div>
      )}

      {loadingMeta ? <FormSkeleton /> : !restaurant ? (
        <EmptyState icon={<FaExclamationCircle size={38} />} title="Restaurant not found" text="Complete seller registration with a market to create your restaurant first." />
      ) : (
        <div className="pf-layout">
          <form className="pf-main" onSubmit={handleSubmit} noValidate>
            <ShopBanner icon={<FaStore />} eyebrow="Your restaurant" name={restaurant.restaurantName || vertical.shopFallback} address={restaurant.address || 'Go Market'} />

            <SectionNav sections={sectionNav} onJump={jumpToSection} />

            <Card id="sec-details" icon={<MdInfo size={17} />} title="Item details" sub="Name, description & dietary preference" error={errors.name || errors.description}>
              <div className="pf-row2" style={{ marginBottom: 14 }}>
                <Field label="Dish name *" error={errors.name} innerRef={reg('name')}>
                  <Input name="name" value={form.name} onChange={onChange} error={errors.name} maxLength={120} placeholder={vertical.namePlaceholder} />
                </Field>
                <Field label="Display title" hint="Blank = dish name">
                  <Input name="title" value={form.title} onChange={onChange} placeholder="Shown on product page" />
                </Field>
              </div>
              <Field label="Description *" error={errors.description} count={form.description.length} limit={DESCRIPTION_LIMIT} innerRef={reg('description')}>
                <TextArea name="description" value={form.description} onChange={onChange} error={errors.description} maxLength={DESCRIPTION_LIMIT} placeholder={vertical.descPlaceholder} />
              </Field>
              <Field label="Food type">
                <div className="pf-food-chips">
                  {FOOD_TYPES.map((ft) => (
                    <button
                      key={ft.value || 'none'}
                      type="button"
                      className={`pf-food-chip ${ft.cls}${form.foodType === ft.value ? ' active' : ''}`}
                      onClick={() => { setForm((prev) => ({ ...prev, foodType: ft.value })); setIsDirty(true); }}
                    >
                      <i /> {ft.label}
                    </button>
                  ))}
                </div>
              </Field>
              <div className="pf-row2" style={{ marginBottom: 14 }}>
                <Field label="Featured dish">
                  <Pick name="isFeatured" value={form.isFeatured} onChange={onChange}>
                    <MenuItem value="no">No</MenuItem>
                    <MenuItem value="yes">Yes — Chef Special</MenuItem>
                  </Pick>
                </Field>
                <Field label="Course / product type">
                  <Input name="productType" value={form.productType} onChange={onChange} placeholder={vertical.typePlaceholder} />
                </Field>
              </div>
              <ProductSpecsEditor value={specifications} onChange={(v) => { setSpecifications(v); setIsDirty(true); }} accent={vertical.accent} />
              <div style={{ marginTop: 16 }}>
                <ProductOptionsEditor value={productOptions} onChange={(v) => { setProductOptions(v); setIsDirty(true); }} accent={vertical.accent} />
              </div>
            </Card>

            <Card
              id="sec-seo"
              icon={<MdSearch size={18} />} title="SEO & search" sub="Help hungry customers find your dish"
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

            <Card id="sec-menu" icon={<MdRestaurantMenu size={18} />} title="Menu" sub="Which menu this item belongs to">
              {menus.length === 0 ? (
                <p style={{ margin: 0, color: '#6b7280' }}>No menu yet — a default “Main Menu” will be created automatically when you save.</p>
              ) : (
                <Field label="Select menu">
                  <Pick value={menuId} onChange={(e) => { setMenuId(e.target.value); setIsDirty(true); }}>
                    <MenuItem value="" disabled>Select menu</MenuItem>
                    {menus.map((m) => <MenuItem key={m._id} value={m._id}>{m.menuName}</MenuItem>)}
                  </Pick>
                </Field>
              )}
            </Card>

            <Card icon={<MdCategory size={18} />} title="Category" sub="Admin-created restaurant categories" error={errors.category}>
              <CategoryFields
                categories={categories} subCategories={subCategories} subSubCategories={subSubCategories}
                categoryId={categoryId} subCategoryId={subCategoryId} subSubCategoryId={subSubCategoryId}
                onCategory={(v) => { setCategoryId(v); setSubCategoryId(''); setSubSubCategoryId(''); setIsDirty(true); if (errors.category) setErrors((p) => ({ ...p, category: undefined })); }}
                onSub={(v) => { setSubCategoryId(v); setIsDirty(true); }}
                onSubSub={(v) => { setSubSubCategoryId(v); setIsDirty(true); }}
                error={errors.category} innerRef={reg('category')}
                emptyText={<>No categories yet. Ask <strong>admin</strong> to add restaurant categories first.</>}
              />
            </Card>

            <Card
              id="sec-price"
              icon={<FaRupeeSign size={15} />} title="Price" sub="Base price & optional offer discount" error={errors.price}
              right={discountPercent > 0 && <span className="pf-pill"><FaTag size={9} /> Save {discountPercent}%</span>}
            >
              <div className="pf-row2">
                <Field label="MRP / base price (₹) *" error={errors.price} innerRef={reg('price')}>
                  <Input type="number" min="0" name="price" value={form.price} onChange={onChange} error={errors.price} placeholder="199" />
                </Field>
                <Field label="Offer price (₹)" hint="Leave blank for no discount">
                  <Input type="number" min="0" name="oldPrice" value={form.oldPrice} onChange={onChange} placeholder="Optional discount price" />
                </Field>
              </div>
              <QuickDiscountBar
                labelPrefix="Quick offer discount"
                mrp={form.price}
                selling={form.oldPrice}
                onApplySelling={(val) => {
                  setForm((p) => ({ ...p, oldPrice: String(val) }));
                  setIsDirty(true);
                }}
              />
            </Card>

            <Card
              id="sec-photos"
              icon={<FaImage size={15} />} title="Food photos *" sub="Upload or paste image URL • Appetizing images boost orders"
              error={errors.photos} innerRef={reg('photos')}
              right={<span className="pf-pill">{previews.length}/{MAX_IMAGES}</span>}
            >
              <PhotoGrid previews={previews} setPreviews={setPreviews} max={MAX_IMAGES} error={errors.photos} onChanged={photosChanged} />
            </Card>

            <ActionBar
              percent={percent} saving={isLoading} label="Publish to my menu" icon={<FaCloudUploadAlt size={16} />}
              onCancel={handleCancel} cancelIcon={<FaArrowLeft size={11} />}
            />
          </form>

          <PreviewCard
            image={previews[0]} fallbackIcon={<FaUtensils />}
            categoryName={categoryName}
            discountPercent={discountPercent}
            featured={form.isFeatured === 'yes'}
            title={form.name || 'Dish name'}
            tag={form.foodType || null} tagTone={tagTone}
            desc={form.description ? `${form.description.slice(0, 88)}${form.description.length > 88 ? '…' : ''}` : 'Description appears here'}
            price={`₹${discountPercent > 0 ? form.oldPrice : (form.price || '—')}`}
            strike={discountPercent > 0 ? `₹${form.price}` : null}
            checklist={checklist}
            onChecklistClick={scrollTo}
          />
        </div>
      )}
    </FormShell>
  );
};

export default RestaurantAddProduct;
