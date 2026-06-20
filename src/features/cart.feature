Feature: Shopping Cart
  As a logged-in user
  I want to manage my shopping cart
  So that I can review and modify items before checkout

  Background:
    Given I am logged in as "standard_user"

  @edge
  Scenario: M-CART-001 Open cart when empty no empty state message
    When I open the cart
    Then I should be on the cart page
    And the cart should be empty
    And the "Continue Shopping" button should be visible
    And the "Checkout" button should be visible

  @positive
  Scenario: M-CART-002 Back to inventory from empty cart
    Given I am on the cart page
    When I tap "Continue Shopping"
    Then I should be back on the inventory screen
    And I should see exactly 6 product items in grid view

  @positive @smoke
  Scenario: M-CART-003 Add multiple products to cart from inventory
    When I add "Sauce Labs Backpack" to the cart
    And I add "Sauce Labs Bolt T-Shirt" to the cart
    And I add "Sauce Labs Onesie" to the cart
    Then the cart badge count should be "3"
    And the "Remove" button should be visible for "Sauce Labs Backpack"
    And the "Remove" button should be visible for "Sauce Labs Bolt T-Shirt"
    And the "Remove" button should be visible for "Sauce Labs Onesie"

  @edge
  Scenario: M-CART-004 Cart badge persists after navigating away and returning
    Given I have 3 items in my cart
    When I tap on product "Sauce Labs Backpack"
    And I tap "Back to Products"
    And I open the cart
    Then the cart badge count should be "3"
    And the cart should contain 3 items

  @positive @smoke
  Scenario: M-CART-005 Cart page shows all added items with correct details
    Given I have added "Sauce Labs Backpack" to the cart
    And I have added "Sauce Labs Bolt T-Shirt" to the cart
    And I have added "Sauce Labs Onesie" to the cart
    When I open the cart
    Then the cart should contain 3 items
    And the cart should contain "Sauce Labs Backpack"
    And the cart should contain "Sauce Labs Bolt T-Shirt"
    And the cart should contain "Sauce Labs Onesie"
    And the "Continue Shopping" button should be visible
    And the "Checkout" button should be visible

  @positive
  Scenario: M-CART-006 Remove item from cart using Remove button
    Given I have added "Sauce Labs Backpack" to the cart
    And I have added "Sauce Labs Bolt T-Shirt" to the cart
    And I have added "Sauce Labs Onesie" to the cart
    When I open the cart
    And I tap "Remove" for cart item "Sauce Labs Backpack"
    Then the cart should contain 2 items
    And the cart badge count should be "2"
    And the cart should not contain "Sauce Labs Backpack"

  @positive
  Scenario: M-CART-007 Remove item from cart using swipe-left gesture
    Given I have added "Sauce Labs Bolt T-Shirt" to the cart
    And I have added "Sauce Labs Onesie" to the cart
    When I open the cart
    And I swipe left to remove cart item "Sauce Labs Onesie"
    Then the cart should contain 1 items
    And the cart badge count should be "1"
    And the cart should not contain "Sauce Labs Onesie"

  @positive @smoke
  Scenario: M-CART-008 Proceed to checkout from cart
    Given I have added "Sauce Labs Bolt T-Shirt" to the cart
    When I open the cart
    And I tap "Checkout"
    Then I should be on checkout step 1
    And the first name field should be visible
    And the last name field should be visible
    And the zip code field should be visible
