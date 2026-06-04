import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { ProductsPage }  from './pages/ProductsPage';
import { CheckoutPage }  from './pages/CheckoutPage';
import { SalesPage }     from './pages/SalesPage';

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/"         element={<DashboardPage />} />
          <Route path="/products" element={<ProductsPage />}  />
          <Route path="/checkout" element={<CheckoutPage />}  />
          <Route path="/sales"    element={<SalesPage />}     />
          <Route path="*"         element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
