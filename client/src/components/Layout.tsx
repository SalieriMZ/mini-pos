import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/',         label: 'Dashboard'  },
  { to: '/products', label: 'Productos'  },
  { to: '/checkout', label: 'Venta'      },
  { to: '/sales',    label: 'Historial'  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-blue-700 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl font-bold tracking-tight">Mini-POS</span>
            <span className="hidden sm:inline text-blue-200 text-sm">Sistema de Punto de Venta</span>
          </div>
          <nav className="flex gap-1">
            {navItems.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-800 text-white'
                      : 'text-blue-100 hover:bg-blue-600'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
        {children}
      </main>

      <footer className="text-center text-xs text-gray-400 py-4 border-t border-gray-200">
        Mini-POS · Demo de portafolio · Sebastián Álvarez · {new Date().getFullYear()}
      </footer>
    </div>
  );
}
