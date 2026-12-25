import React, { useContext, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CircularProgress from '@mui/material/CircularProgress';
import {
  FaPlus, FaSave, FaSync, FaSearch, FaCheck, FaTimes, FaTrash, FaEdit, FaLayerGroup,
} from 'react-icons/fa';
import { TbAdjustments, TbRulerMeasure, TbWeight, TbCpu } from 'react-icons/tb';
import { MyContext } from '../../App';
import { fetchDataFromApi, postData, deleteData, editData } from '../../utils/api';
import { AdminHero, AdminKpiGrid, AdminKpi, AdminCard, AdminEmpty } from '../../Components/AdminPageKit';

const TABS = [
  { key: 'ram', label: 'RAM Options', to: '/product/addRams', Icon: TbCpu, grad: 'linear-gradient(120deg,#6d28d9,#8b5cf6)' },
  { key: 'size', label: 'Size Options', to: '/product/addSize', Icon: TbRulerMeasure, grad: 'linear-gradient(120deg,#be185d,#ec4899)' },
  { key: 'weight', label: 'Weight Options', to: '/product/addWeight', Icon: TbWeight, grad: 'linear-gradient(120deg,#0e7490,#06b6d4)' },
];

const ProductAttributeManager = ({
  attrKey,
  title,
  singularLabel,
  badge,
  subtitle,
  placeholder,
  heroGradient,
  accent,
  apiBase,
  presets = [],
}) => {
  const context = useContext(MyContext);
  const [name, setName] = useState('');
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [editId, setEditId] = useState('');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [addingPreset, setAddingPreset] = useState('');

  const loadData = () => {
    setFetching(true);
    fetchDataFromApi(`${apiBase}/get`)
      .then((res) => {
        if (res?.error === false && Array.isArray(res?.data)) {
          setData(res.data);
        } else if (Array.isArray(res?.data)) {
          setData(res.data);
        }
      })
      .catch(() => context?.alertBox('error', `Failed to load ${singularLabel} list`))
      .finally(() => setFetching(false));
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiBase]);

  const existingSet = useMemo(
    () => new Set(data.map((item) => String(item?.name || '').trim().toLowerCase())),
    [data],
  );

  const filteredData = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = data.filter((item) => !q || String(item?.name || '').toLowerCase().includes(q));
    if (sortBy === 'az') {
      list = [...list].sort((a, b) => String(a?.name || '').localeCompare(String(b?.name || '')));
    } else if (sortBy === 'za') {
      list = [...list].sort((a, b) => String(b?.name || '').localeCompare(String(a?.name || '')));
    } else if (sortBy === 'newest') {
      list = [...list].reverse();
    }
    return list;
  }, [data, search, sortBy]);

  const cancelEdit = () => {
    setEditId('');
    setName('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const raw = String(name || '').trim();
    if (!raw) {
      context?.alertBox('error', `Please enter product ${singularLabel}`);
      return;
    }

    setIsLoading(true);
    try {
      if (editId) {
        const res = await editData(`${apiBase}/${editId}`, { name: raw });
        const ok = res?.data?.error === false || res?.error === false;
        if (ok) {
          context?.alertBox('success', res?.data?.message || `${singularLabel} updated successfully`);
          setName('');
          setEditId('');
          loadData();
        } else {
          context?.alertBox('error', res?.data?.message || res?.message || `Failed to update ${singularLabel}`);
        }
      } else {
        // Bulk add support: comma-separated values (e.g. "4GB, 8GB, 16GB")
        const tokens = raw.split(',').map((t) => t.trim()).filter(Boolean);
        const uniqueNew = [];
        const seen = new Set();
        tokens.forEach((t) => {
          const low = t.toLowerCase();
          if (!existingSet.has(low) && !seen.has(low)) {
            seen.add(low);
            uniqueNew.push(t);
          }
        });

        if (uniqueNew.length === 0) {
          context?.alertBox('error', `All entered ${singularLabel} value(s) already exist`);
          return;
        }

        let created = 0;
        let lastErr = '';
        for (const val of uniqueNew) {
          const res = await postData(`${apiBase}/create`, { name: val });
          if (res?.error === false) created += 1;
          else lastErr = res?.message || 'Failed to add';
        }

        if (created > 0) {
          context?.alertBox(
            'success',
            created === 1 ? `${singularLabel} "${uniqueNew[0]}" added!` : `${created} ${singularLabel} options added!`,
          );
          setName('');
          loadData();
        } else {
          context?.alertBox('error', lastErr || `Failed to add ${singularLabel}`);
        }
      }
    } catch (_) {
      context?.alertBox('error', `Could not save ${singularLabel}. Please try again.`);
    } finally {
      setIsLoading(false);
    }
  };

  const quickAddPreset = async (presetVal) => {
    if (existingSet.has(presetVal.toLowerCase())) return;
    setAddingPreset(presetVal);
    try {
      const res = await postData(`${apiBase}/create`, { name: presetVal });
      if (res?.error === false) {
        context?.alertBox('success', `Added "${presetVal}"`);
        loadData();
      } else {
        context?.alertBox('error', res?.message || `Could not add "${presetVal}"`);
      }
    } catch (_) {
      context?.alertBox('error', `Could not add "${presetVal}"`);
    } finally {
      setAddingPreset('');
    }
  };

  const deleteItem = async (item) => {
    if (!window.confirm(`Delete ${singularLabel} "${item?.name}"?`)) return;
    try {
      const res = await deleteData(`${apiBase}/${item._id}`);
      if (res?.error === false || res?.success === true || !res?.error) {
        context?.alertBox('success', `${singularLabel} "${item?.name}" deleted`);
        if (editId === item._id) cancelEdit();
        loadData();
      } else {
        context?.alertBox('error', res?.message || 'Delete failed');
      }
    } catch (_) {
      context?.alertBox('error', 'Delete failed');
    }
  };

  const startEdit = (item) => {
    setEditId(item._id);
    setName(item.name || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const presetsAddedCount = presets.filter((p) => existingSet.has(p.toLowerCase())).length;

  return (
    <div className="ak-root">
      <AdminHero
        badgeIcon={<TbAdjustments size={12} />}
        badge={badge}
        title={title}
        subtitle={subtitle}
        gradient={heroGradient}
        meta={[`${data.length} saved options`, `${presetsAddedCount}/${presets.length} presets active`]}
        actions={(
          <button type="button" className="ak-hbtn" onClick={loadData} disabled={fetching}>
            <FaSync size={11} className={fetching ? 'ak-spin' : ''} /> Refresh
          </button>
        )}
      />

      {/* Seamless RAM / Size / Weight Switcher */}
      <div className="ak-tabs">
        {TABS.map(({ key, label, to, Icon, grad }) => (
          <Link
            key={key}
            to={to}
            className={`ak-tab${attrKey === key ? ' active' : ''}`}
            style={{ '--ak-tab-g': grad }}
          >
            <Icon size={15} /> {label}
          </Link>
        ))}
      </div>

      <AdminKpiGrid>
        <AdminKpi
          icon={<FaLayerGroup />}
          value={data.length}
          label={`Total ${singularLabel}s`}
          sub="Available in product forms"
          color={accent}
        />
        <AdminKpi
          icon={<FaCheck />}
          value={presetsAddedCount}
          label="Presets Enabled"
          sub={`Out of ${presets.length} quick presets`}
          color="#10b981"
        />
        <AdminKpi
          icon={<FaSearch />}
          value={filteredData.length}
          label="Showing"
          sub={search ? `Matching “${search}”` : 'All saved entries'}
          color="#0ea5e9"
        />
      </AdminKpiGrid>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: 14, alignItems: 'start' }}>
        {/* Form + Quick Presets */}
        <div>
          <AdminCard
            title={editId ? `Edit ${singularLabel}` : `Add New ${singularLabel}`}
            subtitle={editId ? 'Update value and click Save Changes' : 'Tip: enter comma-separated values to bulk add'}
            icon={editId ? <FaEdit size={13} /> : <FaPlus size={13} />}
            color={accent}
          >
            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 800, color: '#475569', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '.04em' }}>
                  Product {singularLabel} *
                </label>
                <input
                  type="text"
                  className="ak-input"
                  style={{ width: '100%' }}
                  placeholder={placeholder}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="ak-btn primary"
                  style={{ flex: 1, '--ak-btn-g': heroGradient }}
                >
                  {isLoading ? (
                    <CircularProgress size={16} sx={{ color: '#fff' }} />
                  ) : editId ? (
                    <><FaSave size={13} /> Save Changes</>
                  ) : (
                    <><FaPlus size={12} /> Add {singularLabel}</>
                  )}
                </button>
                {editId && (
                  <button type="button" className="ak-btn danger" onClick={cancelEdit}>
                    <FaTimes size={12} /> Cancel
                  </button>
                )}
              </div>
            </form>

            {presets.length > 0 && (
              <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px dashed #e2e8f0' }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#475569', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '.04em' }}>
                  1-Click Quick Presets
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {presets.map((p) => {
                    const exists = existingSet.has(p.toLowerCase());
                    const busy = addingPreset === p;
                    return (
                      <button
                        key={p}
                        type="button"
                        disabled={exists || busy}
                        className={`ak-preset${exists ? ' done' : ''}`}
                        onClick={() => quickAddPreset(p)}
                      >
                        {exists ? <FaCheck size={9} /> : busy ? <FaSync size={9} className="ak-spin" /> : <FaPlus size={9} />}
                        {p}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </AdminCard>
        </div>

        {/* Saved List */}
        <div>
          <AdminCard
            title={`Saved ${singularLabel} List`}
            subtitle="Used directly as variant options in Add & Edit Product"
            color="#0ea5e9"
            noPad
          >
            <div className="ak-toolbar">
              <div className="ak-search-wrap">
                <FaSearch size={12} />
                <input
                  type="text"
                  className="ak-input"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={`Search ${singularLabel.toLowerCase()}…`}
                />
              </div>
              <select className="ak-input" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="newest">Newest First</option>
                <option value="az">Name A → Z</option>
                <option value="za">Name Z → A</option>
              </select>
            </div>

            {filteredData.length === 0 ? (
              <AdminEmpty
                icon={<TbAdjustments />}
                title={fetching ? 'Loading options…' : `No ${singularLabel.toLowerCase()} options found`}
                text={search ? 'Try clearing the search filter.' : 'Add one above or click any quick preset chip!'}
              />
            ) : (
              <div className="ak-table-wrap">
                <table className="ak-table">
                  <thead>
                    <tr>
                      <th style={{ width: 48 }}>#</th>
                      <th>{singularLabel} Value</th>
                      <th style={{ width: 110, textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.map((item, idx) => (
                      <tr key={item._id || idx}>
                        <td style={{ color: '#94a3b8', fontWeight: 700 }}>{idx + 1}</td>
                        <td>
                          <span
                            className="ak-chip"
                            style={{
                              fontSize: 12,
                              background: editId === item._id ? '#fef3c7' : undefined,
                              color: editId === item._id ? '#92400e' : undefined,
                              borderColor: editId === item._id ? '#fcd34d' : undefined,
                            }}
                          >
                            {item.name}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: 6 }}>
                            <button type="button" className="ak-ico-btn edit" onClick={() => startEdit(item)} title="Edit">
                              <FaEdit size={13} />
                            </button>
                            <button type="button" className="ak-ico-btn del" onClick={() => deleteItem(item)} title="Delete">
                              <FaTrash size={12} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </AdminCard>
        </div>
      </div>
    </div>
  );
};

export default ProductAttributeManager;
