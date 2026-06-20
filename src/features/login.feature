Feature: Authentication
  As a Swag Labs mobile app user
  I want to authenticate with my credentials
  So that I can access the application

  Background:
    Given I am on the login screen

  @negative @smoke
  Scenario: M-AUTH-001 Login with empty username field
    When I leave the username field empty
    And I enter "secret_sauce" in the password field
    And I tap the Login button
    Then I should see the error message "Username is required"
    And I should remain on the login screen

  @negative @smoke
  Scenario: M-AUTH-002 Login with empty password field
    When I enter "standard_user" in the username field
    And I leave the password field empty
    And I tap the Login button
    Then I should see the error message "Password is required"
    And I should remain on the login screen

  @negative
  Scenario: M-AUTH-003 Login with wrong password
    When I enter "standard_user" in the username field
    And I enter "wrongpass" in the password field
    And I tap the Login button
    Then I should see the error message "Username and password do not match any user in this service."
    And I should remain on the login screen

  @negative
  Scenario: M-AUTH-004 Login with wrong username and wrong password
    When I enter "invalid_user" in the username field
    And I enter "invalid_pass" in the password field
    And I tap the Login button
    Then I should see the error message "Username and password do not match any user in this service."
    And I should remain on the login screen

  @negative
  Scenario: M-AUTH-005 Login with locked_out_user is blocked
    When I enter "locked_out_user" in the username field
    And I enter "secret_sauce" in the password field
    And I tap the Login button
    Then I should see the error message "Sorry, this user has been locked out."
    And I should remain on the login screen

  @positive @smoke
  Scenario: M-AUTH-007 Login with valid credentials standard_user
    When I enter "standard_user" in the username field
    And I enter "secret_sauce" in the password field
    And I tap the Login button
    Then I should be navigated to the products inventory screen
    And the screen title should show "PRODUCTS"
    And I should see exactly 6 product items in grid view
    And the cart badge should not be visible
    Then I logout via side menu

  @positive
  Scenario: M-AUTH-008 Login as problem_user
    When I enter "problem_user" in the username field
    And I enter "secret_sauce" in the password field
    And I tap the Login button
    Then I should be navigated to the products inventory screen
    And I should see exactly 6 product items in grid view
    Then I logout via side menu

  @edge
  Scenario: M-AUTH-009 problem_user add to cart from inventory left column only
    Given I am logged in as "problem_user"
    When I tap "Add to cart" for "Sauce Labs Backpack"
    And I tap "Add to cart" for "Sauce Labs Bike Light"
    And I tap "Add to cart" for "Sauce Labs Bolt T-Shirt"
    Then the cart badge count should be "3"
    And I logout via side menu

  @edge
  Scenario: M-AUTH-011 problem_user Remove button cannot toggle back to Add to Cart
    Given I am logged in as "problem_user"
    When I tap "Add to cart" for "Sauce Labs Backpack"
    Then the Remove button should be visible for "Sauce Labs Backpack"
    When I tap the Remove button for "Sauce Labs Backpack"
    Then the Remove button should still be visible for "Sauce Labs Backpack"
    And I logout via side menu

  @positive
  Scenario: M-AUTH-013 Logout as problem_user
    Given I am logged in as "problem_user"
    Then I logout via side menu
    And I should remain on the login screen

  @positive @smoke
  Scenario: M-AUTH-019 Login standard_user main E2E session
    When I enter "standard_user" in the username field
    And I enter "secret_sauce" in the password field
    And I tap the Login button
    Then I should be navigated to the products inventory screen
    And I should see exactly 6 product items in grid view
    And the cart badge should not be visible
