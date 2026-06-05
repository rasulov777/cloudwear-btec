import { useEffect, useState } from 'react';
import { api, Order } from '../lib/api';
import { Card, CardHeader, Table, Th, Td, StatusBadge, LoadingSpinner, formatCurrency, formatDate } from '../components/ui';

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    api.getOrders(filter || undefined).then(setOrders).finally(() => setLoading(false));
  }, [filter]);

  const statuses = ['', 'PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
        <p className="text-gray-500 mt-1">Wholesale order management and tracking</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        {statuses.map((s) => (
          <button
            key={s || 'all'}
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              filter === s ? 'bg-brand-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {s || 'All'}
          </button>
        ))}
      </div>

      <Card>
        <CardHeader title="Order List" subtitle={`${orders.length} orders`} />
        <Table>
          <thead>
            <tr>
              <Th>Order #</Th>
              <Th>Customer</Th>
              <Th>Items</Th>
              <Th>Total</Th>
              <Th>Status</Th>
              <Th>Sales Rep</Th>
              <Th>Created</Th>
              <Th>Shipped</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-gray-50">
                <Td className="font-mono text-brand-600 font-medium">{order.orderNumber}</Td>
                <Td className="font-medium">{order.customer.companyName}</Td>
                <Td>{order.items?.length || 0}</Td>
                <Td className="font-semibold">{formatCurrency(order.totalAmount)}</Td>
                <Td><StatusBadge status={order.status} /></Td>
                <Td className="text-gray-500">
                  {order.user ? `${order.user.firstName} ${order.user.lastName}` : '—'}
                </Td>
                <Td>{formatDate(order.createdAt)}</Td>
                <Td>{order.shippedAt ? formatDate(order.shippedAt) : '—'}</Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </div>
  );
}
