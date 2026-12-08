
import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const NAV_LINKS = [
  { to: '/', label: 'Inicio' },
  { to: '/categorias', label: 'Categorías' },
  { to: '/productos', label: 'Productos' },
  { to: '/nosotros', label: 'Nosotros' },
  { to: '/contacto', label: 'Contacto' },
];

export default function Navbar({
  cartCount,
  onOpenCart,
  onOpenLogin,
  user,
  onLogout,
  isAdmin
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobOpen, setMobOpen] = useState(false);
  const [search, setSearch] = useState('');

  const navigate = useNavigate();
  const location = useLocation();

  // SCROLL
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 60);
    };

    window.addEventListener('scroll', onScroll);

    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // CERRAR MENÚ MÓVIL AL CAMBIAR DE RUTA
  useEffect(() => {
    setMobOpen(false);
  }, [location.pathname]);

  // BUSCAR PRODUCTOS
  const handleSearch = () => {
    const searchValue = search.trim();

    if (!searchValue) return;

    navigate(`/productos?q=${encodeURIComponent(searchValue)}`);
  };

  // LINK ACTIVO
  const isActive = (to) => {
    if (to === '/') {
      return location.pathname === '/';
    }

    return location.pathname.startsWith(to);
  };

  // CERRAR SESIÓN
  const handleLogout = () => {
    onLogout();
    setMobOpen(false);
  };

  return (
    <>
      {/* TOPBAR */}
      <div className="topbar">
        <em>Nueva colección disponible</em>
      </div>

      {/* NAVBAR */}
      <header
        id="nav"
        className={scrolled ? 'shadow' : ''}
      >
        <div className="nav-inner">

          {/* LOGO */}
          <Link className="logo" to="/">
            <div className="logo-mark">
              B
            </div>

            <div className="logo-name">
              OFICIAL BIZZUS
              <small>Moda Colombiana</small>
            </div>
          </Link>

          {/* LINKS */}
          <nav className="nav-links" aria-label="Navegación principal">
            {NAV_LINKS.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={isActive(to) ? 'active' : ''}
                aria-current={isActive(to) ? 'page' : undefined}
              >
                {label}
              </Link>
            ))}
          </nav>

          {/* BUSCADOR */}
          <div className="search-box">
            <input
              type="text"
              placeholder="Buscar en Oficial Bizzus"
              aria-label="Buscar productos"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSearch();
                }
              }}
            />

            <button
              type="button"
              onClick={handleSearch}
              aria-label="Buscar"
            >
              <i className="fas fa-search" aria-hidden="true"></i>
            </button>
          </div>

          {/* ACCIONES */}
          <div className="nav-actions">

            {!user ? (
              /* NO HAY USUARIO */
              <button
                type="button"
                className="nb"
                onClick={onOpenLogin}
                title="Iniciar sesión"
                aria-label="Iniciar sesión"
              >
                <i className="fas fa-user" aria-hidden="true"></i>
              </button>
            ) : (
              /* USUARIO LOGUEADO */
              <div className="upill">

                <div className="uav">
                  {user.name?.charAt(0).toUpperCase()}
                </div>

                <span>
                  {user.name}
                </span>

                <i
                  className="fas fa-chevron-down"
                  style={{
                    fontSize: '0.55rem',
                    color: 'var(--mist)'
                  }}
                  aria-hidden="true"
                ></i>

                {/* MENÚ DEL USUARIO */}
                <div className="udrop">

                  {/* MI PERFIL */}
                  <Link to="/perfil">
                    <i
                      className="fas fa-user-circle"
                      style={{ color: 'var(--gold)' }}
                      aria-hidden="true"
                    ></i>
                    Mi perfil
                  </Link>

                  {/* MIS PEDIDOS */}
                  <Link to="/pedidos">
                    <i
                      className="fas fa-box-open"
                      style={{ color: 'var(--gold)' }}
                      aria-hidden="true"
                    ></i>
                    Mis pedidos
                  </Link>

                  {/* INVENTARIO */}
                  {isAdmin && (
                    <Link to="/admin/inventario">
                      <i
                        className="fas fa-boxes-stacked"
                        style={{ color: 'var(--gold)' }}
                        aria-hidden="true"
                      ></i>
                      Inventario
                    </Link>
                  )}

                  {/* REPORTES */}
                  {isAdmin && (
                    <Link to="/admin/reportes">
                      <i
                        className="fas fa-chart-line"
                        style={{ color: 'var(--gold)' }}
                        aria-hidden="true"
                      ></i>
                      Reportes
                    </Link>
                  )}

                  {/* SEPARADOR */}
                  <div className="sep"></div>

                  {/* CERRAR SESIÓN */}
                  <button
                    type="button"
                    className="lout-btn"
                    onClick={onLogout}
                  >
                    <i className="fas fa-sign-out-alt" aria-hidden="true"></i>
                    Cerrar sesión
                  </button>

                </div>
              </div>
            )}

            {/* CARRITO */}
            <button
              type="button"
              className="nb"
              onClick={onOpenCart}
              title="Carrito"
              aria-label={`Carrito, ${cartCount} productos`}
            >
              <i className="fas fa-shopping-bag" aria-hidden="true"></i>

              <span className="cbadge">
                {cartCount}
              </span>
            </button>

            {/* HAMBURGUESA */}
            <button
              type="button"
              className={`ham${mobOpen ? ' open' : ''}`}
              onClick={() => setMobOpen((prev) => !prev)}
              aria-label={mobOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={mobOpen}
              aria-controls="mobile-menu"
            >
              <span></span>
              <span></span>
              <span></span>
            </button>

          </div>
        </div>
      </header>

      {/* FONDO MENÚ MÓVIL */}
      <div
        className={`mob-bg${mobOpen ? ' open' : ''}`}
        onClick={() => setMobOpen(false)}
        aria-hidden="true"
      ></div>

      {/* MENÚ MÓVIL */}
      <nav
        id="mobile-menu"
        className={`mob-menu${mobOpen ? ' open' : ''}`}
        aria-label="Navegación móvil"
        aria-hidden={!mobOpen}
      >

        {NAV_LINKS.map(({ to, label }) => (
          <Link
            key={to}
            to={to}
            aria-current={isActive(to) ? 'page' : undefined}
          >
            {label}
          </Link>
        ))}

        {!user ? (
          <button
            type="button"
            className="ml"
            onClick={() => {
              onOpenLogin();
              setMobOpen(false);
            }}
          >
            Iniciar sesión
          </button>
        ) : (
          <>
            {/* MI PERFIL */}
            <Link
              to="/perfil"
              style={{ color: 'var(--gold)' }}
            >
              Mi perfil
            </Link>

            {/* MIS PEDIDOS */}
            <Link
              to="/pedidos"
              style={{ color: 'var(--gold)' }}
            >
              Mis pedidos
            </Link>

            {/* INVENTARIO */}
            {isAdmin && (
              <Link
                to="/admin/inventario"
                style={{ color: 'var(--gold)' }}
              >
                Inventario
              </Link>
            )}

            {/* REPORTES */}
            {isAdmin && (
              <Link
                to="/admin/reportes"
                style={{ color: 'var(--gold)' }}
              >
                Reportes
              </Link>
            )}

            {/* CERRAR SESIÓN */}
            <button
              type="button"
              className="ml"
              style={{ color: 'var(--rust)' }}
              onClick={handleLogout}
            >
              Cerrar sesión
            </button>
          </>
        )}

      </nav>
    </>
  );
}
