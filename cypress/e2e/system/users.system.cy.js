// Nivel 4: Pruebas de Sistema (E2E) - flujos completos sobre la interfaz.
// El backend se simula con cy.intercept (ver cypress/support/commands.js).

describe('Nivel 4: Pruebas de Sistema (E2E) - Flujos Completos', () => {
  beforeEach(() => {
    cy.stubBackend();
  });

  it('ST-01: el cliente puede iniciar sesión desde el modal', () => {
    cy.visit('/');
    cy.abrirLogin();

    cy.get('input[type="email"]').type('ana@tienda.com');
    cy.get('input[type="password"]').type('Password123');
    cy.contains('.mbox button', 'Ingresar').click();

    cy.wait('@login').its('request.body').should('deep.equal', {
      user_user: 'ana@tienda.com',
      user_password: 'Password123',
    });
    cy.contains('Bienvenido/a, ana').should('be.visible');
    cy.window().then((win) => {
      expect(JSON.parse(win.localStorage.getItem('bizzusUser'))).to.include({ email: 'ana@tienda.com' });
    });
  });

  it('ST-02: el login con campos vacíos muestra los errores y no llama al backend', () => {
    cy.visit('/');
    cy.abrirLogin();

    cy.contains('.mbox button', 'Ingresar').click();

    cy.get('.mbox .fg.he').should('have.length', 2);
    cy.get('@login.all').should('have.length', 0);
  });

  it('ST-03: credenciales incorrectas muestran el aviso y no inician sesión', () => {
    cy.intercept('POST', '**/api/v1/user/login', {
      statusCode: 401,
      body: { ok: false, message: 'Correo o contraseña incorrectos' },
    }).as('loginFallido');
    cy.visit('/');
    cy.on('window:alert', (texto) => {
      expect(texto).to.equal('Correo o contraseña incorrectos');
    });
    cy.abrirLogin();

    cy.get('input[type="email"]').type('ana@tienda.com');
    cy.get('input[type="password"]').type('incorrecta');
    cy.contains('.mbox button', 'Ingresar').click();

    cy.wait('@loginFallido');
    cy.window().then((win) => {
      expect(win.localStorage.getItem('bizzusUser')).to.be.null;
    });
  });

  it('ST-04: protección de rutas: un cliente no entra al inventario', () => {
    cy.visitConSesion('/admin/inventario', 'cliente');
    cy.contains('Acceso restringido').should('be.visible');
  });

  it('ST-05: sin sesión, añadir al carrito pide iniciar sesión', () => {
    cy.visit('/productos');
    cy.get('.pcard').first().find('.pab').click({ force: true });
    cy.contains('Para agregar productos al carrito debes iniciar sesión.').should('be.visible');
  });

  it('ST-06: la búsqueda del menú filtra el catálogo', () => {
    cy.visit('/');
    cy.get('input[placeholder="Buscar en Oficial Bizzus"]').type('vestido{enter}');

    cy.url().should('include', '/productos?q=vestido');
    cy.contains('.pname', 'Vestido Elegante').should('be.visible');
    cy.contains('.pname', 'Jean Wide Leg').should('not.exist');
  });

  it('ST-07: una ruta inexistente muestra la página 404', () => {
    cy.visit('/ruta-que-no-existe');
    cy.contains('esta página decidió tomarse el suyo').should('be.visible');
  });
});
