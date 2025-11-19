### Test Coverage
Component tests have been written for critical UI components to ensure they function correctly in isolation. The test suite includes:

#### 1. **ThumbnailUpload Component** (`ThumbnailUpload.test.jsx`)
- **Image Upload Functionality**
  - File selection and preview rendering
  - Base64 encoding verification
  - Image dimension validation
- **YouTube URL Input**
  - URL format validation
  - Embed URL transformation
  - Preview iframe rendering
- **Mode Switching**
  - Toggle between image and YouTube modes
  - State persistence during mode changes
  - Rapid switching edge cases
- **CSS Class Verification**
  - Radio button styling
  - Input field classes
  - Container layout classes
- **Edge Cases**
  - Non-YouTube URLs in YouTube input
  - Partial YouTube URLs
  - Case-insensitive URL checking
  - Thumbnail prop changes (image ↔ YouTube)

#### 2. **Login Component** (`Login.test.jsx`)
- **Rendering**
  - Form elements (email, password inputs)
  - Submit button
  - Link to registration page
  - Correct input attributes (type, name, id, autocomplete, placeholder, required)
  
- **Form Input**
  - Email state updates on typing
  - Password state updates on typing
  - Multiple field interactions
  
- **Form Validation**
  - Email format validation (@ symbol requirement)
  - Invalid email formats handling
  - Edge case emails (e.g., `user@domain` without TLD)
  
- **Form Submission - Success**
  - API call with correct credentials
  - Token storage via context
  - Navigation to home page
  - Context login method invocation
  
- **Form Submission - Error**
  - Invalid credentials error display
  - Network error handling
  - No navigation on failure
  - Error message rendering
  
- **Loading State**
  - Loading spinner display during submission
  - Button disabled state when loading
  - Button text change ("Signing in...")
  - Re-enabling after success/failure
  
- **Edge Cases**
  - Form submission via Enter key
  - Rapid form submissions
  - Empty field handling

**Test Statistics**: 20+ test cases covering all user interactions and error scenarios

#### 3. **Toast Component** (`Toast.test.jsx`)
- **Message Rendering**
  - Error messages
  - Success messages
  - Info messages
  - Long messages (layout stress test)
  
- **Styling & Visual**
  - Error type: red background (`bg-red-500`)
  - Success type: green background (`bg-green-500`)
  - Info type: blue background (`bg-blue-500`)
  - Default type fallback (error)
  - White text color
  - Positioning classes (fixed, top-20, right-4, z-50)
  - Animation class (`animate-slide-in`)
  
- **User Interaction**
  - Close button click
  - Multiple rapid clicks handling
  - SVG icon rendering (X button)
  
- **Auto-dismiss Behavior**
  - Automatic close after 5 seconds
  - No premature closing (before 5s)
  - Timer cleanup on unmount
  - Prevents callback on unmounted component
  
- **Accessibility**
  - Button role for close action
  - Proper icon sizing (w-5, h-5)

**Test Statistics**: 15+ test cases with timer mocking and cleanup verification

## End-to-End Testing
## UI Testing
/* eslint-disable no-undef */
we have to add this line at the head of UI test because eslint can not define Cypress
error  'cy' is not defined
error  'Cypress' is not defined  
### Test Location
`frontend/cypress/e2e/admin-happy-path.cy.js`

### Happy Path Scenario
The E2E test validates the complete admin workflow:

#### 1. **User Registration**
- New user account creation with email, password, and name
- Form validation
- Successful redirect to home page after registration
- Authentication state verification

#### 2. **Create Listing**
- Navigation to hosted listings page
- Form interaction with multiple input types (text, select, number)
- Dynamic bedroom/bed configuration
- Amenity selection via checkboxes
- Form submission and data persistence

#### 3. **Update Listing (Title & Thumbnail)**
- Edit existing listing
- Modify listing title
- Switch thumbnail type from image to YouTube video
- URL input validation
- Save changes and verify updates

#### 4. **Publish Listing**
- Open publish modal
- Set availability date range
- Confirm publication
- Verify listing status change

#### 5. **Unpublish Listing**
- Toggle listing availability
- Verify status change from published to unpublished
- Re-publish for subsequent booking test

#### 6. **Make Booking**
- Navigate to public listings view
- Find and view specific listing
- Select booking dates
- Submit booking request
- Verify booking creation (success message removed as per requirements)

#### 7. **Logout**
- Clear user session
- Verify authentication state change
- Confirm UI updates (login/register links visible)

#### 8. **Login**
- Re-authenticate with existing credentials
- Verify successful login
- Confirm user can access their listings
- Data persistence verification
