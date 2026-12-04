
import { useNavigate } from 'react-router-dom';
import { getCategories } from '../utils/categories';
import { getAllProducts } from '../utils/inventory';

const DEFAULT_IMAGE = '/images/categoria-default.svg';

const CATEGORY_IMAGES = {
  mujer: 'https://i.pinimg.com/736x/0d/e8/1d/0de81d3bdffc75b87ee9022c30761e2c.jpg',

  hombre: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=800',

  juvenil: 'https://i.pinimg.com/736x/03/03/37/030337788a5eac2eecf2de0d425300a8.jpg',

  'niños': 'https://i.pinimg.com/1200x/0c/c3/63/0cc363777dfab28efa9a445e2467133f.jpg'
};

export default function CategoriesPage() {
  const navigate = useNavigate();
  const categories = getCategories();
  const products = getAllProducts();

  const imageFor = cat =>
    CATEGORY_IMAGES[cat] ||
    products.find(p => p.cat === cat)?.img ||
    DEFAULT_IMAGE;

  return (
    <section id="categorias" style={{ minHeight: '80vh' }}>
      <div className="ctr">
        <div className="shead rv">
          <span className="stag">Explora</span>
          <h2 className="stitle">Nuestras Categorías</h2>
          <div className="srule"></div>
        </div>

        <div className="cats">
          {categories.map((cat, i) => (
            <div
              key={cat}
              className="cc rv"
              style={{ transitionDelay: `${i * 0.07}s` }}
              onClick={() =>
                navigate(`/categorias/${encodeURIComponent(cat)}`)
              }
            >
              <img
                src={imageFor(cat)}
                alt={cat}
                loading="lazy"
                onError={e => {
                  e.currentTarget.src = DEFAULT_IMAGE;
                }}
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
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
