const { defineConfig } = require('cypress');
module.exports = defineConfig({
 video:false,
 screenshotOnRunFailure:true,
 screenshotsFolder:'tests/cypress/artifacts/screenshots',
 viewportWidth:1280,
 viewportHeight:900,
 e2e:{baseUrl:'http://127.0.0.1:4173',specPattern:'tests/cypress/e2e/**/*.cy.js',supportFile:false},
});
