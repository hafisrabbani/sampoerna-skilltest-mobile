import { Given, When, Then } from '@wdio/cucumber-framework';
import ProductDetailPage from '../pages/product_detail.page';
import InventoryPage from '../pages/inventory.page';

Given('I am on the detail page for {string}', async (productName: string): Promise<void> => {
    await InventoryPage.tapProductName(productName);
    await browser.waitUntil(
        async () => ProductDetailPage.isOnProductDetailPage(),
        { timeout: 10000, timeoutMsg: 'Expected to be on product detail page' },
    );
});

Given('I have added the product to cart from detail page', async (): Promise<void> => {
    await ProductDetailPage.tapAddToCart();
    await browser.pause(500);
});

When('I tap {string} on the detail page', async (buttonText: string): Promise<void> => {
    if (buttonText === 'Add to cart') {
        await ProductDetailPage.tapAddToCart();
    } else if (buttonText === 'Remove') {
        await ProductDetailPage.tapRemove();
    }
    await browser.pause(500);
});

When('I tap {string}', async (buttonText: string): Promise<void> => {
    if (buttonText === 'Back to Products') {
        await ProductDetailPage.tapBackToProducts();
        await browser.pause(1000);
    }
});

When('I pinch zoom in on the product image', async (): Promise<void> => {
    const img = (await $('~test-Image Container')) as unknown as WebdriverIO.Element;
    await img.waitForDisplayed({ timeout: 10000 });
    await ProductDetailPage.pinchZoomIn(img);
    await browser.pause(500);
});

When('I pinch zoom out on the product image', async (): Promise<void> => {
    const img = (await $('~test-Image Container')) as unknown as WebdriverIO.Element;
    await img.waitForDisplayed({ timeout: 10000 });
    await ProductDetailPage.pinchZoomOut(img);
    await browser.pause(500);
});

Then('I should be on the product detail page', async (): Promise<void> => {
    await browser.waitUntil(
        async () => ProductDetailPage.isOnProductDetailPage(),
        { timeout: 10000, timeoutMsg: 'Expected to be on product detail page' },
    );
});

Then('the product detail should show name {string}', async (expected: string): Promise<void> => {
    const name = await ProductDetailPage.getProductName();
    expect(name).toBe(expected);
});

Then('the product detail should show price {string}', async (expected: string): Promise<void> => {
    const price = await ProductDetailPage.getProductPrice();
    expect(price).toBe(expected);
});

Then('the product description should be visible', async (): Promise<void> => {
    const visible = await ProductDetailPage.isDisplayed('~test-Description');
    expect(visible).toBe(true);
});

Then('the product image should be displayed', async (): Promise<void> => {
    const visible = await ProductDetailPage.isProductImageDisplayed();
    expect(visible).toBe(true);
});

Then('the {string} button should be visible on detail page', async (buttonText: string): Promise<void> => {
    if (buttonText === 'Add to cart') {
        const visible = await ProductDetailPage.isAddToCartVisible();
        expect(visible).toBe(true);
    } else if (buttonText === 'Remove') {
        const visible = await ProductDetailPage.isRemoveVisible();
        expect(visible).toBe(true);
    }
});

Then('the {string} button should be visible', async (buttonText: string): Promise<void> => {
    if (buttonText === 'Back to Products') {
        const visible = await ProductDetailPage.isDisplayed('~test-back button');
        expect(visible).toBe(true);
    }
});

Then('the app should not crash', async (): Promise<void> => {
    // Verify app is still responsive
    const displayed = await ProductDetailPage.isOnProductDetailPage();
    expect(displayed).toBe(true);
});

Then('the cart badge count should be {string}', async (expected: string): Promise<void> => {
    const count = await InventoryPage.getCartBadgeCount();
    expect(count).toBe(expected);
});

Then('the cart badge should not be visible', async (): Promise<void> => {
    const visible = await InventoryPage.isCartBadgeVisible();
    expect(visible).toBe(false);
});

Then('I should be back on the inventory screen', async (): Promise<void> => {
    await browser.waitUntil(
        async () => InventoryPage.isOnInventoryPage(),
        { timeout: 15000, timeoutMsg: 'Expected to be on inventory screen' },
    );
});

Then('I should see exactly 6 product items in grid view', async (): Promise<void> => {
    const count = await InventoryPage.getProductCount();
    expect(count).toBe(6);
});
