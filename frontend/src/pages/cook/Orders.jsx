import { useState, useEffect } from 'react';
import { orderAPI } from '../../services/api';
import { Spinner, EmptyState, StatusBadge } from '../../components/common/index.jsx';
import toast from 'react-hot-toast';

const STATUS_FLOW = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered'];
const NEXT_STATUS = { pending: 'confirmed', confirmed: 'preparing', preparing: 'out_for_delivery', out_for_delivery: 'delivered' };
const NEXT_LABEL  = { pending: 'Confirm', confirmed: 'Start Cooking', preparing: 'Out for Delivery', out_for_delivery: 'Mark Delivered' };

export default function CookOrders() {
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState('');
  const [updating, setUpdating] = useState(null);

  useEffect(() => { fetchOrders(); }, [filter]);

  const fetchOrders = () => {
    setLoading(true);
    orderAPI.getCook(filter ? { status: filter } : {})
      .then(r => setOrders(r.data.orders || []))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  };

  const updateStatus = async (id, status) => {
    setUpdating(id);
    try {
      const res = await orderAPI.updateStatus(id, status);
      setOrders(p => p.map(o => o._id === id ? { ...o, status: res.data.order.status } : o));
      toast.success(`Order ${status.replace(/_/g, ' ')}`);
    } catch { toast.error('Failed to update status'); }
    finally { setUpdating(null); }
  };

  const STATUS_FILTERS = [
    { label: 'All', value: '' },
    { label: 'Pending', value: 'pending' },
    { label: 'Confirmed', value: 'confirmed' },
    { label: 'Preparing', value: 'preparing' },
    { label: 'Out for Delivery', value: 'out_for_delivery' },
    { label: 'Delivered', value: 'delivered' },
  ];

  const todayOrders  = orders.filter(o => new Date(o.createdAt).toDateString() === new Date().toDateString());
  const pendingCount = orders.filter(o => o.status === 'pending').length;
  const todayRevenue = orders.filter(o => o.status === 'delivered' && new Date(o.createdAt).toDateString() === new Date().toDateString()).reduce((s, o) => s + o.totalAmount, 0);

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-serif text-3xl font-bold text-brown">Orders</h1>
        <div className="flex gap-6 mt-3">
          <div className="text-sm"><span className="font-bold text-brown text-lg">{pendingCount}</span> <span className="text-gray-500">pending</span></div>
          <div className="text-sm"><span className="font-bold text-brown text-lg">{todayOrders.length}</span> <span className="text-gray-500">today</span></div>
          <div className="text-sm"><span className="font-bold text-saffron text-lg">₹{todayRevenue}</span> <span className="text-gray-500">today's revenue</span></div>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap mb-6">
        {STATUS_FILTERS.map(f => (
          <button key={f.value} onClick={() => setFilter(f.value)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold border-2 transition-all ${filter === f.value ? 'bg-saffron-pale border-saffron text-saffron' : 'border-gray-200 text-gray-500 hover:border-saffron hover:text-saffron'}`}>
            {f.label}
            {f.value === 'pending' && pendingCount > 0 && <span className="ml-1.5 bg-saffron text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{pendingCount}</span>}
          </button>
        ))}
      </div>

      {/* Orders list */}
      {loading ? <Spinner center /> : orders.length === 0 ? (
        <EmptyState icon="📦" title="No orders found" subtitle="Orders will appear here once customers start ordering." />
      ) : (
        <div className="space-y-4">
          {orders.map(o => (
            <div key={o._id} className={`card p-5 ${o.status === 'pending' ? 'border-saffron/40 bg-saffron-pale/20' : ''}`}>
              <div className="flex flex-col sm:flex-row gap-4 sm:items-start justify-between">
                {/* Customer info */}
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-saffron-pale text-saffron font-bold flex items-center justify-center text-sm flex-shrink-0">
                    {o.customer?.name?.[0] || '?'}
                  </div>
                  <div>
                    <div className="font-serif font-bold text-brown">{o.customer?.name || 'Customer'}</div>
                    {o.customer?.phone && <div className="text-xs text-gray-400 mt-0.5">📞 {o.customer.phone}</div>}
                    <div className="text-xs text-gray-400 mt-0.5">
                      {new Date(o.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · <span className="capitalize">{o.deliverySlot}</span>
                    </div>
                  </div>
                </div>

                {/* Status badge */}
                <div className="flex-shrink-0">
                  <StatusBadge status={o.status} />
                </div>
              </div>

              {/* Order items */}
              <div className="my-3 flex flex-wrap gap-1.5">
                {o.items?.map((item, i) => (
                  <span key={i} className="bg-gray-50 border border-gray-100 text-gray-600 text-xs px-3 py-1 rounded-full">
                    {item.name} ×{item.quantity}
                  </span>
                ))}
              </div>

              {/* Address */}
              {o.deliveryAddress && (
                <div className="text-xs text-gray-400 mb-3 flex items-start gap-1">
                  <span>📍</span>
                  <span>{o.deliveryAddress}</span>
                </div>
              )}
              {o.specialInstructions && (
                <div className="text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 mb-3">
                  💬 {o.specialInstructions}
                </div>
              )}

              {/* Footer */}
              <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                <span className="font-bold text-saffron">₹{o.totalAmount}</span>
                {NEXT_STATUS[o.status] && (
                  <button
                    onClick={() => updateStatus(o._id, NEXT_STATUS[o.status])}
                    disabled={updating === o._id}
                    className="btn-primary py-1.5 px-4 text-sm disabled:opacity-60"
                  >
                    {updating === o._id ? 'Updating...' : NEXT_LABEL[o.status]}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
