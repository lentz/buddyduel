describe('Deep links', () => {
  function finishLogin() {
    // The Auth0 callback sets the user cookie and redirects to the root.
    cy.setCookie('userId', 'google-oauth2|1234567');
    cy.visit('/');
  }

  beforeEach(() => {
    cy.intercept('GET', '/api/duels?status=active,suspended', []);
    cy.intercept('GET', '/api/duels/sports', []);
    cy.intercept('GET', '/api/duel-weeks?current=true', []);
    cy.intercept('GET', '/api/duels?status=pending', []);
  });

  it('waits for login and restores the requested profile URL only once', () => {
    cy.intercept('GET', '/api/profile', {
      winnings: 150,
      record: { wins: 88, losses: 77, pushes: 9 },
    }).as('profile');

    cy.visit('/profile?view=all#results');
    cy.contains('a', 'Sign Up / Login').should('be.visible');
    cy.get('@profile.all').should('have.length', 0);

    finishLogin();

    cy.location('pathname').should('equal', '/profile');
    cy.location('search').should('equal', '?view=all');
    cy.location('hash').should('equal', '#results');
    cy.contains('Lifetime record: 88-77-9').should('be.visible');

    cy.get('.navbar-brand').click();
    cy.contains('Current Duel Weeks').should('be.visible');
    cy.location('pathname').should('equal', '/');
  });

  it('returns to the selected duel after sign-up', () => {
    const id = '5e5ad520dad2ae00176bf7a4';
    cy.intercept('GET', `/api/duels/${id}`, { fixture: 'duel' }).as('duel');
    cy.intercept('GET', `/api/duel-weeks?duelId=${id}`, {
      fixture: 'nflDuelWeeks',
    }).as('weeks');

    cy.visit(`/duels/${id}`);
    cy.contains('a', 'Sign Up / Login').should('be.visible');
    cy.get('@duel.all').should('have.length', 0);
    cy.get('@weeks.all').should('have.length', 0);

    finishLogin();

    cy.location('pathname').should('equal', `/duels/${id}`);
    cy.get('h2').should('contain', 'NFL vs. Another User');
  });

  it('keeps a duel week link across a refresh of the login page', () => {
    cy.fixture('nflDuelWeeks').then(([week]) => {
      const path = `/duel-weeks/${week._id}`;
      cy.intercept('GET', `/api${path}`, week).as('week');

      cy.visit(path);
      cy.contains('a', 'Sign Up / Login').should('be.visible');
      cy.location('pathname').should('equal', path);
      cy.reload();
      cy.contains('a', 'Sign Up / Login').should('be.visible');
      cy.get('@week.all').should('have.length', 0);

      finishLogin();

      cy.location('pathname').should('equal', path);
      cy.get('h2').should('contain', week.description);
    });
  });

  it('forgets the link if the guest goes home before logging in', () => {
    cy.visit('/profile');
    cy.contains('a', 'Sign Up / Login').should('be.visible');
    cy.get('.navbar-brand').click();
    cy.location('pathname').should('equal', '/');

    finishLogin();

    cy.contains('Current Duel Weeks').should('be.visible');
    cy.location('pathname').should('equal', '/');
  });
});
