import { Given, When, Then } from '@wdio/cucumber-framework';
import LoginPage from '../pages/login.page';
import InventoryPage from '../pages/inventory.page';
import CartPage from '../pages/cart.page';

Given('I am on the login screen', async (): Promise<void> => {
    await LoginPage.navigateToLoginScreen();
});

Given('I am logged in as {string}', async (username: string): Promise<void> => {
    await LoginPage.navigateToLoginScreen();
    await LoginPage.login(username, 'secret_sauce');
    await browser.waitUntil(
        async () => InventoryPage.isOnInventoryPage(),
        { timeout: 60000, timeoutMsg: `Login as ${username} failed or took too long` },
    );
    await CartPage.clearCart(); // Reset cart state between scenarios
});

When('I leave the username field empty', async (): Promise<void> => {
    const el = await LoginPage.usernameInput;
    await el.clearValue();
});

When('I leave the password field empty', async (): Promise<void> => {
    const el = await LoginPage.passwordInput;
    await el.clearValue();
});

When('I enter {string} in the username field', async (username: string): Promise<void> => {
    await LoginPage.enterText('~test-Username', username);
});

When('I enter {string} in the password field', async (password: string): Promise<void> => {
    await LoginPage.enterText('~test-Password', password);
});

When('I tap the Login button', async (): Promise<void> => {
    await LoginPage.tap('~test-LOGIN');
});

When('I logout via side menu', async (): Promise<void> => {
    await LoginPage.logout();
});

Then('I logout via side menu', async (): Promise<void> => {
    await LoginPage.logout();
});

Then('I should see the error message {string}', async (expected: string): Promise<void> => {
    const text = await LoginPage.getErrorText();
    expect(text).toContain(expected);
});

Then('I should remain on the login screen', async (): Promise<void> => {
    await browser.waitUntil(
        async () => LoginPage.isOnLoginScreen(),
        { timeout: 10000, timeoutMsg: 'Expected to remain on login screen' },
    );
});

Then('I should be navigated to the products inventory screen', async (): Promise<void> => {
    await browser.waitUntil(
        async () => InventoryPage.isOnInventoryPage(),
        { timeout: 20000, timeoutMsg: 'Did not navigate to inventory screen' },
    );
});

Then('the screen title should show {string}', async (expected: string): Promise<void> => {
    // App uppercases screen titles; use accessibility ID (test-PRODUCTS) which is reliable
    const accessId = `~test-${expected.toUpperCase()}`;
    try {
        await $(accessId).waitForDisplayed({ timeout: 10000 });
    } catch {
        // Fallback: case-insensitive text search
        const el = await $(`//*[contains(translate(@text,'abcdefghijklmnopqrstuvwxyz','ABCDEFGHIJKLMNOPQRSTUVWXYZ'),'${expected.toUpperCase()}')]`);
        await el.waitForDisplayed({ timeout: 5000 });
    }
});

Then('I should see exactly 6 product items in grid view', async (): Promise<void> => {
    const count = await InventoryPage.getProductCount();
    expect(count).toBe(6);
});

Then('the cart badge should not be visible', async (): Promise<void> => {
    const visible = await InventoryPage.isCartBadgeVisible();
    expect(visible).toBe(false);
});

Then('the cart badge count should be {string}', async (expected: string): Promise<void> => {
    const count = await InventoryPage.getCartBadgeCount();
    expect(count).toBe(expected);
});

When('I tap {string} for {string}', async (action: string, productName: string): Promise<void> => {
    if (action === 'Add to cart') {
        await InventoryPage.tapAddToCartFor(productName);
    } else if (action === 'Remove') {
        await InventoryPage.tapRemoveFor(productName);
    }
});

Then('the Remove button should be visible for {string}', async (productName: string): Promise<void> => {
    const visible = await InventoryPage.isRemoveButtonVisibleFor(productName);
    expect(visible).toBe(true);
});

When('I tap the Remove button for {string}', async (productName: string): Promise<void> => {
    await InventoryPage.tapRemoveFor(productName);
});

Then('the Remove button should still be visible for {string}', async (productName: string): Promise<void> => {
    await browser.pause(1000);
    const visible = await InventoryPage.isRemoveButtonVisibleFor(productName);
    expect(visible).toBe(true);
});
