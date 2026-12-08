
import { useMemo } from 'react';
import { getAllProducts } from '../utils/inventory';
import { getCategories } from '../utils/categories';

const money = n =>
  `$${Number(n || 0).toLocaleString('es-CO')}`;

export default function ReportsPage({ user }) {
  const products = useMemo(
    () =>
      getAllProducts().map(p => ({
        ...p,
        stock: Number(p.stock ?? 15)
      })),
    []
  );

  const orders = useMemo(() => {
    try {
      const savedOrders = JSON.parse(
        localStorage.getItem('bizzusOrders') || '[]'
      );

      return Array.isArray(savedOrders) ? savedOrders : [];
    } catch {
      return [];
    }
  }, []);

  if (!user) {
    return (
      <section
        style={{
          minHeight: '60vh',
          display: 'grid',
          placeItems: 'center'
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <i
            className="fas fa-lock"
            style={{
              fontSize: '3rem',
              color: 'var(--border)'
            }}
          ></i>

          <h2
            style={{
              fontFamily: 'var(--font-s)',
              fontSize: '2rem',
              marginTop: 12
            }}
          >
            Acceso restringido
          </h2>

          <p>
            Solo el administrador puede consultar los reportes.
          </p>
        </div>
      </section>
    );
  }

  const units = products.reduce(
    (sum, product) => sum + product.stock,
    0
  );

  const inventoryValue = products.reduce((sum, product) => {
    const price =
      Number.parseInt(
        String(product.price ?? '').replace(/\D/g, ''),
        10
      ) || 0;

    return sum + product.stock * price;
  }, 0);

  const low = products.filter(
    product => product.stock <= 10
  );

  const sales = orders.reduce(
    (sum, order) => sum + Number(order.total || 0),
    0
  );

  const categoryRows = getCategories().map(category => {
    const list = products.filter(
      product => product.cat === category
    );

    return {
      cat: category,
      products: list.length,
      units: list.reduce(
        (sum, product) => sum + product.stock,
        0
      )
    };
  });

  return (
    <section
      style={{
        background: 'var(--cream)',
        minHeight: '85vh',
        padding: '3rem 2rem'
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto'
        }}
      >
        <span className="stag">
          Panel administrativo
        </span>

        <h1
          style={{
            fontFamily: 'var(--font-s)',
            fontSize: 'clamp(1.8rem,3vw,2.6rem)',
            fontWeight: 700
          }}
        >
          Reportes de la tienda
        </h1>

        <p
          style={{
            color: 'var(--mist)',
            margin: '0.4rem 0 2rem'
          }}
        >
          Indicadores para consultar inventario, categorías,
          productos con bajo stock y pedidos registrados.
        </p>

        {/* Indicadores generales */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(auto-fit,minmax(210px,1fr))',
            gap: '1rem',
            marginBottom: '2rem'
          }}
        >
          {[
            [
              'fa-boxes-stacked',
              'Unidades en inventario',
              units
            ],
            [
              'fa-coins',
              'Valor estimado del inventario',
              money(inventoryValue)
            ],
            [
              'fa-triangle-exclamation',
              'Productos con stock bajo',
              low.length
            ],
            [
              'fa-file-invoice-dollar',
              'Ventas registradas',
              money(sales)
            ]
          ].map(([icon, label, value]) => (
            <div
              key={label}
              style={{
                background: '#fff',
                borderRadius: 12,
                padding: '1.4rem',
                boxShadow: '0 4px 20px rgba(0,0,0,.06)'
              }}
            >
              <i
                className={`fas ${icon}`}
                style={{
                  color: 'var(--gold)',
                  fontSize: '1.1rem'
                }}
              ></i>

              <div
                style={{
                  fontFamily: 'var(--font-s)',
                  fontSize: '1.65rem',
                  fontWeight: 700,
                  marginTop: '.6rem'
                }}
              >
                {value}
              </div>

              <div
                style={{
                  fontSize: '.7rem',
                  textTransform: 'uppercase',
                  letterSpacing: '.08em',
                  color: 'var(--mist)'
                }}
              >
                {label}
              </div>
            </div>
          ))}
        </div>

        {/* Reportes detallados */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(auto-fit,minmax(320px,1fr))',
            gap: '1.2rem'
          }}
        >
          {/* Reporte por categoría */}
          <div
            style={{
              background: '#fff',
              borderRadius: 12,
              padding: '1.4rem',
              boxShadow: '0 4px 20px rgba(0,0,0,.06)'
            }}
          >
            <h3
              style={{
                fontFamily: 'var(--font-s)',
                fontSize: '1.35rem',
                marginBottom: '1rem'
              }}
            >
              Reporte por categoría
            </h3>

            {categoryRows.length === 0 ? (
              <p>No hay categorías registradas.</p>
            ) : (
              categoryRows.map(row => (
                <div
                  key={row.cat}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '.7rem 0',
                    borderBottom: '1px solid var(--border)'
                  }}
                >
                  <span
                    style={{
                      textTransform: 'capitalize'
                    }}
                  >
                    {row.cat}
                  </span>

                  <span>
                    {row.products} productos · {row.units} unidades
                  </span>
                </div>
              ))
            )}
          </div>

          {/* Productos con stock bajo */}
          <div
            style={{
              background: '#fff',
              borderRadius: 12,
              padding: '1.4rem',
              boxShadow: '0 4px 20px rgba(0,0,0,.06)'
            }}
          >
            <h3
              style={{
                fontFamily: 'var(--font-s)',
                fontSize: '1.35rem',
                marginBottom: '1rem'
              }}
            >
              Productos con stock bajo
            </h3>

            {low.length === 0 ? (
              <p>No hay productos con stock bajo.</p>
            ) : (
              low.slice(0, 10).map(product => (
                <div
                  key={product.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '.7rem 0',
                    borderBottom: '1px solid var(--border)'
                  }}
                >
                  <span>{product.name}</span>

                  <strong
                    style={{
                      color: 'var(--rust)'
                    }}
                  >
                    {product.stock}
                  </strong>
                </div>
              ))
            )}
          </div>

          {/* Reporte de pedidos */}
          <div
            style={{
              background: '#fff',
              borderRadius: 12,
              padding: '1.4rem',
              boxShadow: '0 4px 20px rgba(0,0,0,.06)',
              gridColumn: '1/-1'
            }}
          >
            <h3
              style={{
                fontFamily: 'var(--font-s)',
                fontSize: '1.35rem',
                marginBottom: '1rem'
              }}
            >
              Reporte de pedidos
            </h3>

            {orders.length === 0 ? (
              <p>
                Aún no hay facturas/pedidos registrados
                desde el proceso de compra.
              </p>
            ) : (
              orders.slice(0, 10).map((order, index) => (
                <div
                  key={order.number ?? index}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr 1fr',
                    gap: '1rem',
                    padding: '.7rem 0',
                    borderBottom: '1px solid var(--border)',
                    fontSize: '.85rem'
                  }}
                >
                  <span>{order.number}</span>

                  <span>{order.customer}</span>

                  <strong>
                    {money(order.total)}
                  </strong>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
