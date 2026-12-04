const STORAGE_KEY = 'bizzus_categories';
const DEFAULT_CATEGORIES = ['mujer', 'hombre', 'juvenil', 'niños'];

export function getCategories() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (Array.isArray(saved) && saved.length) return saved;
  } catch {}
  localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_CATEGORIES));
  return DEFAULT_CATEGORIES;
}

export function addCategory(name) {
  const clean = String(name || '').trim().toLowerCase();
  if (!clean) throw new Error('La categoría es obligatoria.');
  const categories = getCategories();
  if (categories.some(c => c.toLowerCase() === clean)) {
    throw new Error('Esa categoría ya existe.');
  }
  const updated = [...categories, clean];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
}
