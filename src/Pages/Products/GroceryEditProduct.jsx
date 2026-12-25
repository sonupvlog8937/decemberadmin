import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import MenuItem from '@mui/material/MenuItem';
import {
  FaStore, FaImage, FaRupeeSign, FaBoxes, FaTag, FaSave, FaExclamationCircle, FaUndo,
} from 'react-icons/fa';
import { MdCategory, MdInfo, MdSearch } from 'react-icons/md';
import { MyContext } from '../../App';
import { editData, fetchDataFromApi } from '../../utils/api';
import {
  getGoMarketVertical, mergeVerticalUnits, calcDiscountPercent, generateAutoSeo,
} from '../../utils/goMarketVerticals';
import ProductSpecsEditor from '../../Components/ProductSpecsEditor';
import ProductOptionsEditor, { normalizeProductOptionsForSubmit } from '../../Components/ProductOptionsEditor';
import {
  FormShell, SectionNav, Card, Field, Input, TextArea, Pick, ShopBanner, SeoFields, seoFilled,
  CategoryFields, PhotoGrid, PreviewCard, ActionBar, FormSkeleton, EmptyState,
  QuickDiscountBar, StockQuickBar, AutoSeoButton,
} from '../../Components/ProductFormKit';

const DESCRIPTION_LIMIT = 500;

const emptyForm = {
  name: '', title: '', description: '', price: '', oldPrice: '', countInStock: '', unit: 'piece',
  isFeatured: 'no', keywords: '', tags: '', searchKeywords: '', seoDescription: '', attributes: '', productType: '',
};

const GroceryEditProduct = () => {
  const context = useContext(MyContext);
  const userRole = context?.userData?.role || localStorage.getItem('userRole') || 'GROCERY_SELLER';
  const vertical = useMemo(() => getGoMarketVertical(userRole), [userRole]);
  const units = useMemo(() => mergeVerticalUnits(vertical), [vertical]);
  const productId = context?.isOpenFullScreenPanel?.id;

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
  const [justSaved, setJustSaved] = useState(false);

  const [form, setForm] = useState(emptyForm);
  const [specifications, setSpecifications] = useState([{ key: '', value: '' }]);
  const [productOptions, setProductOptions] = useState([{ name: '', label: '', values: [] }]);

  const refs = useRef({});
  const reg = (k) => (el) => { refs.current[k] = el; };
  const snapshotRef = useRef(null);
  const isDirtyRef = useRef(false);

  /* ---------- load ---------- */
  useEffect(() => {
    if (!productId) return;
    setLoadingMeta(true);
    Promise.all([
      fetchDataFromApi('/api/go-market/seller/grocery-shop'),
      fetchDataFromApi(`/api/go-market/categories?type=${vertical.categoryType}&limit=100&status=active`),
      fetchDataFromApi(`/api/go-market/products/${productId}`).catch(() => fetchDataFromApi(`/api/product/${productId}`)),
    ]).then(([shopRes, catRes, prodRes]) => {
      setShop(shopRes?.shop || null);
      setCategories(catRes?.data || []);

      let p = prodRes;
      if (prodRes?.data) {
        if (Array.isArray(prodRes.data)) p = prodRes.data[0];
        else if (typeof prodRes.data === 'object') p = prodRes.data;
      } else if (prodRes?.product) {
        p = prodRes.product;
      }

      if (p && typeof p === 'object') {
        const specs = p.specifications || p.specs || [];
        const unitSpec = specs.find((s) => s.key === 'Unit');
        let unitValue = 'piece';
        if (unitSpec) {
          const found = units.find((u) => u.label.includes(unitSpec.value) || u.value === unitSpec.value);
          if (found) unitValue = found.value;
        }

        const nextForm = {
          name: p.name || '',
          title: p.title || '',
          description: p.description || '',
          price: String(p.price ?? p.discountPrice ?? ''),
          oldPrice: String(p.oldPrice ?? p.discountPrice ?? p.price ?? ''),
          countInStock: String(p.countInStock ?? p.stock ?? 0),
          unit: unitValue,
          isFeatured: p.isFeatured ? 'yes' : 'no',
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
        setCategoryId(nCat);
        setSubCategoryId(nSub);
        setSubSubCategoryId(nSubSub);

        let nextSpecs = [{ key: '', value: '' }];
        if (Array.isArray(specs) && specs.length > 0) {
          const filtered = specs.filter((s) => s.key !== 'Unit');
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
          categoryId: nCat, subCategoryId: nSub, subSubCategoryId: nSubSub,
        });
      }
      setLoadingMeta(false);
    }).catch((err) => {
      console.error('Error loading product:', err);
      context.alertBox('error', 'Could not load product details');
      setLoadingMeta(false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId, vertical.categoryType]);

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

  /* ---------- dirty tracking ---------- */
  const isDirty = useMemo(() => {
    if (!snapshotRef.current) return false;
    return JSON.stringify({ form, specifications, productOptions, previews, categoryId, subCategoryId, subSubCategoryId }) !== snapshotRef.current;
  }, [form, specifications, productOptions, previews, categoryId, subCategoryId, subSubCategoryId]);

  useEffect(() => { isDirtyRef.current = isDirty; }, [isDirty]);

  useEffect(() => {
    const handler = (e) => {
      if (isDirtyRef.current) { e.preventDefault(); e.returnValue = ''; }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, []);

  const discardChanges = () => {
    if (!snapshotRef.current) return;
    const s = JSON.parse(snapshotRef.current);
    setForm(s.form); setSpecifications(s.specifications); setProductOptions(s.productOptions); setPreviews(s.previews);
    setCategoryId(s.categoryId); setSubCategoryId(s.subCategoryId); setSubSubCategoryId(s.subSubCategoryId);
    setErrors({});
  };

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

  /* ---------- submit (dual endpoint fallback preserved) ---------- */
  const handleSubmit = async (e) => {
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
      name: form.name.trim(),
      title: (form.title || form.name).trim(),
      description: form.description.trim(),
      specifications: specRows,
      productOptions: normalizeProductOptionsForSubmit(productOptions),
      price: Number(form.price),
      discountPrice: Number(sellingPrice),
      oldPrice: Number(form.oldPrice || form.price),
      stock: Number(form.countInStock),
      countInStock: Number(form.countInStock),
      image: previews[0],
      images: previews,
      categoryId: categoryId || undefined,
      subCategoryId: subCategoryId || undefined,
      subSubCategoryId: subSubCategoryId || undefined,
      goMarketCategoryId: categoryId || undefined,
      goMarketSubCategoryId: subCategoryId || undefined,
      goMarketSubSubCategoryId: subSubCategoryId || undefined,
      isFeatured: form.isFeatured === 'yes',
      keywords: form.keywords.trim(),
      tags: form.tags.trim(),
      searchKeywords: form.searchKeywords.trim(),
      seoDescription: form.seoDescription.trim(),
      attributes: form.attributes.trim(),
      productType: form.productType.trim(),
    };

    const onOk = (message) => {
      context.alertBox('success', message || 'Product updated successfully!');
      snapshotRef.current = JSON.stringify({ form, specifications, productOptions, previews, categoryId, subCategoryId, subSubCategoryId });
      setJustSaved(true);
      setTimeout(() => context.setIsOpenFullScreenPanel({ open: false }), 1000);
    };

    setIsLoading(true);
    try {
      const res = await editData(`/api/go-market/products/${productId}`, payload);
      if (res?.error === false || res?.success === true) onOk(res?.message);
      else throw new Error(res?.message || 'Update failed');
    } catch (err) {
      console.error('Update error:', err);
      try {
        const r2 = await editData(`/api/product/updateProduct/${productId}`, payload);
        if (r2?.data?.error === false) onOk(r2?.data?.message);
        else context.alertBox('error', r2?.data?.message || 'Could not update product');
      } catch (_) {
        context.alertBox('error', 'Could not update product. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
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
              eyebrow="Updating product in"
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

            <ActionBar
              percent={percent} saving={isLoading} saved={justSaved} label="Save changes" icon={<FaSave size={15} />}
              onCancel={isDirty ? discardChanges : undefined} cancelIcon={<FaUndo size={11} />}
            />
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

export default GroceryEditProduct;
