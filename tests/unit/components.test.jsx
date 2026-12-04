import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, renderHook, act, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('../../src/api/axios', () => ({
  default: { post: vi.fn(), get: vi.fn() },
  API_URL: 'http://test/api/v1',
}));

import api from '../../src/api/axios';
import CartDrawer from '../../src/components/CartDrawer';
import LoginModal from '../../src/components/LoginModal';
import PayModal from '../../src/components/PayModal';
import { useToast } from '../../src/hooks/useToast';

const item = (over = {}) => ({ id: 1, name: 'Jean Wide Leg', price: '$99.000', img: '/a.jpg', qty: 2, ...over });

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(window, 'alert').mockImplementation(() => {});
});

describe('Nivel 1: Unitarias - CartDrawer', () => {
  test('UT-13: carrito vacío muestra el aviso', () => {
    render(<CartDrawer cart={[]} open onClose={() => {}} />);
    expect(screen.getByText('Tu carrito está vacío')).toBeInTheDocument();
  });

  test('UT-14: calcula el total con cantidades', () => {
    render(<CartDrawer cart={[item(), item({ id: 2, name: 'Camiseta', price: '$95.000', qty: 1 })]} open onClose={() => {}} />);
    // 99.000 x 2 + 95.000 = 293.000
    expect(screen.getByText('$293.000')).toBeInTheDocument();
  });

  test('UT-15: los botones + − y eliminar avisan con el id correcto', async () => {
    const onQty = vi.fn();
    const onRemove = vi.fn();
    const { container } = render(<CartDrawer cart={[item({ id: 7 })]} open onClose={() => {}} onQty={onQty} onRemove={onRemove} />);
    const user = userEvent.setup();

    await user.click(screen.getByText('+'));
    await user.click(screen.getByText('−'));
    await user.click(container.querySelector('.cit-del'));

    expect(onQty).toHaveBeenNthCalledWith(1, 7, 1);
    expect(onQty).toHaveBeenNthCalledWith(2, 7, -1);
    expect(onRemove).toHaveBeenCalledWith(7);
  });
});

describe('Nivel 1: Unitarias - LoginModal', () => {
  test('UT-16: no llama al backend con un correo inválido', async () => {
    render(<LoginModal open onClose={() => {}} onLogin={() => {}} />);
    const user = userEvent.setup();

    await user.type(screen.getByPlaceholderText('tu@correo.com'), 'no-es-correo');
    await user.type(screen.getByPlaceholderText('••••••••'), 'Password123');
    await user.click(screen.getByRole('button', { name: /Ingresar/ }));

    expect(api.post).not.toHaveBeenCalled();
    expect(screen.getByText('Correo inválido')).toBeInTheDocument();
  });

  test('UT-17: login correcto envía user_user/user_password y toma el rol de user.role', async () => {
    api.post.mockResolvedValue({ data: { ok: true, user: { id: 'abc', email: 'admin@tienda.com', role: 1 } } });
    const onLogin = vi.fn();
    const onClose = vi.fn();
    render(<LoginModal open onClose={onClose} onLogin={onLogin} />);
    const user = userEvent.setup();

    await user.type(screen.getByPlaceholderText('tu@correo.com'), 'admin@tienda.com');
    await user.type(screen.getByPlaceholderText('••••••••'), 'Password123');
    await user.click(screen.getByRole('button', { name: /Ingresar/ }));

    await waitFor(() => expect(onLogin).toHaveBeenCalled());
    expect(api.post).toHaveBeenCalledWith('/user/login', { user_user: 'admin@tienda.com', user_password: 'Password123' });
    expect(onLogin).toHaveBeenCalledWith(expect.objectContaining({ id: 'abc', email: 'admin@tienda.com', role_fk: 1 }));
    expect(onClose).toHaveBeenCalled();
  });

  test('UT-18: nunca escribe la contraseña en la consola', async () => {
    api.post.mockResolvedValue({ data: { user: { id: 'x', role: 2 } } });
    const spies = ['log', 'error', 'info', 'warn'].map(m => vi.spyOn(console, m).mockImplementation(() => {}));
    render(<LoginModal open onClose={() => {}} onLogin={() => {}} />);
    const user = userEvent.setup();

    await user.type(screen.getByPlaceholderText('tu@correo.com'), 'cliente@tienda.com');
    await user.type(screen.getByPlaceholderText('••••••••'), 'SecretoSuper99');
    await user.click(screen.getByRole('button', { name: /Ingresar/ }));
    await waitFor(() => expect(api.post).toHaveBeenCalled());

    const salida = JSON.stringify(spies.flatMap(s => s.mock.calls));
    expect(salida).not.toContain('SecretoSuper99');
  });

  test('UT-19: credenciales incorrectas muestran el mensaje del backend y no inician sesión', async () => {
    api.post.mockRejectedValue({ response: { status: 401, data: { message: 'Correo o contraseña incorrectos' } } });
    const onLogin = vi.fn();
    render(<LoginModal open onClose={() => {}} onLogin={onLogin} />);
    const user = userEvent.setup();

    await user.type(screen.getByPlaceholderText('tu@correo.com'), 'cliente@tienda.com');
    await user.type(screen.getByPlaceholderText('••••••••'), 'mala');
    await user.click(screen.getByRole('button', { name: /Ingresar/ }));

    await waitFor(() => expect(window.alert).toHaveBeenCalledWith('Correo o contraseña incorrectos'));
    expect(onLogin).not.toHaveBeenCalled();
  });

  test('UT-20: sin conexión con el servidor avisa que no hay conexión (no "contraseña incorrecta")', async () => {
    api.post.mockRejectedValue(new Error('Network Error'));
    render(<LoginModal open onClose={() => {}} onLogin={() => {}} />);
    const user = userEvent.setup();

    await user.type(screen.getByPlaceholderText('tu@correo.com'), 'cliente@tienda.com');
    await user.type(screen.getByPlaceholderText('••••••••'), 'Password123');
    await user.click(screen.getByRole('button', { name: /Ingresar/ }));

    await waitFor(() => expect(window.alert).toHaveBeenCalled());
    expect(window.alert.mock.calls[0][0]).toMatch(/No se pudo conectar/);
  });

  test('UT-21: el registro exige 7 caracteres (igual que el backend)', async () => {
    render(<LoginModal open onClose={() => {}} onLogin={() => {}} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Registrarse' }));

    await user.type(screen.getByPlaceholderText('Tu nombre'), 'Ana');
    await user.type(screen.getByPlaceholderText('Tu apellido'), 'Pérez');
    await user.type(screen.getByPlaceholderText('tu@correo.com'), 'ana.perez@tienda.com');
    await user.type(screen.getByPlaceholderText('Mínimo 7 caracteres'), '123456');
    await user.click(screen.getByRole('button', { name: /Crear cuenta/ }));

    expect(api.post).not.toHaveBeenCalled();
  });

  test('UT-22: tras registrarse hace login para tener sesión real en el backend', async () => {
    api.post
      .mockResolvedValueOnce({ data: { ok: true } })
      .mockResolvedValueOnce({ data: { user: { id: 'n1', role: 2 } } });
    const onLogin = vi.fn();
    render(<LoginModal open onClose={() => {}} onLogin={onLogin} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Registrarse' }));

    await user.type(screen.getByPlaceholderText('Tu nombre'), 'Ana');
    await user.type(screen.getByPlaceholderText('Tu apellido'), 'Pérez');
    await user.type(screen.getByPlaceholderText('tu@correo.com'), 'ana.perez@tienda.com');
    await user.type(screen.getByPlaceholderText('Mínimo 7 caracteres'), 'Password123');
    await user.click(screen.getByRole('button', { name: /Crear cuenta/ }));

    await waitFor(() => expect(onLogin).toHaveBeenCalled());
    expect(api.post.mock.calls.map(c => c[0])).toEqual(['/user', '/user/login']);
    expect(onLogin).toHaveBeenCalledWith(expect.objectContaining({ name: 'Ana Pérez', id: 'n1', role_fk: 2 }));
  });

  test('UT-23: si el correo ya existe muestra el error y no inicia sesión', async () => {
    api.post.mockRejectedValue({ response: { status: 409, data: { message: 'El usuario ya existe' } } });
    const onLogin = vi.fn();
    render(<LoginModal open onClose={() => {}} onLogin={onLogin} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Registrarse' }));

    await user.type(screen.getByPlaceholderText('Tu nombre'), 'Ana');
    await user.type(screen.getByPlaceholderText('Tu apellido'), 'Pérez');
    await user.type(screen.getByPlaceholderText('tu@correo.com'), 'ana.perez@tienda.com');
    await user.type(screen.getByPlaceholderText('Mínimo 7 caracteres'), 'Password123');
    await user.click(screen.getByRole('button', { name: /Crear cuenta/ }));

    await waitFor(() => expect(window.alert).toHaveBeenCalledWith('El usuario ya existe'));
    expect(onLogin).not.toHaveBeenCalled();
  });
});

describe('Nivel 1: Unitarias - PayModal', () => {
  const cart = [item()];

  test('UT-24: genera la factura y la guarda en bizzusOrders', async () => {
    const onOrderCreated = vi.fn();
    render(<PayModal open onClose={() => {}} cart={cart} user={{ name: 'Ana', email: 'ana@t.com' }} onOrderCreated={onOrderCreated} />);
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: /Iniciar compra/ }));

    const orders = JSON.parse(localStorage.getItem('bizzusOrders'));
    expect(orders).toHaveLength(1);
    expect(orders[0]).toMatchObject({ email: 'ana@t.com', total: 198000, status: 'Pendiente de pago' });
    expect(onOrderCreated).toHaveBeenCalled();
    expect(screen.getByText('Selecciona el método de pago')).toBeInTheDocument();
  });

  test('UT-25: al cerrar y volver a abrir empieza de cero (no muestra la factura anterior)', async () => {
    const props = { onClose: () => {}, cart, user: { name: 'Ana', email: 'ana@t.com' } };
    const { rerender } = render(<PayModal open {...props} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Iniciar compra/ }));
    expect(screen.getByText('Selecciona el método de pago')).toBeInTheDocument();

    rerender(<PayModal open={false} {...props} />);
    rerender(<PayModal open {...props} />);

    expect(screen.getByText('Factura de compra')).toBeInTheDocument();
    expect(screen.queryByText('Selecciona el método de pago')).not.toBeInTheDocument();
  });
});

describe('Nivel 1: Unitarias - useToast', () => {
  test('UT-26: avisos creados al mismo tiempo tienen ids distintos', () => {
    // Reloj congelado: dos avisos en el mismo milisegundo
    vi.spyOn(Date, 'now').mockReturnValue(1_700_000_000_000);
    const { result } = renderHook(() => useToast());
    act(() => {
      result.current.toast('uno', 'ok');
      result.current.toast('dos', 'ok');
    });
    const ids = result.current.toasts.map(t => t.id);
    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
    vi.restoreAllMocks();
  });
});
