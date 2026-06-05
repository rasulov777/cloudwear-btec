import { useEffect, useState } from 'react';
import { Users, UserPlus, Trophy, Target } from 'lucide-react';
import { api, Customer, Lead } from '../lib/api';
import { KpiCard, Card, CardHeader, Table, Th, Td, StatusBadge, Badge, LoadingSpinner, formatCurrency } from '../components/ui';

export default function CrmPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [stats, setStats] = useState({ totalCustomers: 0, totalLeads: 0, newLeads: 0, wonLeads: 0 });
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'customers' | 'leads'>('customers');

  useEffect(() => {
    Promise.all([api.getCustomers(), api.getLeads(), api.getCrmStats()])
      .then(([c, l, s]) => { setCustomers(c); setLeads(l); setStats(s); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const tierColor = (tier: string) => {
    if (tier === 'Enterprise') return 'purple';
    if (tier === 'Premium') return 'info';
    return 'default';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">CRM — Customer Relationship Management</h1>
        <p className="text-gray-500 mt-1">Customer accounts, leads pipeline, and interactions</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Total Customers" value={stats.totalCustomers} icon={Users} color="brand" />
        <KpiCard title="Total Leads" value={stats.totalLeads} icon={Target} color="purple" />
        <KpiCard title="New Leads" value={stats.newLeads} icon={UserPlus} color="green" />
        <KpiCard title="Won Leads" value={stats.wonLeads} icon={Trophy} color="amber" />
      </div>

      <div className="flex gap-2">
        {(['customers', 'leads'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              tab === t ? 'bg-brand-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {t === 'customers' ? `Customers (${customers.length})` : `Leads (${leads.length})`}
          </button>
        ))}
      </div>

      {tab === 'customers' ? (
        <Card>
          <CardHeader title="Customer Accounts" subtitle="Wholesale retail partners" />
          <Table>
            <thead>
              <tr>
                <Th>Company</Th>
                <Th>Contact</Th>
                <Th>Email</Th>
                <Th>City</Th>
                <Th>Tier</Th>
                <Th>Credit Limit</Th>
                <Th>Orders</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <Td className="font-medium">{c.companyName}</Td>
                  <Td>{c.contactName}</Td>
                  <Td className="text-brand-600">{c.email}</Td>
                  <Td>{c.city}</Td>
                  <Td><Badge variant={tierColor(c.tier)}>{c.tier}</Badge></Td>
                  <Td>{formatCurrency(c.creditLimit)}</Td>
                  <Td><Badge variant="info">{c._count.orders}</Badge></Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      ) : (
        <Card>
          <CardHeader title="Sales Pipeline" subtitle="Lead management and conversion tracking" />
          <Table>
            <thead>
              <tr>
                <Th>Company</Th>
                <Th>Contact</Th>
                <Th>Source</Th>
                <Th>Status</Th>
                <Th>Value</Th>
                <Th>Notes</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {leads.map((l) => (
                <tr key={l.id} className="hover:bg-gray-50">
                  <Td className="font-medium">{l.companyName}</Td>
                  <Td>{l.contactName}</Td>
                  <Td><Badge>{l.source}</Badge></Td>
                  <Td><StatusBadge status={l.status} /></Td>
                  <Td>{l.value ? formatCurrency(l.value) : '—'}</Td>
                  <Td className="text-gray-500 max-w-xs truncate">{l.notes || '—'}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      )}
    </div>
  );
}
