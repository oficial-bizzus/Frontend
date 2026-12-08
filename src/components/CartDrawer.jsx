
export default function CartDrawer({
  cart,
  open,
  onClose,
  onQty,
  onRemove,
  onCheckout
}) {
  const total = cart.reduce(
    (s, it) =>
      s + Number.parseInt(String(it.price).replace(/\D/g, ''), 10) * it.qty,
    0
  );

  return (
    <>
      <button
        type="button"
        className={`cart-ov${open ? ' open' : ''}`}
        onClick={onClose}
        aria-label="Cerrar carrito"
        aria-hidden={!open}
        tabIndex={open ? 0 : -1}
      />

      <div className={`cart-dr${open ? ' open' : ''}`}>
        <div className="cart-h">
          <h3>Tu carrito</h3>

          <button
            className="xbtn"
            onClick={onClose}
            aria-label="Cerrar carrito"
          >
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="cart-bd">
          {cart.length === 0 ? (
            <div className="cart-em">
              <i className="fas fa-shopping-bag"></i>
              <p>Tu carrito está vacío</p>
            </div>
          ) : (
            cart.map(it => (
              <div key={it.id} className="cit">
                <img
                  className="cit-img"
                  src={it.img}
                  alt={it.name}
                />

                <div className="cit-info">
                  <div className="cit-name">{it.name}</div>
                  <div className="cit-price">{it.price}</div>

                  <div className="cit-qty">
                    <button
                      className="qb"
                      onClick={() => onQty(it.id, -1)}
                      aria-label={`Disminuir cantidad de ${it.name}`}
                    >
                      −
                    </button>

                    <span className="qn">{it.qty}</span>

                    <button
                      className="qb"
                      onClick={() => onQty(it.id, 1)}
                      aria-label={`Aumentar cantidad de ${it.name}`}
                    >
                      +
                    </button>
                  </div>
                </div>

                <button
                  className="cit-del"
                  onClick={() => onRemove(it.id)}
                  aria-label={`Eliminar ${it.name}`}
                >
                  <i className="fas fa-trash-alt"></i>
                </button>
              </div>
            ))
          )}
        </div>

        <div className="cart-ft">
          <div className="ctrow">
            <span>Total estimado</span>
            <strong>${total.toLocaleString('es-CO')}</strong>
          </div>

          <div className="cart-acts">
            <button
              className="btn btn-dk"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={onCheckout}
            >
              Proceder al pago
            </button>

            <button
              className="btn btn-ol"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={onClose}
            >
              Seguir comprando
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
