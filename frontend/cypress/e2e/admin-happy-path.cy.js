/* eslint-disable no-undef */
describe('Admin Happy Path', () => {
  const timestamp = Date.now();
  const testUser = {
    email: `admin${timestamp}@test.com`,
    password: 'TestPassword123!',
    name: 'Test Admin'
  };

  const testListing = {
    title: `Beautiful Test Apartment ${timestamp}`,
    address: '123 Test Street, Sydney, NSW 2000',
    price: '150',
    propertyType: 'Apartment',
    bathrooms: '2',
    updatedTitle: `Luxury Beachfront Apartment ${timestamp}`
  };

  beforeEach(() => {
    // Visit the application (uses baseUrl from config)
    cy.visit('/');
  });

  it('completes the admin happy path flow', () => {
    // ============================================
    // 1. REGISTER SUCCESSFULLY
    // ============================================
    cy.log('Step 1: Register a new account');
    
    // Navigate to register page - Link renders as 'Sign Up' button
    cy.contains('Sign Up').click();
    cy.url().should('include', '/register');
    
    // Fill in registration form
    cy.get('input[name="name"]').type(testUser.name);
    cy.get('input[name="email"]').type(testUser.email);
    cy.get('input[name="password"]').type(testUser.password);
    cy.get('input[name="confirmPassword"]').type(testUser.password);
    
    // Submit registration - Button text is "Create account"
    cy.contains('button', 'Create account').click();
    
    // Verify successful registration and redirect to home
    cy.url().should('eq', Cypress.config().baseUrl + '/');
    cy.contains('Logout').should('be.visible');

    // ============================================
    // 2. CREATE A NEW LISTING SUCCESSFULLY
    // ============================================
    cy.log('Step 2: Create a new listing');
    
    // Navigate to hosted listings - Link shows as "My listings"
    cy.contains('My listings').click();
    cy.url().should('include', '/hosted-listings');
    
    // Click create new listing button
    cy.contains('button', 'Create New Listing').click();
    cy.url().should('include', '/create-listing');
    
    // Fill in basic listing details - Use id selectors since inputs use id, not name
    cy.get('input#title').clear().type(testListing.title);
    cy.get('input#address').clear().type(testListing.address);
    cy.get('input#price').clear().type(testListing.price);
    cy.get('select#propertyType').select(testListing.propertyType);
    cy.get('input#bathrooms').clear().type(testListing.bathrooms);
    
    // Add bedroom using the "+ Add Bedroom" button
    cy.contains('button', 'Add Bedroom').click();
    
    // Wait for bedroom to be added
    cy.wait(300);
    
    // Verify bedroom 1 appears
    cy.contains('Bedroom 1').should('be.visible');
    
    // The bedroom div has class 'border border-gray-300 rounded-lg p-4 bg-gray-50'
    // Find the bedroom container and then select within it
    cy.contains('h4', 'Bedroom 1')
      .closest('.bg-gray-50')
      .within(() => {
        // Select the bed type dropdown and change to Queen
        cy.get('select').select('Queen');
        
        // Verify the count is 1
        cy.get('input[type="number"]').should('have.value', '1');
      });
    
    // Select amenities - use checkboxes
    cy.contains('label', 'WiFi').find('input[type="checkbox"]').check();
    cy.contains('label', 'Kitchen').find('input[type="checkbox"]').check();
    cy.contains('label', 'Air Conditioning').find('input[type="checkbox"]').check();
    
    // Verify form is filled before submitting
    cy.get('input#title').should('have.value', testListing.title);
    cy.get('input#address').should('have.value', testListing.address);
    cy.get('input#price').should('have.value', testListing.price);
    cy.get('input#bathrooms').should('have.value', testListing.bathrooms);
    
    // Submit the form
    cy.contains('button', 'Create Listing').click();
    
    // // Wait for navigation and listing creation
    cy.url({ timeout: 10000 }).should('include', '/hosted-listings');
    
    // Verify listing appears on the page
    cy.contains(testListing.title, { timeout: 2000 }).should('be.visible');

    // ============================================
    // 3. UPDATE THUMBNAIL AND TITLE SUCCESSFULLY
    // ============================================
    cy.log('Step 3: Update listing thumbnail and title');
    
    // Wait a bit to ensure listing is fully loaded
    cy.wait(500);
    
    // Click edit button on the listing - be more specific
    cy.contains(testListing.title)
      .closest('.bg-white')
      .within(() => {
        cy.contains('button', 'Edit').click();
      });
    
    cy.url().should('include', '/edit-listing');
    
    // Update title - Use id selector
    cy.get('input#title').clear().type(testListing.updatedTitle);
    
    // Upload thumbnail (YouTube URL)
    // Click the YouTube Video radio button
    cy.contains('label', 'YouTube Video').click();
    cy.wait(200);
    
    // Type YouTube URL
    cy.get('input[type="url"]').clear().type('https://www.youtube.com/embed/dQw4w9WgXcQ');
    
    // Save changes
    cy.contains('button', 'Save Changes').click();
    
    // Verify redirect and updated title
    cy.url({ timeout: 10000 }).should('include', '/hosted-listings');
    cy.contains(testListing.updatedTitle, { timeout: 10000 }).should('be.visible');

    // ============================================
    // 4. PUBLISH A LISTING SUCCESSFULLY
    // ============================================
    cy.log('Step 4: Publish the listing');
    
    cy.wait(500);
    
    // Click publish button
    cy.contains(testListing.updatedTitle)
      .closest('.bg-white')
      .within(() => {
        cy.contains('button', 'Publish').click();
      });
    
    // Wait for modal to appear
    cy.wait(500);
    
    // Fill in availability dates in the modal
    cy.get('input[type="date"]').first().clear().type('2025-12-01');
    cy.get('input[type="date"]').last().clear().type('2025-12-31');
    
    // Confirm publish
    cy.contains('button', 'Publish Listing').click();
    
    // Wait for publish to complete
    cy.wait(1000);
    
    // Verify listing is published
    cy.contains('Published', { timeout: 10000 }).should('be.visible');

    // ============================================
    // 5. UNPUBLISH A LISTING SUCCESSFULLY
    // ============================================
    cy.log('Step 5: Unpublish the listing');
    
    cy.wait(500);
    
    // Click unpublish button
    cy.contains(testListing.updatedTitle)
      .closest('.bg-white')
      .within(() => {
        cy.contains('button', 'Unpublish').click();
      });
    
    // Wait for unpublish to complete
    cy.wait(1000);
    
    // Verify listing is unpublished - check for Publish button instead
    cy.contains(testListing.updatedTitle)
      .closest('.bg-white')
      .within(() => {
        cy.contains('button', 'Publish').should('be.visible');
      });

    // Re-publish for booking test
    cy.log('Re-publishing listing for booking test');
    
    cy.contains(testListing.updatedTitle)
      .closest('.bg-white')
      .within(() => {
        cy.contains('button', 'Publish').click();
      });
    
    cy.wait(500);
    
    cy.get('input[type="date"]').first().clear().type('2025-12-01');
    cy.get('input[type="date"]').last().clear().type('2025-12-31');
    cy.contains('button', 'Publish Listing').click();
    
    // Wait for publish to complete
    cy.wait(1000);

    // ============================================
    // 6. MAKE A BOOKING SUCCESSFULLY
    // ============================================
    cy.log('Step 6: Make a booking');
    
    // Navigate to all listings page
    cy.contains('All listings').click();
    cy.url().should('eq', Cypress.config().baseUrl + '/');
    
    // Wait for listings to load
    cy.wait(1000);
    
    // Find and click on the listing
    cy.contains(testListing.updatedTitle, { timeout: 10000 }).click();
    cy.url().should('include', '/listing/');
    
    // Wait for listing details to load
    cy.wait(500);
    
    // Fill in booking dates
    cy.get('input[type="date"]').first().clear().type('2025-12-10');
    cy.get('input[type="date"]').last().clear().type('2025-12-15');
    
    // Submit booking
    cy.contains('button', 'Book Now').click();

    // ============================================
    // 7. LOGOUT SUCCESSFULLY
    // ============================================
    cy.log('Step 7: Logout from the application');
    
    cy.wait(500);
    
    // Click logout button
    cy.contains('button', 'Logout').click();
    
    // Verify logout - should see login/register links
    cy.contains('Login', { timeout: 5000 }).should('be.visible');
    cy.contains('Sign Up').should('be.visible');
    cy.contains('button', 'Logout').should('not.exist');

    // ============================================
    // 8. LOGIN BACK SUCCESSFULLY
    // ============================================
    cy.log('Step 8: Login back into the application');
    
    // Navigate to login page
    cy.contains('Login').click();
    cy.url().should('include', '/login');
    
    // Fill in login credentials
    cy.get('input[name="email"]').type(testUser.email);
    cy.get('input[name="password"]').type(testUser.password);
    
    // Submit login
    cy.contains('button', 'Sign in').click();
    
    // Verify successful login
    cy.url({ timeout: 10000 }).should('eq', Cypress.config().baseUrl + '/');
    cy.contains('button', 'Logout').should('be.visible');
    
    // Verify user can see their listings
    cy.contains('My listings').click();
    cy.url().should('include', '/hosted-listings');
    cy.contains(testListing.updatedTitle, { timeout: 10000 }).should('be.visible');
  });
});