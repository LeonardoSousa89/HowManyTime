// Isolated public test identifiers: E2E can never target the production database.
Object.assign(process.env,{
 FIREBASE_API_KEY:'cypress-test-api-key',
 FIREBASE_AUTH_DOMAIN:'demo-howmanytime.firebaseapp.com',
 FIREBASE_PROJECT_ID:'demo-howmanytime',
 FIREBASE_APP_ID:'1:123456789:web:howmanytime-e2e',
 FIREBASE_APP_CHECK_SITE_KEY:'',
});
module.exports=require('../../webpack.config.cjs');
