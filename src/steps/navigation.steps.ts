import { Given, When, Then } from '@wdio/cucumber-framework';
import NavigationPage from '../pages/navigation.page';
import InventoryPage from '../pages/inventory.page';

When('I open the hamburger menu', async (): Promise<void> => {
    await NavigationPage.openMenu();
});

When('I close the hamburger menu', async (): Promise<void> => {
    await NavigationPage.closeMenu();
});

When('I tap {string} in the menu', async (menuItem: string): Promise<void> => {
    await NavigationPage.tapMenuItem(menuItem);
});

Then('the side menu should be open', async (): Promise<void> => {
    const open = await NavigationPage.isMenuOpen();
    expect(open).toBe(true);
});

Then('the side menu should be closed', async (): Promise<void> => {
    const open = await NavigationPage.isMenuOpen();
    expect(open).toBe(false);
});

Then('the menu should contain {string}', async (menuItem: string): Promise<void> => {
    // Map display label to accessibility ID
    const map: Record<string, string> = {
        'All Items':       '~test-ALL ITEMS',
        'Webview':         '~test-WEBVIEW',
        'QR Code Scanner': '~test-QR CODE SCANNER',
        'Geo Location':    '~test-GEO LOCATION',
        'Drawing':         '~test-DRAWING',
        'About':           '~test-ABOUT',
        'Logout':          '~test-LOGOUT',
        'Reset App State': '~test-RESET APP STATE',
    };
    const selector = map[menuItem] ?? `~test-${menuItem.toUpperCase()}`;
    const visible = await NavigationPage.isDisplayed(selector);
    expect(visible).toBe(true);
});

Then('the WebView screen should be open', async (): Promise<void> => {
    const open = await NavigationPage.isWebViewScreenOpen();
    expect(open).toBe(true);
});

Then('the QR Code Scanner screen should be open', async (): Promise<void> => {
    const open = await NavigationPage.isQrScannerOpen();
    expect(open).toBe(true);
});

Then('the Geo Location screen should be open', async (): Promise<void> => {
    const open = await NavigationPage.isGeoLocationOpen();
    expect(open).toBe(true);
});

Then('the Drawing screen should be open', async (): Promise<void> => {
    const open = await NavigationPage.isDrawingScreenOpen();
    expect(open).toBe(true);
});

Then('the About screen should be open', async (): Promise<void> => {
    const open = await NavigationPage.isAboutScreenOpen();
    expect(open).toBe(true);
});

Then('I should remain on the login screen', async (): Promise<void> => {
    const el = await $('~test-Username');
    await el.waitForDisplayed({ timeout: 10000 });
    expect(await el.isDisplayed()).toBe(true);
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

Then('the cart badge should not be visible', async (): Promise<void> => {
    const visible = await InventoryPage.isCartBadgeVisible();
    expect(visible).toBe(false);
});

Then('the cart badge count should be {string}', async (expected: string): Promise<void> => {
    const count = await InventoryPage.getCartBadgeCount();
    expect(count).toBe(expected);
});
