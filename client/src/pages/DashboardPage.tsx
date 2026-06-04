import { useEffect, useState } from 'react';
import { getDashboard } from '../api';
import type { DashboardData } from '../types';
import { formatCLP } from '../lib/format';
import { LoadingState } from '../components/Spinner';
import { ErrorAlert } from '../components/ErrorAlert';

export function DashboardPage() {
  const [data, setData]     = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState<string | null>(null);

  useEffect(() => {
    getDashboard()
      .then(setData)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState />;
  if (error)   return <ErrorAlert message={error} />;
  if (!data)   return null;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="card">
          <p className="text-sm font-medium text-gray-500">Ventas hoy</p>
          <p className="mt-1 text-3xl font-bold text-blue-600">{data.today_sales_count}</p>
        </div>
        <div className="card">
          <p className="text-sm font-medium text-gray-500">Recaudado hoy (total c/IVA)</p>
          <p className="mt-1 text-3xl font-bold text-green-600">{formatCLP(data.today_total)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top products */}
        <div className="card">
          <h2 className="text-base font-semibold text-gray-800 mb-4">Productos más vendidos</h2>
          {data.top_products.length === 0 ? (
            <p className="text-sm text-gray-400">Sin ventas registradas aún.</p>
          ) : (
            <ol className="space-y-3">
              {data.top_products.map((p, i) => (
                <li key={p.product_id} className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center flex-shrink-0">
                    {i + 1}
                  </span>
                  <span className="flex-1 text-sm text-gray-700 truncate">{p.name}</span>
                  <span className="text-sm font-semibold text-gray-900">{p.total_sold} und.</span>
                </li>
              ))}
            </ol>
          )}
        </div>

        {/* Low stock */}
        <div className="card">
          <h2 className="text-base font-semibold text-gray-800 mb-4">
            Alerta de stock bajo
            {data.low_stock.length > 0 && (
              <span className="ml-2 badge bg-red-100 text-red-700">{data.low_stock.length}</span>
            )}
          </h2>
          {data.low_stock.length === 0 ? (
            <p className="text-sm text-gray-400">Todos los productos tienen stock suficiente.</p>
          ) : (
            <ul className="space-y-2">
              {data.low_stock.map((p) => (
                <li key={p.id} className="flex items-center justify-between">
                  <span className="text-sm text-gray-700 truncate">{p.name}</span>
                  <span className={`badge ${p.stock === 0 ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-800'}`}>
                    {p.stock === 0 ? 'Sin stock' : `${p.stock} und.`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
