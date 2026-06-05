import { useEffect, useState } from 'react';
import { Warehouse, Boxes, AlertTriangle, ArrowLeftRight } from 'lucide-react';
import { api, Warehouse as WarehouseType, InventoryItem, StockMovement } from '../lib/api';
import { KpiCard, Card, CardHeader, Table, Th, Td, StatusBadge, Badge, LoadingSpinner, formatDate } from '../components/ui';

export default function WmsPage() {
  const [warehouses, setWarehouses] = useState<WarehouseType[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [lowStock, setLowStock] = useState<InventoryItem[]>([]);
  const [stats, setStats] = useState({ totalWarehouses: 0, totalStockUnits: 0, lowStockCount: 0, recentMovements: 0 });
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'warehouses' | 'inventory' | 'movements'>('warehouses');

  useEffect(() => {
    Promise.all([
      api.getWarehouses(), api.getInventory(), api.getMovements(),
      api.getLowStock(), api.getWmsStats(),
    ]).then(([w, inv, mov, ls, st]) => {
      setWarehouses(w); setInventory(inv); setMovements(mov); setLowStock(ls); setStats(st);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">WMS — Warehouse Management System</h1>
        <p className="text-gray-500 mt-1">Multi-warehouse inventory and stock movement tracking</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Warehouses" value={stats.totalWarehouses} icon={Warehouse} color="brand" />
        <KpiCard title="Total Stock Units" value={stats.totalStockUnits.toLocaleString()} icon={Boxes} color="green" />
        <KpiCard title="Low Stock Alerts" value={stats.lowStockCount} icon={AlertTriangle} color="red" />
        <KpiCard title="24h Movements" value={stats.recentMovements} icon={ArrowLeftRight} color="purple" />
      </div>

      {lowStock.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle size={20} className="text-red-500 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-red-800">Low Stock Alert</p>
            <p className="text-sm text-red-600 mt-1">
              {lowStock.length} product(s) below minimum stock level across warehouses.
            </p>
          </div>
        </div>
      )}

      <div className="flex gap-2 flex-wrap">
        {(['warehouses', 'inventory', 'movements'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition capitalize ${
              tab === t ? 'bg-brand-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {t} ({t === 'warehouses' ? warehouses.length : t === 'inventory' ? inventory.length : movements.length})
          </button>
        ))}
      </div>

      {tab === 'warehouses' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {warehouses.map((w) => (
            <Card key={w.id} className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-brand-50 rounded-lg flex items-center justify-center">
                  <Warehouse size={20} className="text-brand-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{w.name}</h3>
                  <p className="text-xs text-gray-500 font-mono">{w.code}</p>
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <p className="text-gray-500">{w.address}, {w.city}</p>
                <div className="flex justify-between">
                  <span className="text-gray-500">Capacity</span>
                  <span className="font-medium">{w.capacity.toLocaleString()} units</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">SKUs</span>
                  <Badge variant="info">{w._count.inventory}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Movements</span>
                  <Badge>{w._count.stockMovements}</Badge>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'inventory' && (
        <Card>
          <CardHeader title="Inventory Levels" subtitle="Stock across all warehouses" />
          <Table>
            <thead>
              <tr>
                <Th>SKU</Th>
                <Th>Product</Th>
                <Th>Category</Th>
                <Th>Warehouse</Th>
                <Th>Location</Th>
                <Th>Quantity</Th>
                <Th>Min Stock</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {inventory.map((inv) => (
                <tr key={inv.id} className="hover:bg-gray-50">
                  <Td className="font-mono text-xs text-brand-600">{inv.product.sku}</Td>
                  <Td className="font-medium">{inv.product.name}</Td>
                  <Td><Badge>{inv.product.category}</Badge></Td>
                  <Td>{inv.warehouse.code}</Td>
                  <Td className="font-mono text-xs">{inv.location || '—'}</Td>
                  <Td className="font-semibold">{inv.quantity}</Td>
                  <Td>{inv.product.minStock}</Td>
                  <Td>
                    {inv.quantity <= inv.product.minStock
                      ? <StatusBadge status="LOW" />
                      : <Badge variant="success">OK</Badge>}
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      )}

      {tab === 'movements' && (
        <Card>
          <CardHeader title="Stock Movements" subtitle="Recent warehouse transactions" />
          <Table>
            <thead>
              <tr>
                <Th>Type</Th>
                <Th>Warehouse</Th>
                <Th>Quantity</Th>
                <Th>Reference</Th>
                <Th>User</Th>
                <Th>Date</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {movements.map((m) => (
                <tr key={m.id} className="hover:bg-gray-50">
                  <Td><StatusBadge status={m.type} /></Td>
                  <Td>{m.warehouse.name}</Td>
                  <Td className="font-semibold">{m.quantity}</Td>
                  <Td className="font-mono text-xs">{m.reference || '—'}</Td>
                  <Td>{m.user ? `${m.user.firstName} ${m.user.lastName}` : '—'}</Td>
                  <Td>{formatDate(m.createdAt)}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      )}
    </div>
  );
}
