Feature: Inventory / Products Screen
  As a logged-in user
  I want to browse and manage products on the inventory screen
  So that I can add items to my cart

  Background:
    Given I am logged in as "standard_user"

  @positive @smoke
  Scenario: M-INV-001 Inventory displays 6 products in default grid view
    Then I should see exactly 6 product items in grid view
    And each product card should show name, price, image and add-to-cart button

  @positive
  Scenario: M-INV-002 Sort products by Name A to Z
    When I sort products by "Name (A to Z)"
    Then the first product should be "Sauce Labs Backpack"
    And the last product should be "Test.allTheThings() T-Shirt (Red)"

  @positive
  Scenario: M-INV-003 Sort products by Name Z to A
    When I sort products by "Name (Z to A)"
    Then the first product should be "Test.allTheThings() T-Shirt (Red)"
    And the last product should be "Sauce Labs Backpack"

  @positive
  Scenario: M-INV-004 Sort products by Price Low to High
    When I sort products by "Price (Low to High)"
    Then all product prices should be sorted ascending

  @positive
  Scenario: M-INV-005 Sort products by Price High to Low
    When I sort products by "Price (High to Low)"
    Then all product prices should be sorted descending

  @edge
  Scenario: M-INV-006 Sort popup Cancel closes without sorting
    When I open the sort popup
    And I tap Cancel on the sort popup
    Then the sort popup should be closed
    And the product order should remain unchanged

  @positive @smoke
  Scenario: M-INV-007 Add product to cart grid view button changes to Remove
    When I tap "Add to cart" for "Sauce Labs Backpack"
    Then the "Remove" button should be visible for "Sauce Labs Backpack"
    And the cart badge count should be "1"

  @positive
  Scenario: M-INV-008 Remove product from cart via inventory grid button reverts
    Given I have added "Sauce Labs Backpack" to the cart
    When I tap "Remove" for "Sauce Labs Backpack"
    Then the "Add to cart" button should be visible for "Sauce Labs Backpack"
    And the cart badge should not be visible

  @positive
  Scenario: M-INV-009 Switch layout from grid view to list view
    When I switch to list view
    Then the inventory should be displayed in list view
    And each list item should show name, description, price and quantity controls

  @positive
  Scenario: M-INV-010 Add product to cart in list view using plus button
    When I switch to list view
    And I tap plus button for "Sauce Labs Backpack"
    Then the quantity for "Sauce Labs Backpack" should be "1"
    And the cart badge count should be "1"

  @positive
  Scenario: M-INV-011 Increase quantity using plus in list view
    Given I have switched to list view
    And I have added "Sauce Labs Backpack" to the cart
    When I tap plus button for "Sauce Labs Backpack"
    Then the quantity for "Sauce Labs Backpack" should be "2"
    And the cart badge count should be "2"

  @positive
  Scenario: M-INV-012 Decrease quantity using minus in list view
    Given I have switched to list view
    And I have added "Sauce Labs Backpack" to the cart with quantity 2
    When I tap minus button for "Sauce Labs Backpack"
    Then the quantity for "Sauce Labs Backpack" should be "1"
    And the cart badge count should be "1"

  @edge
  Scenario: M-INV-013 Drag and drop product to cart icon
    When I drag "Sauce Labs Backpack" to the cart icon
    Then the cart badge count should be "1"
    And the "Remove" button should be visible for "Sauce Labs Backpack"

  @positive
  Scenario: M-INV-014 Switch layout back from list view to grid view
    Given I have switched to list view
    When I switch to grid view
    Then the inventory should be displayed in grid view
    And I should see exactly 6 product items in grid view
