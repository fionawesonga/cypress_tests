describe('SignupPage', () => {
  beforeEach(() => {
    cy.visit('https://carbontrack-three.vercel.app/factory-manager-signup');
    cy.intercept('GET', '/api/factories', {
      statusCode: 200,
      body: [
        { factory_id: '1', factory_name: 'Factory A' },
        { factory_id: '2', factory_name: 'Factory B' },
        { factory_id: '3', factory_name: 'Factory C' }
      ]
    }).as('fetchFactories');
    cy.intercept('POST', '/api/signup', {
      statusCode: 200,
      body: { success: true, message: 'Signup successful!' }
    }).as('signupRequest');
  });

  it('should display the signup form correctly', () => {
    cy.get('img[alt="carbon-track logo"]').should('be.visible');
    cy.contains('h1', 'Carbon Track').should('be.visible');
    cy.contains('p', 'Welcome to Carbon Track').should('be.visible');
    cy.get('form').should('be.visible');
    cy.get('input[name="first_name"]').should('be.visible');
    cy.get('input[name="last_name"]').should('be.visible');
    cy.get('input[name="email"]').should('be.visible');
    cy.get('input[name="phone_number"]').should('be.visible');
    cy.get('select[name="factory"]').should('be.visible');
    cy.get('input[name="password"]').should('be.visible');
    cy.get('input[name="confirmPassword"]').should('be.visible');
    cy.get('button[type="submit"]').contains('Sign Up').should('be.visible');
    cy.contains('Already have an account?').should('be.visible');
    cy.get('a[href="/login"]').contains('Sign In').should('be.visible');
  });

  it('should allow toggling password visibility', () => {
    cy.get('input[name="password"]').should('have.attr', 'type', 'password');
    cy.get('input[name="password"]').parent().find('button').click();
    cy.get('input[name="password"]').should('have.attr', 'type', 'text');
    cy.get('input[name="password"]').parent().find('button').click();
    cy.get('input[name="password"]').should('have.attr', 'type', 'password');
    cy.get('input[name="confirmPassword"]').should('have.attr', 'type', 'password');
    cy.get('input[name="confirmPassword"]').parent().find('button').click();
    cy.get('input[name="confirmPassword"]').should('have.attr', 'type', 'text');
  });

  it('should validate password length', () => {
    cy.get('input[name="password"]').type('short');
    cy.get('input[name="confirmPassword"]').type('short');
    cy.contains('Password has to be at least 8 characters').should('be.visible');
    cy.get('input[name="password"]').clear().type('longpassword');
    cy.contains('Password has to be at least 8 characters').should('not.exist');
  });

  it('should validate password match', () => {
    cy.get('input[name="password"]').type('password123');
    cy.get('input[name="confirmPassword"]').type('password123');
    cy.contains('Passwords do not match').should('not.exist');
    cy.get('input[name="confirmPassword"]').clear().type('different');
    cy.contains('Passwords do not match').should('be.visible');
  });

  it('should format phone number input', () => {
    cy.get('input[name="phone_number"]').type('123-456-7890');
    cy.get('input[name="phone_number"]').should('have.value', '1234567890');
    cy.get('input[name="phone_number"]').type('123456789012345');
    cy.get('input[name="phone_number"]').should('have.value', '123456789012345');
  });

  it('should display factory options', () => {
    cy.wait('@fetchFactories');
    cy.get('select[name="factory"] option').should('have.length', 4);
    cy.get('select[name="factory"] option').eq(0).should('have.value', '');
    cy.get('select[name="factory"] option').eq(1).should('have.value', '1').and('contain', 'Factory A');
    cy.get('select[name="factory"] option').eq(2).should('have.value', '2').and('contain', 'Factory B');
    cy.get('select[name="factory"] option').eq(3).should('have.value', '3').and('contain', 'Factory C');
  });

  it('should show loading state during signup', () => {
    cy.intercept('POST', '/api/signup', (req) => {
      req.reply({
        delay: 2000,
        statusCode: 200,
        body: { success: true, message: 'Signup successful!' }
      });
    }).as('signupRequest');
    
    cy.fillSignupForm();
    
    cy.get('button[type="submit"]').invoke('text').then((initialText) => {
      cy.get('button[type="submit"]').click();
      
      cy.get('button[type="submit"]').should(($button) => {
        const buttonText = $button.text();
        expect(buttonText).not.to.eq(initialText) || $button.is(':disabled');
      });
      
      cy.wait('@signupRequest');
    });
  });

  it('should handle successful signup', () => {
    cy.fillSignupForm();
    cy.get('button[type="submit"]').click();
    cy.wait('@signupRequest');
    cy.contains('Signup successful!').should('be.visible');
    cy.url().should('include', '/login', { timeout: 3000 });
  });

  it('should handle API errors', () => {
    cy.intercept('POST', '/api/signup', {
      statusCode: 400,
      body: { error: 'Email already in use' }
    }).as('signupError');
    cy.fillSignupForm();
    cy.get('button[type="submit"]').click();
    cy.wait('@signupError');
    cy.contains('Email already in use').should('be.visible');
  });

  it('should require all fields', () => {
    cy.get('button[type="submit"]').click();
    cy.get('input:invalid').should('have.length', 6);
  });
});

Cypress.Commands.add('fillSignupForm', () => {
  cy.get('input[name="first_name"]').type('John');
  cy.get('input[name="last_name"]').type('Doe');
  cy.get('input[name="email"]').type('john.doe@example.com');
  cy.get('input[name="phone_number"]').type('1234567890');
  cy.get('select[name="factory"]').select('1');
  cy.get('input[name="password"]').type('password123');
  cy.get('input[name="confirmPassword"]').type('password123');
});