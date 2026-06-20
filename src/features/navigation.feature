Feature: Navigation and Side Menu
  As a logged-in user
  I want to use the hamburger side menu
  So that I can navigate between screens

  Background:
    Given I am logged in as "standard_user"

  @positive @smoke
  Scenario: M-NAV-001 Hamburger menu opens and shows all items
    When I open the hamburger menu
    Then the side menu should be open
    And the menu should contain "All Items"
    And the menu should contain "Webview"
    And the menu should contain "QR Code Scanner"
    And the menu should contain "Geo Location"
    And the menu should contain "Drawing"
    And the menu should contain "About"
    And the menu should contain "Logout"
    And the menu should contain "Reset App State"

  @positive
  Scenario: M-NAV-002 Close hamburger menu via X button
    When I open the hamburger menu
    And I close the hamburger menu
    Then the side menu should be closed

  @positive
  Scenario: M-NAV-003 All Items navigates to inventory
    Given I have added "Sauce Labs Backpack" to the cart
    And I open the cart
    When I open the hamburger menu
    And I tap "All Items" in the menu
    Then I should be back on the inventory screen
    And I should see exactly 6 product items in grid view

  @positive @smoke
  Scenario: M-NAV-004 Reset App State clears cart
    Given I have added "Sauce Labs Backpack" to the cart
    And I have added "Sauce Labs Bolt T-Shirt" to the cart
    And I have added "Sauce Labs Onesie" to the cart
    And the cart badge count should be "3"
    When I open the hamburger menu
    And I tap "Reset App State" in the menu
    Then the cart badge should not be visible

  @positive
  Scenario: M-NAV-005 Logout via side menu
    When I open the hamburger menu
    And I tap "Logout" in the menu
    Then I should remain on the login screen

  @positive
  Scenario: M-NAV-006 WebView opens from side menu
    When I open the hamburger menu
    And I tap "Webview" in the menu
    Then the WebView screen should be open

  @positive
  Scenario: M-NAV-007 QR Code Scanner opens from side menu
    When I open the hamburger menu
    And I tap "QR Code Scanner" in the menu
    Then the QR Code Scanner screen should be open

  @positive
  Scenario: M-NAV-008 Geo Location screen opens from side menu
    When I open the hamburger menu
    And I tap "Geo Location" in the menu
    Then the Geo Location screen should be open

  @positive
  Scenario: M-NAV-009 Drawing screen opens from side menu
    When I open the hamburger menu
    And I tap "Drawing" in the menu
    Then the Drawing screen should be open

  @positive
  Scenario: M-NAV-010 About screen opens from side menu
    When I open the hamburger menu
    And I tap "About" in the menu
    Then the About screen should be open
