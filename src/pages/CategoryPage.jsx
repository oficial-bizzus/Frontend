
import { useParams, useNavigate } from 'react-router-dom';
import { useState, useMemo } from 'react';
import { sizesFor } from '../data/products';
import { getAllProducts } from '../utils/inventory';
import { getCategories } from '../utils/categories';

const TAG_CLASS = {
  new: 'tnew',
  sale: 'tsale',
  hot: 'thot'
};

const TAG_LABEL = {
  new: 'Nuevo',
  sale: 'Oferta',
  hot: 'Popular'
};

const labelOf = category => {
  if (typeof category !== 'string' || !category) {
    return '';
  }

  return category.charAt(0).toUpperCase() + category.slice(1);
};

function ProductCard({ p, onAdd }) {
  const navigate = useNavigate();
  const [selSize, setSelSize] = useState(null);

  const rating = Number.isFinite(Number(p.s))
    ? Math.min(5, Math.max(0, Math.floor(Number(p.s))))
    : 0;

  const availableSizes = sizesFor(p.cat);

  const handleProductClick = () => {
    navigate(`/producto/${p.id}`);
  };

  const handleAddClick = () => {
    onAdd(p);
  };

  return (
    <article className="pcard">
      <div className="pimg">
        <button
          type="button"
          className="product-image-button"
          onClick={handleProductClick}
          aria-label={`Ver detalles de ${p.name}`}
        >
          <img
            src={p.img}
            alt={p.name}
            loading="lazy"
          />
        </button>

        <div className="ptags">
          {p.tag && TAG_CLASS[p.tag] && (
            <span className={`ptag ${TAG_CLASS[p.tag]}`}>
              {TAG_LABEL[p.tag]}
            </span>
          )}
        </div>

        <div className="pacts">
          <button
            type="button"
            className="pab madd"
            onClick={handleAddClick}
            aria-label={`Añadir ${p.name} al carrito`}
          >
            Añadir al carrito
          </button>
        </div>
      </div>

      <div
        className="pstars"
        role="img"
        aria-label={`Calificación: ${rating} de 5 estrellas`}
      >
        {'★'.repeat(rating)}
        {'☆'.repeat(5 - rating)}
      </div>

      <div className="pname">
        {p.name}
      </div>

      <div className="pcat">
        {p.cat}
      </div>

      <div className="size-wrap">
        <span className="size-label">
          Talla:
        </span>

        <div className="size-btns">
          {availableSizes.map(size => (
            <button
              type="button"
              key={size}
              className={`sz-btn${selSize === size ? ' sel' : ''}`}
              onClick={() => setSelSize(size)}
              aria-pressed={selSize === size}
              aria-label={`Seleccionar talla ${size}`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      <span className="pprice">
        {p.price}
      </span>
    </article>
  );
}

export default function CategoryPage({ onAdd }) {
  const { cat } = useParams();
  const navigate = useNavigate();

  const allProds = useMemo(
    () => getAllProducts(),
    []
  );

  const categories = useMemo(
    () => getCategories(),
    []
  );

  const products = useMemo(
    () => allProds.filter(product => product.cat === cat),
    [allProds, cat]
  );

  const categoryExists = categories.includes(cat);

  if (!categoryExists) {
    return (
      <section
        style={{
          minHeight: '60vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <h2
            style={{
              fontFamily: 'var(--font-s)',
              fontSize: '2rem'
            }}
          >
            Categoría no encontrada
          </h2>

          <button
            type="button"
            className="btn btn-dk"
            style={{ marginTop: '1.5rem' }}
            onClick={() => navigate('/categorias')}
          >
            Ver categorías
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      id="productos"
      style={{ minHeight: '80vh' }}
    >
      <div className="ctr">
        <div className="shead rv">
          <span className="stag">
            Categoría
          </span>

          <h2 className="stitle">
            {labelOf(cat)}
          </h2>

          <div className="srule"></div>
        </div>

        <div
          style={{
            textAlign: 'center',
            marginBottom: '2rem'
          }}
        >
          <button
            type="button"
            className="btn btn-ol"
            onClick={() => navigate('/categorias')}
          >
            <i
              className="fas fa-arrow-left"
              aria-hidden="true"
            ></i>
            &nbsp;Todas las categorías
          </button>
        </div>

        {products.length === 0 ? (
          <p
            style={{
              textAlign: 'center',
              color: 'var(--mist)'
            }}
          >
            No hay productos en esta categoría.
          </p>
        ) : (
          <div className="pgrid">
            {products.map(product => (
              <ProductCard
                key={product.id}
                p={product}
                onAdd={onAdd}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
