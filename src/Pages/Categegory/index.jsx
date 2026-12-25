import React, { useContext, useEffect, useMemo, useState } from 'react';
import { FaPlus, FaSync, FaSearch, FaEdit, FaTrash, FaThLarge, FaList, FaImage, FaEye } from 'react-icons/fa';
import { TbCategory, TbHierarchy, TbStack3 } from 'react-icons/tb';
import TablePagination from '@mui/material/TablePagination';
import Lightbox from 'yet-another-react-lightbox';
import 'yet-another-react-lightbox/styles.css';
import { MyContext } from '../../App';
import { fetchDataFromApi, deleteData } from '../../utils/api';
import { AdminHero, AdminKpiGrid, AdminKpi, AdminCard, AdminEmpty } from '../../Components/AdminPageKit';

export const CategoryList = () => {
  const context = useContext(MyContext);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('table');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [loading, setLoading] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(-1);

  const loadCategories = () => {
    setLoading(true);
    context?.setProgress(50);
    fetchDataFromApi('/api/category')
      .then((res) => {
        context?.setCatData(res?.data || []);
        context?.setProgress(100);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [context?.isOpenFullScreenPanel]);

  const categories = useMemo(() => (Array.isArray(context?.catData) ? context.catData : []), [context?.catData]);

  const stats = useMemo(() => {
    let subCount = 0;
    let thirdCount = 0;
    let withImages = 0;
    categories.forEach((c) => {
      if (c?.images?.length > 0) withImages += 1;
      const kids = c?.children || [];
      subCount += kids.length;
      kids.forEach((k) => { thirdCount += (k?.children || []).length; });
    });
    return { total: categories.length, subCount, thirdCount, withImages };
  }, [categories]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return categories.filter((c) => !q || String(c?.name || '').toLowerCase().includes(q));
  }, [categories, search]);

  const paged = useMemo(
    () => filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [filtered, page, rowsPerPage],
  );

  const photos = useMemo(
    () => filtered.filter((c) => c?.images?.[0]).map((c) => ({ src: c.images[0] })),
    [filtered],
  );

  const openPhoto = (src) => {
    const idx = photos.findIndex((p) => p.src === src);
    if (idx >= 0) setLightboxIdx(idx);
  };

  const deleteCat = (item) => {
    if (context?.userData?.role !== 'ADMIN') {
      context.alertBox('error', 'Only admin can delete categories');
      return;
    }
    if (!window.confirm(`Delete category "${item?.name}"?`)) return;
    deleteData(`/api/category/${item._id}`).then(() => {
      context.alertBox('success', `Category "${item?.name}" deleted`);
      loadCategories();
    });
  };

  const isAdmin = context?.userData?.role === 'ADMIN';

  return (
    <div className="ak-root">
      <AdminHero
        badgeIcon={<TbCategory size={12} />}
        badge="Catalog Management"
        title="Category Directory"
        subtitle="Organize top-level storefront categories, preview imagery, and inspect nested sub-category depth."
        gradient="linear-gradient(120deg, #4f46e5 0%, #6366f1 40%, #0ea5e9 78%, #10b981 100%)"
        meta={[`${stats.total} main categories`, `${stats.subCount} sub-categories`]}
        actions={(
          <>
            <button type="button" className="ak-hbtn" onClick={loadCategories} disabled={loading}>
              <FaSync size={11} className={loading ? 'ak-spin' : ''} /> Refresh
            </button>
            <button
              type="button"
              className="ak-hbtn primary"
              onClick={() => context.setIsOpenFullScreenPanel({ open: true, model: 'Add New Category' })}
            >
              <FaPlus size={11} /> Add Category
            </button>
          </>
        )}
      />

      <AdminKpiGrid>
        <AdminKpi icon={<TbCategory />} value={stats.total} label="Main Categories" sub="Top-level sections" color="#4f46e5" />
        <AdminKpi icon={<TbHierarchy />} value={stats.subCount} label="Sub Categories" sub="2nd level depth" color="#0ea5e9" />
        <AdminKpi icon={<TbStack3 />} value={stats.thirdCount} label="3rd-Level Categories" sub="Deep catalog nodes" color="#8b5cf6" />
        <AdminKpi icon={<FaImage />} value={stats.withImages} label="With Cover Image" sub={`${stats.total - stats.withImages} missing`} color="#10b981" />
      </AdminKpiGrid>

      <AdminCard title="All Categories" subtitle={`${filtered.length} matching records`} color="#4f46e5" noPad>
        <div className="ak-toolbar">
          <div className="ak-search-wrap">
            <FaSearch size={12} />
            <input
              type="text"
              className="ak-input"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0); }}
              placeholder="Search category name…"
            />
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="ak-vtoggle">
              <button type="button" className={`ak-vbtn${viewMode === 'table' ? ' active' : ''}`} onClick={() => setViewMode('table')}>
                <FaList size={11} /> Table
              </button>
              <button type="button" className={`ak-vbtn${viewMode === 'grid' ? ' active' : ''}`} onClick={() => setViewMode('grid')}>
                <FaThLarge size={11} /> Grid
              </button>
            </div>
          </div>
        </div>

        {paged.length === 0 ? (
          <AdminEmpty
            icon={<TbCategory />}
            title={loading ? 'Loading categories…' : 'No categories found'}
            text={search ? 'Try a different search keyword.' : 'Create your first storefront category to organize products.'}
            action={!search && (
              <button
                type="button"
                className="ak-btn primary"
                onClick={() => context.setIsOpenFullScreenPanel({ open: true, model: 'Add New Category' })}
              >
                <FaPlus size={11} /> Add Category
              </button>
            )}
          />
        ) : viewMode === 'table' ? (
          <div className="ak-table-wrap">
            <table className="ak-table">
              <thead>
                <tr>
                  <th style={{ width: 90 }}>Image</th>
                  <th>Category Name</th>
                  <th>Sub Categories</th>
                  <th style={{ width: 140, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((item) => {
                  const subLen = item?.children?.length || 0;
                  const img = item?.images?.[0] || '';
                  return (
                    <tr key={item._id}>
                      <td>
                        <div
                          onClick={() => img && openPhoto(img)}
                          style={{
                            width: 54, height: 54, borderRadius: 6, overflow: 'hidden',
                            background: '#f1f5f9', border: '1px solid #e2e8f0', cursor: img ? 'pointer' : 'default',
                            display: 'grid', placeItems: 'center', color: '#94a3b8',
                          }}
                        >
                          {img ? <img src={img} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <FaImage size={18} />}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700, fontSize: 13, color: '#0f172a' }}>{item.name}</div>
                        <div style={{ fontSize: 10.5, color: '#64748b' }}>ID: {String(item._id || '').slice(-6)}</div>
                      </td>
                      <td>
                        <span className={`ak-chip${subLen > 0 ? ' sky' : ' slate'}`}>{subLen} sub</span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: 6 }}>
                          {img && (
                            <button type="button" className="ak-ico-btn view" onClick={() => openPhoto(img)} title="Preview image">
                              <FaEye size={13} />
                            </button>
                          )}
                          <button
                            type="button"
                            className="ak-ico-btn edit"
                            onClick={() => context.setIsOpenFullScreenPanel({ open: true, model: 'Edit Category', id: item._id })}
                            title="Edit category"
                          >
                            <FaEdit size={13} />
                          </button>
                          {isAdmin && (
                            <button type="button" className="ak-ico-btn del" onClick={() => deleteCat(item)} title="Delete category">
                              <FaTrash size={12} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="ak-grid">
            {paged.map((item) => {
              const subLen = item?.children?.length || 0;
              const img = item?.images?.[0] || '';
              return (
                <div className="ak-gitem" key={item._id}>
                  <div className="ak-gitem-img" onClick={() => img && openPhoto(img)}>
                    {img ? (
                      <img src={img} alt={item.name} />
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', color: '#94a3b8' }}>
                        <FaImage size={30} />
                      </div>
                    )}
                  </div>
                  <div className="ak-gitem-body">
                    <div style={{ fontWeight: 700, fontSize: 13.5, color: '#0f172a' }}>{item.name}</div>
                    <span className={`ak-chip${subLen > 0 ? ' sky' : ' slate'}`} style={{ alignSelf: 'flex-start' }}>
                      {subLen} sub-categories
                    </span>
                    <div className="ak-gitem-foot">
                      <span style={{ fontSize: 10.5, color: '#94a3b8', fontWeight: 600 }}>#{String(item._id || '').slice(-6)}</span>
                      <div style={{ display: 'inline-flex', gap: 5 }}>
                        <button
                          type="button"
                          className="ak-ico-btn edit"
                          onClick={() => context.setIsOpenFullScreenPanel({ open: true, model: 'Edit Category', id: item._id })}
                          title="Edit"
                        >
                          <FaEdit size={12} />
                        </button>
                        {isAdmin && (
                          <button type="button" className="ak-ico-btn del" onClick={() => deleteCat(item)} title="Delete">
                            <FaTrash size={11} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {filtered.length > 0 && (
          <TablePagination
            rowsPerPageOptions={[10, 25, 50]}
            component="div"
            count={filtered.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(_, np) => setPage(np)}
            onRowsPerPageChange={(e) => { setRowsPerPage(+e.target.value); setPage(0); }}
          />
        )}
      </AdminCard>

      <Lightbox open={lightboxIdx >= 0} close={() => setLightboxIdx(-1)} index={lightboxIdx} slides={photos} />
    </div>
  );
};

export default CategoryList;
