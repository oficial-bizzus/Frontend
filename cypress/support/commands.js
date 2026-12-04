// Comandos reutilizables para las pruebas E2E de Oficial Bizzus.
// El token real vive en una cookie httpOnly (no se puede leer desde JS); la
// interfaz solo guarda el usuario en localStorage ("bizzusUser").

const CLIENTE = { name: 'Ana', email: 'ana@tienda.com', id: 'u-cliente', role_fk: 2 };
const ADMIN = { name: 'Admin', email: 'admin@tienda.com', id: 'u-admin', role_fk: 1 };

// Simula las respuestas del backend para no depender de MySQL ni del servidor
Cypress.Commands.add('stubBackend', () => {
  cy.intercept('POST', '**/api/v1/user/login', {
    statusCode: 200,
    body: { ok: true, token: 'jwt-falso', user: { id: 'u-cliente', role: 2 } },
  }).as('login');
  cy.intercept('POST', '**/api/v1/user/logout', { statusCode: 200, body: { ok: true } }).as('logout');
  cy.intercept('POST', '**/api/v1/user', { statusCode: 201, body: { ok: true, data: { id_usuario: 'nuevo' } } }).as('registro');
});

// Visita una ruta con la sesión ya iniciada ('cliente' o 'admin')
Cypress.Commands.add('visitConSesion', (ruta = '/', rol = 'cliente') => {
  const usuario = rol === 'admin' ? ADMIN : CLIENTE;
  cy.visit(ruta, {
    onBeforeLoad(win) {
      win.localStorage.setItem('bizzusUser', JSON.stringify(usuario));
    },
  });
});

// Abre el modal de inicio de sesión desde la barra superior
Cypress.Commands.add('abrirLogin', () => {
  cy.get('[title="Iniciar sesión"]').click();
  cy.get('.mbox').should('be.visible');
});
