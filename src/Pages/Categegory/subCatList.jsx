import React, { useContext, useMemo, useState } from 'react';
import { FaPlus, FaSearch, FaChevronDown, FaChevronUp } from 'react-icons/fa';
import { TbCategory, TbHierarchy, TbStack3 } from 'react-icons/tb';
import { MyContext } from '../../App';
import EditSubCatBox from './EditSubCatBox';
import { AdminHero, AdminKpiGrid, AdminKpi, AdminCard, AdminEmpty } from '../../Components/AdminPageKit';

export const SubCategoryList = () => {
  const context = useContext(MyContext);
  const [expandedIds, setExpandedIds] = useState(() => new Set());
  const [search, setSearch] = useState('');

  const categories = useMemo(() => (Array.isArray(context?.catData) ? context.catData : []), [context?.catData]);

  const stats = useMemo(() => {
    let subTotal = 0;
    let thirdTotal = 0;
    categories.forEach((c) => {
      const kids = c?.children || [];
      subTotal += kids.length;
      kids.forEach((k) => { thirdTotal += (k?.children || []).length; });
    });
    return { main: categories.length, subTotal, thirdTotal };
  }, [categories]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((c) => {
      if (String(c?.name || '').toLowerCase().includes(q)) return true;
      return (c?.children || []).some((sub) => {
        if (String(sub?.name || '').toLowerCase().includes(q)) return true;
        return (sub?.children || []).some((t) => String(t?.name || '').toLowerCase().includes(q));
      });
    });
  }, [categories, search]);

  const toggle = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => setExpandedIds(new Set(filtered.map((c) => c._id)));
  const collapseAll = () => setExpandedIds(new Set());

  return (
    <div className="ak-root">
      <AdminHero
        badgeIcon={<TbHierarchy size={12} />}
        badge="Category Hierarchy"
        title="Sub & 3rd-Level Categories"
        subtitle="Manage multi-level catalog navigation trees, rename inline, or add nested child categories."
        gradient="linear-gradient(120deg, #0284c7 0%, #4f46e5 48%, #8b5cf6 100%)"
        meta={[`${stats.subTotal} sub-categories`, `${stats.thirdTotal} 3rd-level nodes`]}
        actions={(
          <button
            type="button"
            className="ak-hbtn primary"
            onClick={() => context.setIsOpenFullScreenPanel({ open: true, model: 'Add New Sub Category' })}
          >
            <FaPlus size={11} /> Add Sub Category
          </button>
        )}
      />

      <AdminKpiGrid>
        <AdminKpi icon={<TbCategory />} value={stats.main} label="Parent Categories" color="#4f46e5" />
        <AdminKpi icon={<TbHierarchy />} value={stats.subTotal} label="Sub Categories" color="#0ea5e9" />
        <AdminKpi icon={<TbStack3 />} value={stats.thirdTotal} label="3rd-Level Categories" color="#8b5cf6" />
      </AdminKpiGrid>

      <AdminCard title="Category Tree" subtitle="Click any parent category to expand or edit nested items" color="#0ea5e9" noPad>
        <div className="ak-toolbar">
          <div className="ak-search-wrap">
            <FaSearch size={12} />
            <input
              type="text"
              className="ak-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search parent, sub, or 3rd-level…"
            />
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
            <button type="button" className="ak-btn sm" onClick={expandAll}>Expand All</button>
            <button type="button" className="ak-btn sm" onClick={collapseAll}>Collapse All</button>
          </div>
        </div>

        <div style={{ padding: 14, display: 'grid', gap: 9 }}>
          {filtered.length === 0 ? (
            <AdminEmpty
              icon={<TbHierarchy />}
              title="No matching categories"
              text={search ? 'Try another search query.' : 'Create main categories first, then add sub-categories.'}
            />
          ) : filtered.map((firstLavelCat, index) => {
            const isOpen = search.trim() ? true : expandedIds.has(firstLavelCat._id);
            const children = firstLavelCat?.children || [];
            return (
              <div
                key={firstLavelCat._id || index}
                style={{ border: '1px solid #e2e8f0', borderRadius: 5, overflow: 'hidden', background: '#fff' }}
              >
                <button
                  type="button"
                  onClick={() => toggle(firstLavelCat._id)}
                  style={{
                    width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '10px 14px', border: 0, cursor: 'pointer', textAlign: 'left',
                    background: isOpen ? 'linear-gradient(90deg, #eef2ff, #f8fafc)' : '#f8fafc',
                    color: '#0f172a', fontWeight: 700, fontSize: 13.5,
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                    <span className="ak-chip">{children.length}</span>
                    {firstLavelCat?.name}
                  </span>
                  {children.length > 0 && (isOpen ? <FaChevronUp size={12} color="#6366f1" /> : <FaChevronDown size={12} color="#64748b" />)}
                </button>

                {isOpen && children.length > 0 && (
                  <ul style={{ listStyle: 'none', margin: 0, padding: '8px 12px', display: 'grid', gap: 6 }}>
                    {children.map((subCat, index_) => (
                      <li key={subCat._id || index_} style={{ borderLeft: '2px solid #c7d2fe', paddingLeft: 10 }}>
                        <EditSubCatBox
                          name={subCat?.name}
                          id={subCat?._id}
                          images={subCat?.images}
                          catData={context?.catData}
                          index={index_}
                          selectedCat={subCat?.parentId}
                          selectedCatName={subCat?.parentCatName}
                        />
                        {subCat?.children?.length > 0 && (
                          <ul style={{ listStyle: 'none', margin: '4px 0 0 14px', padding: 0, display: 'grid', gap: 4 }}>
                            {subCat.children.map((thirdLevel, index__) => (
                              <li key={thirdLevel._id || index__} style={{ borderLeft: '2px dashed #bae6fd', paddingLeft: 10 }}>
                                <EditSubCatBox
                                  name={thirdLevel.name}
                                  images={thirdLevel?.images}
                                  catData={firstLavelCat?.children}
                                  index={index__}
                                  selectedCat={thirdLevel?.parentId}
                                  selectedCatName={thirdLevel?.parentCatName}
                                  id={thirdLevel?._id}
                                />
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </AdminCard>
    </div>
  );
};

export default SubCategoryList;
