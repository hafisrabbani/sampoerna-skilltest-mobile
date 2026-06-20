Feature: Checkout Flow
  As a user with items in my cart
  I want to complete the checkout process
  So that I can place my order

  Background:
    Given I am logged in as "standard_user"
    And I have added "Sauce Labs Bolt T-Shirt" to the cart
    And I am on the checkout step 1 screen via cart

  @negative @smoke
  Scenario: M-CHK-001 Checkout Step 1 empty first name
    When I fill last name "Doe" and zip code "12345" on step 1
    And I tap Continue on step 1
    Then I should see the checkout error "First Name is required"
    And I should remain on checkout step 1

  @negative
  Scenario: M-CHK-002 Checkout Step 1 empty last name
    When I fill first name "John" and zip code "12345" on step 1
    And I tap Continue on step 1
    Then I should see the checkout error "Last Name is required"
    And I should remain on checkout step 1

  @negative
  Scenario: M-CHK-003 Checkout Step 1 empty zip code
    When I fill first name "John" and last name "Doe" on step 1
    And I tap Continue on step 1
    Then I should see the checkout error "Postal Code is required"
    And I should remain on checkout step 1

  @positive
  Scenario: M-CHK-004 Cancel checkout step 1 returns to cart
    When I tap Cancel on step 1
    Then I should be on the cart page
    And the cart should contain "Sauce Labs Bolt T-Shirt"

  @positive @smoke
  Scenario: M-CHK-005 Complete checkout step 1 with valid data
    When I fill checkout info "John" "Doe" "12345" on step 1
    And I tap Continue on step 1
    Then I should be on checkout step 2
    And the order overview should be visible

  @positive
  Scenario: M-CHK-006 Checkout Step 2 verify single item price
    When I fill checkout info "John" "Doe" "12345" on step 1
    And I tap Continue on step 1
    Then the subtotal should be "$15.99"
    And the tax should be "$1.28"
    And the total should be "$17.27"

  @positive
  Scenario: M-CHK-007 Cancel on checkout step 2 returns to inventory
    When I fill checkout info "John" "Doe" "12345" on step 1
    And I tap Continue on step 1
    And I tap Cancel on step 2
    Then I should be back on the inventory screen

  @positive
  Scenario: M-CHK-008 Add additional item to cart from inventory after checkout step 2 cancel
    When I fill checkout info "John" "Doe" "12345" on step 1
    And I tap Continue on step 1
    And I tap Cancel on step 2
    When I add "Sauce Labs Backpack" to the cart
    Then the cart badge count should be "2"
    And the "Remove" button should be visible for "Sauce Labs Backpack"

  @positive
  Scenario: M-CHK-009 Re-enter checkout with 2 items
    When I fill checkout info "John" "Doe" "12345" on step 1
    And I tap Continue on step 1
    And I tap Cancel on step 2
    And I add "Sauce Labs Backpack" to the cart
    And I open the cart
    And I tap "Checkout"
    And I fill checkout info "John" "Doe" "12345" on step 1
    And I tap Continue on step 1
    Then I should be on checkout step 2
    And the order overview should contain 2 items

  @edge
  Scenario: M-CHK-010 Checkout Step 2 multiple items price sum validation
    When I fill checkout info "John" "Doe" "12345" on step 1
    And I tap Continue on step 1
    And I tap Cancel on step 2
    And I add "Sauce Labs Backpack" to the cart
    And I open the cart
    And I tap "Checkout"
    And I fill checkout info "John" "Doe" "12345" on step 1
    And I tap Continue on step 1
    Then the subtotal should be "$45.98"
    And the tax should be "$3.68"
    And the total should be "$49.66"

  @positive @smoke
  Scenario: M-CHK-011 Complete order and verify confirmation screen
    When I fill checkout info "John" "Doe" "12345" on step 1
    And I tap Continue on step 1
    And I tap Finish on step 2
    Then I should see the order confirmation screen
    And the confirmation message should contain "Thank you for your order"

  @positive
  Scenario: M-CHK-012 Back Home after order resets cart
    When I fill checkout info "John" "Doe" "12345" on step 1
    And I tap Continue on step 1
    And I tap Finish on step 2
    And I tap "Back Home"
    Then I should be back on the inventory screen
    And the cart badge should not be visible
