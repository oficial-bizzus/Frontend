
export default function LoginRequiredModal({
  open,
  onClose,
  onLogin,
  onRegister
}) {
  if (!open) return null;

  return (
    <div className="mmask open">

      {/* Fondo del modal */}
      <button
        type="button"
        className="mmask-close"
        aria-label="Cerrar ventana"
        tabIndex={-1}
        onClick={onClose}
      />

      {/* Contenido del modal */}
      <div
        className="mbox"
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-required-title"
        style={{
          maxWidth: "420px",
          textAlign: "center"
        }}
      >

        {/* Botón cerrar */}
        <button
          type="button"
          className="mx"
          onClick={onClose}
          aria-label="Cerrar ventana"
        >
          <i className="fas fa-times"></i>
        </button>

        <div style={{ padding: "15px 10px" }}>

          {/* Icono del carrito */}
          <i
            className="fas fa-shopping-cart"
            aria-hidden="true"
            style={{
              fontSize: "55px",
              color: "#c9a24a",
              marginBottom: "20px"
            }}
          ></i>

          <h2
            className="mtitle"
            id="login-required-title"
          >
            ¡Hola!
          </h2>

          <p
            style={{
              color: "#666",
              marginBottom: "30px",
              lineHeight: 1.6
            }}
          >
            Para agregar productos al carrito debes iniciar sesión.
          </p>

          {/* Botón iniciar sesión */}
          <button
            type="button"
            className="btn btn-dk"
            style={{
              width: "100%",
              justifyContent: "center",
              marginBottom: "12px"
            }}
            onClick={onLogin}
          >
            Iniciar sesión
          </button>

          {/* Botón crear cuenta */}
          <button
            type="button"
            className="btn btn-ol"
            style={{
              width: "100%",
              justifyContent: "center"
            }}
            onClick={onRegister}
          >
            Crear cuenta
          </button>

        </div>

      </div>
    </div>
  );
}
