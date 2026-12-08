
import { useParams, useNavigate } from 'react-router-dom';
import { useState, useMemo, useEffect } from 'react';
import { sizesFor } from '../data/products';
import { getAllProducts } from '../utils/inventory';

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

const getRating = value => {
  const rating = Number(value);

  if (!Number.isFinite(rating)) {
    return 0;
  }

  return Math.min(5, Math.max(0, Math.floor(rating)));
};

function RelatedProductCard({ product, onAdd, navigate }) {
  const rating = getRating(product.s);

  const handleAdd = () => {
    onAdd(product);
  };

  return (
    <article className="pcard">
      <div className="pimg">
        <button
          type="button"
          className="product-image-button"
          onClick={() => navigate(`/producto/${product.id}`)}
          aria-label={`Ver detalles de ${product.name}`}
        >
          <img
            src={product.img}
            alt={product.name}
            loading="lazy"
          />
        </button>

        {product.tag && TAG_CLASS[product.tag] && (
          <div className="ptags">
            <span className={`ptag ${TAG_CLASS[product.tag]}`}>
              {TAG_LABEL[product.tag]}
            </span>
          </div>
        )}

        <div className="pacts">
          <button
            type="button"
            className="pab madd"
            onClick={handleAdd}
            aria-label={`Añadir ${product.name} al carrito`}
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
        {product.name}
      </div>

      <div className="pcat">
        {product.cat}
      </div>

      <span className="pprice">
        {product.price}
      </span>
    </article>
  );
}

export default function ProductDetailPage({ onAdd }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const allProds = useMemo(
    () => getAllProducts(),
    []
  );

  const p = useMemo(
    () => allProds.find(product => product.id === Number(id)),
    [allProds, id]
  );

  const [selSize, setSelSize] = useState(null);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) {
      return undefined;
    }

    const timeoutId = setTimeout(() => {
      setAdded(false);
    }, 2000);

    return () => clearTimeout(timeoutId);
  }, [added]);

  useEffect(() => {
    setSelSize(null);
    setAdded(false);
  }, [id]);

  const related = useMemo(() => {
    if (!p) {
      return [];
    }

    return allProds
      .filter(
        product =>
          product.cat === p.cat &&
          product.id !== p.id
      )
      .slice(0, 4);
  }, [allProds, p]);

  const handleAdd = () => {
    if (!p || !selSize) {
      return;
    }

    onAdd({
      ...p,
      size: selSize
    });

    setAdded(true);
  };

  if (!p) {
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
            Producto no encontrado
          </h2>

          <button
            type="button"
            className="btn btn-dk"
            style={{ marginTop: '1.5rem' }}
            onClick={() => navigate('/productos')}
          >
            Ver productos
          </button>
        </div>
      </section>
    );
  }

  const rating = getRating(p.s);

  return (
    <section
      style={{
        background: 'var(--cream)',
        minHeight: '80vh',
        padding: '4rem 2rem'
      }}
    >
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>

        {/* Breadcrumb */}
        <nav
          aria-label="Ruta de navegación"
          style={{
            display: 'flex',
            gap: '0.5rem',
            alignItems: 'center',
            marginBottom: '2rem',
            fontSize: '0.8rem',
            color: 'var(--mist)',
            flexWrap: 'wrap'
          }}
        >
          <button
            type="button"
            className="breadcrumb-button"
            onClick={() => navigate('/')}
          >
            Inicio
          </button>

          <span aria-hidden="true">/</span>

          <button
            type="button"
            className="breadcrumb-button"
            onClick={() => navigate('/productos')}
          >
            Productos
          </button>

          <span aria-hidden="true">/</span>

          <button
            type="button"
            className="breadcrumb-button"
            onClick={() => navigate(`/categorias/${p.cat}`)}
          >
            {labelOf(p.cat)}
          </button>

          <span aria-hidden="true">/</span>

          <span aria-current="page">
            {p.name}
          </span>
        </nav>

        {/* Main grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(auto-fit, minmax(min(100%, 350px), 1fr))',
            gap: '4rem',
            alignItems: 'start'
          }}
        >

          {/* Image */}
          <div
            style={{
              position: 'relative',
              borderRadius: 16,
              overflow: 'hidden',
              aspectRatio: '3/4',
              background: 'var(--warm)',
              boxShadow: '0 25px 60px rgba(0,0,0,.15)'
            }}
          >
            <img
              src={p.img}
              alt={p.name}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center top'
              }}
            />

            {p.tag && TAG_CLASS[p.tag] && (
              <div
                style={{
                  position: 'absolute',
                  top: '1rem',
                  left: '1rem'
                }}
              >
                <span className={`ptag ${TAG_CLASS[p.tag]}`}>
                  {TAG_LABEL[p.tag]}
                </span>
              </div>
            )}
          </div>

          {/* Info */}
          <div style={{ paddingTop: '1rem' }}>
            <span className="stag">
              {labelOf(p.cat)}
            </span>

            <h1
              style={{
                fontFamily: 'var(--font-s)',
                fontSize: 'clamp(1.8rem,3vw,2.8rem)',
                fontWeight: 700,
                marginBottom: '0.5rem',
                lineHeight: 1.1
              }}
            >
              {p.name}
            </h1>

            <div
              className="pstars"
              role="img"
              aria-label={`Calificación: ${rating} de 5 estrellas`}
              style={{
                color: 'var(--gold)',
                fontSize: '1rem',
                marginBottom: '1rem'
              }}
            >
              {'★'.repeat(rating)}
              {'☆'.repeat(5 - rating)}
            </div>

            <div
              style={{
                fontFamily: 'var(--font-s)',
                fontSize: '2rem',
                fontWeight: 700,
                color: 'var(--gold)',
                marginBottom: '1.5rem'
              }}
            >
              {p.price}
            </div>

            <p
              style={{
                color: 'var(--mist)',
                fontSize: '0.92rem',
                lineHeight: 1.8,
                marginBottom: '1.5rem'
              }}
            >
              Prenda de la colección <strong>{p.cat}</strong> de OFICIAL BIZZUS.
              Diseño colombiano con materiales de alta calidad,
              confeccionado con atención al detalle y un estilo que no pide permiso.
            </p>

            {/* Sizes */}
            <div
              className="size-wrap"
              style={{ marginBottom: '1.5rem' }}
            >
              <span
                className="size-label"
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  marginBottom: 8,
                  display: 'block'
                }}
              >
                Selecciona tu talla:
              </span>

              <div className="size-btns">
                {sizesFor(p.cat).map(size => (
                  <button
                    type="button"
                    key={size}
                    className={`sz-btn${selSize === size ? ' sel' : ''}`}
                    onClick={() => setSelSize(size)}
                    aria-pressed={selSize === size}
                    aria-label={`Seleccionar talla ${size}`}
                    style={{
                      padding: '8px 16px',
                      fontSize: 14
                    }}
                  >
                    {size}
                  </button>
                ))}
              </div>

              {!selSize && (
                <p
                  style={{
                    fontSize: 11,
                    color: 'var(--mist)',
                    marginTop: 6
                  }}
                  role="status"
                >
                  Por favor selecciona una talla.
                </p>
              )}
            </div>

            {/* Actions */}
            <div
              style={{
                display: 'flex',
                gap: '0.75rem',
                flexWrap: 'wrap'
              }}
            >
              <button
                type="button"
                className="btn btn-dk"
                onClick={handleAdd}
                disabled={!selSize}
                style={{
                  flex: 1,
                  justifyContent: 'center',
                  opacity: !selSize ? 0.6 : 1
                }}
              >
                {added ? (
                  <>
                    <i className="fas fa-check" aria-hidden="true"></i>
                    &nbsp;¡Añadido!
                  </>
                ) : (
                  <>
                    <i className="fas fa-shopping-bag" aria-hidden="true"></i>
                    &nbsp;Añadir al carrito
                  </>
                )}
              </button>

              <button
                type="button"
                className="btn btn-ol"
                onClick={() => navigate(-1)}
                aria-label="Volver"
              >
                <i className="fas fa-arrow-left" aria-hidden="true"></i>
              </button>
            </div>

            {/* Details */}
            <div
              style={{
                marginTop: '2rem',
                padding: '1.5rem',
                background: 'var(--warm)',
                borderRadius: 12,
                fontSize: '0.85rem',
                lineHeight: 1.8,
                color: 'var(--mist)'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  gap: '2rem',
                  flexWrap: 'wrap'
                }}
              >
                {[
                  ['Categoría', labelOf(p.cat)],
                  ['Envío', 'A todo Colombia'],
                  ['Garantía', '30 días'],
                  ['Pago', 'Nequi · Daviplata · PSE']
                ].map(([key, value]) => (
                  <div key={key}>
                    <div
                      style={{
                        fontSize: '0.65rem',
                        letterSpacing: '0.1em',
                        textTransform: 'uppercase',
                        color: 'var(--gold)',
                        fontWeight: 600
                      }}
                    >
                      {key}
                    </div>

                    <div
                      style={{
                        color: 'var(--ink)',
                        fontWeight: 500
                      }}
                    >
                      {value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div style={{ marginTop: '4rem' }}>
            <div
              className="shead"
              style={{ marginBottom: '2rem' }}
            >
              <span className="stag">
                También te puede gustar
              </span>

              <h2 className="stitle">
                Productos relacionados
              </h2>

              <div className="srule"></div>
            </div>

            <div className="pgrid">
              {related.map(product => (
                <RelatedProductCard
                  key={product.id}
                  product={product}
                  onAdd={onAdd}
                  navigate={navigate}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
