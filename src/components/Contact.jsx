
import { useState } from 'react';

// Validación de correo sin expresiones regulares
const vEmail = (email) => {
  if (!email || email.length > 100) return false;

  const atIndex = email.indexOf('@');

  if (atIndex <= 0 || atIndex !== email.lastIndexOf('@')) {
    return false;
  }

  const local = email.substring(0, atIndex);
  const domain = email.substring(atIndex + 1);
  const dotIndex = domain.lastIndexOf('.');

  return (
    local.length > 0 &&
    domain.length > 2 &&
    dotIndex > 0 &&
    dotIndex < domain.length - 1 &&
    !email.includes(' ') &&
    !email.includes('\n') &&
    !email.includes('\t') &&
    !email.includes('\r')
  );
};

export default function Contact({ toast }) {
  const [form, setForm] = useState({
    fn: '',
    fa: '',
    fe: '',
    ft: '',
    motivo: '',
    fmsg: ''
  });

  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const set = (key, value) => {
    setForm(current => ({ ...current, [key]: value }));
  };

  const err = (key) => errors[key] ? ' he' : '';

  const handleSubmit = (e) => {
    e.preventDefault();

    const errs = {};

    const nameRule = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+(?:[\s'-][A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+)*$/;
    const phoneRule = /^(?:\+57\s?)?3\d{9}$/;

    const name = form.fn.trim();
    const lastName = form.fa.trim();
    const email = form.fe.trim();
    const phone = form.ft.replace(/[\s-]/g, '');
    const message = form.fmsg.trim();

    // Validar nombre
    if (
      name.length < 2 ||
      name.length > 50 ||
      !nameRule.test(name)
    ) {
      errs.fn = true;
    }

    // Validar apellido
    if (
      lastName.length < 2 ||
      lastName.length > 50 ||
      !nameRule.test(lastName)
    ) {
      errs.fa = true;
    }

    // Validar correo
    if (!vEmail(email)) {
      errs.fe = true;
    }

    // Validar teléfono colombiano (opcional)
    if (form.ft.trim() && !phoneRule.test(phone)) {
      errs.ft = true;
    }

    // Validar mensaje
    if (
      message.length < 10 ||
      message.length > 500
    ) {
      errs.fmsg = true;
    }

    setErrors(errs);

    if (Object.keys(errs).length > 0) {
      return;
    }

    setSent(true);

    setForm({
      fn: '',
      fa: '',
      fe: '',
      ft: '',
      motivo: '',
      fmsg: ''
    });

    if (typeof toast === 'function') {
      toast('¡Mensaje enviado correctamente!', 'ok');
    }

    setTimeout(() => {
      setSent(false);
    }, 5000);
  };

  return (
    <section id="contacto">
      <div className="cgrid">

        <div className="cinfo rv">
          <span className="stag">Hablemos</span>
          <h2 className="stitle">Contáctanos</h2>

          <p>
            ¿Tienes dudas sobre productos, tallas o pedidos?
            Escríbenos y te respondemos a la brevedad.
          </p>

          <div className="citems">
            {[
              {
                icon: 'fa-map-marker-alt',
                lbl: 'Dirección',
                val: 'Dg. 36 #11 24, Soacha, Cundinamarca'
              },
              {
                icon: 'fa-phone',
                lbl: 'Teléfono',
                val: '+57 3142985545\n+57 3103200417'
              },
              {
                icon: 'fa-envelope',
                lbl: 'Correo',
                val: 'Oficialbizzus@gmail.com\nVentasoficial@gmail.com'
              },
              {
                icon: 'fa-clock',
                lbl: 'Horario',
                val: 'Lun – Vie: 9am – 7pm\nSáb: 10am – 5pm'
              }
            ].map(c => (
              <div key={c.lbl} className="ci">
                <div className="ciico">
                  <i className={`fas ${c.icon}`}></i>
                </div>

                <div>
                  <div className="cilbl">{c.lbl}</div>
                  <div
                    className="cival"
                    style={{ whiteSpace: 'pre-line' }}
                  >
                    {c.val}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="soc-s">
            <h4>Redes sociales</h4>

            <div className="soc-row">
              {[
                { icon: 'fa-instagram', href: 'https://instagram.com' },
                { icon: 'fa-facebook-f', href: 'https://facebook.com' },
                { icon: 'fa-tiktok', href: 'https://tiktok.com' },
                { icon: 'fa-whatsapp', href: 'https://wa.me/573142985545' }
              ].map(s => (
                <a
                  key={s.icon}
                  className="soc-a"
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.icon.replace('fa-', '')}
                >
                  <i className={`fab ${s.icon}`}></i>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="rv" style={{ transitionDelay: '0.14s' }}>

          <div className={`fok${sent ? ' show' : ''}`}>
            <i className="fas fa-check-circle"></i>
            {' '}¡Mensaje enviado! Te contactaremos pronto.
          </div>

          <form
            className="cform"
            onSubmit={handleSubmit}
            noValidate
          >

            <div className="frow">

              <div className={`fg${err('fn')}`}>
                <label htmlFor="contact-name">Nombre *</label>

                <input
                  id="contact-name"
                  type="text"
                  placeholder="Tu nombre"
                  value={form.fn}
                  onChange={e => set('fn', e.target.value)}
                  className={errors.fn ? 'err' : ''}
                />

                <span className="et">
                  Ingresa un nombre válido (2 a 50 caracteres)
                </span>
              </div>

              <div className={`fg${err('fa')}`}>
                <label htmlFor="contact-lastname">Apellido *</label>

                <input
                  id="contact-lastname"
                  type="text"
                  placeholder="Tu apellido"
                  value={form.fa}
                  onChange={e => set('fa', e.target.value)}
                  className={errors.fa ? 'err' : ''}
                />

                <span className="et">
                  Ingresa un apellido válido (2 a 50 caracteres)
                </span>
              </div>

            </div>

            <div className={`fg${err('fe')}`}>
              <label htmlFor="contact-email">Correo *</label>

              <input
                id="contact-email"
                type="email"
                placeholder="tu@correo.com"
                value={form.fe}
                onChange={e => set('fe', e.target.value)}
                className={errors.fe ? 'err' : ''}
              />

              <span className="et">Correo inválido</span>
            </div>

            <div className={`fg${err('ft')}`}>
              <label htmlFor="contact-phone">Teléfono</label>

              <input
                id="contact-phone"
                type="tel"
                placeholder="+57 310 000 0000"
                value={form.ft}
                onChange={e => set('ft', e.target.value)}
                className={errors.ft ? 'err' : ''}
              />

              <span className="et">
                Usa un número celular colombiano válido
              </span>
            </div>

            <div className="fg">
              <label htmlFor="contact-reason">Motivo</label>

              <select
                id="contact-reason"
                value={form.motivo}
                onChange={e => set('motivo', e.target.value)}
              >
                <option value="">Selecciona un motivo</option>
                <option>Consulta de producto</option>
                <option>Estado de mi pedido</option>
                <option>Cambios y devoluciones</option>
                <option>Otro</option>
              </select>
            </div>

            <div className={`fg${err('fmsg')}`}>
              <label htmlFor="contact-message">Mensaje *</label>

              <textarea
                id="contact-message"
                placeholder="Escríbenos tu consulta..."
                value={form.fmsg}
                onChange={e => set('fmsg', e.target.value)}
                className={errors.fmsg ? 'err' : ''}
              />

              <span className="et">
                El mensaje debe tener entre 10 y 500 caracteres
              </span>
            </div>

            <button
              type="submit"
              className="btn btn-dk"
              style={{
                width: '100%',
                justifyContent: 'center'
              }}
            >
              Enviar mensaje &nbsp;
              <i className="fas fa-paper-plane"></i>
            </button>

          </form>
        </div>
      </div>
    </section>
  );
}
