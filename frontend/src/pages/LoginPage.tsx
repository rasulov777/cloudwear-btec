import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Cloud, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@cloudwear.com');
  const [password, setPassword] = useState('Admin@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-brand-800 via-brand-700 to-brand-900 p-12 flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur">
              <Cloud size={24} className="text-white" />
            </div>
            <span className="text-white text-xl font-bold">CloudWear</span>
          </div>
          <h2 className="text-4xl font-bold text-white leading-tight">
            Wholesale Clothing<br />Cloud Platform
          </h2>
          <p className="text-brand-200 mt-4 text-lg max-w-md">
            Integrated ERP, CRM & WMS solution deployed on AWS cloud infrastructure with VPC, Load Balancing, and Auto-Scaling.
          </p>
        </div>

        <div className="relative z-10 space-y-4">
          {[
            { label: 'ERP Module', desc: 'Products, Orders, Suppliers' },
            { label: 'CRM Module', desc: 'Customers, Leads, Interactions' },
            { label: 'WMS Module', desc: 'Warehouses, Inventory, Stock' },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-3 bg-white/10 backdrop-blur rounded-lg px-4 py-3">
              <div className="w-2 h-2 bg-emerald-400 rounded-full" />
              <div>
                <p className="text-white text-sm font-medium">{item.label}</p>
                <p className="text-brand-200 text-xs">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Decorative circles */}
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-white/5 rounded-full" />
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-white/5 rounded-full" />
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8 bg-gray-50">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center">
              <Cloud size={24} className="text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">CloudWear</span>
          </div>

          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900">Welcome back</h2>
            <p className="text-gray-500 mt-1 mb-8">Sign in to your CloudWear account</p>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-brand-600 text-white font-semibold rounded-lg hover:bg-brand-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : null}
                Sign In
              </button>
            </form>

            <p className="text-center text-xs text-gray-400 mt-6">
              BTEC Unit 6 — Networking in the Cloud | PDP University 2026
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
