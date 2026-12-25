import React, { useContext, useEffect, useMemo, useState } from 'react';
import TablePagination from '@mui/material/TablePagination';
import Lightbox from 'yet-another-react-lightbox';
import 'yet-another-react-lightbox/styles.css';
import { FaPlus, FaSync, FaSearch, FaEdit, FaTrash, FaList, FaThLarge, FaImage, FaNewspaper } from 'react-icons/fa';
import { MyContext } from '../../App';
import { deleteData, fetchDataFromApi } from '../../utils/api';
import { AdminHero, AdminKpiGrid, AdminKpi, AdminCard, AdminEmpty } from '../../Components/AdminPageKit';

const stripHtml = (s) => String(s || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

export const BlogList = () => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [blogData, setBlogData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [lightboxIdx, setLightboxIdx] = useState(-1);

  const context = useContext(MyContext);
  const isAdmin = context?.userData?.role === 'ADMIN';

  const getData = () => {
    setLoading(true);
    context?.setProgress(50);
    fetchDataFromApi('/api/blog')
      .then((res) => {
        setBlogData(res?.blogs || []);
        context?.setProgress(100);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    getData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [context?.isOpenFullScreenPanel]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return blogData.filter((b) => {
      if (!q) return true;
      return String(b?.title || '').toLowerCase().includes(q) || stripHtml(b?.description).toLowerCase().includes(q);
    });
  }, [blogData, search]);

  const paged = useMemo(
    () => filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [filtered, page, rowsPerPage],
  );

  const photos = useMemo(
    () => filtered.filter((b) => b?.images?.[0]).map((b) => ({ src: b.images[0] })),
    [filtered],
  );

  const withImage = useMemo(() => blogData.filter((b) => b?.images?.[0]).length, [blogData]);

  const openPhoto = (src) => {
    const idx = photos.findIndex((p) => p.src === src);
    if (idx >= 0) setLightboxIdx(idx);
  };

  const deleteBlog = (item) => {
    if (!isAdmin) {
      context.alertBox('error', 'Only admin can delete blogs');
      return;
    }
    if (!window.confirm(`Delete blog "${item?.title}"?`)) return;
    deleteData(`/api/blog/${item._id}`).then(() => {
      context.alertBox('success', 'Blog deleted');
      getData();
    });
  };

  return (
    <div className="ak-root">
      <AdminHero
        badgeIcon={<FaNewspaper size={11} />}
        badge="Content Studio"
        title="Blog Posts"
        subtitle="Publish editorial stories, product guides, and SEO articles for your ZeeDaddy storefront."
        gradient="linear-gradient(120deg, #6d28d9 0%, #9333ea 45%, #ec4899 85%, #f43f5e 100%)"
        meta={[`${blogData.length} published articles`, `${withImage} with cover image`]}
        actions={(
          <>
            <button type="button" className="ak-hbtn" onClick={getData} disabled={loading}>
              <FaSync size={11} className={loading ? 'ak-spin' : ''} /> Refresh
            </button>
            <button
              type="button"
              className="ak-hbtn primary"
              onClick={() => context.setIsOpenFullScreenPanel({ open: true, model: 'Add Blog' })}
            >
              <FaPlus size={11} /> Add Blog
            </button>
          </>
        )}
      />

      <AdminKpiGrid>
        <AdminKpi icon={<FaNewspaper />} value={blogData.length} label="Total Posts" color="#9333ea" />
        <AdminKpi icon={<FaImage />} value={withImage} label="With Cover Image" color="#ec4899" />
        <AdminKpi icon={<FaSearch />} value={filtered.length} label="Matching" color="#0ea5e9" />
      </AdminKpiGrid>

      <AdminCard title="All Articles" subtitle="Switch between Grid cards and compact Table view" color="#9333ea" noPad>
        <div className="ak-toolbar">
          <div className="ak-search-wrap">
            <FaSearch size={12} />
            <input
              type="text"
              className="ak-input"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0); }}
              placeholder="Search blog title or content…"
            />
          </div>
          <div style={{ marginLeft: 'auto' }}>
            <div className="ak-vtoggle">
              <button type="button" className={`ak-vbtn${viewMode === 'grid' ? ' active' : ''}`} onClick={() => setViewMode('grid')}>
                <FaThLarge size={11} /> Grid
              </button>
              <button type="button" className={`ak-vbtn${viewMode === 'table' ? ' active' : ''}`} onClick={() => setViewMode('table')}>
                <FaList size={11} /> Table
              </button>
            </div>
          </div>
        </div>

        {paged.length === 0 ? (
          <AdminEmpty
            icon={<FaNewspaper />}
            title={loading ? 'Loading blog posts…' : 'No blog posts found'}
            text={search ? 'Try another keyword.' : 'Start publishing articles to boost organic traffic.'}
            action={!search && (
              <button type="button" className="ak-btn primary" onClick={() => context.setIsOpenFullScreenPanel({ open: true, model: 'Add Blog' })}>
                <FaPlus size={11} /> Write First Blog
              </button>
            )}
          />
        ) : viewMode === 'grid' ? (
          <div className="ak-grid">
            {paged.map((item) => {
              const img = item?.images?.[0] || '';
              const desc = stripHtml(item?.description);
              return (
                <div className="ak-gitem" key={item._id}>
                  <div className="ak-gitem-img" onClick={() => img && openPhoto(img)}>
                    {img ? <img src={img} alt={item.title} /> : (
                      <div style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', color: '#94a3b8' }}>
                        <FaImage size={28} />
                      </div>
                    )}
                  </div>
                  <div className="ak-gitem-body">
                    <div style={{ fontWeight: 700, fontSize: 13.5, color: '#0f172a', lineHeight: 1.3 }}>{item.title}</div>
                    <div style={{ fontSize: 11.5, color: '#64748b', lineHeight: 1.45 }}>
                      {desc ? `${desc.slice(0, 95)}${desc.length > 95 ? '…' : ''}` : 'No summary'}
                    </div>
                    <div className="ak-gitem-foot">
                      <span className="ak-chip slate">{item?.createdAt ? new Date(item.createdAt).toLocaleDateString('en-IN') : 'Article'}</span>
                      <div style={{ display: 'inline-flex', gap: 5 }}>
                        <button
                          type="button"
                          className="ak-ico-btn edit"
                          onClick={() => context.setIsOpenFullScreenPanel({ open: true, model: 'Edit Blog', id: item._id })}
                        >
                          <FaEdit size={12} />
                        </button>
                        {isAdmin && (
                          <button type="button" className="ak-ico-btn del" onClick={() => deleteBlog(item)}>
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
        ) : (
          <div className="ak-table-wrap">
            <table className="ak-table">
              <thead>
                <tr>
                  <th style={{ width: 100 }}>Cover</th>
                  <th>Title</th>
                  <th>Excerpt</th>
                  <th style={{ width: 110, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((item) => {
                  const img = item?.images?.[0] || '';
                  const desc = stripHtml(item?.description);
                  return (
                    <tr key={item._id}>
                      <td>
                        <div
                          onClick={() => img && openPhoto(img)}
                          style={{ width: 72, height: 48, borderRadius: 6, overflow: 'hidden', background: '#f1f5f9', cursor: img ? 'pointer' : 'default' }}
                        >
                          {img ? <img src={img} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
                        </div>
                      </td>
                      <td style={{ fontWeight: 700, color: '#0f172a', maxWidth: 240 }}>{item.title}</td>
                      <td style={{ color: '#64748b', maxWidth: 320 }}>{desc ? `${desc.slice(0, 110)}${desc.length > 110 ? '…' : ''}` : '—'}</td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: 6 }}>
                          <button type="button" className="ak-ico-btn edit" onClick={() => context.setIsOpenFullScreenPanel({ open: true, model: 'Edit Blog', id: item._id })}>
                            <FaEdit size={12} />
                          </button>
                          {isAdmin && (
                            <button type="button" className="ak-ico-btn del" onClick={() => deleteBlog(item)}>
                              <FaTrash size={11} />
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

export default BlogList;
