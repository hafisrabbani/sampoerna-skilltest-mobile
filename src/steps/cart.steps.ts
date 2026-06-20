import { Given, When, Then } from '@wdio/cucumber-framework';
import CartPage from '../pages/cart.page';
import InventoryPage from '../pages/inventory.page';
import CheckoutPage from '../pages/checkout.page';

Given('I am on the cart page', async (): Promise<void> => {
    await InventoryPage.openCart();
    await browser.waitUntil(
        async () => CartPage.isOnCartPage(),
        { timeout: 10000, timeoutMsg: 'Expected to be on cart page' },
    );
});

When('I tap {string}', async (buttonText: string): Promise<void> => {
    if (buttonText === 'Continue Shopping') {
        await CartPage.tapGoShopping();
    } else if (buttonText === 'Checkout') {
        await CartPage.tapProceedToCheckout();
    }
});

When('I tap {string} for cart item {string}', async (action: string, productName: string): Promise<void> => {
    if (action === 'Remove') {
        await CartPage.tapRemoveForItem(productName);
    }
});

When('I swipe left to remove cart item {string}', async (productName: string): Promise<void> => {
    await CartPage.swipeRemoveItem(productName);
    await browser.pause(1000);
});

Then('I should be on the cart page', async (): Promise<void> => {
    await browser.waitUntil(
        async () => CartPage.isOnCartPage(),
        { timeout: 10000, timeoutMsg: 'Expected to be on cart page' },
    );
});

Then('the cart should be empty', async (): Promise<void> => {
    const empty = await CartPage.isCartEmpty();
    expect(empty).toBe(true);
});

Then('the cart should contain {int} items', async (count: number): Promise<void> => {
    const actual = await CartPage.getCartItemCount();
    expect(actual).toBe(count);
});

Then('the cart should contain {string}', async (productName: string): Promise<void> => {
    const contains = await CartPage.isProductInCart(productName);
    expect(contains).toBe(true);
});

Then('the cart should not contain {string}', async (productName: string): Promise<void> => {
    const contains = await CartPage.isProductInCart(productName);
    expect(contains).toBe(false);
});

Then('the {string} button should be visible', async (buttonText: string): Promise<void> => {
    if (buttonText === 'Continue Shopping') {
        const visible = await CartPage.isDisplayed('~test-CONTINUE SHOPPING');
        expect(visible).toBe(true);
    } else if (buttonText === 'Checkout') {
        const visible = await CartPage.isDisplayed('~test-CHECKOUT');
        expect(visible).toBe(true);
    }
});

Then('I should be on checkout step 1', async (): Promise<void> => {
    await browser.waitUntil(
        async () => CheckoutPage.isOnStep1(),
        { timeout: 10000, timeoutMsg: 'Expected to be on checkout step 1' },
    );
});

Then('the first name field should be visible', async (): Promise<void> => {
    const visible = await CheckoutPage.isDisplayed('~test-First Name');
    expect(visible).toBe(true);
});

Then('the last name field should be visible', async (): Promise<void> => {
    const visible = await CheckoutPage.isDisplayed('~test-Last Name');
    expect(visible).toBe(true);
});

Then('the zip code field should be visible', async (): Promise<void> => {
    const visible = await CheckoutPage.isDisplayed('~test-Zip/Postal Code');
    expect(visible).toBe(true);
});
