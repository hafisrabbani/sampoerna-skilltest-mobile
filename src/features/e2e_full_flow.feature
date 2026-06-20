Feature: End-to-End Full Purchase Flow
  As a Swag Labs mobile user
  I want to complete a full purchase journey from login to order confirmation
  So that I can validate the entire application flow works correctly

  # ─────────────────────────────────────────────────────────────────────────────
  # HAPPY PATH — Standard User
  # ─────────────────────────────────────────────────────────────────────────────

  @e2e @smoke
  Scenario: M-E2E-001 Full purchase flow — single item
    Given I am on the login screen
    When I enter "standard_user" in the username field
    And I enter "secret_sauce" in the password field
    And I tap the Login button
    Then I should be navigated to the products inventory screen
    And I should see exactly 6 product items in grid view

    When I add "Sauce Labs Bolt T-Shirt" to the cart
    Then the cart badge count should be "1"
    And the "Remove" button should be visible for "Sauce Labs Bolt T-Shirt"

    When I open the cart
    Then I should be on the cart page
    And the cart should contain "Sauce Labs Bolt T-Shirt"

    When I tap "Checkout"
    Then I should be on checkout step 1

    When I fill checkout info "John" "Doe" "12345" on step 1
    And I tap Continue on step 1
    Then I should be on checkout step 2
    And the subtotal should be "$15.99"
    And the tax should be "$1.28"
    And the total should be "$17.27"

    When I tap Finish on step 2
    Then I should see the order confirmation screen
    And the confirmation message should contain "Thank you for your order"

    When I tap "Back Home"
    Then I should be back on the inventory screen
    And the cart badge should not be visible

    Then I logout via side menu
    And I should remain on the login screen

  @e2e @smoke
  Scenario: M-E2E-002 Full purchase flow — multiple items with price validation
    Given I am logged in as "standard_user"

    When I add "Sauce Labs Backpack" to the cart
    And I add "Sauce Labs Bolt T-Shirt" to the cart
    And I add "Sauce Labs Onesie" to the cart
    Then the cart badge count should be "3"

    When I open the cart
    Then the cart should contain 3 items
    And the cart should contain "Sauce Labs Backpack"
    And the cart should contain "Sauce Labs Bolt T-Shirt"
    And the cart should contain "Sauce Labs Onesie"

    When I tap "Checkout"
    And I fill checkout info "Jane" "Smith" "54321" on step 1
    And I tap Continue on step 1
    Then I should be on checkout step 2
    And the order overview should contain 3 items
    And the subtotal should be "$45.98"
    And the tax should be "$3.68"
    And the total should be "$49.66"

    When I tap Finish on step 2
    Then I should see the order confirmation screen

    When I tap "Back Home"
    Then I should be back on the inventory screen
    And the cart badge should not be visible

  # ─────────────────────────────────────────────────────────────────────────────
  # PRODUCT DETAIL → CART → CHECKOUT
  # ─────────────────────────────────────────────────────────────────────────────

  @e2e @smoke
  Scenario: M-E2E-003 Add from product detail then checkout
    Given I am logged in as "standard_user"

    When I tap on product "Sauce Labs Backpack"
    Then I should be on the product detail page
    And the product detail should show name "Sauce Labs Backpack"
    And the product detail should show price "$29.99"

    When I tap "Add to cart" on the detail page
    Then the "Remove" button should be visible on detail page
    And the cart badge count should be "1"

    When I tap "Back to Products"
    Then I should be back on the inventory screen

    When I open the cart
    And I tap "Checkout"
    And I fill checkout info "Alice" "Wonder" "99999" on step 1
    And I tap Continue on step 1
    Then I should be on checkout step 2

    When I tap Finish on step 2
    Then I should see the order confirmation screen

    When I tap "Back Home"
    Then I should be back on the inventory screen
    And the cart badge should not be visible

  # ─────────────────────────────────────────────────────────────────────────────
  # CART MANAGEMENT FLOW
  # ─────────────────────────────────────────────────────────────────────────────

  @e2e @positive
  Scenario: M-E2E-004 Add items, remove one, then checkout remainder
    Given I am logged in as "standard_user"

    When I add "Sauce Labs Backpack" to the cart
    And I add "Sauce Labs Bolt T-Shirt" to the cart
    And I add "Sauce Labs Onesie" to the cart
    Then the cart badge count should be "3"

    When I open the cart
    And I tap "Remove" for cart item "Sauce Labs Onesie"
    Then the cart should contain 2 items
    And the cart badge count should be "2"
    And the cart should not contain "Sauce Labs Onesie"

    When I tap "Checkout"
    And I fill checkout info "Bob" "Builder" "11111" on step 1
    And I tap Continue on step 1
    Then I should be on checkout step 2
    And the order overview should contain 2 items

    When I tap Finish on step 2
    Then I should see the order confirmation screen

    When I tap "Back Home"
    Then I should be back on the inventory screen
    And the cart badge should not be visible

  @e2e @positive
  Scenario: M-E2E-005 Cancel mid-checkout then restart and complete
    Given I am logged in as "standard_user"
    And I have added "Sauce Labs Backpack" to the cart

    When I open the cart
    And I tap "Checkout"
    And I fill checkout info "Test" "User" "00000" on step 1
    And I tap Continue on step 1
    Then I should be on checkout step 2

    # Cancel and go back to inventory
    When I tap Cancel on step 2
    Then I should be back on the inventory screen
    And the cart badge count should be "1"

    # Re-enter checkout with same item
    When I open the cart
    And I tap "Checkout"
    And I fill checkout info "Test" "User" "00000" on step 1
    And I tap Continue on step 1
    Then I should be on checkout step 2
    And the order overview should contain 1 items

    When I tap Finish on step 2
    Then I should see the order confirmation screen

    When I tap "Back Home"
    Then I should be back on the inventory screen
    And the cart badge should not be visible

  # ─────────────────────────────────────────────────────────────────────────────
  # SORTING → CART → CHECKOUT
  # ─────────────────────────────────────────────────────────────────────────────

  @e2e @positive
  Scenario: M-E2E-006 Sort by price low to high, add cheapest item, checkout
    Given I am logged in as "standard_user"

    When I sort products by "Price (Low to High)"
    Then all product prices should be sorted ascending

    When I add "Sauce Labs Onesie" to the cart
    Then the cart badge count should be "1"

    When I open the cart
    And I tap "Checkout"
    And I fill checkout info "Price" "Test" "12345" on step 1
    And I tap Continue on step 1
    Then I should be on checkout step 2

    When I tap Finish on step 2
    Then I should see the order confirmation screen

    When I tap "Back Home"
    Then I should be back on the inventory screen
    And the cart badge should not be visible

  # ─────────────────────────────────────────────────────────────────────────────
  # NAVIGATION → CART PERSISTENCE
  # ─────────────────────────────────────────────────────────────────────────────

  @e2e @positive
  Scenario: M-E2E-007 Cart persists after navigating through menu and product detail
    Given I am logged in as "standard_user"

    When I add "Sauce Labs Backpack" to the cart
    And I add "Sauce Labs Bolt T-Shirt" to the cart
    Then the cart badge count should be "2"

    # Navigate to product detail and back
    When I tap on product "Sauce Labs Onesie"
    Then I should be on the product detail page
    When I tap "Back to Products"
    Then I should be back on the inventory screen
    And the cart badge count should be "2"

    # Open menu, use All Items, verify cart preserved
    When I open the hamburger menu
    And I tap "All Items" in the menu
    Then I should be back on the inventory screen
    And the cart badge count should be "2"

    # Verify cart contents
    When I open the cart
    Then the cart should contain 2 items
    And the cart should contain "Sauce Labs Backpack"
    And the cart should contain "Sauce Labs Bolt T-Shirt"

  # ─────────────────────────────────────────────────────────────────────────────
  # RESET STATE FLOW
  # ─────────────────────────────────────────────────────────────────────────────

  @e2e @positive
  Scenario: M-E2E-008 Reset App State clears cart mid-session
    Given I am logged in as "standard_user"

    When I add "Sauce Labs Backpack" to the cart
    And I add "Sauce Labs Bolt T-Shirt" to the cart
    And I add "Sauce Labs Onesie" to the cart
    Then the cart badge count should be "3"

    When I open the hamburger menu
    And I tap "Reset App State" in the menu
    Then the cart badge should not be visible

    # Verify can still add items and checkout normally after reset
    When I add "Sauce Labs Backpack" to the cart
    Then the cart badge count should be "1"

    When I open the cart
    And I tap "Checkout"
    And I fill checkout info "Reset" "Test" "00001" on step 1
    And I tap Continue on step 1
    Then I should be on checkout step 2

    When I tap Finish on step 2
    Then I should see the order confirmation screen

    When I tap "Back Home"
    Then I should be back on the inventory screen
    And the cart badge should not be visible

  # ─────────────────────────────────────────────────────────────────────────────
  # LIST VIEW FLOW
  # ─────────────────────────────────────────────────────────────────────────────

  @e2e @positive
  Scenario: M-E2E-009 Add items in list view then checkout
    Given I am logged in as "standard_user"

    When I switch to list view
    Then the inventory should be displayed in list view

    When I tap plus button for "Sauce Labs Backpack"
    Then the quantity for "Sauce Labs Backpack" should be "1"
    And the cart badge count should be "1"

    When I tap plus button for "Sauce Labs Backpack"
    Then the quantity for "Sauce Labs Backpack" should be "2"
    And the cart badge count should be "2"

    When I switch to grid view
    And I open the cart
    Then the cart should contain 2 items

    When I tap "Checkout"
    And I fill checkout info "List" "View" "55555" on step 1
    And I tap Continue on step 1
    Then I should be on checkout step 2

    When I tap Finish on step 2
    Then I should see the order confirmation screen

    When I tap "Back Home"
    Then I should be back on the inventory screen
    And the cart badge should not be visible

  # ─────────────────────────────────────────────────────────────────────────────
  # PERFORMANCE GLITCH USER
  # ─────────────────────────────────────────────────────────────────────────────

  @e2e @positive
  Scenario: M-E2E-010 Performance glitch user can complete full checkout
    Given I am on the login screen
    When I enter "performance_glitch_user" in the username field
    And I enter "secret_sauce" in the password field
    And I tap the Login button
    Then I should be navigated to the products inventory screen
    And I should see exactly 6 product items in grid view

    When I add "Sauce Labs Bolt T-Shirt" to the cart
    Then the cart badge count should be "1"

    When I open the cart
    And I tap "Checkout"
    And I fill checkout info "Perf" "User" "99999" on step 1
    And I tap Continue on step 1
    Then I should be on checkout step 2

    When I tap Finish on step 2
    Then I should see the order confirmation screen

    When I tap "Back Home"
    Then I should be back on the inventory screen
    And the cart badge should not be visible

    Then I logout via side menu
    And I should remain on the login screen
