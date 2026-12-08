import api from "../api/axios";
import { useState } from "react";

// Validar correo sin expresiones regulares
const vEmail = (email) => {
  if (typeof email !== "string" || email.length > 100) {
    return false;
  }

  const atIndex = email.indexOf("@");

  if (atIndex <= 0 || atIndex !== email.lastIndexOf("@")) {
    return false;
  }

  const local = email.substring(0, atIndex);
  const domain = email.substring(atIndex + 1);
  const dotIndex = domain.lastIndexOf(".");

  return (
    local.length > 0 &&
    domain.length > 2 &&
    dotIndex > 0 &&
    dotIndex < domain.length - 1 &&
    !email.includes(" ") &&
    !email.includes("\n") &&
    !email.includes("\t") &&
    !email.includes("\r")
  );
};

export default function LoginModal({ open, onClose, onLogin }) {
  const [tab, setTab] = useState("login");

  const [loginForm, setLoginForm] = useState({
    em: "",
    pw: ""
  });

  const [regForm, setRegForm] = useState({
    n: "",
    a: "",
    em: "",
    pw: ""
  });

  const [loginErrs, setLoginErrs] = useState({});
  const [regErrs, setRegErrs] = useState({});

  // Mensaje según el tipo de fallo
  const errorMessage = (error, fallback) => {
    if (!error.response) {
      return "No se pudo conectar con el servidor. Intenta de nuevo.";
    }

    const data = error.response.data;

    return data?.errors?.[0] || data?.message || fallback;
  };

  // Construir información del usuario
  const buildUser = (email, data, name) => {
    const u = data?.user ?? {};

    return {
      name: name || email.split("@")[0],
      email,
      id: u.id,
      role_fk: u.role_fk ?? u.role ?? null
    };
  };

  // Iniciar sesión
  const handleLogin = async (e) => {
    e.preventDefault();

    const errs = {};
    const email = loginForm.em.trim();

    if (!vEmail(email)) {
      errs.em = true;
    }

    if (!loginForm.pw) {
      errs.pw = true;
    }

    setLoginErrs(errs);

    if (Object.keys(errs).length > 0) {
      return;
    }

    try {
      const { data } = await api.post("/user/login", {
        user_user: email,
        user_password: loginForm.pw
      });

      onLogin(buildUser(email, data));
      onClose();

    } catch (error) {
      alert(errorMessage(error, "Correo o contraseña incorrectos"));
    }
  };

  // Registrar usuario
  const handleReg = async (e) => {
    e.preventDefault();

    const errs = {};
    const email = regForm.em.trim();

    if (!regForm.n.trim()) {
      errs.n = true;
    }

    if (!regForm.a.trim()) {
      errs.a = true;
    }

    if (!vEmail(email)) {
      errs.em = true;
    }

    // El backend exige mínimo 7 caracteres
    if (regForm.pw.length < 7) {
      errs.pw = true;
    }

    setRegErrs(errs);

    if (Object.keys(errs).length > 0) {
      return;
    }

    try {
      await api.post("/user", {
        user_user: email,
        user_password: regForm.pw,
        userStatus_fk: 1,
        role_fk: 2
      });

    } catch (error) {
      alert(
        errorMessage(
          error,
          "No se pudo crear la cuenta. Intenta de nuevo."
        )
      );

      return;
    }

    // Iniciar sesión después del registro
    try {
      const { data } = await api.post("/user/login", {
        user_user: email,
        user_password: regForm.pw
      });

      onLogin({
        ...buildUser(
          email,
          data,
          `${regForm.n} ${regForm.a}`.trim()
        ),
        role_fk: 2
      });

      onClose();

    } catch (error) {
      alert("Cuenta creada. Ahora inicia sesión con tu correo y contraseña.");
      setTab("login");
    }
  };

  if (!open) return null;

  return (
    <div
      className="mmask open"
      onClick={(e) =>
        e.target.classList.contains("mmask") && onClose()
      }
    >
      <div className="mbox">

        <button
          type="button"
          className="mx"
          onClick={onClose}
          aria-label="Cerrar ventana"
        >
          <i className="fas fa-times"></i>
        </button>

        <div className="mtabs">

          <button
            type="button"
            className={`mtab${tab === "login" ? " on" : ""}`}
            onClick={() => setTab("login")}
          >
            Iniciar sesión
          </button>

          <button
            type="button"
            className={`mtab${tab === "reg" ? " on" : ""}`}
            onClick={() => setTab("reg")}
          >
            Registrarse
          </button>

        </div>

        {/* FORMULARIO DE INICIO DE SESIÓN */}
        {tab === "login" && (
          <div className="mpanel on">

            <h2 className="mtitle">Bienvenido de vuelta</h2>

            <form
              className="mform"
              onSubmit={handleLogin}
              noValidate
            >

              <div className={`fg${loginErrs.em ? " he" : ""}`}>

                <label htmlFor="login-email">
                  Correo *
                </label>

                <input
                  id="login-email"
                  type="email"
                  placeholder="tu@correo.com"
                  className={loginErrs.em ? "err" : ""}
                  value={loginForm.em}
                  onChange={(e) =>
                    setLoginForm((f) => ({
                      ...f,
                      em: e.target.value
                    }))
                  }
                />

                <span className="et">
                  Correo inválido
                </span>

              </div>

              <div className={`fg${loginErrs.pw ? " he" : ""}`}>

                <label htmlFor="login-password">
                  Contraseña *
                </label>

                <input
                  id="login-password"
                  type="password"
                  placeholder="••••••••"
                  className={loginErrs.pw ? "err" : ""}
                  value={loginForm.pw}
                  onChange={(e) =>
                    setLoginForm((f) => ({
                      ...f,
                      pw: e.target.value
                    }))
                  }
                />

                <span className="et">
                  Campo requerido
                </span>

              </div>

              <button
                type="submit"
                className="btn btn-dk"
                style={{
                  width: "100%",
                  justifyContent: "center"
                }}
              >
                Ingresar &nbsp;
                <i className="fas fa-sign-in-alt"></i>
              </button>

            </form>

            <p className="mhint">
              ¿No tienes cuenta?{" "}
              <a
                href="#registro"
                onClick={(e) => {
                  e.preventDefault();
                  setTab("reg");
                }}
              >
                Regístrate gratis
              </a>
            </p>

          </div>
        )}

        {/* FORMULARIO DE REGISTRO */}
        {tab === "reg" && (
          <div className="mpanel on">

            <h2 className="mtitle">
              Crea tu cuenta
            </h2>

            <form
              className="mform"
              onSubmit={handleReg}
              noValidate
            >

              <div className="frow">

                <div className={`fg${regErrs.n ? " he" : ""}`}>

                  <label htmlFor="register-name">
                    Nombre *
                  </label>

                  <input
                    id="register-name"
                    type="text"
                    placeholder="Tu nombre"
                    className={regErrs.n ? "err" : ""}
                    value={regForm.n}
                    onChange={(e) =>
                      setRegForm((f) => ({
                        ...f,
                        n: e.target.value
                      }))
                    }
                  />

                  <span className="et">
                    Campo requerido
                  </span>

                </div>

                <div className={`fg${regErrs.a ? " he" : ""}`}>

                  <label htmlFor="register-lastname">
                    Apellido *
                  </label>

                  <input
                    id="register-lastname"
                    type="text"
                    placeholder="Tu apellido"
                    className={regErrs.a ? "err" : ""}
                    value={regForm.a}
                    onChange={(e) =>
                      setRegForm((f) => ({
                        ...f,
                        a: e.target.value
                      }))
                    }
                  />

                  <span className="et">
                    Campo requerido
                  </span>

                </div>

              </div>

              <div className={`fg${regErrs.em ? " he" : ""}`}>

                <label htmlFor="register-email">
                  Correo *
                </label>

                <input
                  id="register-email"
                  type="email"
                  placeholder="tu@correo.com"
                  className={regErrs.em ? "err" : ""}
                  value={regForm.em}
                  onChange={(e) =>
                    setRegForm((f) => ({
                      ...f,
                      em: e.target.value
                    }))
                  }
                />

                <span className="et">
                  Correo inválido
                </span>

              </div>

              <div className={`fg${regErrs.pw ? " he" : ""}`}>

                <label htmlFor="register-password">
                  Contraseña *
                </label>

                <input
                  id="register-password"
                  type="password"
                  placeholder="Mínimo 7 caracteres"
                  className={regErrs.pw ? "err" : ""}
                  value={regForm.pw}
                  onChange={(e) =>
                    setRegForm((f) => ({
                      ...f,
                      pw: e.target.value
                    }))
                  }
                />

                <span className="et">
                  Mínimo 7 caracteres
                </span>

              </div>

              <button
                type="submit"
                className="btn btn-gd"
                style={{
                  width: "100%",
                  justifyContent: "center"
                }}
              >
                Crear cuenta &nbsp;
                <i className="fas fa-user-plus"></i>
              </button>

            </form>

            <p className="mhint">
              ¿Ya tienes cuenta?{" "}
              <a
                href="#login"
                onClick={(e) => {
                  e.preventDefault();
                  setTab("login");
                }}
              >
                Inicia sesión
              </a>
            </p>

          </div>
        )}

      </div>
    </div>
  );
}