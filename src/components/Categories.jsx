
import { getCategories } from '../utils/categories';
import { getAllProducts } from '../utils/inventory';

const DEFAULT_IMAGE = '/images/categoria-default.svg';

export default function Categories({ onFilter }) {
  const products = getAllProducts();
  const categories = getCategories();

  const imageFor = cat =>
    products.find(p => p.cat === cat)?.img || DEFAULT_IMAGE;

  return (
    <section id="categorias">
      <div className="ctr">
        <div className="shead rv">
          <span className="stag">Explora</span>
          <h2 className="stitle">Nuestras Categorías</h2>
          <div className="srule"></div>
        </div>

        <div className="cats">
          {categories.map((cat, i) => (
            <button
              type="button"
              key={cat}
              className="cc rv"
              style={{ transitionDelay: `${i * 0.07}s` }}
              onClick={() => onFilter(cat)}
              aria-label={`Explorar categoría ${cat}`}
            >
              <img
                src={imageFor(cat)}
                alt=""
                loading="lazy"
              />

              <div className="cc-gr"></div>

              <div className="cc-info">
                <div className="cc-name">
                  {cat[0].toUpperCase() + cat.slice(1)}
                </div>
              </div>

              <div className="cc-pill">
                <i className="fas fa-arrow-right"></i>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
