import BasePage from './base.page';

const MENU_MAP: Record<string, string> = {
    'All Items':        '~test-ALL ITEMS',
    'all items':        '~test-ALL ITEMS',
    'ALL ITEMS':        '~test-ALL ITEMS',
    'Webview':          '~test-WEBVIEW',
    'WebView':          '~test-WEBVIEW',
    'WEBVIEW':          '~test-WEBVIEW',
    'QR Code Scanner':  '~test-QR CODE SCANNER',
    'QR CODE SCANNER':  '~test-QR CODE SCANNER',
    'Geo Location':     '~test-GEO LOCATION',
    'GEO LOCATION':     '~test-GEO LOCATION',
    'Drawing':          '~test-DRAWING',
    'DRAWING':          '~test-DRAWING',
    'About':            '~test-ABOUT',
    'ABOUT':            '~test-ABOUT',
    'Logout':           '~test-LOGOUT',
    'LOGOUT':           '~test-LOGOUT',
    'Reset App State':  '~test-RESET APP STATE',
    'RESET APP STATE':  '~test-RESET APP STATE',
};

class NavigationPage extends BasePage {
    // Side menu accessibility IDs (all UPPERCASE)
    get menuButton(): ChainablePromiseElement { return $('~test-Menu'); }
    get closeButton(): ChainablePromiseElement { return $('~test-Close'); }
    get allItemsLink(): ChainablePromiseElement { return $('~test-ALL ITEMS'); }
    get logoutLink(): ChainablePromiseElement { return $('~test-LOGOUT'); }
    get resetLink(): ChainablePromiseElement { return $('~test-RESET APP STATE'); }
    get webviewLink(): ChainablePromiseElement { return $('~test-WEBVIEW'); }
    get qrScannerLink(): ChainablePromiseElement { return $('~test-QR CODE SCANNER'); }
    get geoLocationLink(): ChainablePromiseElement { return $('~test-GEO LOCATION'); }
    get drawingLink(): ChainablePromiseElement { return $('~test-DRAWING'); }
    get aboutLink(): ChainablePromiseElement { return $('~test-ABOUT'); }

    async openMenu(): Promise<void> {
        await this.tap('~test-Menu');
        await browser.pause(500);
    }

    async closeMenu(): Promise<void> {
        await this.tap('~test-Close');
        await browser.pause(300);
    }

    async isMenuOpen(): Promise<boolean> {
        try {
            return (await this.closeButton).isDisplayed();
        } catch {
            return false;
        }
    }

    async tapMenuItem(label: string): Promise<void> {
        const selector = MENU_MAP[label] ?? `~test-${label.toUpperCase()}`;
        const el = await $(selector);
        await el.waitForDisplayed({ timeout: 8000 });
        await el.click();
        await browser.pause(1000);
    }

    async isWebViewScreenOpen(): Promise<boolean> {
        try {
            return (await $('~test-WEBVIEW')).isDisplayed();
        } catch {
            try {
                return (await $('//*[contains(@content-desc,"WEB") or contains(@text,"Web")]')).isDisplayed();
            } catch { return false; }
        }
    }

    async isQrScannerOpen(): Promise<boolean> {
        try {
            return (await $('~test-QR CODE SCANNER')).isDisplayed();
        } catch { return false; }
    }

    async isGeoLocationOpen(): Promise<boolean> {
        try {
            return (await $('~test-GEO LOCATION')).isDisplayed();
        } catch { return false; }
    }

    async isDrawingScreenOpen(): Promise<boolean> {
        try {
            return (await $('~test-DRAWING')).isDisplayed();
        } catch { return false; }
    }

    async isAboutScreenOpen(): Promise<boolean> {
        try {
            return (await $('~test-ABOUT')).isDisplayed();
        } catch { return false; }
    }
}

export default new NavigationPage();
