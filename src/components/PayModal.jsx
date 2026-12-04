import { useEffect, useMemo, useState } from 'react';

const money = n => `$${Number(n || 0).toLocaleString('es-CO')}`;

export default function PayModal({ open, onClose, cart, user, onOrderCreated }) {
  const [openPay, setOpenPay] = useState(null);
  const [invoice, setInvoice] = useState(null);

  // Al abrir el modal se empieza de cero: antes se mostraba la factura de la
  // compra anterior porque este estado nunca se reiniciaba.
  useEffect(() => {
    if (open) {
      setInvoice(null);
      setOpenPay(null);
    }
  }, [open]);

  const subtotal = useMemo(
    () => cart.reduce((s, it) => s + parseInt(String(it.price).replace(/\D/g, ''), 10) * it.qty, 0),
    [cart]
  );
  const shipping = 0;
  const total = subtotal + shipping;
  const invoiceNumber = useMemo(() => `BIZ-${Date.now().toString().slice(-8)}`, [open]);

  const createInvoice = () => {
    const data = {
      number: invoiceNumber,
      date: new Date().toISOString(),
      customer: user?.name || 'Cliente registrado',
      email: user?.email || '',
      items: cart.map(it => ({ name: it.name, qty: it.qty, price: it.price })),
      subtotal,
      shipping,
      total,
      status: 'Pendiente de pago'
    };
    setInvoice(data);
    const orders = JSON.parse(localStorage.getItem('bizzusOrders') || '[]');
    localStorage.setItem('bizzusOrders', JSON.stringify([data, ...orders]));
    onOrderCreated?.(data);
  };

  const toggle = id => setOpenPay(openPay === id ? null : id);

  if (!open) return null;

  return (
    <div className="mmask open" onClick={e => e.target.classList.contains('mmask') && onClose()}>
      <div className="mbox" style={{ maxWidth: 500 }}>
        <button className="mx" onClick={onClose}><i className="fas fa-times"></i></button>

        {!invoice ? (
          <>
            <h2 className="mtitle">Factura de compra</h2>
            <div style={{ background:'#faf7f2', border:'1px solid var(--border)', borderRadius:10, padding:14, marginBottom:'1rem' }}>
              <div style={{ display:'flex', justifyContent:'space-between', gap:10, marginBottom:8 }}>
                <strong>Factura {invoiceNumber}</strong>
                <span style={{ fontSize:12, color:'#777' }}>{new Date().toLocaleDateString('es-CO')}</span>
              </div>
              <div style={{ fontSize:13, color:'#555', marginBottom:12 }}>
                Cliente: <strong>{user?.name || 'Cliente registrado'}</strong><br />
                {user?.email}
              </div>
              {cart.map(it => (
                <div key={it.id} style={{ display:'flex', justifyContent:'space-between', gap:12, padding:'7px 0', borderTop:'1px solid var(--border)', fontSize:13 }}>
                  <span>{it.name} × {it.qty}</span>
                  <strong>{money(parseInt(String(it.price).replace(/\D/g,'')) * it.qty)}</strong>
                </div>
              ))}
              <div style={{ borderTop:'1px solid var(--border)', marginTop:7, paddingTop:9, display:'grid', gap:5, fontSize:13 }}>
                <div style={{ display:'flex', justifyContent:'space-between' }}><span>Subtotal</span><strong>{money(subtotal)}</strong></div>
                <div style={{ display:'flex', justifyContent:'space-between' }}><span>Envío</span><strong>{shipping ? money(shipping) : 'Gratis'}</strong></div>
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:16, marginTop:4 }}><span>Total</span><strong>{money(total)}</strong></div>
              </div>
            </div>

            <div style={{ display:'flex', gap:'.6rem' }}>
              <button className="btn btn-ol" style={{ flex:1, justifyContent:'center' }} onClick={onClose}>Cancelar</button>
              <button className="btn btn-dk" style={{ flex:1, justifyContent:'center' }} onClick={createInvoice}>
                Iniciar compra <i className="fas fa-arrow-right"></i>
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 className="mtitle">Selecciona el método de pago</h2>
            <div style={{ background:'#f5f5f5', borderRadius:8, padding:12, marginBottom:'1.2rem', fontSize:13 }}>
              Factura <strong>{invoice.number}</strong> · Total <strong>{money(invoice.total)}</strong>
            </div>

            {[
              { id:'nequi', label:'Nequi', bg:'#6B0FA8', phone:'3134644411' },
              { id:'daviplata', label:'Daviplata', bg:'#ED1C24', phone:'3103200417' },
            ].map(m => (
              <div key={m.id} className="pay-opt">
                <div className="pay-opt-head" onClick={() => toggle(m.id)}>
                  <span style={{ background:m.bg, color:'#fff', padding:'4px 12px', borderRadius:5, fontSize:13, fontWeight:600 }}>{m.label}</span>
                  <i className="fas fa-chevron-down"></i>
                </div>
                <div className={`pay-opt-body${openPay === m.id ? ' open' : ''}`}>
                  <p>Envía el pago al número:</p>
                  <strong><i className="fas fa-phone"></i> {m.phone}</strong>
                  <p style={{ marginTop:6, fontSize:12, color:'#888' }}>Envía el comprobante a nuestro WhatsApp para confirmar tu pedido.</p>
                </div>
              </div>
            ))}

            <div className="pay-opt">
              <div className="pay-opt-head" onClick={() => toggle('pse')}>
                <span style={{ background:'#003087', color:'#fff', padding:'4px 12px', borderRadius:5, fontSize:13, fontWeight:600 }}>PSE</span>
                <i className="fas fa-chevron-down"></i>
              </div>
              <div className={`pay-opt-body${openPay === 'pse' ? ' open' : ''}`}>
                <p>Transferencia bancaria:</p>
                <strong>🏦 Bancolombia</strong>
                <p style={{ marginTop:4 }}>Cuenta de ahorros: <strong>123-456789-00</strong></p>
                <p>A nombre de: <strong>Oficial Bizzus</strong></p>
                <p style={{ marginTop:6, fontSize:12, color:'#888' }}>Envía el comprobante a nuestro WhatsApp para confirmar tu pedido.</p>
              </div>
            </div>

            <button className="btn btn-ol" style={{ width:'100%', justifyContent:'center', marginTop:'.8rem' }}
              onClick={() => window.print()}>
              Imprimir / guardar factura <i className="fas fa-print"></i>
            </button>

            <a className="btn btn-dk" style={{ width:'100%', justifyContent:'center', marginTop:'.7rem', textDecoration:'none', display:'flex' }}
              href={`https://wa.me/573142985545?text=Hola%2C%20quiero%20confirmar%20la%20factura%20${invoice.number}%20de%20Oficial%20Bizzus`}
              target="_blank" rel="noreferrer">
              Enviar comprobante por WhatsApp &nbsp;<i className="fab fa-whatsapp"></i>
            </a>
          </>
        )}
      </div>
    </div>
  );
}
