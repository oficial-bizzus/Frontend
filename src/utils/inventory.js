
import { PRODS } from '../data/products';

const STORAGE_KEY = 'bizzus_inventory_products';
const LEGACY_KEY = 'products';

// Validar que un producto tenga una estructura básica permitida.
function isValidProduct(product) {
  return (
    product !== null &&
    typeof product === 'object' &&
    !Array.isArray(product) &&
    Number.isFinite(product.id) &&
    typeof product.name === 'string' &&
    typeof product.cat === 'string' &&
    typeof product.price === 'string' &&
    typeof product.custom === 'boolean'
  );
}

// Validar los datos recibidos desde formularios.
function isValidProductData(data) {
  return (
    data !== null &&
    typeof data === 'object' &&
    !Array.isArray(data) &&
    typeof data.name === 'string' &&
    data.name.trim().length > 0 &&
    typeof data.cat === 'string' &&
    typeof data.price === 'string'
  );
}

// Obtener únicamente los productos que pertenecen al inventario.
function validateProductList(products) {
  if (!Array.isArray(products)) {
    return [];
  }

  return products.filter(
    product => isValidProduct(product) && product.custom === true
  );
}

function migrateLegacyIfNeeded() {
  try {
    const already = localStorage.getItem(STORAGE_KEY);

    if (already !== null) return;

    const legacyRaw = localStorage.getItem(LEGACY_KEY);

    if (!legacyRaw) {
      localStorage.setItem(STORAGE_KEY, '[]');
      return;
    }

    const legacy = JSON.parse(legacyRaw);

    if (!Array.isArray(legacy)) {
      localStorage.setItem(STORAGE_KEY, '[]');
      return;
    }

    const migrated = legacy
      .filter(p =>
        p !== null &&
        typeof p === 'object' &&
        !Array.isArray(p)
      )
      .map((p, i) => ({
        id: Date.now() + i,
        name: typeof p.name === 'string' && p.name.trim()
          ? p.name.trim()
          : 'Prenda sin nombre',
        cat: typeof p.category === 'string'
          ? p.category
          : 'mujer',
        price: formatCOP(
          Number(String(p.price ?? '').replace(/\D/g, '')) || 0
        ),
        img: typeof p.image === 'string' ? p.image : '',
        tag: typeof p.tag === 'string'
          ? p.tag.toLowerCase()
          : '',
        s: 5,
        stock: 10,
        color: '',
        material: '',
        description: '',
        custom: true,
      }));

    saveCustomProducts(migrated);

  } catch {
    localStorage.setItem(STORAGE_KEY, '[]');
  }
}

export function formatCOP(n) {
  return '$' + new Intl.NumberFormat('es-CO').format(
    Number(n) || 0
  );
}

export function parseCOP(price) {
  return Number(String(price).replace(/\D/g, '')) || 0;
}

export function loadCustomProducts() {
  migrateLegacyIfNeeded();

  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) return [];

    return validateProductList(JSON.parse(stored));

  } catch {
    return [];
  }
}

function saveCustomProducts(list) {
  const safeList = validateProductList(list);

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(safeList)
  );

  window.dispatchEvent(
    new CustomEvent('bizzus-products-updated')
  );
}

// Catálogo completo = productos base + productos personalizados.
export function getAllProducts() {
  return [...PRODS, ...loadCustomProducts()];
}

export function addProduct(data) {
  if (!isValidProductData(data)) {
    throw new TypeError('Los datos del producto no son válidos');
  }

  const list = loadCustomProducts();

  const newProduct = {
    ...data,
    id: Date.now(),
    custom: true,
  };

  const updated = [...list, newProduct];

  saveCustomProducts(updated);

  return updated;
}

export function updateProduct(id, data) {
  if (!Number.isFinite(id) || !isValidProductData(data)) {
    throw new TypeError('Los datos para actualizar el producto no son válidos');
  }

  const list = loadCustomProducts();

  const updated = list.map(product =>
    product.id === id
      ? { ...product, ...data, id: product.id, custom: true }
      : product
  );

  saveCustomProducts(updated);

  return updated;
}

export function deleteProduct(id) {
  if (!Number.isFinite(id)) {
    throw new TypeError('El identificador del producto no es válido');
  }

  const list = loadCustomProducts();

  const updated = list.filter(product => product.id !== id);

  saveCustomProducts(updated);

  return updated;
}
