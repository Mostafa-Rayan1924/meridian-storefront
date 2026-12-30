import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import type { ReactElement } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { ToastProvider } from './context/ToastContext';
import { LookupProvider } from './context/LookupContext';
import { Layout } from './components/layout/Layout';
import { Home } from './pages/Home';
import { Products } from './pages/Products';
import { ProductDetail } from './pages/ProductDetail';
import { Categories } from './pages/Categories';
import { CategoryDetail } from './pages/CategoryDetail';
import { Brands } from './pages/Brands';
import { BrandDetail } from './pages/BrandDetail';
import { CartPage } from './pages/CartPage';
import { Wishlist } from './pages/Wishlist';
import { Orders } from './pages/Orders';
import { OrderDetail } from './pages/OrderDetail';
import { AccountLayout } from './pages/account/AccountLayout';
import { AccountOverview } from './pages/account/AccountOverview';
import { AccountOrders } from './pages/account/AccountOrders';
import { AccountAddresses } from './pages/account/AccountAddresses';
import { AccountProfile } from './pages/account/AccountProfile';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { ForgotPassword } from './pages/ForgotPassword';
import { NotFound } from './pages/NotFound';

function RequireAuth({ children }: { children: ReactElement }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <div className="wrap py-24" />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return children;
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <LookupProvider>
          <CartProvider>
            <WishlistProvider>
              <Routes>
                <Route element={<Layout />}>
                  <Route index element={<Home />} />
                  <Route path="products" element={<Products />} />
                  <Route path="products/:slug" element={<ProductDetail />} />
                  <Route path="categories" element={<Categories />} />
                  <Route path="categories/:slug" element={<CategoryDetail />} />
                  <Route path="brands" element={<Brands />} />
                  <Route path="brands/:slug" element={<BrandDetail />} />
                  <Route path="cart" element={<CartPage />} />
                  <Route path="wishlist" element={<Wishlist />} />
                  <Route
                    path="orders"
                    element={
                      <RequireAuth>
                        <Orders />
                      </RequireAuth>
                    }
                  />
                  <Route
                    path="orders/:id"
                    element={
                      <RequireAuth>
                        <OrderDetail />
                      </RequireAuth>
                    }
                  />
                  <Route
                    path="account"
                    element={
                      <RequireAuth>
                        <AccountLayout />
                      </RequireAuth>
                    }
                  >
                    <Route index element={<AccountOverview />} />
                    <Route path="orders" element={<AccountOrders />} />
                    <Route path="addresses" element={<AccountAddresses />} />
                    <Route path="profile" element={<AccountProfile />} />
                  </Route>
                  <Route path="login" element={<Login />} />
                  <Route path="signup" element={<Signup />} />
                  <Route path="forgot-password" element={<ForgotPassword />} />
                  <Route path="*" element={<NotFound />} />
                </Route>
              </Routes>
            </WishlistProvider>
          </CartProvider>
        </LookupProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
