import { useEffect, useState } from 'react';
import { Package, Truck, DollarSign, Clock } from 'lucide-react';
import { api, Product, Supplier } from '../lib/api';
import { KpiCard, Card, CardHeader, Table, Th, Td, Badge, LoadingSpinner, formatCurrency } from '../components/ui';

export default function ErpPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [stats, setStats] = useState({ totalProducts: 0, totalOrders: 0, pendingOrders: 0, totalRevenue: 0 });
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'products' | 'suppliers'>('products');

  useEffect(() => {
    Promise.all([api.getProducts(), api.getSuppliers(), api.getErpStats()])
      .then(([p, s, st]) => { setProducts(p); setSuppliers(s); setStats(st); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const totalStock = products.reduce((sum, p) => sum + p.inventory.reduce((s, i) => s + i.quantity, 0), 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">ERP — Enterprise Resource Planning</h1>
        <p className="text-gray-500 mt-1">Products, suppliers, and inventory management</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Total Products" value={stats.totalProducts} icon={Package} color="brand" />
        <KpiCard title="Total Orders" value={stats.totalOrders} icon={Truck} color="green" />
        <KpiCard title="Pending Orders" value={stats.pendingOrders} icon={Clock} color="amber" />
        <KpiCard title="Revenue" value={formatCurrency(stats.totalRevenue)} icon={DollarSign} color="purple" />
      </div>

      <div className="flex gap-2">
        {(['products', 'suppliers'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              tab === t ? 'bg-brand-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {t === 'products' ? `Products (${products.length})` : `Suppliers (${suppliers.length})`}
          </button>
        ))}
      </div>

      {tab === 'products' ? (
        <Card>
          <CardHeader title="Product Catalog" subtitle={`${products.length} active products | ${totalStock.toLocaleString()} total units in stock`} />
          <Table>
            <thead>
              <tr>
                <Th>SKU</Th>
                <Th>Product</Th>
                <Th>Category</Th>
                <Th>Size</Th>
                <Th>Color</Th>
                <Th>Unit Price</Th>
                <Th>Stock</Th>
                <Th>Supplier</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map((p) => {
                const stock = p.inventory.reduce((s, i) => s + i.quantity, 0);
                return (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <Td className="font-mono text-xs text-brand-600">{p.sku}</Td>
                    <Td className="font-medium">{p.name}</Td>
                    <Td><Badge>{p.category}</Badge></Td>
                    <Td>{p.size || '—'}</Td>
                    <Td>{p.color || '—'}</Td>
                    <Td>{formatCurrency(p.unitPrice)}</Td>
                    <Td>
                      <span className={stock <= p.minStock ? 'text-red-600 font-semibold' : ''}>
                        {stock}
                      </span>
                    </Td>
                    <Td className="text-gray-500">{p.supplier.name}</Td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </Card>
      ) : (
        <Card>
          <CardHeader title="Suppliers" subtitle="Wholesale clothing suppliers" />
          <Table>
            <thead>
              <tr>
                <Th>Company</Th>
                <Th>Contact</Th>
                <Th>Email</Th>
                <Th>Phone</Th>
                <Th>Country</Th>
                <Th>Products</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {suppliers.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <Td className="font-medium">{s.name}</Td>
                  <Td>{s.contactName}</Td>
                  <Td className="text-brand-600">{s.email}</Td>
                  <Td>{s.phone}</Td>
                  <Td>{s.country}</Td>
                  <Td><Badge variant="info">{s._count.products}</Badge></Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      )}
    </div>
  );
}
