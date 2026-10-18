const fill=()=>{
 cy.get('#income').type('4000');cy.get('#hours').type('40');cy.get('#days').select('5');cy.get('#price').type('350');
};
const calculate=()=>cy.get('#calculator-form button[type="submit"]').click();
const sent='howmanytime.feedback.sent.v1';
describe('Calculator fields and explicit calculation',()=>{
 beforeEach(()=>cy.visit('/?lang=pt',{onBeforeLoad(win){win.localStorage.clear();win.localStorage.setItem(sent,'sent');}}));
 it('starts empty with placeholders, validates required fields and waits for the button',()=>{
  for(const id of ['income','hours','price','work-costs','expenses','commute','manual-hours','installments']){
   cy.get('#'+id).should('have.value','').and('have.attr','placeholder');
  }
  calculate();cy.get('#income').then($input=>expect($input[0].validity.valueMissing).to.equal(true));
  cy.get('#result-time').should('have.text','—');
  fill();cy.get('#result-time').should('have.text','—');cy.get('#share').should('be.disabled');
  calculate();cy.get('#result-time').should('have.text','15h 10min');
  cy.get('#total').should('contain.text','350,00');
 });
 it('invalidates edited results and calculates again only on click',()=>{
  fill();calculate();cy.get('#result-time').should('have.text','15h 10min');
  cy.get('#price').clear().type('700');cy.get('#result-time').should('have.text','—');cy.get('#share').should('be.disabled');
  cy.get('#language-select').select('en');cy.get('#result-time').should('have.text','—');
  calculate();cy.get('#result-time').should('contain.text','30');cy.get('#total').should('contain.text','700.00');
  cy.get('#language-select').select('de');cy.get('#total').should('contain.text','700,00');
 });
 it('shows invalid financial inputs only after submitting, then resets to empty',()=>{
  fill();cy.get('#income').clear().type('0');cy.get('#error').should('not.be.visible');
  calculate();cy.get('#error').should('be.visible');cy.get('#result-time').should('have.text','—');
  cy.get('#income').clear().type('4000');cy.get('#hours').clear().type('113');calculate();
  cy.get('#hours').then($input=>expect($input[0].validity.rangeOverflow).to.equal(true));cy.get('#result-time').should('have.text','—');
  cy.get('#reset').click();for(const id of ['income','hours','price'])cy.get('#'+id).should('have.value','');
  cy.get('#error').should('not.be.visible');cy.get('#result-time').should('have.text','—');
 });
 it('handles optional fields and purchase types without calculating on change',()=>{
  fill();cy.get('#calculator-form details summary').click();
  cy.get('#include-commute').check();cy.get('#commute').should('be.visible').type('60');
  cy.get('#use-disposable').check();cy.get('#expenses').should('be.visible').type('1000');
  cy.get('#work-costs').type('200');cy.get('#basis').select('exact');cy.get('#manual-hours').should('be.visible').type('200');
  cy.get('[data-kind="installments"]').click();cy.get('#installments').should('be.visible').type('10');
  cy.get('#result-time').should('have.text','—');calculate();cy.get('#total').should('contain.text','3.500,00');
  cy.get('[data-kind="monthly"]').click();cy.get('#result-time').should('have.text','—');
  calculate();cy.get('#annual').should('be.visible').and('contain.text','4.200,00');
 });
});
