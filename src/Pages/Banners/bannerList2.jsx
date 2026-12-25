import React, { useContext, useEffect, useMemo, useState } from 'react';
import TablePagination from '@mui/material/TablePagination';
import Lightbox from 'yet-another-react-lightbox';
import 'yet-another-react-lightbox/styles.css';
import { FaPlus, FaSync, FaEdit, FaTrash, FaEye, FaImages, FaThLarge, FaList } from 'react-icons/fa';
import { TbCategoryPlus } from 'react-icons/tb';
import { MyContext } from '../../App';
import { deleteData, fetchDataFromApi } from '../../utils/api';
import { AdminHero, AdminKpiGrid, AdminKpi, AdminCard, AdminEmpty } from '../../Components/AdminPageKit';

export const BannerList2 = () => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [slidesData, setSlidesData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState('grid');
  const [lightboxIdx, setLightboxIdx] = useState(-1);

  const context = useContext(MyContext);
  const isAdmin = context?.userData?.role === 'ADMIN';

  const getData = () => {
    setLoading(true);
    fetchDataFromApi('/api/bannerList2')
      .then((res) => setSlidesData(res?.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    getData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [context?.isOpenFullScreenPanel]);

  const photos = useMemo(
    () => slidesData.filter((s) => s?.images?.[0]).map((s) => ({ src: s.images[0] })),
    [slidesData],
  );

  const paged = useMemo(
    () => slidesData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [slidesData, page, rowsPerPage],
  );

  const openPhoto = (src) => {
    const idx = photos.findIndex((p) => p.src === src);
    if (idx >= 0) setLightboxIdx(idx);
  };

  const deleteSlide = (id) => {
    if (!isAdmin) {
      context.alertBox('error', 'Only admin can delete banners');
      return;
    }
    if (!window.confirm('Delete this banner?')) return;
    deleteData(`/api/bannerList2/${id}`).then(() => {
      context.alertBox('success', 'Banner deleted');
      getData();
    });
  };

  return (
    <div className="ak-root">
      <AdminHero
        badgeIcon={<TbCategoryPlus size={13} />}
        badge="Banner List V2"
        title="Home Banners V2"
        subtitle="Manage secondary category highlight & footer promotional banners across the storefront."
        gradient="linear-gradient(120deg, #059669 0%, #10b981 45%, #0ea5e9 100%)"
        meta={[`${slidesData.length} banners`]}
        actions={(
          <>
            <button type="button" className="ak-hbtn" onClick={getData} disabled={loading}>
              <FaSync size={11} className={loading ? 'ak-spin' : ''} /> Refresh
            </button>
            <button
              type="button"
              className="ak-hbtn primary"
              onClick={() => context.setIsOpenFullScreenPanel({ open: true, model: 'Add Home Banner List2' })}
            >
              <FaPlus size={11} /> Add Banner
            </button>
          </>
        )}
      />

      <AdminKpiGrid>
        <AdminKpi icon={<TbCategoryPlus />} value={slidesData.length} label="Total V2 Banners" color="#10b981" />
        <AdminKpi icon={<FaImages />} value={photos.length} label="With Images" color="#0ea5e9" />
      </AdminKpiGrid>

      <AdminCard
        title="Banner V2 Gallery"
        subtitle="Preview, edit, or delete secondary showcase banners"
        color="#10b981"
        noPad
        right={(
          <div className="ak-vtoggle">
            <button type="button" className={`ak-vbtn${viewMode === 'grid' ? ' active' : ''}`} onClick={() => setViewMode('grid')}><FaThLarge size={11} /> Grid</button>
            <button type="button" className={`ak-vbtn${viewMode === 'table' ? ' active' : ''}`} onClick={() => setViewMode('table')}><FaList size={11} /> Table</button>
          </div>
        )}
      >
        {paged.length === 0 ? (
          <AdminEmpty
            icon={<TbCategoryPlus />}
            title={loading ? 'Loading banners…' : 'No V2 banners found'}
            text="Add your first category or footer banner visual."
            action={(
              <button type="button" className="ak-btn primary" onClick={() => context.setIsOpenFullScreenPanel({ open: true, model: 'Add Home Banner List2' })}>
                <FaPlus size={11} /> Add Banner
              </button>
            )}
          />
        ) : viewMode === 'grid' ? (
          <div className="ak-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
            {paged.map((item, idx) => {
              const img = item?.images?.[0] || '';
              return (
                <div className="ak-gitem" key={item._id || idx}>
                  <div className="ak-gitem-img" style={{ height: 145 }} onClick={() => img && openPhoto(img)}>
                    {img ? <img src={img} alt="Banner V2" /> : null}
                  </div>
                  <div className="ak-gitem-foot" style={{ padding: '9px 12px' }}>
                    <span className="ak-chip green">Banner #{page * rowsPerPage + idx + 1}</span>
                    <div style={{ display: 'inline-flex', gap: 5 }}>
                      {img && <button type="button" className="ak-ico-btn view" onClick={() => openPhoto(img)}><FaEye size={12} /></button>}
                      <button type="button" className="ak-ico-btn edit" onClick={() => context.setIsOpenFullScreenPanel({ open: true, model: 'Edit bannerList2', id: item._id })}><FaEdit size={12} /></button>
                      {isAdmin && <button type="button" className="ak-ico-btn del" onClick={() => deleteSlide(item._id)}><FaTrash size={11} /></button>}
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
                  <th style={{ width: 60 }}>#</th>
                  <th>Preview</th>
                  <th style={{ width: 140, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((item, idx) => {
                  const img = item?.images?.[0] || '';
                  return (
                    <tr key={item._id || idx}>
                      <td style={{ fontWeight: 700, color: '#64748b' }}>{page * rowsPerPage + idx + 1}</td>
                      <td>
                        <div onClick={() => img && openPhoto(img)} style={{ width: 150, height: 64, borderRadius: 6, overflow: 'hidden', background: '#f1f5f9', cursor: img ? 'pointer' : 'default' }}>
                          {img ? <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: 6 }}>
                          {img && <button type="button" className="ak-ico-btn view" onClick={() => openPhoto(img)}><FaEye size={12} /></button>}
                          <button type="button" className="ak-ico-btn edit" onClick={() => context.setIsOpenFullScreenPanel({ open: true, model: 'Edit bannerList2', id: item._id })}><FaEdit size={12} /></button>
                          {isAdmin && <button type="button" className="ak-ico-btn del" onClick={() => deleteSlide(item._id)}><FaTrash size={11} /></button>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {slidesData.length > 0 && (
          <TablePagination
            rowsPerPageOptions={[10, 25, 50]}
            component="div"
            count={slidesData.length}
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

export default BannerList2;
