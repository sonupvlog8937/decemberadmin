import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  Button, Checkbox, MenuItem, Select, Table, TableBody, TableCell, TableContainer, TableHead,
  TablePagination, TableRow, Chip, Tooltip, IconButton, Skeleton, Dialog, DialogTitle,
  DialogContent, DialogActions, Fade,
} from '@mui/material';
import { IoMdAdd } from 'react-icons/io';
import { AiOutlineEdit } from 'react-icons/ai';
import { FaRegEye, FaBoxOpen } from 'react-icons/fa6';
import { GoTrash } from 'react-icons/go';
import {
  MdDeleteOutline, MdFilterList, MdWarning, MdRefresh, MdViewList,
  MdGridView, MdClose, MdStar, MdLocalOffer, MdTrendingUp, MdInventory2,
  MdDownload, MdVerified,
} from 'react-icons/md';
import { TbPackage } from 'react-icons/tb';
import Rating from '@mui/material/Rating';
import { Link } from 'react-router-dom';
import SearchBox from '../../Components/SearchBox';
import { MyContext } from '../../App';
import { fetchDataFromApi, deleteData, deleteMultipleData, patchData } from '../../utils/api';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import 'react-lazy-load-image-component/src/effects/blur.css';
import Lightbox from 'yet-another-react-lightbox';
import 'yet-another-react-lightbox/styles.css';
import '../../Components/productUi.css';

const label = { inputProps: { 'aria-label': 'Select product' } };

const SELLER_ROLES = [
  'SELLER', 'MARKET_SELLER', 'GROCERY_SELLER', 'RESTAURANT_SELLER', 'FASHION_SELLER', 'ELECTRONICS_SELLER',
  'MEDICAL_SELLER', 'BEAUTY_SELLER', 'HOME_KITCHEN_SELLER', 'GIFTS_TOYS_SELLER', 'BOOKS_STATIONERY_SELLER',
  'JEWELLERY_SELLER', 'HARDWARE_SELLER', 'AUTOMOBILE_SELLER',
];

const GO_MARKET_SHOP_SELLERS = [
  'GROCERY_SELLER', 'FASHION_SELLER', 'ELECTRONICS_SELLER', 'MEDICAL_SELLER', 'BEAUTY_SELLER',
  'HOME_KITCHEN_SELLER', 'GIFTS_TOYS_SELLER', 'BOOKS_STATIONERY_SELLER', 'JEWELLERY_SELLER',
  'HARDWARE_SELLER', 'AUTOMOBILE_SELLER',
];

const isSellerRole = (role) => SELLER_ROLES.includes(role);

const ROLE_THEMES = {
  ADMIN:                   { tag: '🛡️ Admin Catalog Hub',       gradient: 'linear-gradient(120deg, #4f46e5 0%, #7c3aed 40%, #ec4899 75%, #0ea5e9 100%)', title: 'Products Analytics Hub', sub: 'Analyze stock health, out-of-stock alerts, pricing, discounts, badges, and sponsorships across the entire marketplace.' },
  VICE_ADMIN:              { tag: '👔 Vice Admin View',         gradient: 'linear-gradient(120deg, #0ea5e9 0%, #6366f1 40%, #a855f7 75%, #ec4899 100%)', title: 'Catalog Analytics (View Only)', sub: 'Inspect stock health, out-of-stock items, sales performance, and export filtered reports.' },
  SELLER:                  { tag: '🏪 Seller Inventory Hub',    gradient: 'linear-gradient(120deg, #4f46e5 0%, #7c3aed 40%, #db2777 72%, #f97316 100%)', title: 'My Products & Analytics', sub: 'Monitor stock levels, restock low/out-of-stock items in one click, and track your best sellers.' },
  MARKET_SELLER:           { tag: '🏬 Market Catalog View',     gradient: 'linear-gradient(120deg, #0d9488 0%, #0ea5e9 45%, #6366f1 80%, #8b5cf6 100%)', title: 'Market Products Overview', sub: 'Analyze products listed inside your assigned market with stock, price, and sales filters.' },
  GROCERY_SELLER:          { tag: '🛒 Quick Grocery',           gradient: 'linear-gradient(120deg, #059669 0%, #10b981 35%, #14b8a6 65%, #0ea5e9 100%)', title: 'My Grocery Products', sub: 'Fast inventory tracking, instant restock (+10), out-of-stock toggles, and discount analysis.' },
  RESTAURANT_SELLER:       { tag: '🍽️ Quick Restaurant',        gradient: 'linear-gradient(120deg, #ef4444 0%, #f97316 40%, #f59e0b 70%, #ec4899 100%)', title: 'My Menu Items & Analytics', sub: 'Toggle dish availability instantly, filter unavailable items, and track top-selling dishes.' },
  FASHION_SELLER:          { tag: '👕 Fashion Store',           gradient: 'linear-gradient(120deg, #ec4899 0%, #d946ef 40%, #8b5cf6 70%, #f43f5e 100%)', title: 'Fashion Catalog', sub: 'Track stock health, pricing, discounts, and trending fashion pieces.' },
  ELECTRONICS_SELLER:      { tag: '📱 Electronics Store',       gradient: 'linear-gradient(120deg, #2563eb 0%, #3b82f6 35%, #6366f1 68%, #06b6d4 100%)', title: 'Electronics Catalog', sub: 'Manage SKUs, inventory value, discounts, and stock alerts.' },
  MEDICAL_SELLER:          { tag: '💊 Medical Store',           gradient: 'linear-gradient(120deg, #ef4444 0%, #f43f5e 38%, #ec4899 70%, #f97316 100%)', title: 'Pharmacy Inventory', sub: 'Keep critical medicines in stock with instant low/out-of-stock filtering.' },
  BEAUTY_SELLER:           { tag: '💄 Beauty Store',            gradient: 'linear-gradient(120deg, #d946ef 0%, #c026d3 35%, #ec4899 68%, #8b5cf6 100%)', title: 'Beauty Catalog', sub: 'Analyze best sellers, offers, and live inventory availability.' },
  HOME_KITCHEN_SELLER:     { tag: '🏠 Home & Kitchen',          gradient: 'linear-gradient(120deg, #f59e0b 0%, #f97316 38%, #ef4444 70%, #ec4899 100%)', title: 'Home & Kitchen Catalog', sub: 'Monitor inventory value, stock levels, and discount performance.' },
  GIFTS_TOYS_SELLER:       { tag: '🎁 Gifts & Toys',            gradient: 'linear-gradient(120deg, #f472b6 0%, #ec4899 38%, #a855f7 70%, #6366f1 100%)', title: 'Gifts & Toys Catalog', sub: 'Track popular items, low stock alerts, and offers.' },
  BOOKS_STATIONERY_SELLER: { tag: '📚 Books & Stationery',      gradient: 'linear-gradient(120deg, #8b5cf6 0%, #6366f1 38%, #0ea5e9 70%, #14b8a6 100%)', title: 'Books & Stationery', sub: 'Filter by category, stock, price, and top sellers.' },
  JEWELLERY_SELLER:        { tag: '💎 Jewellery Store',         gradient: 'linear-gradient(120deg, #fbbf24 0%, #f59e0b 35%, #f97316 68%, #ec4899 100%)', title: 'Jewellery Catalog', sub: 'Track high-value inventory, pricing, and availability.' },
  HARDWARE_SELLER:         { tag: '🔧 Hardware Store',          gradient: 'linear-gradient(120deg, #475569 0%, #6366f1 40%, #0ea5e9 72%, #14b8a6 100%)', title: 'Hardware Inventory', sub: 'Analyze SKUs, stock quantities, and bulk restock needs.' },
  AUTOMOBILE_SELLER:       { tag: '🚗 Automobile Store',        gradient: 'linear-gradient(120deg, #0d9488 0%, #14b8a6 35%, #0ea5e9 68%, #6366f1 100%)', title: 'Auto Parts Catalog', sub: 'Monitor parts stock, pricing, and fast-moving items.' },
};

const BADGE_OPTIONS = [
  { value: '', label: 'No Badge', bg: '#f8fafc', color: '#475569', border: '#cbd5e1', dot: '#94a3b8' },
  { value: 'Best Seller', label: 'Best Seller', bg: '#dcfce7', color: '#14532d', border: '#4ade80', dot: '#16a34a' },
  { value: 'Trending', label: 'Trending', bg: '#f3e8ff', color: '#581c87', border: '#c084fc', dot: '#9333ea' },
  { value: 'Zeedaddy Choice', label: 'Zeedaddy Choice', bg: '#fef9c3', color: '#713f12', border: '#facc15', dot: '#ca8a04' },
  { value: 'Sale', label: 'Sale', bg: '#fee2e2', color: '#7f1d1d', border: '#f87171', dot: '#dc2626' },
];

const getBadgeMeta = (value) => BADGE_OPTIONS.find((b) => b.value === (value || '')) || BADGE_OPTIONS[0];

const fmtNum = (n) => Number(n || 0).toLocaleString('en-IN');
const fmtCurrency = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
const fmtCompact = (n) => {
  const v = Number(n || 0);
  if (!v) return '₹0';
  if (v >= 10000000) return `₹${(v / 10000000).toFixed(2)}Cr`;
  if (v >= 100000) return `₹${(v / 100000).toFixed(1)}L`;
  if (v >= 1000) return `₹${(v / 1000).toFixed(1)}K`;
  return `₹${Math.round(v)}`;
};

// Standard products: price = selling, oldPrice = MRP
// Go Market products: price = MRP, oldPrice = discountPrice (selling)
const getDisplayPricing = (product) => {
  if (product?.isGoMarketProduct) {
    const mrp = Number(product?.price || 0);
    const sellRaw = Number(product?.oldPrice || mrp);
    const sell = sellRaw > 0 && sellRaw < mrp ? sellRaw : mrp;
    const discount = mrp > 0 && sell < mrp ? Math.round(((mrp - sell) / mrp) * 100) : Number(product?.discount || 0);
    return { sell, mrp: sell < mrp ? mrp : 0, discount };
  }
  const sell = Number(product?.price || 0);
  const mrp = Number(product?.oldPrice || 0);
  const discount = Number(product?.discount || (mrp > sell && mrp > 0 ? Math.round(((mrp - sell) / mrp) * 100) : 0));
  return { sell, mrp: mrp > sell ? mrp : 0, discount };
};

const INITIAL_FILTERS = {
  stockStatus: '',
  catId: '',
  subCatId: '',
  thirdsubCatId: '',
  brand: '',
  minPrice: '',
  maxPrice: '',
  minRating: '',
  discountFilter: '',
  featured: '',
  sponsored: '',
  badge: '',
  sortBy: '',
};

const baseColumns = [
  { id: 'product', label: 'PRODUCT', minWidth: 230 },
  { id: 'category', label: 'CATEGORY', minWidth: 115 },
  { id: 'subcategory', label: 'SUB CATEGORY', minWidth: 120 },
  { id: 'price', label: 'PRICE', minWidth: 120 },
  { id: 'sales', label: 'SALES', minWidth: 75 },
  { id: 'stock', label: 'STOCK', minWidth: 135 },
  { id: 'rating', label: 'RATING', minWidth: 115 },
  { id: 'action', label: 'ACTION', minWidth: 110 },
];

export const Products = () => {
  const context = useContext(MyContext);
  const role = context?.userData?.role || 'ADMIN';
  const themeCfg = ROLE_THEMES[role] || ROLE_THEMES.ADMIN;

  const isAdmin = role === 'ADMIN';
  const isViceAdmin = role === 'VICE_ADMIN';
  const isMarketSeller = role === 'MARKET_SELLER';
  const isRestaurantSeller = role === 'RESTAURANT_SELLER';
  const isGoMarketShopSeller = GO_MARKET_SHOP_SELLERS.includes(role);
  const isSpecialtySeller = isGoMarketShopSeller || isRestaurantSeller;
  const isReadOnly = isViceAdmin || isMarketSeller;
  const canDelete = isAdmin || (isSellerRole(role) && !isMarketSeller);
  const themeClass = isGoMarketShopSeller ? 'green' : isRestaurantSeller ? 'orange' : 'violet';

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [productData, setProductData] = useState({ products: [], analytics: {} });
  const [sortedIds, setSortedIds] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [viewMode, setViewMode] = useState('table'); // table | grid

  const [photos, setPhotos] = useState([]);
  const [open, setOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(0);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null, name: '', multiple: false });

  const requestIdRef = useRef(0);

  // Debounce search so typing never spams backend
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
      setPage(0);
    }, 300);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const setFilter = useCallback((key, value) => {
    setFilters((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'catId') { next.subCatId = ''; next.thirdsubCatId = ''; }
      if (key === 'subCatId') { next.thirdsubCatId = ''; }
      return next;
    });
    setPage(0);
  }, []);

  const resetAllFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS);
    setSearchQuery('');
    setDebouncedSearch('');
    setPage(0);
  }, []);

  const getProducts = useCallback(async (pg = page, limit = rowsPerPage) => {
    const reqId = ++requestIdRef.current;
    setIsLoading(true);

    const params = new URLSearchParams();
    params.set('page', String(pg + 1));
    params.set('limit', String(limit));
    if (debouncedSearch) params.set('search', debouncedSearch);
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== '' && v !== null && v !== undefined) params.set(k, String(v));
    });

    const base = isSellerRole(role) ? '/api/product/seller/products' : '/api/product/getAllProducts';
    try {
      const res = await fetchDataFromApi(`${base}?${params.toString()}`);
      if (reqId !== requestIdRef.current) return; // ignore stale response
      const safeRes = res && !res.error ? res : { products: [], total: 0, totalCount: 0, analytics: {} };
      setProductData(safeRes);
      setSortedIds([]);
      setPhotos((safeRes.products || []).map((p) => ({ src: p.coverImage || p.images?.[0] || '' })));
    } finally {
      if (reqId === requestIdRef.current) setIsLoading(false);
    }
  }, [role, page, rowsPerPage, debouncedSearch, filters]);

  useEffect(() => {
    getProducts(page, rowsPerPage);
  }, [getProducts, page, rowsPerPage, context?.isOpenFullScreenPanel?.open]);

  const products = productData?.products || [];
  const analytics = productData?.analytics || {};
  const totalCount = Number(analytics.totalCount ?? productData?.totalCount ?? productData?.total ?? 0);
  const filteredCount = Number(productData?.filteredCount ?? productData?.total ?? products.length);
  const inStockCount = Number(analytics.inStockCount ?? productData?.inStockCount ?? Math.max(0, totalCount - Number(productData?.outOfStock || 0)));
  const lowStockCount = Number(analytics.lowStockCount ?? productData?.lowStockCount ?? 0);
  const outOfStockCount = Number(analytics.outOfStock ?? productData?.outOfStock ?? 0);
  const featuredCount = Number(analytics.featuredCount ?? productData?.featuredCount ?? 0);
  const sponsoredCount = Number(analytics.sponsoredCount ?? productData?.sponsoredCount ?? 0);
  const totalSales = Number(analytics.totalSales || 0);
  const avgPrice = Number(analytics.avgPrice || 0);
  const totalInventoryValue = Number(analytics.totalInventoryValue || 0);
  const totalMenuCount = Number(productData?.totalMenuCount || 0);
  const brands = productData?.brands || [];
  const goMarketCats = productData?.filterCategories || [];

  const healthBase = Math.max(1, totalCount);
  const healthyCount = Math.max(0, inStockCount - lowStockCount);
  const healthyPct = Math.round((healthyCount / healthBase) * 100);
  const lowPct = Math.round((lowStockCount / healthBase) * 100);
  const outPct = Math.round((outOfStockCount / healthBase) * 100);
  const inStockPct = Math.round((inStockCount / healthBase) * 100);

  const tableColumns = useMemo(() => {
    const cols = baseColumns.slice(0, 7).map((col) =>
      col.id === 'stock' && isRestaurantSeller ? { ...col, label: 'AVAILABILITY' } : col
    );
    if (isAdmin) cols.push({ id: 'badge', label: 'BADGE', minWidth: 150 });
    cols.push(baseColumns[7]);
    return cols;
  }, [isAdmin, isRestaurantSeller]);

  const activeFilterChips = useMemo(() => {
    const chips = [];
    const stockLabels = {
      out: isRestaurantSeller ? 'Unavailable' : 'Out of Stock',
      low: 'Low Stock',
      in: isRestaurantSeller ? 'Available' : 'In Stock',
      healthy: 'Healthy Stock',
    };
    if (filters.stockStatus) chips.push({ key: 'stockStatus', label: `Stock: ${stockLabels[filters.stockStatus] || filters.stockStatus}` });
    if (filters.catId) {
      const catList = isSpecialtySeller ? goMarketCats : (context?.catData || []);
      const found = catList.find((c) => String(c._id) === String(filters.catId));
      chips.push({ key: 'catId', label: `Category: ${found?.name || filters.catId}` });
    }
    if (filters.subCatId) chips.push({ key: 'subCatId', label: 'Sub Category filter' });
    if (filters.thirdsubCatId) chips.push({ key: 'thirdsubCatId', label: '3rd Level filter' });
    if (filters.brand) chips.push({ key: 'brand', label: `Brand: ${filters.brand}` });
    if (filters.minPrice) chips.push({ key: 'minPrice', label: `Min: ₹${filters.minPrice}` });
    if (filters.maxPrice) chips.push({ key: 'maxPrice', label: `Max: ₹${filters.maxPrice}` });
    if (filters.minRating) chips.push({ key: 'minRating', label: filters.minRating === 'unrated' ? 'Unrated' : `${filters.minRating}★+` });
    if (filters.discountFilter) {
      const dMap = { discounted: 'Discounted', '20plus': '20%+ Off', '50plus': '50%+ Off', none: 'No Discount' };
      chips.push({ key: 'discountFilter', label: dMap[filters.discountFilter] || filters.discountFilter });
    }
    if (filters.featured) chips.push({ key: 'featured', label: filters.featured === 'true' ? 'Featured' : 'Not Featured' });
    if (filters.sponsored) chips.push({ key: 'sponsored', label: filters.sponsored === 'true' ? 'Sponsored' : 'Not Sponsored' });
    if (filters.badge) chips.push({ key: 'badge', label: `Badge: ${filters.badge === 'none' ? 'No Badge' : filters.badge}` });
    if (filters.sortBy) chips.push({ key: 'sortBy', label: `Sort: ${filters.sortBy.replace('_', ' ')}` });
    return chips;
  }, [filters, isRestaurantSeller, isSpecialtySeller, goMarketCats, context?.catData]);

  const handleSelectAll = (e) => {
    const isChecked = e.target.checked;
    const updated = products.map((item) => ({ ...item, checked: isChecked }));
    setProductData((prev) => ({ ...prev, products: updated }));
    setSortedIds(isChecked ? updated.map((i) => i._id) : []);
  };

  const handleCheckboxChange = (id) => {
    const updated = products.map((item) => (item._id === id ? { ...item, checked: !item.checked } : item));
    setProductData((prev) => ({ ...prev, products: updated }));
    setSortedIds(updated.filter((i) => i.checked).map((i) => i._id));
  };

  const confirmDelete = (id, name, multiple = false) => setDeleteDialog({ open: true, id, name, multiple });

  const handleConfirmedDelete = () => {
    if (!canDelete) {
      context.alertBox('error', 'You do not have permission to delete products');
      return;
    }
    if (deleteDialog.multiple) {
      deleteMultipleData('/api/product/deleteMultiple', { data: { ids: sortedIds } }).then(() => {
        context.alertBox('success', `${sortedIds.length} products deleted`);
        setSortedIds([]);
        getProducts(page, rowsPerPage);
      });
    } else {
      deleteData(`/api/product/${deleteDialog.id}`).then(() => {
        context.alertBox('success', 'Product deleted');
        getProducts(page, rowsPerPage);
      });
    }
    setDeleteDialog({ open: false, id: null, name: '', multiple: false });
  };

  const updateProductStockCount = async (product, nextStock) => {
    if (isReadOnly || isRestaurantSeller) return;
    const safeStock = Math.max(0, Number(nextStock) || 0);
    const url = isGoMarketShopSeller
      ? `/api/product/seller/grocery-stock/${product._id}`
      : `/api/product/stock/${product._id}`;
    const payload = isGoMarketShopSeller ? { stock: safeStock } : { countInStock: safeStock };

    try {
      const res = await patchData(url, payload);
      const body = res?.data || res;
      if (body?.success || body?.error === false) {
        context.alertBox('success', safeStock === 0 ? 'Marked out of stock' : `Stock updated to ${safeStock}`);
        getProducts(page, rowsPerPage);
      } else {
        context.alertBox('error', body?.message || 'Could not update stock');
      }
    } catch {
      context.alertBox('error', 'Network error updating stock');
    }
  };

  const quickToggleAvailability = async (product) => {
    if (!isRestaurantSeller) return;
    const next = product.isAvailable === false;
    try {
      const res = await patchData(`/api/product/seller/item-availability/${product._id}`, { isAvailable: next });
      const body = res?.data || res;
      if (body?.success || body?.error === false) {
        context.alertBox('success', next ? 'Dish is now available' : 'Dish marked unavailable');
        getProducts(page, rowsPerPage);
      } else {
        context.alertBox('error', body?.message || 'Could not update availability');
      }
    } catch {
      context.alertBox('error', 'Network error updating availability');
    }
  };

  const quickToggleFeatured = async (product) => {
    if (isReadOnly) return;
    const nextFeatured = !product.isFeatured;
    try {
      const res = await patchData(`/api/product/featured/${product._id}`, { isFeatured: nextFeatured });
      const body = res?.data || res;
      if (body?.success || body?.error === false) {
        context.alertBox('success', nextFeatured ? 'Marked as Featured' : 'Removed from Featured');
        getProducts(page, rowsPerPage);
      } else {
        context.alertBox('error', body?.message || 'Could not update featured status');
      }
    } catch {
      context.alertBox('error', 'Network error updating featured status');
    }
  };

  const quickToggleSponsored = async (product) => {
    if (!isAdmin) return;
    const nextSponsored = !product.isSponsored;
    try {
      const res = await patchData(`/api/product/sponsored/${product._id}`, { isSponsored: nextSponsored });
      const body = res?.data || res;
      if (body?.success || body?.error === false) {
        context.alertBox('success', nextSponsored ? 'Product sponsored in search' : 'Removed from sponsored');
        getProducts(page, rowsPerPage);
      } else {
        context.alertBox('error', body?.message || 'Could not update sponsored status');
      }
    } catch (error) {
      context.alertBox('error', error?.response?.data?.message || 'Could not update sponsored status');
    }
  };

  const quickChangeBadge = async (product, nextBadge) => {
    if (!isAdmin) return;
    const prevBadge = product?.badge || '';
    setProductData((prev) => ({
      ...prev,
      products: (prev?.products || []).map((p) => (p._id === product._id ? { ...p, badge: nextBadge } : p)),
    }));
    try {
      const res = await patchData(`/api/product/badge/${product._id}`, { badge: nextBadge });
      const body = res?.data || res;
      if (body?.success || body?.error === false) {
        context.alertBox('success', nextBadge ? `Badge set to ${nextBadge}` : 'Badge removed');
      } else {
        setProductData((prev) => ({
          ...prev,
          products: (prev?.products || []).map((p) => (p._id === product._id ? { ...p, badge: prevBadge } : p)),
        }));
        context.alertBox('error', body?.message || 'Could not update badge');
      }
    } catch {
      setProductData((prev) => ({
        ...prev,
        products: (prev?.products || []).map((p) => (p._id === product._id ? { ...p, badge: prevBadge } : p)),
      }));
      context.alertBox('error', 'Could not update badge');
    }
  };

  const handleExportCSV = () => {
    if (!products.length) {
      context.alertBox('error', 'No products to export');
      return;
    }
    const header = ['ID', 'Name', 'Brand', 'Category', 'Sub Category', 'Selling Price', 'MRP', 'Discount %', 'Sales', 'Stock', 'Rating', 'Featured', 'Badge'];
    const rows = products.map((p) => {
      const pr = getDisplayPricing(p);
      return [
        p._id || '',
        p.name || '',
        p.brand || '',
        p.catName || '',
        p.subCat || '',
        pr.sell,
        pr.mrp || pr.sell,
        pr.discount,
        p.sale || 0,
        isRestaurantSeller ? (p.isAvailable === false ? 'Unavailable' : 'Available') : (p.countInStock ?? 0),
        p.rating || 0,
        p.isFeatured ? 'Yes' : 'No',
        p.badge || '',
      ];
    });
    const csv = [header, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zeedaddy_products_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const stockTone = (stock) => {
    const lowThreshold = isGoMarketShopSeller ? 10 : 5;
    if (Number(stock) <= 0) return { cls: 'out', label: 'Out of stock' };
    if (Number(stock) < lowThreshold) return { cls: 'low', label: `${stock} low` };
    return { cls: 'ok', label: `${stock}` };
  };

  const allChecked = products.length > 0 && products.every((i) => i.checked);
  const stdSubCats = useMemo(() => {
    const cats = context?.catData || [];
    if (filters.catId) {
      return cats.find((c) => String(c._id) === String(filters.catId))?.children || [];
    }
    return cats.flatMap((c) => c.children || []);
  }, [context?.catData, filters.catId]);

  const stdThirdCats = useMemo(() => {
    if (filters.subCatId) {
      return stdSubCats.find((sc) => String(sc._id) === String(filters.subCatId))?.children || [];
    }
    return stdSubCats.flatMap((sc) => sc.children || []);
  }, [stdSubCats, filters.subCatId]);

  return (
    <div className={`pl-root pl-${themeClass}`}>
      {/* ── Multi-Colorful Role-Aware Hero ── */}
      <div className="pl-hero" style={{ '--pl-hg': themeCfg.gradient }}>
        <div>
          <div className="pl-hero-tag">{themeCfg.tag}</div>
          <h1 className="pl-hero-title">{themeCfg.title}</h1>
          <p className="pl-hero-sub">{themeCfg.sub}</p>
          <div className="pl-hero-meta">
            <span className="pl-hero-pill">📦 {fmtNum(filteredCount)} / {fmtNum(totalCount)} showing</span>
            <span className="pl-hero-pill">✅ {inStockPct}% {isRestaurantSeller ? 'available' : 'in stock'}</span>
            {outOfStockCount > 0 && (
              <span className="pl-hero-pill" style={{ background: 'rgba(244,63,94,.32)', borderColor: 'rgba(254,205,211,.55)' }}>
                ⚠️ {fmtNum(outOfStockCount)} {isRestaurantSeller ? 'unavailable' : 'out of stock'}
              </span>
            )}
          </div>
        </div>

        <div className="pl-hero-actions">
          <button type="button" className="pl-hbtn" onClick={handleExportCSV}>
            <MdDownload size={16} /> Export CSV
          </button>
          <button type="button" className="pl-hbtn" onClick={() => getProducts(page, rowsPerPage)} disabled={isLoading}>
            <MdRefresh size={16} /> Refresh
          </button>
          {!isReadOnly && (
            <button
              type="button"
              className="pl-hbtn primary"
              onClick={() => context.setIsOpenFullScreenPanel({ open: true, model: 'Add Product' })}
            >
              <IoMdAdd size={16} /> {isRestaurantSeller ? 'Add Menu Item' : 'Add Product'}
            </button>
          )}
        </div>
      </div>

      {/* ── Clickable Analytics KPI Strip ── */}
      <div className="pl-kpi-grid">
        <button type="button" className={`pl-kpi${!filters.stockStatus && !filters.featured ? ' active' : ''}`}
          style={{ '--kc': '#6366f1' }} onClick={() => { setFilter('stockStatus', ''); setFilter('featured', ''); }}>
          <div className="pl-kpi-top"><span className="pl-kpi-ico"><TbPackage /></span><span className="pl-kpi-badge">Catalog</span></div>
          <div className="pl-kpi-val">{fmtNum(totalCount)}</div>
          <div className="pl-kpi-lbl">Total {isRestaurantSeller ? 'Dishes' : 'Products'}</div>
          <div className="pl-kpi-sub">Avg {fmtCurrency(avgPrice)}</div>
        </button>

        <button type="button" className={`pl-kpi${filters.stockStatus === 'in' ? ' active' : ''}`}
          style={{ '--kc': '#10b981' }} onClick={() => setFilter('stockStatus', filters.stockStatus === 'in' ? '' : 'in')}>
          <div className="pl-kpi-top"><span className="pl-kpi-ico"><MdInventory2 /></span><span className="pl-kpi-badge">{inStockPct}%</span></div>
          <div className="pl-kpi-val">{fmtNum(inStockCount)}</div>
          <div className="pl-kpi-lbl">{isRestaurantSeller ? 'Available Now' : 'In Stock'}</div>
          <div className="pl-kpi-sub">Click to filter</div>
        </button>

        {isRestaurantSeller ? (
          <button type="button" className="pl-kpi" style={{ '--kc': '#0ea5e9' }} onClick={() => setFilter('stockStatus', '')}>
            <div className="pl-kpi-top"><span className="pl-kpi-ico"><MdLocalOffer /></span><span className="pl-kpi-badge">Menus</span></div>
            <div className="pl-kpi-val">{fmtNum(totalMenuCount)}</div>
            <div className="pl-kpi-lbl">Total Menus</div>
            <div className="pl-kpi-sub">Active categories</div>
          </button>
        ) : (
          <button type="button" className={`pl-kpi${filters.stockStatus === 'low' ? ' active' : ''}`}
            style={{ '--kc': '#f59e0b' }} onClick={() => setFilter('stockStatus', filters.stockStatus === 'low' ? '' : 'low')}>
            <div className="pl-kpi-top"><span className="pl-kpi-ico"><MdWarning /></span><span className="pl-kpi-badge">{lowPct}%</span></div>
            <div className="pl-kpi-val">{fmtNum(lowStockCount)}</div>
            <div className="pl-kpi-lbl">Low Stock</div>
            <div className="pl-kpi-sub">{isGoMarketShopSeller ? 'Below 10 qty' : '1–5 qty left'}</div>
          </button>
        )}

        <button type="button" className={`pl-kpi${filters.stockStatus === 'out' ? ' active' : ''}`}
          style={{ '--kc': '#f43f5e' }} onClick={() => setFilter('stockStatus', filters.stockStatus === 'out' ? '' : 'out')}>
          <div className="pl-kpi-top"><span className="pl-kpi-ico"><FaBoxOpen /></span><span className="pl-kpi-badge">{outPct}%</span></div>
          <div className="pl-kpi-val">{fmtNum(outOfStockCount)}</div>
          <div className="pl-kpi-lbl">{isRestaurantSeller ? 'Unavailable' : 'Out of Stock'}</div>
          <div className="pl-kpi-sub">{outOfStockCount > 0 ? 'Needs restock!' : 'All clear!'}</div>
        </button>

        <button type="button" className={`pl-kpi${filters.featured === 'true' ? ' active' : ''}`}
          style={{ '--kc': '#8b5cf6' }} onClick={() => setFilter('featured', filters.featured === 'true' ? '' : 'true')}>
          <div className="pl-kpi-top"><span className="pl-kpi-ico"><MdStar /></span><span className="pl-kpi-badge">{isAdmin ? `${sponsoredCount} sponsored` : 'Highlighted'}</span></div>
          <div className="pl-kpi-val">{fmtNum(featuredCount)}</div>
          <div className="pl-kpi-lbl">Featured Items</div>
          <div className="pl-kpi-sub">Click to filter</div>
        </button>

        <button type="button" className="pl-kpi" style={{ '--kc': '#06b6d4' }} onClick={() => setFilter('sortBy', 'sales_desc')}>
          <div className="pl-kpi-top"><span className="pl-kpi-ico"><MdTrendingUp /></span><span className="pl-kpi-badge">Sort top</span></div>
          <div className="pl-kpi-val">{fmtNum(totalSales)}</div>
          <div className="pl-kpi-lbl">Total Units Sold</div>
          <div className="pl-kpi-sub">{!isRestaurantSeller ? `Value ${fmtCompact(totalInventoryValue)}` : 'All menu orders'}</div>
        </button>
      </div>

      {/* ── Interactive Stock Health Bar ── */}
      {totalCount > 0 && (
        <div className="pl-health">
          <div className="pl-health-head">
            <span>📊 Inventory Health Breakdown</span>
            <span style={{ color: '#64748b' }}>Click any segment to filter</span>
          </div>
          <div className="pl-health-track">
            {healthyCount > 0 && (
              <div className="pl-health-seg" style={{ width: `${healthyPct}%`, background: 'linear-gradient(90deg,#10b981,#14b8a6)' }}
                onClick={() => setFilter('stockStatus', 'healthy')} title={`Healthy: ${healthyCount} (${healthyPct}%)`} />
            )}
            {lowStockCount > 0 && !isRestaurantSeller && (
              <div className="pl-health-seg" style={{ width: `${lowPct}%`, background: 'linear-gradient(90deg,#f59e0b,#fb923c)' }}
                onClick={() => setFilter('stockStatus', 'low')} title={`Low stock: ${lowStockCount} (${lowPct}%)`} />
            )}
            {outOfStockCount > 0 && (
              <div className="pl-health-seg" style={{ width: `${outPct}%`, background: 'linear-gradient(90deg,#f43f5e,#dc2626)' }}
                onClick={() => setFilter('stockStatus', 'out')} title={`Out of stock: ${outOfStockCount} (${outPct}%)`} />
            )}
          </div>
          <div className="pl-health-legend">
            <button type="button" onClick={() => setFilter('stockStatus', 'healthy')}><i style={{ background: '#10b981' }} /> {isRestaurantSeller ? 'Available' : 'Healthy'}: <b>{fmtNum(healthyCount)}</b> ({healthyPct}%)</button>
            {!isRestaurantSeller && (
              <button type="button" onClick={() => setFilter('stockStatus', 'low')}><i style={{ background: '#f59e0b' }} /> Low Stock: <b>{fmtNum(lowStockCount)}</b> ({lowPct}%)</button>
            )}
            <button type="button" onClick={() => setFilter('stockStatus', 'out')}><i style={{ background: '#f43f5e' }} /> {isRestaurantSeller ? 'Unavailable' : 'Out of Stock'}: <b>{fmtNum(outOfStockCount)}</b> ({outPct}%)</button>
          </div>
        </div>
      )}

      {/* ── Main Card ── */}
      <div className="pl-card">
        {/* Toolbar */}
        <div className="pl-bar">
          <button type="button" className={`pl-filterbtn${filtersOpen ? ' on' : ''}`} onClick={() => setFiltersOpen((p) => !p)}>
            <MdFilterList size={16} /> More Filters {activeFilterChips.length > 0 ? `(${activeFilterChips.length})` : ''}
          </button>

          <div className="pl-view-switch" role="group" aria-label="View mode">
            <button type="button" className={`pl-view-btn${viewMode === 'table' ? ' active' : ''}`} onClick={() => setViewMode('table')}>
              <MdViewList size={15} /> Table
            </button>
            <button type="button" className={`pl-view-btn${viewMode === 'grid' ? ' active' : ''}`} onClick={() => setViewMode('grid')}>
              <MdGridView size={14} /> Grid
            </button>
          </div>

          {canDelete && sortedIds.length > 0 && (
            <Fade in>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Chip label={`${sortedIds.length} selected`} size="small" style={{ background: '#ede9fe', color: '#7c3aed', fontWeight: 700 }} />
                <Button variant="outlined" color="error" size="small" startIcon={<MdDeleteOutline size={15} />}
                  onClick={() => confirmDelete(null, null, true)} style={{ textTransform: 'none', fontWeight: 700, fontSize: 12, borderRadius: 5 }}>
                  Delete selected
                </Button>
              </div>
            </Fade>
          )}

          <div className="pl-bar-search">
            <SearchBox searchQuery={searchQuery} setSearchQuery={setSearchQuery} setPageOrder={() => setPage(0)} />
          </div>
        </div>

        {/* One-Click Quick Filter Pills */}
        <div className="pl-quickpills">
          <button type="button" className={`pl-qpill${!filters.stockStatus && !filters.featured && !filters.sponsored && !filters.discountFilter && !filters.minRating ? ' active' : ''}`}
            style={{ '--pc': '#4f46e5' }} onClick={resetAllFilters}>All ({fmtNum(totalCount)})</button>
          <button type="button" className={`pl-qpill${filters.stockStatus === 'out' ? ' active' : ''}`}
            style={{ '--pc': '#f43f5e' }} onClick={() => setFilter('stockStatus', filters.stockStatus === 'out' ? '' : 'out')}>
            {isRestaurantSeller ? 'Unavailable' : 'Out of Stock'} ({fmtNum(outOfStockCount)})
          </button>
          {!isRestaurantSeller && (
            <button type="button" className={`pl-qpill${filters.stockStatus === 'low' ? ' active' : ''}`}
              style={{ '--pc': '#f59e0b' }} onClick={() => setFilter('stockStatus', filters.stockStatus === 'low' ? '' : 'low')}>
              Low Stock ({fmtNum(lowStockCount)})
            </button>
          )}
          <button type="button" className={`pl-qpill${filters.stockStatus === 'in' ? ' active' : ''}`}
            style={{ '--pc': '#10b981' }} onClick={() => setFilter('stockStatus', filters.stockStatus === 'in' ? '' : 'in')}>
            {isRestaurantSeller ? 'Available' : 'In Stock'} ({fmtNum(inStockCount)})
          </button>
          <button type="button" className={`pl-qpill${filters.featured === 'true' ? ' active' : ''}`}
            style={{ '--pc': '#8b5cf6' }} onClick={() => setFilter('featured', filters.featured === 'true' ? '' : 'true')}>
            ★ Featured ({fmtNum(featuredCount)})
          </button>
          {isAdmin && (
            <button type="button" className={`pl-qpill${filters.sponsored === 'true' ? ' active' : ''}`}
              style={{ '--pc': '#2563eb' }} onClick={() => setFilter('sponsored', filters.sponsored === 'true' ? '' : 'true')}>
              <MdVerified size={13} /> Sponsored ({fmtNum(sponsoredCount)})
            </button>
          )}
          <button type="button" className={`pl-qpill${filters.discountFilter === 'discounted' ? ' active' : ''}`}
            style={{ '--pc': '#ec4899' }} onClick={() => setFilter('discountFilter', filters.discountFilter === 'discounted' ? '' : 'discounted')}>
            % Discounted
          </button>
          {!isSpecialtySeller && (
            <button type="button" className={`pl-qpill${filters.minRating === '4' ? ' active' : ''}`}
              style={{ '--pc': '#d97706' }} onClick={() => setFilter('minRating', filters.minRating === '4' ? '' : '4')}>
              4★+ Rated
            </button>
          )}
        </div>

        {/* Collapsible Advanced Analytics Filter Panel */}
        {filtersOpen && (
          <div className="pl-filter-panel">
            <div>
              <label>{isRestaurantSeller ? 'Availability' : 'Stock Status'}</label>
              <select className="pl-finput" value={filters.stockStatus} onChange={(e) => setFilter('stockStatus', e.target.value)}>
                <option value="">All Status</option>
                <option value="in">{isRestaurantSeller ? 'Available' : 'In Stock'}</option>
                {!isRestaurantSeller && <option value="healthy">Healthy Stock</option>}
                {!isRestaurantSeller && <option value="low">Low Stock</option>}
                <option value="out">{isRestaurantSeller ? 'Unavailable' : 'Out of Stock'}</option>
              </select>
            </div>

            <div>
              <label>Sort By</label>
              <select className="pl-finput" value={filters.sortBy} onChange={(e) => setFilter('sortBy', e.target.value)}>
                <option value="">Default Order</option>
                <option value="sales_desc">Best Selling</option>
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="price_asc">Price: Low → High</option>
                <option value="price_desc">Price: High → Low</option>
                <option value="stock_asc">{isRestaurantSeller ? 'Unavailable First' : 'Stock: Low → High'}</option>
                <option value="stock_desc">{isRestaurantSeller ? 'Available First' : 'Stock: High → Low'}</option>
                {!isSpecialtySeller && <option value="rating_desc">Highest Rated</option>}
                {!isSpecialtySeller && <option value="discount_desc">Highest Discount</option>}
              </select>
            </div>

            <div>
              <label>Category</label>
              <select className="pl-finput" value={filters.catId} onChange={(e) => setFilter('catId', e.target.value)}>
                <option value="">All Categories</option>
                {(isSpecialtySeller ? goMarketCats : (context?.catData || [])).map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>

            {!isSpecialtySeller && (
              <div>
                <label>Sub Category</label>
                <select className="pl-finput" value={filters.subCatId} onChange={(e) => setFilter('subCatId', e.target.value)}>
                  <option value="">All Sub Categories</option>
                  {stdSubCats.map((sc) => <option key={sc._id} value={sc._id}>{sc.name}</option>)}
                </select>
              </div>
            )}

            {!isSpecialtySeller && (
              <div>
                <label>3rd Level</label>
                <select className="pl-finput" value={filters.thirdsubCatId} onChange={(e) => setFilter('thirdsubCatId', e.target.value)}>
                  <option value="">All 3rd Level</option>
                  {stdThirdCats.map((tc) => <option key={tc._id} value={tc._id}>{tc.name}</option>)}
                </select>
              </div>
            )}

            <div>
              <label>Price Range (₹)</label>
              <div className="pl-price-range">
                <input type="number" min="0" className="pl-finput" placeholder="Min" value={filters.minPrice} onChange={(e) => setFilter('minPrice', e.target.value)} />
                <span style={{ color: '#94a3b8' }}>–</span>
                <input type="number" min="0" className="pl-finput" placeholder="Max" value={filters.maxPrice} onChange={(e) => setFilter('maxPrice', e.target.value)} />
              </div>
            </div>

            <div>
              <label>Discount Filter</label>
              <select className="pl-finput" value={filters.discountFilter} onChange={(e) => setFilter('discountFilter', e.target.value)}>
                <option value="">All Products</option>
                <option value="discounted">Discounted Only</option>
                {!isSpecialtySeller && <option value="20plus">20%+ Off</option>}
                {!isSpecialtySeller && <option value="50plus">50%+ Off</option>}
                <option value="none">No Discount</option>
              </select>
            </div>

            {!isSpecialtySeller && (
              <div>
                <label>Customer Rating</label>
                <select className="pl-finput" value={filters.minRating} onChange={(e) => setFilter('minRating', e.target.value)}>
                  <option value="">All Ratings</option>
                  <option value="4">4★ &amp; Above</option>
                  <option value="3">3★ &amp; Above</option>
                  <option value="2">2★ &amp; Above</option>
                  <option value="unrated">Unrated Only</option>
                </select>
              </div>
            )}

            {isAdmin && (
              <div>
                <label>Badge</label>
                <select className="pl-finput" value={filters.badge} onChange={(e) => setFilter('badge', e.target.value)}>
                  <option value="">All Badges</option>
                  <option value="Best Seller">Best Seller</option>
                  <option value="Trending">Trending</option>
                  <option value="Zeedaddy Choice">Zeedaddy Choice</option>
                  <option value="Sale">Sale</option>
                  <option value="none">No Badge</option>
                </select>
              </div>
            )}

            {!isSpecialtySeller && brands.length > 0 && (
              <div>
                <label>Brand</label>
                <select className="pl-finput" value={filters.brand} onChange={(e) => setFilter('brand', e.target.value)}>
                  <option value="">All Brands</option>
                  {brands.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
            )}
          </div>
        )}

        {/* Active Filter Chips */}
        {activeFilterChips.length > 0 && (
          <div className="pl-active-chips">
            {activeFilterChips.map((chip) => (
              <span key={chip.key} className="pl-achip">
                {chip.label}
                <button type="button" onClick={() => setFilter(chip.key, '')} aria-label={`Remove ${chip.label}`}>
                  <MdClose />
                </button>
              </span>
            ))}
            <button type="button" className="pl-reset-btn" onClick={resetAllFilters}>
              Reset All Filters
            </button>
          </div>
        )}

        {/* ── View Mode: Grid Cards or Table ── */}
        {viewMode === 'grid' ? (
          isLoading ? (
            <div className="pl-grid-cards">
              {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} variant="rectangular" height={250} sx={{ borderRadius: '6px' }} />)}
            </div>
          ) : products.length === 0 ? (
            <div className="pl-empty">
              <TbPackage size={40} style={{ opacity: 0.3 }} />
              <b>No products match your filters</b>
              <span style={{ fontSize: 12 }}>Try clearing a filter or changing your search</span>
            </div>
          ) : (
            <div className="pl-grid-cards">
              {products.map((product, index) => {
                const pr = getDisplayPricing(product);
                const sc = stockTone(product.countInStock);
                return (
                  <div key={product._id || index} className={`pl-gcard${product.checked ? ' sel' : ''}`}>
                    <div className="pl-gcard-img" onClick={() => { setLightboxIdx(index); setOpen(true); }}>
                      <img src={product?.coverImage || product?.images?.[0]} alt={product?.name} />
                      {canDelete && (
                        <div className="pl-gcard-chk" onClick={(e) => e.stopPropagation()}>
                          <Checkbox {...label} size="small" checked={!!product.checked} onChange={() => handleCheckboxChange(product._id)} />
                        </div>
                      )}
                      {pr.discount > 0 && <span className="pl-gcard-disc">-{pr.discount}%</span>}
                    </div>
                    <div className="pl-gcard-body">
                      <Link to={`/product-viewer/${product._id}`} className="pl-gcard-name">{product?.name}</Link>
                      <div className="pl-gcard-meta">{product?.catName || 'Uncategorized'} · {fmtNum(product?.sale || 0)} sold</div>
                      <div className="pl-gcard-price">
                        <b>{fmtCurrency(pr.sell)}</b>
                        {pr.mrp > 0 && <s>{fmtCurrency(pr.mrp)}</s>}
                      </div>
                      <div className="pl-gcard-foot">
                        {isRestaurantSeller ? (
                          <button type="button" className={`pl-pill ${product.isAvailable === false ? 'out' : 'ok'}`}
                            onClick={() => quickToggleAvailability(product)}>
                            {product.isAvailable === false ? 'Unavailable' : 'Available'}
                          </button>
                        ) : (
                          <span className={`pl-pill ${sc.cls}`}>{sc.label}</span>
                        )}
                        <div className="pl-acts">
                          {!isReadOnly && (
                            <IconButton size="small" className="pl-act edit"
                              onClick={() => context.setIsOpenFullScreenPanel({ open: true, model: 'Edit Product', id: product._id })}>
                              <AiOutlineEdit size={14} />
                            </IconButton>
                          )}
                          <Link to={`/product-viewer/${product._id}`}>
                            <IconButton size="small" className="pl-act view"><FaRegEye size={13} /></IconButton>
                          </Link>
                          {canDelete && (
                            <IconButton size="small" className="pl-act del" onClick={() => confirmDelete(product._id, product.name)}>
                              <GoTrash size={12} />
                            </IconButton>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : (
          <TableContainer className="pl-tc pl-table">
            <Table stickyHeader size="small" aria-label="products table">
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox" sx={{ pl: 2 }}>
                    <Checkbox {...label} size="small" onChange={handleSelectAll} checked={allChecked}
                      disabled={!canDelete}
                      indeterminate={sortedIds.length > 0 && sortedIds.length < products.length} />
                  </TableCell>
                  {tableColumns.map((col) => (
                    <TableCell key={col.id} sx={{ minWidth: col.minWidth, py: 1.5 }}>{col.label}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 8 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell padding="checkbox" sx={{ pl: 2 }}><Skeleton variant="rectangular" width={16} height={16} sx={{ borderRadius: 1 }} /></TableCell>
                      {tableColumns.map((col) => <TableCell key={col.id}><Skeleton variant="text" width="80%" height={20} /></TableCell>)}
                    </TableRow>
                  ))
                ) : products.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={tableColumns.length + 1}>
                      <div className="pl-empty">
                        <TbPackage size={40} style={{ opacity: 0.3 }} />
                        <b>No products found</b>
                        <span style={{ fontSize: 12 }}>Try adjusting filters or click &quot;Reset All Filters&quot;</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  products.map((product, index) => {
                    const sc = stockTone(product.countInStock);
                    const pr = getDisplayPricing(product);
                    return (
                      <TableRow key={product._id || index} className={product.checked ? 'sel' : ''}>
                        <TableCell padding="checkbox" sx={{ pl: 2 }} className="pl-c-chk">
                          <Checkbox {...label} size="small" checked={!!product.checked} disabled={!canDelete} onChange={() => handleCheckboxChange(product._id)} />
                        </TableCell>

                        <TableCell className="pl-c-prod" data-label="Product">
                          <div className="pl-prodcell">
                            <div className="pl-thumb" onClick={() => { setLightboxIdx(index); setOpen(true); }}>
                              <LazyLoadImage alt="product" effect="blur" src={product?.coverImage || product?.images?.[0]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </div>
                            <div>
                              <Link to={`/product-viewer/${product._id}`}><div className="pl-name">{product?.name}</div></Link>
                              {!isSpecialtySeller && product?.brand && <div className="pl-brand">{product.brand}</div>}
                              {!isReadOnly && (
                                <button type="button" className={`pl-tagbtn${product?.isFeatured ? ' gold' : ''}`} onClick={() => quickToggleFeatured(product)}>
                                  {product?.isFeatured ? '★ Featured' : '☆ Feature'}
                                </button>
                              )}
                              {isAdmin && (
                                <button type="button" className={`pl-tagbtn${product?.isSponsored ? ' blue' : ''}`} onClick={() => quickToggleSponsored(product)}>
                                  {product?.isSponsored ? '◆ Sponsored' : '◇ Sponsor'}
                                </button>
                              )}
                            </div>
                          </div>
                        </TableCell>

                        <TableCell data-label="Category">{product?.catName || '—'}</TableCell>
                        <TableCell data-label="Sub category">{product?.subCat || '—'}</TableCell>

                        <TableCell data-label="Price">
                          <div className="pl-price">
                            <b>{fmtCurrency(pr.sell)}</b>
                            {pr.mrp > 0 && <s>{fmtCurrency(pr.mrp)}</s>}
                            {pr.discount > 0 && <span className="pl-off">-{pr.discount}%</span>}
                          </div>
                        </TableCell>

                        <TableCell data-label="Sales"><b>{fmtNum(product?.sale || 0)}</b></TableCell>

                        <TableCell data-label={isRestaurantSeller ? 'Availability' : 'Stock'}>
                          {isRestaurantSeller ? (
                            <button type="button" className={`pl-pill ${product.isAvailable === false ? 'out' : 'ok'}`}
                              onClick={() => quickToggleAvailability(product)} title="Tap to toggle availability">
                              {product.isAvailable === false ? 'Unavailable' : 'Available'}
                            </button>
                          ) : (
                            <div className="pl-stock-ctrl">
                              <button
                                type="button"
                                className={`pl-pill ${sc.cls}`}
                                disabled={isReadOnly}
                                onClick={() => updateProductStockCount(product, Number(product.countInStock) > 0 ? 0 : 25)}
                                title={isReadOnly ? undefined : 'Click to toggle In/Out of stock'}
                              >
                                {sc.label}
                              </button>
                              {!isReadOnly && Number(product.countInStock) <= (isGoMarketShopSeller ? 9 : 5) && (
                                <button
                                  type="button"
                                  className="pl-restock-mini"
                                  onClick={() => updateProductStockCount(product, Number(product.countInStock || 0) + 10)}
                                >
                                  +10
                                </button>
                              )}
                            </div>
                          )}
                        </TableCell>

                        <TableCell data-label="Rating">
                          <div className="pl-rating">
                            <Rating value={Number(product?.rating || 0)} readOnly size="small" precision={0.5} />
                            <span>{Number(product?.rating || 0).toFixed(1)}</span>
                          </div>
                        </TableCell>

                        {isAdmin && (
                          <TableCell data-label="Badge">
                            {(() => {
                              const meta = getBadgeMeta(product?.badge);
                              return (
                                <Select
                                  size="small"
                                  displayEmpty
                                  value={product?.badge || ''}
                                  onChange={(e) => quickChangeBadge(product, e.target.value)}
                                  renderValue={(selected) => {
                                    const m = getBadgeMeta(selected);
                                    return (
                                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11.5, fontWeight: 700, color: m.color }}>
                                        <span style={{ width: 7, height: 7, borderRadius: '50%', background: m.dot, flexShrink: 0 }} />
                                        {m.label}
                                      </span>
                                    );
                                  }}
                                  sx={{
                                    minWidth: 142, height: 30, borderRadius: '6px', backgroundColor: meta.bg,
                                    '& .MuiOutlinedInput-notchedOutline': { borderColor: meta.border },
                                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: meta.dot },
                                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: meta.dot, borderWidth: '1.5px' },
                                    '& .MuiSelect-select': { py: '4px', pl: '8px', pr: '26px !important', display: 'flex', alignItems: 'center' },
                                    '& .MuiSelect-icon': { color: meta.color, right: 4 },
                                  }}
                                >
                                  {BADGE_OPTIONS.map((opt) => (
                                    <MenuItem key={opt.value || 'none'} value={opt.value} sx={{ fontSize: 12, fontWeight: 600, gap: 1 }}>
                                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: opt.dot, display: 'inline-block' }} />
                                      <span style={{ color: opt.color }}>{opt.label}</span>
                                    </MenuItem>
                                  ))}
                                </Select>
                              );
                            })()}
                          </TableCell>
                        )}

                        <TableCell className="pl-c-act" data-label="Action">
                          <div className="pl-acts">
                            {!isReadOnly && (
                              <Tooltip title="Edit" arrow>
                                <IconButton size="small" className="pl-act edit"
                                  onClick={() => context.setIsOpenFullScreenPanel({ open: true, model: 'Edit Product', id: product._id })}>
                                  <AiOutlineEdit size={15} />
                                </IconButton>
                              </Tooltip>
                            )}
                            <Tooltip title="View" arrow>
                              <Link to={`/product-viewer/${product._id}`}>
                                <IconButton size="small" className="pl-act view"><FaRegEye size={13} /></IconButton>
                              </Link>
                            </Tooltip>
                            {canDelete && (
                              <Tooltip title="Delete" arrow>
                                <IconButton size="small" className="pl-act del" onClick={() => confirmDelete(product._id, product.name)}>
                                  <GoTrash size={13} />
                                </IconButton>
                              </Tooltip>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        <TablePagination
          rowsPerPageOptions={[25, 50, 100, 150, 200]}
          component="div"
          count={filteredCount}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => { setRowsPerPage(+e.target.value); setPage(0); }}
          sx={{ borderTop: '1px solid #f3f4f6', '.MuiTablePagination-toolbar': { flexWrap: 'wrap' } }}
        />
      </div>

      {/* ── Delete dialog ── */}
      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ ...deleteDialog, open: false })} maxWidth="xs" fullWidth PaperProps={{ style: { borderRadius: 6 } }}>
        <DialogTitle sx={{ fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center' }}>
          <span className="pl-dlg-ico"><MdWarning size={17} /></span> Confirm delete
        </DialogTitle>
        <DialogContent>
          <p style={{ fontSize: 14, color: '#374151', margin: 0 }}>
            {deleteDialog.multiple ? `Delete ${sortedIds.length} selected products? This cannot be undone.` : `Delete "${deleteDialog.name}"? This cannot be undone.`}
          </p>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button variant="outlined" onClick={() => setDeleteDialog({ ...deleteDialog, open: false })} sx={{ textTransform: 'none', borderRadius: '5px', fontWeight: 700 }}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleConfirmedDelete} sx={{ textTransform: 'none', borderRadius: '5px', fontWeight: 700, boxShadow: 'none' }}>Delete</Button>
        </DialogActions>
      </Dialog>

      <Lightbox open={open} close={() => setOpen(false)} slides={photos} index={lightboxIdx} />
    </div>
  );
};

export default Products;
