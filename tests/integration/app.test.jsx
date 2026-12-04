import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('../../src/api/axios', () => ({
  default: { post: vi.fn(), get: vi.fn() },
  API_URL: 'http://test/api/v1',
}));

import api from '../../src/api/axios';
import App from '../../src/App';

const irA = (ruta) => window.history.pushState({}, '', ruta);

const sesion = (over = {}) =>
  localStorage.setItem('bizzusUser', JSON.stringify({ name: 'Ana', email: 'ana@tienda.com', role_fk: 2, ...over }));

beforeEach(() => {
  vi.clearAllMocks();
  api.post.mockResolvedValue({ data: { ok: true } });
  vi.spyOn(window, 'alert').mockImplementation(() => {});
  irA('/');
});

describe('Nivel 2: Integración - navegación y catálogo', () => {
  test('IT-01: la página de inicio carga con la marca', () => {
    render(<App />);
    expect(screen.getAllByText(/OFICIAL BIZZUS/i).length).toBeGreaterThan(0);
  });

  test('IT-02: /productos lista el catálogo y filtra por categoría', async () => {
    irA('/productos');
    render(<App />);
    const user = userEvent.setup();

    expect(screen.getByText('Jean Wide Leg')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Hombre' }));

    expect(screen.queryByText('Jean Wide Leg')).not.toBeInTheDocument();
    expect(screen.getByText('Camiseta Esencial')).toBeInTheDocument();
  });

  test('IT-03: la búsqueda ?q= filtra por nombre', () => {
    irA('/productos?q=vestido');
    render(<App />);
    expect(screen.getByText('Vestido Elegante')).toBeInTheDocument();
    expect(screen.queryByText('Jean Wide Leg')).not.toBeInTheDocument();
  });

  test('IT-04: una ruta inexistente muestra la página 404', () => {
    irA('/ruta-que-no-existe');
    render(<App />);
    expect(screen.getByText(/esta página decidió tomarse el suyo/i)).toBeInTheDocument();
  });

  test('IT-05: una categoría creada desde el panel se puede abrir', () => {
    localStorage.setItem('bizzus_categories', JSON.stringify(['mujer', 'hombre', 'juvenil', 'niños', 'accesorios']));
    irA('/categorias/accesorios');
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Accesorios' })).toBeInTheDocument();
    expect(screen.queryByText('Categoría no encontrada')).not.toBeInTheDocument();
  });

  test('IT-06: una categoría que no existe muestra "no encontrada"', () => {
    irA('/categorias/inventada');
    render(<App />);
    expect(screen.getByText('Categoría no encontrada')).toBeInTheDocument();
  });

  test('IT-07: el detalle de un producto inexistente muestra "no encontrado"', () => {
    irA('/producto/99999');
    render(<App />);
    expect(screen.getByText('Producto no encontrado')).toBeInTheDocument();
  });
});

describe('Nivel 2: Integración - sesión y carrito', () => {
  test('IT-08: sin sesión, "Añadir al carrito" pide iniciar sesión', async () => {
    irA('/productos');
    render(<App />);
    const user = userEvent.setup();

    await user.click(screen.getAllByText('Añadir al carrito')[0]);

    expect(screen.getByText('Para agregar productos al carrito debes iniciar sesión.')).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('bizzusCart'))).toEqual([]);
  });

  test('IT-09: con sesión, añadir dos veces suma la cantidad en el carrito', async () => {
    sesion();
    irA('/productos');
    render(<App />);
    const user = userEvent.setup();

    const botones = screen.getAllByText('Añadir al carrito');
    await user.click(botones[0]);
    await user.click(botones[0]);

    const cart = JSON.parse(localStorage.getItem('bizzusCart'));
    expect(cart).toHaveLength(1);
    expect(cart[0]).toMatchObject({ id: 1, qty: 2 });
  });

  test('IT-10: iniciar sesión desde la barra deja al usuario autenticado', async () => {
    api.post.mockResolvedValue({ data: { user: { id: 'u1', role: 2 } } });
    render(<App />);
    const user = userEvent.setup();

    await user.click(screen.getByTitle('Iniciar sesión'));
    await user.type(screen.getByPlaceholderText('tu@correo.com'), 'ana@tienda.com');
    await user.type(screen.getByPlaceholderText('••••••••'), 'Password123');
    await user.click(screen.getByRole('button', { name: /Ingresar/ }));

    await waitFor(() => expect(localStorage.getItem('bizzusUser')).not.toBeNull());
    expect(JSON.parse(localStorage.getItem('bizzusUser'))).toMatchObject({ email: 'ana@tienda.com', id: 'u1', role_fk: 2 });
  });

  test('IT-11: cerrar sesión avisa al backend y borra la sesión local', async () => {
    sesion();
    irA('/perfil');
    render(<App />);
    const user = userEvent.setup();

    await user.click(within(screen.getByRole('main')).getByRole('button', { name: /Cerrar sesión/ }));

    await waitFor(() => expect(localStorage.getItem('bizzusUser')).toBeNull());
    expect(api.post).toHaveBeenCalledWith('/user/logout');
  });

  test('IT-12: el carrito guardado se restaura al recargar', () => {
    sesion();
    localStorage.setItem('bizzusCart', JSON.stringify([{ id: 2, name: 'Jean Wide Leg', price: '$99.000', img: '/a.jpg', qty: 3 }]));
    render(<App />);
    // el contador del carrito en la barra (3 unidades de un mismo producto)
    expect(document.querySelector('header')).toHaveTextContent('3');
    expect(within(document.querySelector('.cart-dr')).getByText('Jean Wide Leg')).toBeInTheDocument();
  });
});

describe('Nivel 2: Integración - compra completa', () => {
  test('IT-13: comprar genera la factura, vacía el carrito y la siguiente compra empieza limpia', async () => {
    sesion();
    irA('/productos');
    render(<App />);
    const user = userEvent.setup();

    // 1. agregar al carrito y pagar
    await user.click(screen.getAllByText('Añadir al carrito')[0]);
    await user.click(screen.getByRole('button', { name: 'Proceder al pago' }));
    await user.click(screen.getByRole('button', { name: /Iniciar compra/ }));

    // 2. se muestra la factura y el pedido queda registrado
    expect(screen.getByText('Selecciona el método de pago')).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('bizzusOrders'))).toHaveLength(1);

    // 3. el carrito quedó vacío
    expect(JSON.parse(localStorage.getItem('bizzusCart'))).toEqual([]);

    // 4. cerrar la factura y hacer otra compra: no debe reaparecer la factura anterior
    await user.click(document.querySelector('.mmask .mx'));
    await user.click(screen.getAllByText('Añadir al carrito')[1]);
    await user.click(screen.getByRole('button', { name: 'Proceder al pago' }));

    expect(screen.getByText('Factura de compra')).toBeInTheDocument();
    expect(screen.queryByText('Selecciona el método de pago')).not.toBeInTheDocument();
  });

  test('IT-14: no se puede pagar con el carrito vacío', async () => {
    sesion();
    render(<App />);
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: 'Proceder al pago' }));

    expect(screen.getByText('Tu carrito está vacío', { selector: '.toast' })).toBeInTheDocument();
    expect(screen.queryByText('Factura de compra')).not.toBeInTheDocument();
  });
});

describe('Nivel 2: Integración - permisos y panel de administrador', () => {
  test('IT-15: un cliente no puede ver el inventario', () => {
    sesion({ role_fk: 2 });
    irA('/admin/inventario');
    render(<App />);
    expect(screen.getByText('Acceso restringido')).toBeInTheDocument();
  });

  test('IT-16: sin sesión tampoco puede ver el inventario ni los reportes', () => {
    irA('/admin/reportes');
    render(<App />);
    expect(screen.getByText('Acceso restringido')).toBeInTheDocument();
  });

  test('IT-17: un administrador (rol 1) ve el inventario con los 32 productos base', () => {
    sesion({ name: 'Admin', email: 'admin@tienda.com', role_fk: 1 });
    irA('/admin/inventario');
    render(<App />);
    expect(screen.getByText('Inventario de prendas')).toBeInTheDocument();
    expect(screen.getByText(/32 registros/)).toBeInTheDocument();
  });

  test('IT-18: el administrador puede registrar una prenda y aparece en el catálogo', async () => {
    sesion({ name: 'Admin', email: 'admin@tienda.com', role_fk: 1 });
    irA('/admin/inventario');
    render(<App />);
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: /Nueva prenda/ }));
    const form = document.querySelector('.mbox');
    await user.type(within(form).getByPlaceholderText('Ej: Vestido Lino Crema'), 'Vestido Lino Crema');
    await user.type(within(form).getByPlaceholderText('99000'), '120000');
    await user.type(within(form).getByPlaceholderText('20'), '8');
    await user.type(within(form).getByPlaceholderText('/images/vestido.jpg o https://...'), '/images/lino.jpg');
    await user.click(within(form).getByRole('button', { name: 'Guardar prenda' }));

    expect(screen.getByText(/33 registros/)).toBeInTheDocument();
    expect(loadNames()).toContain('Vestido Lino Crema');
  });

  test('IT-19: el formulario de prenda valida los campos obligatorios', async () => {
    sesion({ name: 'Admin', email: 'admin@tienda.com', role_fk: 1 });
    irA('/admin/inventario');
    render(<App />);
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: /Nueva prenda/ }));
    await user.click(screen.getByRole('button', { name: 'Guardar prenda' }));

    expect(screen.getByText(/33 registros|32 registros/)).toBeInTheDocument();
    expect(screen.getByText('Registrar nueva prenda')).toBeInTheDocument();
  });

  test('IT-20: los reportes muestran el valor del inventario y los pedidos registrados', () => {
    sesion({ name: 'Admin', email: 'admin@tienda.com', role_fk: 1 });
    localStorage.setItem('bizzusOrders', JSON.stringify([
      { number: 'BIZ-00000001', customer: 'Ana', email: 'ana@tienda.com', total: 198000 },
    ]));
    irA('/admin/reportes');
    render(<App />);

    expect(screen.getByText('Reportes de la tienda')).toBeInTheDocument();
    expect(screen.getByText('BIZ-00000001')).toBeInTheDocument();
    expect(screen.getAllByText('$198.000').length).toBeGreaterThan(0);
  });
});

describe('Nivel 2: Integración - perfil', () => {
  test('IT-21: el perfil cuenta solo los pedidos del usuario (sin datos inventados)', () => {
    sesion();
    localStorage.setItem('bizzusOrders', JSON.stringify([
      { number: 'A', email: 'ana@tienda.com', total: 1 },
      { number: 'B', email: 'otra@tienda.com', total: 1 },
    ]));
    irA('/perfil');
    render(<App />);

    const main = within(screen.getByRole('main'));
    const tarjeta = main.getByText('Mis pedidos').closest('div').parentElement;
    expect(within(tarjeta).getByText('1')).toBeInTheDocument();
    expect(within(tarjeta).getByText('Pedido registrado')).toBeInTheDocument();
    expect(screen.queryByText('310 123 4567')).not.toBeInTheDocument();
  });

  test('IT-22: sin sesión el perfil pide iniciar sesión', () => {
    irA('/perfil');
    render(<App />);
    expect(screen.getByText('Debes iniciar sesión para ver tu perfil.')).toBeInTheDocument();
  });
});

function loadNames() {
  return JSON.parse(localStorage.getItem('bizzus_inventory_products')).map(p => p.name);
}
