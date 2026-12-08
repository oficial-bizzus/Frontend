
import { useMemo, useState } from 'react';
import {
  getAllProducts,
  addProduct,
  updateProduct,
  deleteProduct,
} from '../utils/inventory';
import InventoryForm from '../components/InventoryForm';
import { addCategory, getCategories } from '../utils/categories';

const PAGE_SIZE = 12;

export default function InventoryPage({ user, toast }) {
  const [refresh, setRefresh] = useState(0);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('todos');
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [categories, setCategories] = useState(() => getCategories());

  // Obtener productos y actualizar cuando cambie refresh.
  const products = useMemo(() => getAllProducts(), [refresh]);

  const withStock = useMemo(
    () => products.map((product) => ({
      ...product,
      stock: product.stock ?? 15,
    })),
    [products]
  );

  // Filtrar productos por categoría y búsqueda.
  const filtered = useMemo(() => {
    const search = q.trim().toLowerCase();

    return withStock.filter((product) => {
      const matchCat = cat === 'todos' || product.cat === cat;
      const matchQ = !search || product.name.toLowerCase().includes(search);

      return matchCat && matchQ;
    });
  }, [withStock, cat, q]);

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / PAGE_SIZE)
  );

  const safePage = Math.min(page, totalPages);

  const visible = useMemo(
    () => filtered.slice(
      (safePage - 1) * PAGE_SIZE,
      safePage * PAGE_SIZE
    ),
    [filtered, safePage]
  );

  // Estadísticas del inventario.
  const totalUnits = useMemo(
    () => withStock.reduce(
      (total, product) => total + Number(product.stock || 0),
      0
    ),
    [withStock]
  );

  const healthy = useMemo(
    () => withStock.filter((product) => product.stock > 10).length,
    [withStock]
  );

  const low = useMemo(
    () => withStock.filter((product) => product.stock <= 10).length,
    [withStock]
  );

  // Controles de búsqueda y categorías.
  const changeSearch = (value) => {
    setQ(value);
    setPage(1);
  };

  const changeCategory = (value) => {
    setCat(value);
    setPage(1);
  };

  // Abrir formulario para registrar.
  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };

  // Abrir formulario para editar.
  const openEdit = (product) => {
    setEditing(product);
    setFormOpen(true);
  };

  // Guardar o actualizar productos.
  const save = (data) => {
    if (editing?.custom) {
      updateProduct(editing.id, data);
      toast?.('Prenda actualizada correctamente', 'ok');
    } else if (editing && !editing.custom) {
      toast?.(
        'Esta prenda pertenece al catálogo base y no se puede editar aquí',
        'err'
      );

      setFormOpen(false);
      return;
    } else {
      addProduct(data);
      toast?.('Prenda registrada en el inventario', 'ok');
    }

    setFormOpen(false);
    setRefresh((previous) => previous + 1);
  };

  // Eliminar productos del inventario.
  const remove = (product) => {
    if (!product.custom) {
      toast?.(
        'Esta prenda pertenece al catálogo base y no se puede eliminar aquí',
        'err'
      );
      return;
    }

    const confirmed = window.confirm(
      `¿Eliminar "${product.name}" del inventario?`
    );

    if (!confirmed) {
      return;
    }

    deleteProduct(product.id);

    toast?.('Prenda eliminada del inventario', 'info');
    setRefresh((previous) => previous + 1);
  };

  // Crear nuevas categorías.
  const createCategory = () => {
    const name = window.prompt('Nombre de la nueva categoría:');

    if (name === null) {
      return;
    }

    try {
      const updated = addCategory(name);
      setCategories(updated);

      toast?.('Categoría agregada correctamente', 'ok');
    } catch (error) {
      const message = error instanceof Error
        ? error.message
        : 'No se pudo agregar la categoría';

      toast?.(message, 'err');
    }
  };

  // Restringir el acceso al inventario.
  if (!user) {
    return (
      <section
        style={{
          minHeight: '60vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              fontSize: '3.5rem',
              marginBottom: '1rem',
              color: 'var(--border)',
            }}
          >
            <i className="fas fa-lock"></i>
          </div>

          <h2
            style={{
              fontFamily: 'var(--font-s)',
              fontSize: '2rem',
            }}
          >
            Acceso restringido
          </h2>

          <p style={{ color: 'var(--mist)' }}>
            Esta sección solo está disponible para el administrador.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      style={{
        background: 'var(--cream)',
        minHeight: '85vh',
        padding: '3rem 2rem',
      }}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>

        {/* Encabezado */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '2rem',
          }}
        >
          <div>
            <span className="stag">Panel administrativo</span>

            <h1
              style={{
                fontFamily: 'var(--font-s)',
                fontSize: 'clamp(1.8rem,3vw,2.6rem)',
                fontWeight: 700,
              }}
            >
              Inventario de prendas
            </h1>

            <p
              style={{
                color: 'var(--mist)',
                fontSize: '0.85rem',
                marginTop: '0.3rem',
              }}
            >
              Gestiona productos, categorías e inventario.
              Se muestran 12 registros por página.
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              gap: '.6rem',
              flexWrap: 'wrap',
            }}
          >
            <button
              type="button"
              className="btn btn-ol"
              onClick={createCategory}
            >
              <i className="fas fa-folder-plus"></i>
              &nbsp;Nueva categoría
            </button>

            <button
              type="button"
              className="btn btn-dk"
              onClick={openNew}
            >
              <i className="fas fa-plus"></i>
              &nbsp;Nueva prenda
            </button>
          </div>
        </div>

        {/* Estadísticas */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem',
            marginBottom: '2rem',
          }}
        >
          {[
            {
              icon: 'fa-tshirt',
              label: 'Productos',
              val: products.length,
            },
            {
              icon: 'fa-boxes-stacked',
              label: 'Unidades',
              val: totalUnits,
            },
            {
              icon: 'fa-circle-check',
              label: 'Stock saludable',
              val: healthy,
            },
            {
              icon: 'fa-triangle-exclamation',
              label: 'Stock bajo',
              val: low,
            },
          ].map((statistic) => (
            <div
              key={statistic.label}
              style={{
                background: '#fff',
                borderRadius: 12,
                padding: '1.3rem',
                boxShadow: '0 4px 20px rgba(0,0,0,.06)',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: 'var(--gold-pale)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--gold)',
                }}
              >
                <i className={`fas ${statistic.icon}`}></i>
              </div>

              <div>
                <div
                  style={{
                    fontFamily: 'var(--font-s)',
                    fontSize: '1.6rem',
                    fontWeight: 700,
                  }}
                >
                  {statistic.val}
                </div>

                <div
                  style={{
                    fontSize: '.68rem',
                    letterSpacing: '.08em',
                    textTransform: 'uppercase',
                    color: 'var(--mist)',
                  }}
                >
                  {statistic.label}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Búsqueda y filtros */}
        <div
          style={{
            display: 'flex',
            gap: '.75rem',
            flexWrap: 'wrap',
            marginBottom: '1.5rem',
          }}
        >
          <input
            value={q}
            onChange={(e) => changeSearch(e.target.value)}
            placeholder="Buscar prenda..."
            aria-label="Buscar prenda por nombre"
            style={{
              flex: '1 1 240px',
              padding: '.7rem 1rem',
              border: '1.5px solid var(--border)',
              borderRadius: 8,
              fontSize: '.85rem',
            }}
          />

          <select
            value={cat}
            onChange={(e) => changeCategory(e.target.value)}
            aria-label="Filtrar por categoría"
            style={{
              padding: '.7rem 1rem',
              border: '1.5px solid var(--border)',
              borderRadius: 8,
              fontSize: '.85rem',
            }}
          >
            <option value="todos">Todas las categorías</option>

            {categories.map((category) => (
              <option key={category} value={category}>
                {category[0].toUpperCase() + category.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {/* Tabla de inventario */}
        <div
          style={{
            background: '#fff',
            borderRadius: 12,
            overflow: 'hidden',
            boxShadow: '0 4px 20px rgba(0,0,0,.06)',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '2.2fr 1fr 1fr .8fr .8fr 1fr',
              gap: '1rem',
              padding: '.9rem 1.3rem',
              background: 'var(--warm)',
              fontSize: '.66rem',
              letterSpacing: '.08em',
              textTransform: 'uppercase',
              fontWeight: 700,
              color: 'var(--mist)',
            }}
          >
            <span>Prenda</span>
            <span>Categoría</span>
            <span>Precio</span>
            <span>Stock</span>
            <span>Estado</span>
            <span>Acciones</span>
          </div>

          {visible.length === 0 && (
            <div
              style={{
                padding: '2rem',
                textAlign: 'center',
                color: 'var(--mist)',
              }}
            >
              No hay prendas que coincidan con la búsqueda.
            </div>
          )}

          {visible.map((product) => (
            <div
              key={product.id}
              style={{
                display: 'grid',
                gridTemplateColumns: '2.2fr 1fr 1fr .8fr .8fr 1fr',
                gap: '1rem',
                alignItems: 'center',
                padding: '.8rem 1.3rem',
                borderTop: '1px solid var(--border)',
                fontSize: '.8rem',
              }}
            >
              {/* Información del producto */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '.7rem',
                }}
              >
                <div
                  style={{
                    width: 42,
                    height: 50,
                    borderRadius: 6,
                    overflow: 'hidden',
                    flexShrink: 0,
                    background: 'var(--warm)',
                  }}
                >
                  <img
                    src={product.img}
                    alt={product.name}
                  />
                </div>

                <div>
                  <div style={{ fontWeight: 600 }}>
                    {product.name}
                  </div>

                  {!product.custom && (
                    <small
                      style={{
                        color: 'var(--mist)',
                        fontSize: '.65rem',
                      }}
                    >
                      Catálogo base
                    </small>
                  )}
                </div>
              </div>

              <span style={{ textTransform: 'capitalize' }}>
                {product.cat}
              </span>

              <span
                style={{
                  fontWeight: 600,
                  color: 'var(--gold)',
                }}
              >
                {product.price}
              </span>

              <span
                style={{
                  color: product.stock <= 10
                    ? 'var(--rust)'
                    : 'inherit',
                  fontWeight: 600,
                }}
              >
                {product.stock}
              </span>

              {/* Estado del producto */}
              <span>
                <span
                  style={{
                    fontSize: '.65rem',
                    padding: '.25rem .6rem',
                    borderRadius: 20,
                    background: product.stock > 0
                      ? '#e8f5e9'
                      : '#fdecea',
                    color: product.stock > 0
                      ? '#2e7d32'
                      : 'var(--rust)',
                  }}
                >
                  {product.stock > 0 ? 'Disponible' : 'Agotado'}
                </span>
              </span>

              {/* Acciones */}
              <div
                style={{
                  display: 'flex',
                  gap: '.4rem',
                }}
              >
                <button
                  type="button"
                  onClick={() => openEdit(product)}
                  title="Editar"
                  aria-label={`Editar ${product.name}`}
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 6,
                    border: '1px solid var(--border)',
                    background: '#fff',
                  }}
                >
                  <i
                    className="fas fa-pen"
                    style={{ fontSize: '.7rem' }}
                  ></i>
                </button>

                <button
                  type="button"
                  onClick={() => remove(product)}
                  title="Eliminar"
                  aria-label={`Eliminar ${product.name}`}
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 6,
                    border: '1px solid var(--border)',
                    background: '#fff',
                    color: 'var(--rust)',
                  }}
                >
                  <i
                    className="fas fa-trash"
                    style={{ fontSize: '.7rem' }}
                  ></i>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Paginación */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '.5rem',
            marginTop: '1.5rem',
            flexWrap: 'wrap',
          }}
        >
          <button
            type="button"
            className="btn btn-ol"
            disabled={safePage === 1}
            onClick={() => setPage((previous) => Math.max(1, previous - 1))}
          >
            Anterior
          </button>

          {Array.from(
            { length: totalPages },
            (_, index) => index + 1
          ).map((number) => (
            <button
              type="button"
              key={number}
              onClick={() => setPage(number)}
              className={`btn ${
                number === safePage ? 'btn-dk' : 'btn-ol'
              }`}
              aria-current={number === safePage ? 'page' : undefined}
              style={{
                minWidth: 42,
                padding: '.65rem .9rem',
              }}
            >
              {number}
            </button>
          ))}

          <button
            type="button"
            className="btn btn-ol"
            disabled={safePage === totalPages}
            onClick={() => setPage(
              (previous) => Math.min(totalPages, previous + 1)
            )}
          >
            Siguiente
          </button>

          <span
            style={{
              fontSize: '.75rem',
              color: 'var(--mist)',
            }}
          >
            Página {safePage} de {totalPages} · {filtered.length} registros
          </span>
        </div>
      </div>

      {/* Formulario de productos */}
      {formOpen && (
        <InventoryForm
          initial={editing}
          categories={categories}
          onClose={() => setFormOpen(false)}
          onSave={save}
        />
      )}
    </section>
  );
}
