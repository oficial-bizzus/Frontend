import { describe, test, expect } from 'vitest';
import { isAdmin } from '../../src/data/admin';
import { PRODS, sizesFor } from '../../src/data/products';
import {
  formatCOP, parseCOP, getAllProducts, loadCustomProducts,
  addProduct, updateProduct, deleteProduct,
} from '../../src/utils/inventory';
import { getCategories, addCategory } from '../../src/utils/categories';
import { setCookie, getCookie, eraseCookie } from '../../src/utils/cookies';

describe('Nivel 1: Unitarias - isAdmin', () => {
  test('UT-01: sin usuario no es administrador', () => {
    expect(isAdmin(null)).toBe(false);
  });

  test('UT-02: rol 1 es administrador y rol 2 no', () => {
    expect(isAdmin({ email: 'a@b.com', role_fk: 1 })).toBe(true);
    expect(isAdmin({ email: 'a@b.com', role_fk: 2 })).toBe(false);
  });

  test('UT-03: el correo del admin del prototipo también cuenta (sin distinguir mayúsculas)', () => {
    expect(isAdmin({ email: 'Admin@Bizzus.com', role_fk: null })).toBe(true);
  });
});

describe('Nivel 1: Unitarias - catálogo e inventario', () => {
  test('UT-04: el catálogo base tiene 32 prendas con ids únicos', () => {
    expect(PRODS).toHaveLength(32);
    expect(new Set(PRODS.map(p => p.id)).size).toBe(32);
  });

  test('UT-05: las tallas de niños son por edad y las demás por letra', () => {
    expect(sizesFor('niños')).toEqual(['2-3a', '4-5a', '6-7a', '8-9a', '10-11a']);
    expect(sizesFor('mujer')).toEqual(['S', 'M', 'L', 'XL']);
  });

  test('UT-06: formatCOP y parseCOP son inversas', () => {
    expect(formatCOP(99000)).toBe('$99.000');
    expect(parseCOP('$99.000')).toBe(99000);
    expect(parseCOP('')).toBe(0);
    expect(formatCOP('abc')).toBe('$0');
  });

  test('UT-07: addProduct, updateProduct y deleteProduct modifican solo los productos del panel', () => {
    expect(loadCustomProducts()).toEqual([]);

    const [nuevo] = addProduct({ name: 'Vestido Prueba', cat: 'mujer', price: '$50.000', stock: 3, img: '/x.jpg', s: 5 });
    expect(nuevo.custom).toBe(true);
    expect(getAllProducts()).toHaveLength(33);

    updateProduct(nuevo.id, { stock: 9 });
    expect(loadCustomProducts()[0].stock).toBe(9);

    deleteProduct(nuevo.id);
    expect(getAllProducts()).toHaveLength(32);
  });

  test('UT-08: migra el formato antiguo de productos guardados', () => {
    localStorage.setItem('products', JSON.stringify([
      { name: 'Antigua', category: 'hombre', price: '$80.000', image: '/a.jpg', tag: 'NEW' },
    ]));
    const [p] = loadCustomProducts();
    expect(p).toMatchObject({ name: 'Antigua', cat: 'hombre', price: '$80.000', tag: 'new', custom: true });
  });

  test('UT-09: addProduct avisa al resto de la app con un evento', () => {
    let avisos = 0;
    const handler = () => avisos++;
    window.addEventListener('bizzus-products-updated', handler);
    addProduct({ name: 'X', cat: 'mujer', price: '$1.000', stock: 1, img: '/x.jpg' });
    window.removeEventListener('bizzus-products-updated', handler);
    expect(avisos).toBe(1);
  });
});

describe('Nivel 1: Unitarias - categorías', () => {
  test('UT-10: hay 4 categorías por defecto', () => {
    expect(getCategories()).toEqual(['mujer', 'hombre', 'juvenil', 'niños']);
  });

  test('UT-11: addCategory normaliza, guarda y rechaza duplicadas o vacías', () => {
    expect(addCategory('  Accesorios ')).toContain('accesorios');
    expect(getCategories()).toContain('accesorios');
    expect(() => addCategory('ACCESORIOS')).toThrow('Esa categoría ya existe.');
    expect(() => addCategory('   ')).toThrow('La categoría es obligatoria.');
  });
});

describe('Nivel 1: Unitarias - cookies', () => {
  test('UT-12: setCookie, getCookie y eraseCookie', () => {
    setCookie('tema', 'oscuro ñ');
    expect(getCookie('tema')).toBe('oscuro ñ');
    eraseCookie('tema');
    expect(getCookie('tema')).toBeNull();
  });
});
