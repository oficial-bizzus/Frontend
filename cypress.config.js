import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    // Servidor de desarrollo de Vite: `npm run dev`
    baseUrl: 'http://localhost:5173',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
  },
});
