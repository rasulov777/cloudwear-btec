import { useEffect, useState } from 'react';
import {
  Package, ShoppingCart, Users, Warehouse, DollarSign,
  AlertTriangle, TrendingUp, UserPlus,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { api, DashboardOverview } from '../lib/api';
import { KpiCard, Card, CardHeader, Table, Th, Td, StatusBadge, LoadingSpinner, formatCurrency, formatDate } from '../components/ui';

const PIE_COLORS = ['#f59e0b', '#3b82f6', '#8b5cf6', '#10b981', '#ef4444', '#6b7280'];

export default function DashboardPage() {
  const [data, setData] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getDashboard().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!data) return null;

  const { kpis, ordersByStatus, recentOrders, recentMovements } = data;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">CloudWear Wholesale Platform — Real-time overview</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Total Revenue" value={formatCurrency(kpis.totalRevenue)} icon={DollarSign} color="green" trend="All time" />
        <KpiCard title="Active Orders" value={kpis.orders} icon={ShoppingCart} color="brand" trend={`${kpis.pendingOrders} pending`} />
        <KpiCard title="Customers" value={kpis.customers} icon={Users} color="purple" trend={`${kpis.newLeads} new leads`} />
        <KpiCard title="Products" value={kpis.products} icon={Package} color="brand" trend={`${kpis.lowStockAlerts} low stock alerts`} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Warehouses" value={kpis.warehouses} icon={Warehouse} color="amber" />
        <KpiCard title="Pending Orders" value={kpis.pendingOrders} icon={TrendingUp} color="amber" />
        <KpiCard title="New Leads" value={kpis.newLeads} icon={UserPlus} color="green" />
        <KpiCard title="Low Stock Alerts" value={kpis.lowStockAlerts} icon={AlertTriangle} color="red" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Orders by Status" subtitle="Current order distribution" />
          <div className="p-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ordersByStatus}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="status" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader title="Order Status Breakdown" subtitle="Percentage distribution" />
          <div className="p-6 h-72 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={ordersByStatus}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ status, count }) => `${status}: ${count}`}
                >
                  {ordersByStatus.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Recent activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Recent Orders" subtitle="Latest wholesale orders" />
          <Table>
            <thead>
              <tr>
                <Th>Order #</Th>
                <Th>Customer</Th>
                <Th>Amount</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <Td className="font-medium text-brand-600">{order.orderNumber}</Td>
                  <Td>{order.customer.companyName}</Td>
                  <Td>{formatCurrency(order.totalAmount)}</Td>
                  <Td><StatusBadge status={order.status} /></Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>

        <Card>
          <CardHeader title="Recent Stock Movements" subtitle="Warehouse activity" />
          <Table>
            <thead>
              <tr>
                <Th>Type</Th>
                <Th>Warehouse</Th>
                <Th>Qty</Th>
                <Th>Date</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentMovements.map((mov) => (
                <tr key={mov.id} className="hover:bg-gray-50">
                  <Td><StatusBadge status={mov.type} /></Td>
                  <Td>{mov.warehouse.name}</Td>
                  <Td>{mov.quantity}</Td>
                  <Td>{formatDate(mov.createdAt)}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      </div>
    </div>
  );
}
