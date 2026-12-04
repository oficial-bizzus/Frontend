// Nivel 5: Pruebas de Aceptación (UAT) - criterios del cliente.
// El backend se simula con cy.intercept (ver cypress/support/commands.js).

describe('Nivel 5: Pruebas de Aceptación (UAT) - Criterios del Cliente', () => {
  beforeEach(() => {
    cy.stubBackend();
  });

  it('AT-01: el cliente puede registrarse y queda con la sesión iniciada', () => {
    cy.visit('/');
    cy.abrirLogin();
    cy.contains('.mtab', 'Registrarse').click();

    cy.get('input[placeholder="Tu nombre"]').type('Cliente');
    cy.get('input[placeholder="Tu apellido"]').type('Aceptacion');
    cy.get('input[placeholder="tu@correo.com"]').type(`cliente_${Date.now()}@test.com`);
    cy.get('input[placeholder="Mínimo 7 caracteres"]').type('Password123');
    cy.contains('.mbox button', 'Crear cuenta').click();

    cy.wait('@registro').its('request.body').should('include', { role_fk: 2 });
    cy.wait('@login');
    cy.contains('Bienvenido/a, Cliente Aceptacion').should('be.visible');
  });

  it('AT-02: el cliente compra: carrito, factura y métodos de pago', () => {
    cy.visitConSesion('/productos');

    cy.get('.pcard').first().find('.pab').click({ force: true });
    cy.get('.cart-dr.open').should('be.visible');
    cy.contains('.cart-dr button', 'Proceder al pago').click();

    cy.contains('Factura de compra').should('be.visible');
    cy.contains('.mbox button', 'Iniciar compra').click();

    cy.contains('Selecciona el método de pago').should('be.visible');
    cy.contains('.pay-opt-head', 'Nequi').click();
    cy.contains('3134644411').should('be.visible');

    // El pedido queda registrado y el carrito vacío
    cy.window().then((win) => {
      expect(JSON.parse(win.localStorage.getItem('bizzusOrders'))).to.have.length(1);
      expect(JSON.parse(win.localStorage.getItem('bizzusCart'))).to.have.length(0);
    });
  });

  it('AT-03: el administrador registra una prenda y el cliente la ve en el catálogo', () => {
    cy.visitConSesion('/admin/inventario', 'admin');

    cy.contains('button', 'Nueva prenda').click();
    cy.get('input[name="name"]').type('Vestido Lino Crema');
    cy.get('input[name="price"]').type('120000');
    cy.get('input[name="stock"]').type('8');
    cy.get('input[name="img"]').type('/images/categoria-default.svg');
    cy.contains('button', 'Guardar prenda').click();

    cy.contains('33 registros').should('be.visible');

    cy.visit('/productos');
    cy.contains('.pname', 'Vestido Lino Crema').should('be.visible');
  });

  it('AT-04: el carrito persiste al recargar la página', () => {
    cy.visitConSesion('/productos');
    cy.get('.pcard').first().find('.pab').click({ force: true });

    cy.reload();

    cy.window().then((win) => {
      expect(JSON.parse(win.localStorage.getItem('bizzusCart'))).to.have.length(1);
    });
  });

  it('AT-05: cerrar sesión avisa al servidor y limpia la sesión local', () => {
    cy.visitConSesion('/perfil');

    cy.get('main').contains('button', 'Cerrar sesión').click();

    cy.wait('@logout');
    cy.window().then((win) => {
      expect(win.localStorage.getItem('bizzusUser')).to.be.null;
    });
    cy.url().should('eq', Cypress.config('baseUrl') + '/');
  });
});
