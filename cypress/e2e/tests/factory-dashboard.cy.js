describe('DashboardPage', () => {
  beforeEach(() => {
    cy.intercept('GET', '/api/emissions*', { fixture: 'emissions.json' }).as('getEmissions');
    cy.intercept('GET', '/api/energy*', { fixture: 'energy.json' }).as('getEnergy');
    cy.visit('https://carbontrack-three.vercel.appdashboard');
    cy.wait(['@getEmissions', '@getEnergy']);
  });

  it('displays dashboard elements correctly', () => {
    cy.get('h2').contains('Factory Dashboard').should('be.visible');
    cy.get('p').contains('Real-time monitoring for individual factory operations').should('be.visible');
    
    cy.get('.bg-slate-700').should('have.length', 4);
    
    cy.get('.bg-slate-700').eq(0).within(() => {
      cy.contains("Today's total CO2 emissions").should('be.visible');
      cy.contains(/kgs$/).should('be.visible');
    });
    
    cy.get('.bg-slate-700').eq(1).within(() => {
      cy.contains("This month total CO2 emissions").should('be.visible');
      cy.contains(/kgs$/).should('be.visible');
    });
    
    cy.get('.bg-slate-700').eq(2).within(() => {
      cy.contains("Indirect Emissions").should('be.visible');
      cy.contains(/kgs$/).should('be.visible');
    });
  });

  it('renders charts correctly', () => {
    cy.contains('CO2 Levels Over Time').should('be.visible');
    cy.get('.recharts-bar-chart').should('be.visible');
    
    cy.contains('Current CO2 Emissions').should('be.visible');
    cy.get('.recharts-line-chart').should('be.visible');
    
    cy.contains('Live CO₂ Emissions').should('be.visible');
    cy.get('.recharts-area-chart').should('be.visible');
  });

  it('navigates to factory profile page', () => {
    cy.get('a[href="/factory-profile"]').click();
    cy.url().should('include', '/factory-profile');
  });

  it('updates data when date changes', () => {
    cy.intercept('GET', '/api/emissions?date=2023-06-15', { fixture: 'emissions-june.json' }).as('getJuneEmissions');
    cy.intercept('GET', '/api/energy?date=2023-06-15', { fixture: 'energy-june.json' }).as('getJuneEnergy');
    
    cy.get('.calendar-input').click();
    cy.get('.calendar-day').contains('15').click();
    
    cy.wait(['@getJuneEmissions', '@getJuneEnergy']);
    
    cy.get('.bg-slate-700').eq(0).within(() => {
      cy.contains(/0.045632 kgs$/).should('be.visible');
    });
  });
});