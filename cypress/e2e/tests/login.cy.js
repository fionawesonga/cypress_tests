describe('Login Page', () => {
  beforeEach(() => {
    cy.clearCookies();
    cy.clearLocalStorage();
    cy.visit('https://carbontrack-three.vercel.app/login');
  });

  it('should display the login form correctly', () => {
    cy.get('img[alt="carbon-track logo"]').should('be.visible');
    cy.get('h1').contains('Carbon Track').should('be.visible');
    cy.get('p').contains('Welcome back').should('be.visible');
    cy.get('h2').contains('Sign In').should('be.visible');
    cy.get('input[type="email"]').should('be.visible');
    cy.get('input[type="password"]').should('be.visible');
    cy.get('button[type="submit"]').contains('Sign In').should('be.visible');
    cy.get('a[href="/forgot-password"]').should('be.visible');
    cy.get('a[href="/get-started"]').should('be.visible');
  });

  it('should show/hide password when eye icon is clicked', () => {
    const password = 'testPassword123';
    cy.get('input[type="password"]').type(password);
    cy.get('input[type="password"]').should('have.attr', 'type', 'password');
    cy.get('button').find('svg').click();
    cy.get('input[type="text"]').should('have.attr', 'type', 'text');
    cy.get('button').find('svg').click();
    cy.get('input[type="password"]').should('have.attr', 'type', 'password');
  });

  it('should show validation errors for empty fields', () => {
    cy.get('button[type="submit"]').click();
    cy.get('input[type="email"]').should('have.attr', 'required');
    cy.get('input[type="password"]').should('have.attr', 'required');
  });

  it('should show error message on login failure', () => {
    cy.intercept('POST', '**/api/login', {
      statusCode: 401,
      body: {
        error: 'Invalid credentials'
      }
    }).as('loginRequest');
    
    cy.get('input[type="email"]').type('invalid@example.com');
    cy.get('input[type="password"]').type('invalidPassword');
    cy.get('button[type="submit"]').click();
    cy.wait('@loginRequest');
    cy.get('body').then(($body) => {
      if ($body.find('.text-red-500').length > 0) {
        cy.log('Found error message elements:');
        cy.get('.text-red-500').each(($el, index) => {
          cy.log(`Error element ${index + 1}: ${$el[0].outerHTML}`);
          cy.log(`Error text ${index + 1}: "${$el.text()}"`);
        });
      } else {
        cy.log('No elements with text-red-500 class found');
      }
      
      if ($body.find('.text-sm').length > 0) {
        cy.log('Found text-sm elements:');
        cy.get('.text-sm').each(($el, index) => {
          cy.log(`Text-sm element ${index + 1}: ${$el[0].outerHTML}`);
          cy.log(`Text-sm content ${index + 1}: "${$el.text()}"`);
        });
      }
    });
  
    cy.get('p.text-red-500.text-sm').should('be.visible').then(($el) => {
      const actualText = $el.text();
      cy.log(`Actual error message: "${actualText}"`);
    
      expect(actualText.toLowerCase()).to.include('invalid');
    });
  });

  it('should show loading state during login', () => {
    cy.intercept('POST', '**/api/login', (req) => {
      req.reply({
        statusCode: 200,
        body: {
          user: {
            user_type: 'factory'
          }
        }
      });
    }).as('loginRequest');
    
    cy.get('input[type="email"]').type('valid@example.com');
    cy.get('input[type="password"]').type('validPassword');
   
    cy.get('button[type="submit"]').then(($btn) => {
      cy.log(`Button text before click: "${$btn.text()}"`);
      cy.log(`Button classes: "${$btn.attr('class')}"`);
    });
    
    cy.get('button[type="submit"]').click();
    
  
    cy.get('button[type="submit"]').should(($button) => {
      const buttonText = $button.text();
      cy.log(`Button text after click: "${buttonText}"`);
      

      expect(buttonText.toLowerCase()).to.include('logging');
    });
  
    cy.wait('@loginRequest', { timeout: 10000 }).then((interception) => {
      cy.log('Login request completed');
      cy.log('Response status:', interception.response.statusCode);
      cy.log('Response body:', interception.response.body);
    });
   
    cy.get('button[type="submit"]').should('contain', 'Sign In');
  });

  it('should redirect to factory dashboard on successful login with factory user type', () => {
    cy.intercept('POST', '**/api/login', (req) => {
      req.reply({
        statusCode: 200,
        body: {
          user: {
            user_type: 'factory'
          }
        }
      });
    }).as('loginRequest');
    
    cy.get('input[type="email"]').type('factory@example.com');
    cy.get('input[type="password"]').type('factoryPassword');
    cy.get('button[type="submit"]').click();
    
    cy.wait('@loginRequest').then((interception) => {
      cy.log('Factory login request completed');
      cy.log('Response status:', interception.response.statusCode);
      cy.log('Response body:', interception.response.body);
    });
    
    cy.get('p.text-green-600').should('be.visible').then(($el) => {
      const successText = $el.text();
      cy.log(`Success message: "${successText}"`);
      expect(successText.toLowerCase()).to.include('login successful');
    });
  
    cy.url().should('include', '/factory-dashboard', { timeout: 10000 }).then((url) => {
      cy.log(`Redirected to: ${url}`);
    });
  });

  it('should redirect to ktda dashboard on successful login with ktda user type', () => {
    cy.intercept('POST', '**/api/login', (req) => {
      req.reply({
        statusCode: 200,
        body: {
          user: {
            user_type: 'ktda'
          }
        }
      });
    }).as('loginRequest');
    
    cy.get('input[type="email"]').type('ktda@example.com');
    cy.get('input[type="password"]').type('ktdaPassword');
    cy.get('button[type="submit"]').click();
    
    cy.wait('@loginRequest').then((interception) => {
      cy.log('KTDA login request completed');
      cy.log('Response status:', interception.response.statusCode);
      cy.log('Response body:', interception.response.body);
    });
    
    cy.get('p.text-green-600').should('be.visible').then(($el) => {
      const successText = $el.text();
      cy.log(`Success message: "${successText}"`);
      expect(successText.toLowerCase()).to.include('login successful');
    });
 
    cy.url().should('include', '/ktda-dashboard', { timeout: 10000 }).then((url) => {
      cy.log(`Redirected to: ${url}`);
    });
  });

  it('should navigate to forgot password page when link is clicked', () => {
    cy.get('a[href="/forgot-password"]').click();
    cy.url().should('include', '/forgot-password');
  });

  it('should navigate to sign up page when link is clicked', () => {
    cy.get('a[href="/get-started"]').click();
    cy.url().should('include', '/get-started');
  });
});