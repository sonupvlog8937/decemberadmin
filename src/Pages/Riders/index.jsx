import React, { useContext, useEffect, useMemo, useState } from 'react';
import { FaMotorcycle, FaSync, FaSearch, FaWallet, FaCheckCircle, FaDownload, FaMapMarkerAlt } from 'react-icons/fa';
import { FiUsers } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { fetchDataFromApi, postData } from '../../utils/api';
import { MyContext } from '../../App';
import { AdminHero, AdminKpiGrid, AdminKpi, AdminCard, AdminEmpty, csvDownload } from '../../Components/AdminPageKit';

export default function RidersPage() {
  const [riders, setRiders] = useState([]);
  const [amounts, setAmounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState('');
  const [search, setSearch] = useState('');
  const [marketFilter, setMarketFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('wallet_desc');
  const context = useContext(MyContext);
  const isAdmin = ['ADMIN', 'VICE_ADMIN'].includes(context?.userData?.role);

  const load = () => {
    setLoading(true);
    fetchDataFromApi('/api/order/delivery-riders')
      .then((res) => setRiders(res?.riders || res?.data || []))
      .catch(() => toast.error('Failed to load riders'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const markets = useMemo(() => {
    const names = new Set();
    riders.forEach((r) => {
      const m = r?.riderProfile?.marketId?.name;
      if (m) names.add(m);
    });
    return Array.from(names).sort();
  }, [riders]);

  const stats = useMemo(() => {
    let deliveries = 0;
    let walletTotal = 0;
    riders.forEach((r) => {
      deliveries += Number(r?.riderProfile?.totalDelivered || 0);
      walletTotal += Number(r?.wallet?.availableBalance || 0);
    });
    return { count: riders.length, deliveries, walletTotal, marketCount: markets.length };
  }, [riders, markets]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = riders.filter((r) => {
      const mName = r?.riderProfile?.marketId?.name || 'Not set';
      if (marketFilter !== 'ALL' && mName !== marketFilter) return false;
      if (!q) return true;
      return (
        String(r?.name || '').toLowerCase().includes(q) ||
        String(r?.email || '').toLowerCase().includes(q) ||
        String(r?.mobile || '').toLowerCase().includes(q) ||
        mName.toLowerCase().includes(q)
      );
    });
    if (sortBy === 'wallet_desc') list = [...list].sort((a, b) => Number(b?.wallet?.availableBalance || 0) - Number(a?.wallet?.availableBalance || 0));
    if (sortBy === 'delivered_desc') list = [...list].sort((a, b) => Number(b?.riderProfile?.totalDelivered || 0) - Number(a?.riderProfile?.totalDelivered || 0));
    if (sortBy === 'name_asc') list = [...list].sort((a, b) => String(a?.name || '').localeCompare(String(b?.name || '')));
    return list;
  }, [riders, search, marketFilter, sortBy]);

  const pay = async (riderId) => {
    const amount = Number(amounts[riderId] || 0);
    if (!Number.isFinite(amount) || amount <= 0) return toast.error('Enter a valid payout amount');
    setPayingId(riderId);
    try {
      const res = await postData('/api/order/admin/rider-payout', { riderId, amount });
      if (res?.success || res?.error === false) {
        toast.success(res.message || 'Payout recorded successfully');
        setAmounts((p) => ({ ...p, [riderId]: '' }));
        load();
      } else {
        toast.error(res?.message || 'Payout failed');
      }
    } catch (_) {
      toast.error('Payout failed');
    } finally {
      setPayingId('');
    }
  };

  const exportCsv = () => {
    csvDownload(
      'delivery-riders.csv',
      ['Name', 'Email', 'Mobile', 'Market', 'Delivered', 'Wallet Balance'],
      filtered.map((r) => [
        r?.name || '', r?.email || '', r?.mobile || '',
        r?.riderProfile?.marketId?.name || 'Not set',
        r?.riderProfile?.totalDelivered || 0,
        Number(r?.wallet?.availableBalance || 0).toFixed(2),
      ]),
    );
  };

  return (
    <div className="ak-root">
      <AdminHero
        badgeIcon={<FaMotorcycle size={12} />}
        badge="Fleet Management"
        title="Delivery Rider Command Center"
        subtitle="Track rider earnings, completed deliveries, assigned Go Market zones, and process instant payouts."
        gradient="linear-gradient(120deg, #0891b2 0%, #0ea5e9 40%, #10b981 80%, #14b8a6 100%)"
        meta={[`${stats.count} active riders`, `₹${stats.walletTotal.toLocaleString('en-IN', { maximumFractionDigits: 0 })} total wallets`]}
        actions={(
          <>
            <button type="button" className="ak-hbtn" onClick={exportCsv} disabled={!filtered.length}>
              <FaDownload size={11} /> Export CSV
            </button>
            <button type="button" className="ak-hbtn primary" onClick={load} disabled={loading}>
              <FaSync size={11} className={loading ? 'ak-spin' : ''} /> Refresh
            </button>
          </>
        )}
      />

      <AdminKpiGrid>
        <AdminKpi icon={<FiUsers />} value={stats.count} label="Total Riders" sub="Registered fleet" color="#0891b2" />
        <AdminKpi icon={<FaCheckCircle />} value={stats.deliveries} label="Total Deliveries" sub="Completed orders" color="#10b981" />
        <AdminKpi icon={<FaWallet />} value={`₹${stats.walletTotal.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`} label="Wallet Liability" sub="Available to withdraw" color="#6366f1" />
        <AdminKpi icon={<FaMapMarkerAlt />} value={stats.marketCount} label="Active Markets" sub="Assigned zones" color="#f59e0b" />
      </AdminKpiGrid>

      <AdminCard title="Fleet Directory & Payouts" subtitle={`${filtered.length} riders displayed`} color="#0891b2" noPad>
        <div className="ak-toolbar">
          <div className="ak-search-wrap">
            <FaSearch size={12} />
            <input
              type="text"
              className="ak-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, phone, market…"
            />
          </div>
          <select className="ak-input" value={marketFilter} onChange={(e) => setMarketFilter(e.target.value)}>
            <option value="ALL">All Markets</option>
            {markets.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
          <select className="ak-input" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="wallet_desc">Wallet: High → Low</option>
            <option value="delivered_desc">Deliveries: High → Low</option>
            <option value="name_asc">Name: A → Z</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <AdminEmpty
            icon={<FaMotorcycle />}
            title={loading ? 'Loading delivery riders…' : 'No delivery riders found'}
            text={search || marketFilter !== 'ALL' ? 'Adjust your search or market filter.' : 'Riders will appear here once assigned the DELIVERY_RIDER role.'}
          />
        ) : (
          <div className="ak-table-wrap">
            <table className="ak-table">
              <thead>
                <tr>
                  <th>Rider</th>
                  <th>Market</th>
                  <th>Delivered</th>
                  <th>Wallet Balance</th>
                  {isAdmin && <th style={{ minWidth: 270 }}>Quick Payout</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => {
                  const bal = Number(r?.wallet?.availableBalance || 0);
                  const market = r?.riderProfile?.marketId?.name || 'Not set';
                  return (
                    <tr key={r._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{
                            width: 34, height: 34, borderRadius: 6, flexShrink: 0,
                            background: 'linear-gradient(135deg,#0891b2,#10b981)', color: '#fff',
                            display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 13,
                          }}>
                            {String(r?.name || 'R')[0].toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, color: '#0f172a' }}>{r.name}</div>
                            <div style={{ fontSize: 11, color: '#64748b' }}>{r.email} • {r.mobile || 'No phone'}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`ak-chip${market === 'Not set' ? ' slate' : ' sky'}`}>{market}</span>
                      </td>
                      <td>
                        <span className="ak-chip green">{r.riderProfile?.totalDelivered || 0} orders</span>
                      </td>
                      <td>
                        <b style={{ fontSize: 14, color: bal > 0 ? '#0f172a' : '#94a3b8' }}>₹{bal.toFixed(2)}</b>
                      </td>
                      {isAdmin && (
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <input
                                className="ak-input"
                                style={{ width: 104, height: 32 }}
                                type="number"
                                min="0"
                                placeholder="₹ amount"
                                value={amounts[r._id] || ''}
                                onChange={(e) => setAmounts((p) => ({ ...p, [r._id]: e.target.value }))}
                              />
                              <button
                                type="button"
                                disabled={payingId === r._id}
                                className="ak-btn primary sm"
                                onClick={() => pay(r._id)}
                              >
                                {payingId === r._id ? 'Paying…' : 'Pay Now'}
                              </button>
                            </div>
                            <div style={{ display: 'flex', gap: 4 }}>
                              {[100, 500].map((v) => (
                                <button key={v} type="button" className="ak-preset" style={{ padding: '2px 7px', fontSize: 10 }} onClick={() => setAmounts((p) => ({ ...p, [r._id]: String(v) }))}>
                                  ₹{v}
                                </button>
                              ))}
                              {bal > 0 && (
                                <button type="button" className="ak-preset" style={{ padding: '2px 7px', fontSize: 10 }} onClick={() => setAmounts((p) => ({ ...p, [r._id]: String(bal.toFixed(2)) }))}>
                                  Full
                                </button>
                              )}
                            </div>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>
    </div>
  );
}
