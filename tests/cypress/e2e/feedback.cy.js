const fillAndCalculate=()=>{
 cy.get('#income').type('4000');cy.get('#hours').type('40');cy.get('#days').select('5');cy.get('#price').type('350');
 cy.get('#calculator-form button[type="submit"]').click();
};
const completeReview=()=>{
 cy.get('#feedback-form input[value="5"]').check({force:true});
 cy.get('#feedback-experience').type('A useful calculator with clear results.');cy.get('#feedback-mobile').select('yes');
};
const send=()=>cy.get('#feedback-submit').click();
const sent='howmanytime.feedback.sent.v1';
const authUrl='https://identitytoolkit.googleapis.com/**';
const firestoreUrl='https://firestore.googleapis.com/**';
describe('Review lifecycle and Firebase contract (network stubbed)',()=>{
 beforeEach(()=>{
  cy.intercept(authUrl,()=>{throw new Error('Feedback must never call Firebase Authentication');}).as('authForbidden');
  cy.intercept(firestoreUrl,{statusCode:403,body:{error:{code:403,status:'PERMISSION_DENIED',message:'Missing or insufficient permissions.'}}}).as('denied');
  cy.visit('/?lang=pt',{onBeforeLoad(win){win.localStorage.clear();}});
 });
 it('invites once per visit after a calculation, returns on reload if dismissed',()=>{
  cy.get('#feedback-dialog').should('not.be.visible');fillAndCalculate();cy.get('#feedback-dialog').should('be.visible');
  cy.get('#feedback-close').click();cy.get('#calculator-form button[type="submit"]').click();cy.get('#feedback-dialog').should('not.be.visible');
  cy.window().then(win=>expect(win.localStorage.getItem(sent)).to.equal(null));
  cy.reload();cy.wait(750);cy.get('#feedback-dialog').should('not.be.visible');fillAndCalculate();cy.get('#feedback-dialog').should('be.visible');
 });
 it('validates all required answers without attempting a network request',()=>{
  fillAndCalculate();cy.get('#feedback-dialog').should('be.visible');send();
  cy.get('#feedback-form input[value="1"]').then($input=>expect($input[0].validity.valueMissing).to.equal(true));
  cy.get('#feedback-form input[value="5"]').check({force:true});send();
  cy.get('#feedback-experience').then($input=>expect($input[0].validity.valueMissing).to.equal(true));
  cy.get('#feedback-experience').type('Good');send();cy.get('#feedback-mobile').then($input=>expect($input[0].validity.valueMissing).to.equal(true));
  cy.get('@authForbidden.all').should('have.length',0);cy.get('@denied.all').should('have.length',0);
 });
 it('diagnoses a missing Firestore database and preserves failed answers across retry',()=>{
  cy.intercept('POST',firestoreUrl,{statusCode:404,body:{error:{code:404,status:'NOT_FOUND',message:'The database (default) does not exist.'}}}).as('configuration');
  fillAndCalculate();cy.get('#feedback-dialog').should('be.visible');completeReview();send();
  cy.wait('@configuration');cy.get('#feedback-status').should('contain.text','Firestore não está configurado').and('not.contain.text','conexão');
  cy.get('#feedback-experience').should('have.value','A useful calculator with clear results.');
  cy.get('#feedback-submit').should('not.be.disabled');cy.window().then(win=>expect(win.localStorage.getItem(sent)).to.equal(null));
  cy.reload();cy.wait(750);cy.get('#feedback-dialog').should('not.be.visible');fillAndCalculate();cy.get('#feedback-dialog').should('be.visible');
 });
 it('distinguishes Firestore authorization failures from connectivity problems',()=>{
  fillAndCalculate();cy.get('#feedback-dialog').should('be.visible');completeReview();send();
  cy.wait('@denied');cy.get('#feedback-status').should('contain.text','não autorizou').and('not.contain.text','conexão');
  cy.window().then(win=>expect(win.localStorage.getItem(sent)).to.equal(null));
 });
 it('stores confirmation only after Firestore acknowledgment and never prompts on later visits',()=>{
  cy.intercept('POST',firestoreUrl,request=>{
   expect(request.url).to.include('projects/demo-howmanytime/');
   expect(request.headers).not.to.have.property('authorization');
   expect(request.body.writes[0].update.name).to.match(/\/feedback\/[A-Za-z0-9]{20}$/);
   const fields=request.body.writes[0].update.fields;
   expect(Object.keys(fields).sort()).to.deep.equal(['experience','language','locale','mobileInterest','rating','schemaVersion']);
   expect(fields.rating.integerValue).to.equal('5');expect(fields.mobileInterest.stringValue).to.equal('yes');
   const timestamp=new Date().toISOString();request.reply({statusCode:200,body:{commitTime:timestamp,writeResults:[{updateTime:timestamp,transformResults:[{timestampValue:timestamp}]}]}});
  }).as('saved');
  fillAndCalculate();cy.get('#feedback-dialog').should('be.visible');completeReview();send();cy.wait('@saved');cy.get('@authForbidden.all').should('have.length',0);
  cy.get('#feedback-status').should('contain.text','Obrigado');cy.window().then(win=>expect(win.localStorage.getItem(sent)).to.equal('sent'));
  cy.get('#feedback-close').click();cy.reload();fillAndCalculate();cy.wait(750);cy.get('#feedback-dialog').should('not.be.visible');
 });
 for(const [locale,title] of [['pt','Seu tempo aqui valeu a pena?'],['en','Was your time here worthwhile?'],['es','¿Valió la pena tu tiempo aquí?'],['fr','Votre visite en valait-elle la peine ?'],['de','Hat sich Ihre Zeit hier gelohnt?'],['ja','ここでの時間は役に立ちましたか？']]){
  it(`renders the complete modal in ${locale} on a mobile viewport`,()=>{
   cy.viewport(390,844);cy.get('#language-select').select(locale);fillAndCalculate();
   cy.get('#feedback-dialog').should('be.visible');cy.get('#feedback-title').should('have.text',title);
   cy.get('#feedback-dialog').then($dialog=>expect($dialog[0].getBoundingClientRect().width).to.be.lessThan(390));
   cy.get('#feedback-form input[name="rating"]').should('have.length',5);
   cy.get('#feedback-experience').should('have.attr','maxlength','1000');
  });
 }
});
