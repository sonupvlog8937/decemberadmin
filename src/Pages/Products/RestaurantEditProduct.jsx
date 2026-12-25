import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import MenuItem from '@mui/material/MenuItem';
import {
  FaUtensils, FaStore, FaImage, FaRupeeSign, FaSave, FaExclamationCircle, FaArrowLeft, FaTag, FaUndo,
} from 'react-icons/fa';
import { MdCategory, MdInfo, MdRestaurantMenu, MdSearch } from 'react-icons/md';
import { MyContext } from '../../App';
import { editData, fetchDataFromApi } from '../../utils/api';
import { getGoMarketVertical, calcDiscountPercent, generateAutoSeo } from '../../utils/goMarketVerticals';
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

const DESCRIPTION_LIMIT = 500;
const MAX_IMAGES = 8;

const RestaurantEditProduct = () => {
  const context = useContext(MyContext);
  const vertical = useMemo(() => getGoMarketVertical('RESTAURANT_SELLER'), []);
  const productId = context?.isOpenFullScreenPanel?.id;
  const refs = useRef({});
  const reg = (k) => (el) => { refs.current[k] = el; };
  const snapshotRef = useRef(null);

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
  const [justSaved, setJustSaved] = useState(false);
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [errors, setErrors] = useState({});
  const [seoOpen, setSeoOpen] = useState(false);

  const [form, setForm] = useState({
    name: '', title: '', description: '', isFeatured: 'no', price: '', oldPrice: '', foodType: '',
    keywords: '', tags: '', searchKeywords: '', seoDescription: '', attributes: '', productType: '',
  });
  const [specifications, setSpecifications] = useState([{ key: '', value: '' }]);
  const [productOptions, setProductOptions] = useState([{ name: '', label: '', values: [] }]);

  /* ---------- load ---------- */
  useEffect(() => {
    if (!productId) return;
    setLoadingMeta(true);
    Promise.all([
      fetchDataFromApi('/api/go-market/restaurants?limit=1'),
      fetchDataFromApi('/api/go-market/categories?type=restaurant&limit=100&status=active'),
      fetchDataFromApi(`/api/go-market/items/${productId}`)
        .catch(() => fetchDataFromApi(`/api/go-market/products/${productId}`))
        .catch(() => fetchDataFromApi(`/api/product/${productId}`)),
    ]).then(([restaurantRes, catRes, prodRes]) => {
      const rest = restaurantRes?.data?.[0] || null;
      setRestaurant(rest);
      setCategories(catRes?.data || []);

      if (rest?._id) {
        fetchDataFromApi(`/api/go-market/menus/restaurant/${rest._id}?limit=50`)
          .then((menuRes) => setMenus(menuRes?.data || []));
      }

      let p = prodRes;
      if (prodRes?.data) {
        if (Array.isArray(prodRes.data)) p = prodRes.data[0];
        else if (typeof prodRes.data === 'object') p = prodRes.data;
      } else if (prodRes?.product) {
        p = prodRes.product;
      }

      if (p && typeof p === 'object') {
        const specs = p.specifications || p.specs || [];
        const foodTypeSpec = specs.find((s) => s.key === 'Food type');
        const foodTypeValue = p.foodType || (foodTypeSpec ? foodTypeSpec.value : '');

        const nextForm = {
          name: p.name || p.itemName || '',
          title: p.title || '',
          description: p.description || '',
          price: String(p.price ?? p.discountPrice ?? ''),
          oldPrice: String(p.oldPrice ?? p.discountPrice ?? ''),
          isFeatured: p.isFeatured ? 'yes' : 'no',
          foodType: foodTypeValue,
          keywords: Array.isArray(p.keywords) ? p.keywords.join(', ') : (p.keywords || ''),
          tags: Array.isArray(p.tags) ? p.tags.join(', ') : (p.tags || ''),
          searchKeywords: p.searchKeywords || '',
          seoDescription: p.seoDescription || '',
          attributes: p.attributes || '',
          productType: p.productType || '',
        };
        setForm(nextForm);

        const nCat = p.categoryId || p.goMarketCategoryId || '';
        const nSub = p.subCategoryId || p.goMarketSubCategoryId || '';
        const nSubSub = p.subSubCategoryId || '';
        const nMenu = p.menuId || '';
        setCategoryId(nCat);
        setSubCategoryId(nSub);
        setSubSubCategoryId(nSubSub);
        setMenuId(nMenu);

        let nextSpecs = [{ key: '', value: '' }];
        if (Array.isArray(specs) && specs.length > 0) {
          const filtered = specs.filter((s) => s.key !== 'Food type');
          nextSpecs = filtered.length > 0 ? filtered : [{ key: '', value: '' }];
          setSpecifications(nextSpecs);
        }

        let nextOptions = [{ name: '', label: '', values: [] }];
        const opts = p.productOptions || p.options || [];
        if (Array.isArray(opts) && opts.length > 0) {
          nextOptions = opts;
          setProductOptions(nextOptions);
        }

        let imgs = [];
        if (Array.isArray(p.images)) imgs = p.images;
        else if (p.image && typeof p.image === 'string') imgs = [p.image];
        if (imgs.length > 0) setPreviews(imgs);

        snapshotRef.current = JSON.stringify({
          form: nextForm, specifications: nextSpecs, productOptions: nextOptions, previews: imgs,
          categoryId: nCat, subCategoryId: nSub, subSubCategoryId: nSubSub, menuId: nMenu,
        });
      }
      setLoadingMeta(false);
    }).catch((err) => {
      console.error('Error loading product:', err);
      context.alertBox('error', 'Could not load menu item details');
      setLoadingMeta(false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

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

  const isDirty = useMemo(() => {
    if (!snapshotRef.current) return false;
    return JSON.stringify({ form, specifications, productOptions, previews, categoryId, subCategoryId, subSubCategoryId, menuId }) !== snapshotRef.current;
  }, [form, specifications, productOptions, previews, categoryId, subCategoryId, subSubCategoryId, menuId]);

  useEffect(() => {
    const handler = (e) => { if (!isDirty) return; e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isDirty]);

  const discardChanges = () => {
    if (!snapshotRef.current) return;
    const s = JSON.parse(snapshotRef.current);
    setForm(s.form); setSpecifications(s.specifications); setProductOptions(s.productOptions);
    setPreviews(s.previews); setCategoryId(s.categoryId); setSubCategoryId(s.subCategoryId);
    setSubSubCategoryId(s.subSubCategoryId); setMenuId(s.menuId); setErrors({});
  };

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const photosChanged = () => {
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
    context.alertBox('success', 'SEO fields auto-generated!');
  };

  /* ---------- submit (3 endpoint fallback preserved) ---------- */
  const handleSubmit = async (e) => {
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
      itemName: form.name.trim(),
      name: form.name.trim(),
      title: (form.title || form.name).trim(),
      description: form.description.trim(),
      specifications: specRows,
      productOptions: normalizeProductOptionsForSubmit(productOptions),
      price: Number(form.price),
      discountPrice: form.oldPrice ? Number(form.oldPrice) : 0,
      oldPrice: Number(form.oldPrice || form.price),
      image: previews[0],
      images: previews,
      categoryId: categoryId || undefined,
      subCategoryId: subCategoryId || undefined,
      subSubCategoryId: subSubCategoryId || undefined,
      goMarketCategoryId: categoryId || undefined,
      goMarketSubCategoryId: subCategoryId || undefined,
      goMarketSubSubCategoryId: subSubCategoryId || undefined,
      menuId: menuId || undefined,
      isFeatured: form.isFeatured === 'yes',
      keywords: form.keywords.trim(),
      tags: form.tags.trim(),
      searchKeywords: form.searchKeywords.trim(),
      seoDescription: form.seoDescription.trim(),
      attributes: form.attributes.trim(),
      productType: form.productType.trim(),
      foodType: form.foodType,
    };

    const onOk = (message) => {
      snapshotRef.current = JSON.stringify({ form, specifications, productOptions, previews, categoryId, subCategoryId, subSubCategoryId, menuId });
      setJustSaved(true);
      context.alertBox('success', message || 'Menu item updated successfully!');
      setTimeout(() => context.setIsOpenFullScreenPanel({ open: false }), 1000);
    };

    setIsLoading(true);
    try {
      let res = null;
      try {
        res = await editData(`/api/go-market/items/${productId}`, payload);
        if (!(res?.error === false || res?.success === true)) throw new Error(res?.message || 'Update failed');
        onOk(res?.message);
        return;
      } catch (err1) {
        console.error('Update error:', err1);
      }
      try {
        res = await editData(`/api/go-market/products/${productId}`, payload);
        if (!(res?.error === false || res?.success === true || res?.data?.error === false)) throw new Error('Update failed');
        onOk(res?.message || res?.data?.message);
        return;
      } catch (err2) {
        console.error('Fallback error:', err2);
      }
      try {
        res = await editData(`/api/product/updateProduct/${productId}`, payload);
        if (res?.data?.error === false) onOk(res?.data?.message);
        else context.alertBox('error', res?.data?.message || 'Could not update menu item');
      } catch (_) {
        context.alertBox('error', 'Could not update menu item. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    if (isDirty && !window.confirm('Discard unsaved changes?')) return;
    context.setIsOpenFullScreenPanel({ open: false });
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
      title={vertical.editTitle}
      subtitle={vertical.editSub}
      percent={showForm ? percent : undefined}
      extra={isDirty && (
        <>
          <span className="pf-dirty"><i /> Unsaved changes</span>
          <div style={{ marginTop: 8 }}>
            <button type="button" className="pf-btn-ghost sm danger" onClick={discardChanges} disabled={isLoading}>
              <FaUndo size={10} /> Discard changes
            </button>
          </div>
        </>
      )}
    >
      {loadingMeta ? <FormSkeleton /> : !restaurant ? (
        <EmptyState icon={<FaExclamationCircle size={38} />} title="Restaurant not found" text="Complete seller registration with a market to create your restaurant first." />
      ) : (
        <div className="pf-layout">
          <form className="pf-main" onSubmit={handleSubmit} noValidate>
            <ShopBanner icon={<FaStore />} eyebrow="Updating item in" name={restaurant.restaurantName || vertical.shopFallback} address={restaurant.address || 'Go Market'} />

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
                      onClick={() => setForm((prev) => ({ ...prev, foodType: ft.value }))}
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
              <ProductSpecsEditor value={specifications} onChange={setSpecifications} accent={vertical.accent} />
              <div style={{ marginTop: 16 }}>
                <ProductOptionsEditor value={productOptions} onChange={setProductOptions} accent={vertical.accent} />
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
                  <Pick value={menuId} onChange={(e) => setMenuId(e.target.value)}>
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
                onCategory={(v) => { setCategoryId(v); setSubCategoryId(''); setSubSubCategoryId(''); if (errors.category) setErrors((p) => ({ ...p, category: undefined })); }}
                onSub={setSubCategoryId}
                onSubSub={setSubSubCategoryId}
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
                onApplySelling={(val) => setForm((p) => ({ ...p, oldPrice: String(val) }))}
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
              percent={percent} saving={isLoading} saved={justSaved} label="Save changes" icon={<FaSave size={15} />}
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

export default RestaurantEditProduct;
