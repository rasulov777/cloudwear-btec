const API_URL = import.meta.env.VITE_API_URL || '';

class ApiClient {
  private token: string | null = localStorage.getItem('token');

  setToken(token: string | null) {
    this.token = token;
    if (token) localStorage.setItem('token', token);
    else localStorage.removeItem('token');
  }

  getToken() {
    return this.token;
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };
    if (this.token) headers['Authorization'] = `Bearer ${this.token}`;

    const res = await fetch(`${API_URL}${path}`, { ...options, headers });

    if (res.status === 401) {
      this.setToken(null);
      window.location.href = '/login';
      throw new Error('Unauthorized');
    }

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(err.error || `HTTP ${res.status}`);
    }

    return res.json();
  }

  // Auth
  login(email: string, password: string) {
    return this.request<{ token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  getMe() {
    return this.request<User>('/api/auth/me');
  }

  // Dashboard
  getDashboard() {
    return this.request<DashboardOverview>('/api/dashboard/overview');
  }

  // ERP
  getProducts() { return this.request<Product[]>('/api/erp/products'); }
  getSuppliers() { return this.request<Supplier[]>('/api/erp/suppliers'); }
  getOrders(status?: string) {
    return this.request<Order[]>(`/api/erp/orders${status ? `?status=${status}` : ''}`);
  }
  getErpStats() { return this.request<ErpStats>('/api/erp/stats'); }

  // CRM
  getCustomers(search?: string) {
    return this.request<Customer[]>(`/api/crm/customers${search ? `?search=${search}` : ''}`);
  }
  getLeads(status?: string) {
    return this.request<Lead[]>(`/api/crm/leads${status ? `?status=${status}` : ''}`);
  }
  getCrmStats() { return this.request<CrmStats>('/api/crm/stats'); }

  // WMS
  getWarehouses() { return this.request<Warehouse[]>('/api/wms/warehouses'); }
  getInventory(warehouseId?: string) {
    return this.request<InventoryItem[]>(`/api/wms/inventory${warehouseId ? `?warehouseId=${warehouseId}` : ''}`);
  }
  getLowStock() { return this.request<InventoryItem[]>('/api/wms/inventory/low-stock'); }
  getMovements() { return this.request<StockMovement[]>('/api/wms/movements'); }
  getWmsStats() { return this.request<WmsStats>('/api/wms/stats'); }
}

export const api = new ApiClient();

// Types
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

export interface DashboardOverview {
  kpis: {
    products: number;
    orders: number;
    customers: number;
    warehouses: number;
    totalRevenue: number;
    pendingOrders: number;
    newLeads: number;
    lowStockAlerts: number;
  };
  ordersByStatus: { status: string; count: number }[];
  recentOrders: Order[];
  recentMovements: StockMovement[];
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  description?: string;
  category: string;
  size?: string;
  color?: string;
  unitPrice: string;
  costPrice: string;
  minStock: number;
  supplier: { id: string; name: string };
  inventory: { quantity: number }[];
}

export interface Supplier {
  id: string;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  address: string;
  country: string;
  _count: { products: number };
}

export interface Order {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: string;
  notes?: string;
  createdAt: string;
  shippedAt?: string;
  deliveredAt?: string;
  customer: { id?: string; companyName: string };
  user?: { firstName: string; lastName: string };
  items?: { quantity: number; unitPrice: string; subtotal: string; product: { name: string; sku: string } }[];
}

export interface Customer {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  tier: string;
  creditLimit: string;
  _count: { orders: number; interactions: number };
}

export interface Lead {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone?: string;
  source: string;
  status: string;
  value?: string;
  notes?: string;
  createdAt: string;
}

export interface Warehouse {
  id: string;
  name: string;
  code: string;
  address: string;
  city: string;
  capacity: number;
  _count: { inventory: number; stockMovements: number };
  inventory?: InventoryItem[];
}

export interface InventoryItem {
  id: string;
  quantity: number;
  reserved: number;
  location?: string;
  product: { id: string; name: string; sku: string; minStock: number; category: string };
  warehouse: { id: string; name: string; code: string };
}

export interface StockMovement {
  id: string;
  type: string;
  quantity: number;
  reference?: string;
  createdAt: string;
  warehouse: { name: string; code?: string };
  user?: { firstName: string; lastName: string };
}

export interface ErpStats { totalProducts: number; totalOrders: number; pendingOrders: number; totalRevenue: number; }
export interface CrmStats { totalCustomers: number; totalLeads: number; newLeads: number; wonLeads: number; }
export interface WmsStats { totalWarehouses: number; totalStockUnits: number; lowStockCount: number; recentMovements: number; }
