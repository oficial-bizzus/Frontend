
import { useState, useEffect, useCallback } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation
} from 'react-router-dom';

import api from './api/axios';
import './index.css';

// Layout
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import LoginModal from './components/LoginModal';
import PayModal from './components/PayModal';
import Toasts from './components/Toasts';
import LoginRequiredModal from './components/LoginRequiredModal';

import { useToast } from './hooks/useToast';

// Pages
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import CategoriesPage from './pages/CategoriesPage';
import CategoryPage from './pages/CategoryPage';
import ProductDetailPage from './pages/ProductDetailPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import ProfilePage from './pages/ProfilePage';
import InventoryPage from './pages/InventoryPage';
import NotFoundPage from './pages/NotFoundPage';
import ReportsPage from './pages/ReportsPage';

import { isAdmin } from './data/admin';

// Scroll to top on route change
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

// Scroll reveal on route change
function ScrollReveal() {
  const { pathname } = useLocation();

  useEffect(() => {
    let obs;

    const timer = setTimeout(() => {
      obs = new IntersectionObserver(
        entries => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              entry.target.classList.add('in');
            }
          });
        },
        { threshold: 0.1 }
      );

      document.querySelectorAll('.rv').forEach(el => {
        obs.observe(el);
      });
    }, 50);

    return () => {
      clearTimeout(timer);
      obs?.disconnect();
    };
  }, [pathname]);

  return null;
}

function AppInner() {
  // El carrito se mantiene en memoria.
  // No se utiliza localStorage para evitar almacenar datos
  // manipulables desde el navegador.
  const [cart, setCart] = useState([]);

  // El usuario se mantiene en el estado de React.
  // La sesión debe validarse mediante el backend.
  const [user, setUser] = useState(null);

  const [cartOpen, setCartOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginRequiredOpen, setLoginRequiredOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [bttVisible, setBttVisible] = useState(false);

  const { toasts, toast } = useToast();

  // Control del botón para volver arriba
  useEffect(() => {
    const onScroll = () => {
      setBttVisible(window.scrollY > 480);
    };

    window.addEventListener('scroll', onScroll);

    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Agregar producto al carrito
  const addToCart = useCallback((p) => {
    if (!user) {
      setLoginRequiredOpen(true);
      return;
    }

    setCart(prev => {
      const existingProduct = prev.find(
        item => item.id === p.id
      );

      if (existingProduct) {
        return prev.map(item =>
          item.id === p.id
            ? { ...item, qty: item.qty + 1 }
            : item
        );
      }

      return [...prev, { ...p, qty: 1 }];
    });

    setCartOpen(true);

    toast(`"${p.name}" añadido al carrito`, 'ok');
  }, [toast, user]);

  // Cambiar cantidad de productos
  const qtyChange = useCallback((id, d) => {
    setCart(prev =>
      prev
        .map(item =>
          item.id === id
            ? { ...item, qty: item.qty + d }
            : item
        )
        .filter(item => item.qty > 0)
    );
  }, []);

  // Eliminar producto
  const removeItem = useCallback((id) => {
    setCart(prev =>
      prev.filter(item => item.id !== id)
    );

    toast('Producto eliminado', 'info');
  }, [toast]);

  // Inicio de sesión
  const handleLogin = useCallback((u) => {
    setUser(u);

    toast(`¡Bienvenido/a, ${u.name}! 👋`, 'ok');
  }, [toast]);

  // Cierre de sesión
  const handleLogout = useCallback(async () => {
    try {
      // El backend se encarga de eliminar la cookie httpOnly.
      await api.post('/user/logout');
    } catch (error) {
      console.error(
        'Error al cerrar sesión en el servidor:',
        error
      );
    }

    setUser(null);
    setCart([]);

    toast('Sesión cerrada correctamente', 'info');
  }, [toast]);

  // Validar carrito antes de continuar al pago
  const handleCheckout = useCallback(() => {
    if (!cart.length) {
      toast('Tu carrito está vacío', 'err');
      return;
    }

    setCartOpen(false);
    setPayOpen(true);
  }, [cart, toast]);

  // Cantidad total de productos
  const cartCount = cart.reduce(
    (total, item) => total + item.qty,
    0
  );

  // Verificar permisos de administrador
  const admin = isAdmin(user);

  return (
    <>
      <ScrollToTop />
      <ScrollReveal />

      <Navbar
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        onOpenLogin={() => setLoginOpen(true)}
        user={user}
        onLogout={handleLogout}
        isAdmin={admin}
      />

      <main>
        <Routes>
          <Route
            path="/"
            element={<HomePage />}
          />

          <Route
            path="/productos"
            element={<ProductsPage onAdd={addToCart} />}
          />

          <Route
            path="/categorias"
            element={<CategoriesPage />}
          />

          <Route
            path="/categorias/:cat"
            element={<CategoryPage onAdd={addToCart} />}
          />

          <Route
            path="/producto/:id"
            element={<ProductDetailPage onAdd={addToCart} />}
          />

          <Route
            path="/nosotros"
            element={<AboutPage />}
          />

          <Route
            path="/contacto"
            element={<ContactPage toast={toast} />}
          />

          <Route
            path="/perfil"
            element={<ProfilePage
              user={user}
              onLogout={handleLogout}
            />}
          />

          <Route
            path="/admin/inventario"
            element={<InventoryPage
              user={admin ? user : null}
              toast={toast}
            />}
          />

          <Route
            path="/admin/reportes"
            element={<ReportsPage
              user={admin ? user : null}
            />}
          />

          <Route
            path="*"
            element={<NotFoundPage />}
          />
        </Routes>
      </main>

      <Footer />

      <CartDrawer
        cart={cart}
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onQty={qtyChange}
        onRemove={removeItem}
        onCheckout={handleCheckout}
      />

      <LoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onLogin={handleLogin}
      />

      <LoginRequiredModal
        open={loginRequiredOpen}
        onClose={() => setLoginRequiredOpen(false)}
        onLogin={() => {
          setLoginRequiredOpen(false);
          setLoginOpen(true);
        }}
        onRegister={() => {
          setLoginRequiredOpen(false);
          setLoginOpen(true);
        }}
      />

      <PayModal
        open={payOpen}
        onClose={() => setPayOpen(false)}
        cart={cart}
        user={user}
        onOrderCreated={() => {
          setCart([]);
          toast('Factura generada correctamente', 'ok');
        }}
      />

      <Toasts toasts={toasts} />

      <button
        id="btt"
        className={bttVisible ? 'vis' : ''}
        onClick={() => {
          window.scrollTo({
            top: 0,
            behavior: 'smooth'
          });
        }}
      >
        <i className="fas fa-arrow-up"></i>
      </button>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppInner />
    </BrowserRouter>
  );
}
