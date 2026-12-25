import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RiGalleryLine } from 'react-icons/ri';
import { TbCategoryPlus } from 'react-icons/tb';
import { MdLocalOffer, MdSlideshow } from 'react-icons/md';
import { PiLinkSimpleBold } from 'react-icons/pi';
import { FaPlus, FaArrowRight, FaSync, FaImages } from 'react-icons/fa';
import { MyContext } from '../../App';
import { fetchDataFromApi } from '../../utils/api';
import { AdminHero, AdminKpiGrid, AdminKpi, AdminCard } from '../../Components/AdminPageKit';

const BannersHub = () => {
  const context = useContext(MyContext);
  const [counts, setCounts] = useState({ slides: 0, v1: 0, v2: 0 });
  const [loading, setLoading] = useState(false);

  const loadCounts = () => {
    setLoading(true);
    Promise.all([
      fetchDataFromApi('/api/homeSlides').catch(() => ({ data: [] })),
      fetchDataFromApi('/api/bannerV1').catch(() => ({ data: [] })),
      fetchDataFromApi('/api/bannerList2').catch(() => ({ data: [] })),
    ]).then(([s, b1, b2]) => {
      setCounts({
        slides: s?.data?.length || 0,
        v1: b1?.data?.length || 0,
        v2: b2?.data?.length || 0,
      });
    }).finally(() => setLoading(false));
  };

  useEffect(() => { loadCounts(); }, [context?.isOpenFullScreenPanel]);

  const items = [
    {
      title: 'Home Hero Slider',
      description: 'Full-width rotating hero slides displayed at the top of the storefront.',
      tag: `${counts.slides} active`,
      link: '/homeSlider/list',
      addModel: 'Add Home Slide',
      color: '#06b6d4',
      icon: <MdSlideshow size={20} />,
    },
    {
      title: 'Home Banners V1',
      description: 'Promotional sidebar & offer strip banners across key shopping sections.',
      tag: `${counts.v1} active`,
      link: '/bannerV1/list',
      addModel: 'Add Home Banner List 1',
      color: '#4f46e5',
      icon: <RiGalleryLine size={20} />,
    },
    {
      title: 'Home Banners V2',
      description: 'Category highlight cards and seasonal footer call-to-action banners.',
      tag: `${counts.v2} active`,
      link: '/bannerlist2/List',
      addModel: 'Add Home Banner List2',
      color: '#10b981',
      icon: <TbCategoryPlus size={20} />,
    },
    {
      title: 'Offer Campaigns',
      description: 'Launch festive sale banners & flash deal strips linked to collections.',
      tag: 'Campaign',
      link: '/bannerV1/list',
      addModel: 'Add Home Banner List 1',
      color: '#f43f5e',
      icon: <MdLocalOffer size={20} />,
    },
    {
      title: 'Footer Trust Banners',
      description: 'Control bottom-of-page brand trust strips and app-install visuals.',
      tag: 'Branding',
      link: '/bannerlist2/List',
      addModel: 'Add Home Banner List2',
      color: '#f59e0b',
      icon: <PiLinkSimpleBold size={20} />,
    },
  ];

  const totalAssets = counts.slides + counts.v1 + counts.v2;

  return (
    <div className="ak-root">
      <AdminHero
        badgeIcon={<FaImages size={12} />}
        badge="Visual Merchandising"
        title="Banners & Sliders Hub"
        subtitle="Central command center for every promotional banner, hero slider, and campaign visual on ZeeDaddy."
        gradient="linear-gradient(120deg, #0d9488 0%, #0ea5e9 40%, #6366f1 78%, #ec4899 100%)"
        meta={[`${totalAssets} live visual assets`]}
        actions={(
          <button type="button" className="ak-hbtn primary" onClick={loadCounts} disabled={loading}>
            <FaSync size={11} className={loading ? 'ak-spin' : ''} /> Refresh Counts
          </button>
        )}
      />

      <AdminKpiGrid>
        <AdminKpi icon={<FaImages />} value={totalAssets} label="Total Assets" sub="Across all surfaces" color="#6366f1" />
        <AdminKpi icon={<MdSlideshow />} value={counts.slides} label="Home Slides" sub="Hero carousel" color="#06b6d4" />
        <AdminKpi icon={<RiGalleryLine />} value={counts.v1} label="Banner List V1" sub="Offer & sidebar" color="#ec4899" />
        <AdminKpi icon={<TbCategoryPlus />} value={counts.v2} label="Banner List V2" sub="Category & footer" color="#10b981" />
      </AdminKpiGrid>

      <AdminCard title="Merchandising Surfaces" subtitle="Manage existing visuals or upload a new banner in 1 click" color="#0ea5e9">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
          {items.map((item) => (
            <div
              key={item.title}
              style={{
                border: '1px solid #e2e8f0',
                borderTop: `3px solid ${item.color}`,
                borderRadius: 5,
                padding: 15,
                background: '#fff',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{
                  width: 38, height: 38, borderRadius: 6, background: `${item.color}1a`,
                  color: item.color, display: 'grid', placeItems: 'center',
                }}>
                  {item.icon}
                </div>
                <span className="ak-chip slate">{item.tag}</span>
              </div>
              <div>
                <h3 style={{ margin: '0 0 4px', fontSize: 14.5, fontWeight: 800, color: '#0f172a' }}>{item.title}</h3>
                <p style={{ margin: 0, fontSize: 12, color: '#64748b', lineHeight: 1.45 }}>{item.description}</p>
              </div>
              <div style={{ display: 'flex', gap: 7, marginTop: 'auto', paddingTop: 6 }}>
                <Link to={item.link} className="ak-btn sm" style={{ flex: 1 }}>
                  Manage <FaArrowRight size={10} />
                </Link>
                <button
                  type="button"
                  className="ak-btn primary sm"
                  style={{ '--ak-btn-g': item.color }}
                  onClick={() => context?.setIsOpenFullScreenPanel({ open: true, model: item.addModel })}
                >
                  <FaPlus size={10} /> Add
                </button>
              </div>
            </div>
          ))}
        </div>
      </AdminCard>
    </div>
  );
};

export default BannersHub;
