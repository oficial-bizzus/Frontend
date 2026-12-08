
import { useEffect, useMemo, useState } from 'react';

const money = n => `$${Number(n || 0).toLocaleString('es-CO')}`;

export default function PayModal({ open, onClose, cart, user, onOrderCreated }) {
  const [openPay, setOpenPay] = useState(null);
  const [invoice, setInvoice] = useState(null);

  useEffect(() => {
    if (open) {
      setInvoice(null);
      setOpenPay(null);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = event => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  const subtotal = useMemo(
    () =>
      cart.reduce(
        (s, it) =>
          s +
          Number.parseInt(String(it.price).replace(/\D/g, ''), 10) *
            it.qty,
        0
      ),
    [cart]
  );

  const shipping = 0;
  const total = subtotal + shipping;

  const invoiceNumber = useMemo(
    () => `BIZ-${Date.now().toString().slice(-8)}`,
    [open]
  );

  const createInvoice = () => {
    const data = {
      number: invoiceNumber,
      date: new Date().toISOString(),
      customer: user?.name || 'Cliente registrado',
      email: user?.email || '',
      items: cart.map(it => ({
        name: it.name,
        qty: it.qty,
        price: it.price
      })),
      subtotal,
      shipping,
      total,
      status: 'Pendiente de pago'
    };

    setInvoice(data);

    const orders = JSON.parse(
      localStorage.getItem('bizzusOrders') || '[]'
    );

    localStorage.setItem(
      'bizzusOrders',
      JSON.stringify([data, ...orders])
    );

    onOrderCreated?.(data);
  };

  const toggle = id => {
    setOpenPay(current => (current === id ? null : id));
  };

  if (!open) return null;

  const paymentMethods = [
    {
      id: 'nequi',
      label: 'Nequi',
      bg: '#6B0FA8',
      phone: '3134644411'
    },
    {
      id: 'daviplata',
      label: 'Daviplata',
      bg: '#ED1C24',
      phone: '3103200417'
    }
  ];

  return (
    <div className="mmask open">
      <div
        className="mbox"
        style={{ maxWidth: 500 }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pay-modal-title"
      >
        <button
          type="button"
          className="mx"
          onClick={onClose}
          aria-label="Cerrar ventana"
        >
          <i className="fas fa-times" aria-hidden="true"></i>
        </button>

        {!invoice ? (
          <>
            <h2 className="mtitle" id="pay-modal-title">
              Factura de compra
            </h2>

            <div
              style={{
                background: '#faf7f2',
                border: '1px solid var(--border)',
                borderRadius: 10,
                padding: 14,
                marginBottom: '1rem'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 10,
                  marginBottom: 8
                }}
              >
                <strong>Factura {invoiceNumber}</strong>

                <span style={{ fontSize: 12, color: '#777' }}>
                  {new Date().toLocaleDateString('es-CO')}
                </span>
              </div>

              <div
                style={{
                  fontSize: 13,
                  color: '#555',
                  marginBottom: 12
                }}
              >
                Cliente:{' '}
                <strong>
                  {user?.name || 'Cliente registrado'}
                </strong>
                <br />
                {user?.email}
              </div>

              {cart.map(it => (
                <div
                  key={it.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '7px 0',
                    borderTop: '1px solid var(--border)',
                    fontSize: 13
                  }}
                >
                  <span>
                    {it.name} × {it.qty}
                  </span>

                  <strong>
                    {money(
                      Number.parseInt(
                        String(it.price).replace(/\D/g, ''),
                        10
                      ) * it.qty
                    )}
                  </strong>
                </div>
              ))}

              <div
                style={{
                  borderTop: '1px solid var(--border)',
                  marginTop: 7,
                  paddingTop: 9,
                  display: 'grid',
                  gap: 5,
                  fontSize: 13
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between'
                  }}
                >
                  <span>Subtotal</span>
                  <strong>{money(subtotal)}</strong>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between'
                  }}
                >
                  <span>Envío</span>
                  <strong>
                    {shipping ? money(shipping) : 'Gratis'}
                  </strong>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 16,
                    marginTop: 4
                  }}
                >
                  <span>Total</span>
                  <strong>{money(total)}</strong>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '.6rem' }}>
              <button
                type="button"
                className="btn btn-ol"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={onClose}
              >
                Cancelar
              </button>

              <button
                type="button"
                className="btn btn-dk"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={createInvoice}
              >
                Iniciar compra{' '}
                <i className="fas fa-arrow-right" aria-hidden="true"></i>
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 className="mtitle" id="pay-modal-title">
              Selecciona el método de pago
            </h2>

            <div
              style={{
                background: '#f5f5f5',
                borderRadius: 8,
                padding: 12,
                marginBottom: '1.2rem',
                fontSize: 13
              }}
            >
              Factura <strong>{invoice.number}</strong> · Total{' '}
              <strong>{money(invoice.total)}</strong>
            </div>

            {paymentMethods.map(method => (
              <div key={method.id} className="pay-opt">
                <button
                  type="button"
                  className="pay-opt-head"
                  onClick={() => toggle(method.id)}
                  aria-expanded={openPay === method.id}
                >
                  <span
                    style={{
                      background: method.bg,
                      color: '#fff',
                      padding: '4px 12px',
                      borderRadius: 5,
                      fontSize: 13,
                      fontWeight: 600
                    }}
                  >
                    {method.label}
                  </span>

                  <i
                    className="fas fa-chevron-down"
                    aria-hidden="true"
                  ></i>
                </button>

                <div
                  className={`pay-opt-body${
                    openPay === method.id ? ' open' : ''
                  }`}
                >
                  <p>Envía el pago al número:</p>

                  <strong>
                    <i className="fas fa-phone" aria-hidden="true"></i>{' '}
                    {method.phone}
                  </strong>

                  <p
                    style={{
                      marginTop: 6,
                      fontSize: 12,
                      color: '#888'
                    }}
                  >
                    Envía el comprobante a nuestro WhatsApp para
                    confirmar tu pedido.
                  </p>
                </div>
              </div>
            ))}

            <div className="pay-opt">
              <button
                type="button"
                className="pay-opt-head"
                onClick={() => toggle('pse')}
                aria-expanded={openPay === 'pse'}
              >
                <span
                  style={{
                    background: '#003087',
                    color: '#fff',
                    padding: '4px 12px',
                    borderRadius: 5,
                    fontSize: 13,
                    fontWeight: 600
                  }}
                >
                  PSE
                </span>

                <i
                  className="fas fa-chevron-down"
                  aria-hidden="true"
                ></i>
              </button>

              <div
                className={`pay-opt-body${
                  openPay === 'pse' ? ' open' : ''
                }`}
              >
                <p>Transferencia bancaria:</p>
                <strong>🏦 Bancolombia</strong>

                <p style={{ marginTop: 4 }}>
                  Cuenta de ahorros:{' '}
                  <strong>123-456789-00</strong>
                </p>

                <p>
                  A nombre de: <strong>Oficial Bizzus</strong>
                </p>

                <p
                  style={{
                    marginTop: 6,
                    fontSize: 12,
                    color: '#888'
                  }}
                >
                  Envía el comprobante a nuestro WhatsApp para
                  confirmar tu pedido.
                </p>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-ol"
              style={{
                width: '100%',
                justifyContent: 'center',
                marginTop: '.8rem'
              }}
              onClick={() => window.print()}
            >
              Imprimir / guardar factura{' '}
              <i className="fas fa-print" aria-hidden="true"></i>
            </button>

            <a
              className="btn btn-dk"
              style={{
                width: '100%',
                justifyContent: 'center',
                marginTop: '.7rem',
                textDecoration: 'none',
                display: 'flex'
              }}
              href={`https://wa.me/573142985545?text=${encodeURIComponent(
                `Hola, quiero confirmar la factura ${invoice.number} de Oficial Bizzus`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Enviar comprobante por WhatsApp &nbsp;
              <i className="fab fa-whatsapp" aria-hidden="true"></i>
            </a>
          </>
        )}
      </div>
    </div>
  );
}
