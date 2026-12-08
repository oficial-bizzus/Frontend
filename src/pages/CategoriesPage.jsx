
import { useNavigate } from 'react-router-dom';
import { getCategories } from '../utils/categories';
import { getAllProducts } from '../utils/inventory';

const DEFAULT_IMAGE = '/images/categoria-default.svg';

const CATEGORY_IMAGES = {
  mujer: 'https://i.pinimg.com/736x/0d/e8/1d/0de81d3bdffc75b87ee9022c30761e2c.jpg',
  hombre: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=800',
  juvenil: 'https://i.pinimg.com/736x/03/03/37/030337788a5eac2eecf2de0d425300a8.jpg',
  niños: 'https://i.pinimg.com/1200x/0c/c3/63/0cc363777dfab28efa9a445e2467133f.jpg'
};

export default function CategoriesPage() {
  const navigate = useNavigate();
  const categories = getCategories();
  const products = getAllProducts();

  const imageFor = cat => {
    const categoryImage = CATEGORY_IMAGES[cat];

    if (categoryImage) {
      return categoryImage;
    }

    const product = products.find(
      item => item.cat === cat
    );

    return product?.img || DEFAULT_IMAGE;
  };

  const handleImageError = event => {
    event.currentTarget.onerror = null;
    event.currentTarget.src = DEFAULT_IMAGE;
  };

  const handleCategoryClick = cat => {
    navigate(
      `/categorias/${encodeURIComponent(cat)}`
    );
  };

  return (
    <section
      id="categorias"
      style={{ minHeight: '80vh' }}
    >
      <div className="ctr">
        <div className="shead rv">
          <span className="stag">
            Explora
          </span>

          <h2 className="stitle">
            Nuestras Categorías
          </h2>

          <div className="srule"></div>
        </div>

        <div className="cats">
          {categories.map((cat, i) => (
            <button
              type="button"
              key={cat}
              className="cc rv"
              style={{
                transitionDelay: `${i * 0.07}s`,
                cursor: 'pointer',
                border: 'none',
                padding: 0,
                font: 'inherit',
                textAlign: 'left',
                width: '100%'
              }}
              onClick={() => handleCategoryClick(cat)}
              aria-label={`Explorar categoría ${cat}`}
            >
              <img
                src={imageFor(cat)}
                alt=""
                loading="lazy"
                onError={handleImageError}
              />

              <div className="cc-gr"></div>

              <div className="cc-info">
                <div className="cc-name">
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </div>
              </div>

              <div className="cc-pill">
                <i
                  className="fas fa-arrow-right"
                  aria-hidden="true"
                ></i>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
