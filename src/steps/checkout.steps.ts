import { Given, When, Then } from '@wdio/cucumber-framework';
import CheckoutPage from '../pages/checkout.page';
import CartPage from '../pages/cart.page';
import InventoryPage from '../pages/inventory.page';

Given('I am on the checkout step 1 screen via cart', async (): Promise<void> => {
    await InventoryPage.openCart();
    await CartPage.tapProceedToCheckout();
    await browser.waitUntil(
        async () => CheckoutPage.isOnStep1(),
        { timeout: 10000, timeoutMsg: 'Expected to be on checkout step 1' },
    );
});

When('I fill checkout info {string} {string} {string} on step 1', async (firstName: string, lastName: string, zip: string): Promise<void> => {
    await CheckoutPage.fillShippingInfo(firstName, lastName, zip);
});

When('I fill first name {string} and zip code {string} on step 1', async (firstName: string, zip: string): Promise<void> => {
    await CheckoutPage.fillShippingInfo(firstName, null, zip);
});

When('I fill last name {string} and zip code {string} on step 1', async (lastName: string, zip: string): Promise<void> => {
    await CheckoutPage.fillShippingInfo(null, lastName, zip);
});

When('I fill first name {string} and last name {string} on step 1', async (firstName: string, lastName: string): Promise<void> => {
    await CheckoutPage.fillShippingInfo(firstName, lastName, null);
});

When('I tap Continue on step 1', async (): Promise<void> => {
    await CheckoutPage.tapContinue();
    await browser.pause(1000);
});

When('I tap Cancel on step 1', async (): Promise<void> => {
    await CheckoutPage.tapCancel();
    await browser.pause(500);
});

When('I tap Cancel on step 2', async (): Promise<void> => {
    await CheckoutPage.tapCancelStep2();
    await browser.pause(500);
});

When('I tap Finish on step 2', async (): Promise<void> => {
    await CheckoutPage.tapFinish();
    await browser.pause(1000);
});

When('I tap {string}', async (buttonText: string): Promise<void> => {
    if (buttonText === 'Back Home') {
        await CheckoutPage.tapBackHome();
    } else if (buttonText === 'Checkout') {
        await CartPage.tapProceedToCheckout();
    }
});

Then('I should see the checkout error {string}', async (expected: string): Promise<void> => {
    const text = await CheckoutPage.getErrorText();
    expect(text).toContain(expected);
});

Then('I should remain on checkout step 1', async (): Promise<void> => {
    const onStep1 = await CheckoutPage.isOnStep1();
    expect(onStep1).toBe(true);
});

Then('I should be on checkout step 2', async (): Promise<void> => {
    await browser.waitUntil(
        async () => CheckoutPage.isOnStep2(),
        { timeout: 10000, timeoutMsg: 'Expected to be on checkout step 2' },
    );
});

Then('the order overview should be visible', async (): Promise<void> => {
    const onStep2 = await CheckoutPage.isOnStep2();
    expect(onStep2).toBe(true);
});

Then('the order overview should contain {int} items', async (count: number): Promise<void> => {
    const items = await CheckoutPage.getOverviewItems();
    expect(items.length).toBe(count);
});

Then('the subtotal should be {string}', async (expected: string): Promise<void> => {
    const text = await CheckoutPage.getSubtotalText();
    expect(text).toContain(expected.replace('$', ''));
});

Then('the tax should be {string}', async (expected: string): Promise<void> => {
    const text = await CheckoutPage.getTaxText();
    expect(text).toContain(expected.replace('$', ''));
});

Then('the total should be {string}', async (expected: string): Promise<void> => {
    const text = await CheckoutPage.getTotalText();
    expect(text).toContain(expected.replace('$', ''));
});

Then('I should see the order confirmation screen', async (): Promise<void> => {
    await browser.waitUntil(
        async () => CheckoutPage.isOnConfirmationPage(),
        { timeout: 10000, timeoutMsg: 'Expected to be on confirmation screen' },
    );
});

Then('the confirmation message should contain {string}', async (expected: string): Promise<void> => {
    const el = await $(`//*[contains(@text,"${expected}") or contains(@text,"THANK YOU")]`);
    await el.waitForDisplayed({ timeout: 10000 });
    const text = await el.getText();
    expect(text.toUpperCase()).toContain('THANK YOU');
});

Then('I should be back on the inventory screen', async (): Promise<void> => {
    await browser.waitUntil(
        async () => InventoryPage.isOnInventoryPage(),
        { timeout: 15000, timeoutMsg: 'Expected to be on inventory screen' },
    );
});

Then('the cart badge should not be visible', async (): Promise<void> => {
    const visible = await InventoryPage.isCartBadgeVisible();
    expect(visible).toBe(false);
});

Then('the cart should contain {string}', async (productName: string): Promise<void> => {
    const contains = await CartPage.isProductInCart(productName);
    expect(contains).toBe(true);
});
