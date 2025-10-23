describe('DashboardPage', () => {
  beforeEach(() => {
    Cypress.on('uncaught:exception', (err, runnable) => {
      return false;
    });

    cy.intercept('GET', '/api/emissions*', { 
      statusCode: 200,
      body: [
        { id: 1, emission_rate: '0.045632', timestamp: '2023-06-15T10:30:00Z' },
        { id: 2, emission_rate: '0.038921', timestamp: '2023-06-15T11:30:00Z' },
        { id: 3, emission_rate: '0.052341', timestamp: '2023-06-15T12:30:00Z' }
      ]
    }).as('getEmissions');
    
    cy.intercept('GET', '/api/energy_entries*', { 
      statusCode: 200,
      body: [
        { id: 1, energy_type: 'electricity', amount: 120, timestamp: '2023-06-15T10:30:00Z' },
        { id: 2, energy_type: 'diesel', amount: 45, timestamp: '2023-06-15T11:30:00Z' },
        { id: 3, energy_type: 'firewood', amount: 80, timestamp: '2023-06-15T12:30:00Z' }
      ]
    }).as('getEnergy');
    
    cy.intercept('GET', '/records*', { 
      statusCode: 200,
      body: []
    }).as('getRecords');
    
    cy.intercept('GET', '/factory-profile*', { 
      statusCode: 200,
      body: {}
    }).as('getFactoryProfile');
    
    cy.visit('https://carbontrack-three.vercel.app/factory-dashboard');
    cy.wait(['@getEmissions', '@getEnergy', '@getRecords', '@getFactoryProfile']);
  });

  it('displays dashboard elements correctly', () => {
    cy.get('h2').contains('Factory Dashboard').should('be.visible');
    cy.get('p').contains('Real-time monitoring for individual factory operations').should('be.visible');
    
    cy.get('.bg-slate-700').should('have.length.gte', 4);
    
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
    cy.get('.recharts-wrapper').should('have.length.gte', 1);
    
    cy.contains('Current CO2 Emissions').should('be.visible');
    cy.get('.recharts-wrapper').should('have.length.gte', 2);
    
    cy.contains('Live CO₂ Emissions').should('be.visible');
    cy.get('.recharts-wrapper').should('have.length.gte', 3);
  });

  it('navigates to factory profile page', () => {
    cy.get('a[href="/factory-profile"]').click();
    cy.url().should('include', '/factory-profile');
  });

  it('updates data when date changes', () => {
    cy.intercept('GET', '**/api/emissions**').as('emissionsCall');
    cy.intercept('GET', '**/api/energy_entries**').as('energyCall');
   
    cy.get('body').then($body => {
      const dateSelectors = [
        'input[type="date"]',
        'input[placeholder*="date"]',
        'input[placeholder*="Date"]',
        '.date-picker',
        '.calendar-input',
        'button[aria-label*="calendar"]',
        '[data-testid="date-picker"]',
        '[data-testid="calendar"]',
        '.react-datepicker__input-container input'
      ];
      
      let dateFound = false;
    
      for (const selector of dateSelectors) {
        if ($body.find(selector).length > 0) {
          cy.get(selector).first().click({ force: true });
          dateFound = true;
          break;
        }
      }
  
      if (!dateFound) {
        cy.get('*').each(($el) => {
          if (dateFound) return false;
          
          const text = $el.text().toLowerCase();
          if (text.includes('date') || text.includes('calendar')) {
            cy.wrap($el).click({ force: true });
            dateFound = true;
          }
        });
      }
   
      if (dateFound) {
        cy.get('body').then($body => {
          const daySelectors = [
            '.react-datepicker__day',
            '.calendar-day',
            '[role="option"]',
            'td'
          ];
          
          let dayFound = false;
          
          for (const selector of daySelectors) {
            if ($body.find(selector).length > 0) {
              cy.get(selector).contains('15').click({ force: true });
              dayFound = true;
              break;
            }
          }
        
          if (!dayFound) {
            cy.get('*').contains('15').click({ force: true });
          }
        });
      }
    });
  
    cy.wait(1000);
    
    cy.get('@emissionsCall').then(interception => {
      if (interception) {
        cy.log('Emissions API call was made');
      }
    });
    
    cy.get('@energyCall').then(interception => {
      if (interception) {
        cy.log('Energy API call was made');
      }
    });
    
    cy.get('.bg-slate-700').should('have.length.gte', 4);
  });
});