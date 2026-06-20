Feature: Product Detail Page
  As a logged-in user
  I want to view product details
  So that I can get more information before adding to cart

  Background:
    Given I am logged in as "standard_user"

  @positive @smoke
  Scenario: M-PDP-001 Navigate to product detail from inventory
    When I tap on product "Sauce Labs Backpack"
    Then I should be on the product detail page
    And the product detail should show name "Sauce Labs Backpack"
    And the product detail should show price "$29.99"
    And the product image should be displayed
    And the "Add to cart" button should be visible on detail page
    And the "Back to Products" button should be visible

  @positive
  Scenario: M-PDP-002 Product detail shows correct information
    When I tap on product "Sauce Labs Backpack"
    Then the product detail should show name "Sauce Labs Backpack"
    And the product detail should show price "$29.99"
    And the product description should be visible
    And the product image should be displayed

  @positive @smoke
  Scenario: M-PDP-003 Add product to cart from detail page
    When I tap on product "Sauce Labs Backpack"
    And I tap "Add to cart" on the detail page
    Then the "Remove" button should be visible on detail page
    And the cart badge count should be "1"

  @positive
  Scenario: M-PDP-004 Remove product from cart on detail page
    Given I am on the detail page for "Sauce Labs Backpack"
    And I have added the product to cart from detail page
    When I tap "Remove" on the detail page
    Then the "Add to cart" button should be visible on detail page
    And the cart badge should not be visible

  @edge
  Scenario: M-PDP-005 Pinch to zoom on product image
    When I tap on product "Sauce Labs Backpack"
    And I pinch zoom in on the product image
    Then the app should not crash
    When I pinch zoom out on the product image
    Then the product image should be displayed

  @positive
  Scenario: M-PDP-006 Back to Products from detail page
    When I tap on product "Sauce Labs Backpack"
    And I tap "Back to Products"
    Then I should be back on the inventory screen
    And I should see exactly 6 product items in grid view
