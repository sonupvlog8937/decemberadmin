import React, { useContext, useEffect, useMemo, useState } from 'react';
import TablePagination from '@mui/material/TablePagination';
import Lightbox from 'yet-another-react-lightbox';
import 'yet-another-react-lightbox/styles.css';
import { FaPlus, FaSync, FaEdit, FaTrash, FaEye, FaImages, FaThLarge, FaList } from 'react-icons/fa';
import { MdSlideshow } from 'react-icons/md';
import { MyContext } from '../../App';
import { deleteData, fetchDataFromApi } from '../../utils/api';
import { AdminHero, AdminKpiGrid, AdminKpi, AdminCard, AdminEmpty } from '../../Components/AdminPageKit';

export const HomeSliderBanners = () => {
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
    context?.setProgress(50);
    fetchDataFromApi('/api/homeSlides')
      .then((res) => {
        setSlidesData(res?.data || []);
        context?.setProgress(100);
      })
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
      context.alertBox('error', 'Only admin can delete slides');
      return;
    }
    if (!window.confirm('Delete this home slider banner?')) return;
    deleteData(`/api/homeSlides/${id}`).then(() => {
      context.alertBox('success', 'Slide deleted');
      getData();
    });
  };

  return (
    <div className="ak-root">
      <AdminHero
        badgeIcon={<MdSlideshow size={13} />}
        badge="Homepage Carousel"
        title="Home Slider Banners"
        subtitle="Manage full-width rotating hero slides displayed to shoppers on the homepage."
        gradient="linear-gradient(120deg, #0891b2 0%, #0ea5e9 45%, #4f46e5 100%)"
        meta={[`${slidesData.length} active slides`]}
        actions={(
          <>
            <button type="button" className="ak-hbtn" onClick={getData} disabled={loading}>
              <FaSync size={11} className={loading ? 'ak-spin' : ''} /> Refresh
            </button>
            <button
              type="button"
              className="ak-hbtn primary"
              onClick={() => context.setIsOpenFullScreenPanel({ open: true, model: 'Add Home Slide' })}
            >
              <FaPlus size={11} /> Add Home Slide
            </button>
          </>
        )}
      />

      <AdminKpiGrid>
        <AdminKpi icon={<MdSlideshow />} value={slidesData.length} label="Total Slides" color="#0891b2" />
        <AdminKpi icon={<FaImages />} value={photos.length} label="With Images" color="#10b981" />
      </AdminKpiGrid>

      <AdminCard
        title="Hero Slides"
        subtitle="Click any slide image for full-screen preview"
        color="#0891b2"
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
            icon={<MdSlideshow />}
            title={loading ? 'Loading slides…' : 'No home slides yet'}
            text="Upload a hero banner slide to highlight offers on the homepage."
            action={(
              <button type="button" className="ak-btn primary" onClick={() => context.setIsOpenFullScreenPanel({ open: true, model: 'Add Home Slide' })}>
                <FaPlus size={11} /> Add First Slide
              </button>
            )}
          />
        ) : viewMode === 'grid' ? (
          <div className="ak-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))' }}>
            {paged.map((item, idx) => {
              const img = item?.images?.[0] || '';
              return (
                <div className="ak-gitem" key={item._id || idx}>
                  <div className="ak-gitem-img" style={{ height: 150 }} onClick={() => img && openPhoto(img)}>
                    {img ? <img src={img} alt={`Slide ${idx + 1}`} /> : null}
                  </div>
                  <div className="ak-gitem-foot" style={{ padding: '9px 12px' }}>
                    <span className="ak-chip sky">Slide #{page * rowsPerPage + idx + 1}</span>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      {img && <button type="button" className="ak-ico-btn view" onClick={() => openPhoto(img)}><FaEye size={12} /></button>}
                      <button type="button" className="ak-ico-btn edit" onClick={() => context.setIsOpenFullScreenPanel({ open: true, model: 'Edit Home Slide', id: item._id })}><FaEdit size={12} /></button>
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
                        <div onClick={() => img && openPhoto(img)} style={{ width: 220, height: 68, borderRadius: 6, overflow: 'hidden', background: '#f1f5f9', cursor: img ? 'pointer' : 'default' }}>
                          {img ? <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: 6 }}>
                          {img && <button type="button" className="ak-ico-btn view" onClick={() => openPhoto(img)}><FaEye size={12} /></button>}
                          <button type="button" className="ak-ico-btn edit" onClick={() => context.setIsOpenFullScreenPanel({ open: true, model: 'Edit Home Slide', id: item._id })}><FaEdit size={12} /></button>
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

export default HomeSliderBanners;
