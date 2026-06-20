import BasePage from './base.page';

type SortCriteria = 'name (a to z)' | 'name (z to a)' | 'price (low to high)' | 'price (high to low)';

const SORT_MAP: Record<string, string> = {
    'name (a to z)': '//*[@text="Name (A to Z)"]',
    'name (z to a)': '//*[@text="Name (Z to A)"]',
    'price (low to high)': '//*[@text="Price (Low to High)"]',
    'price (high to low)': '//*[@text="Price (High to Low)"]',
};

class InventoryPage extends BasePage {
    get productItems(): ChainablePromiseArray { return $$('~test-Item'); }
    get sortButton(): ChainablePromiseElement { return $('~test-Modal Selector Button'); }
    get cartBadge(): ChainablePromiseElement { return $('~test-Cart'); }

    async isOnInventoryPage(): Promise<boolean> {
        try {
            const el = await $('~test-PRODUCTS');
            return el.isDisplayed();
        } catch {
            return false;
        }
    }

    async getProductCount(): Promise<number> {
        // Scroll to top first — FlatList unmounts off-screen items when scrolled down
        try {
            await $(`android=new UiScrollable(new UiSelector().scrollable(true)).scrollToBeginning(5)`);
            await browser.pause(300);
        } catch { /* already at top */ }
        const items = (await $$('~test-Item')) as unknown as WebdriverIO.Element[];
        return items.length;
    }

    async sortProducts(criteria: string): Promise<void> {
        await this.tap('~test-Modal Selector Button');
        await browser.pause(500);

        const key = criteria.toLowerCase() as SortCriteria;
        if (!SORT_MAP[key]) throw new Error(`Unknown sort criteria: ${criteria}`);
        const el = await $(SORT_MAP[key]);
        await el.waitForDisplayed({ timeout: 5000 });
        await el.click();
        await browser.pause(1000);
    }

    async getFirstProductName(): Promise<string> {
        const items = (await $$('~test-Item')) as unknown as WebdriverIO.Element[];
        const nameEl = await items[0].$('//*[@content-desc="test-Item title"]');
        return nameEl.getText();
    }

    async getLastProductName(): Promise<string> {
        const items = (await $$('~test-Item')) as unknown as WebdriverIO.Element[];
        const last = items[items.length - 1];
        const nameEl = await last.$('//*[@content-desc="test-Item title"]');
        return nameEl.getText();
    }

    async getFirstProductPrice(): Promise<string> {
        const items = (await $$('~test-Item')) as unknown as WebdriverIO.Element[];
        const priceEl = await items[0].$('//*[@content-desc="test-Price"]');
        return priceEl.getText();
    }

    async getLastProductPrice(): Promise<string> {
        const items = (await $$('~test-Item')) as unknown as WebdriverIO.Element[];
        const last = items[items.length - 1];
        const priceEl = await last.$('//*[@content-desc="test-Price"]');
        return priceEl.getText();
    }

    async getAllProductPrices(): Promise<number[]> {
        const priceElements = (await $$('~test-Price')) as unknown as WebdriverIO.Element[];
        const prices: number[] = [];
        for (const el of priceElements) {
            const text = await el.getText();
            prices.push(parseFloat(text.replace('$', '')));
        }
        return prices;
    }

    async getProductContainer(productName: string): Promise<WebdriverIO.Element> {
        // Use UiAutomator2 native scroll to bring the item into view
        try {
            await $(`android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().text("${productName}"))`);
        } catch {
            // Item might already be visible — continue anyway
        }
        await browser.pause(200);
        // Find the test-Item container wrapping this product
        return (await $(`//*[@content-desc="test-Item" and .//*[@text="${productName}"]]`)) as unknown as WebdriverIO.Element;
    }

    async tapAddToCartFor(productName: string): Promise<void> {
        // Step 1: UiScrollable scrolls list until title text is in viewport
        await this.getProductContainer(productName);
        await browser.pause(300);

        const btnXPath = `//*[@content-desc="test-Item" and .//*[@text="${productName}"]]//*[@content-desc="test-ADD TO CART"]`;

        // Step 2: Multiple small scrolls to reveal button if off-screen
        for (let attempt = 0; attempt < 4; attempt++) {
            const exists = await $(btnXPath).isExisting();
            if (exists) break;
            await browser.action('pointer', { parameters: { pointerType: 'touch' } })
                .move({ x: 540, y: 1200 }).down().pause(30)
                .move({ x: 540, y: 1100, duration: 400 }).pause(50).up().perform();
            await browser.pause(200);
        }

        // Step 3: Click ADD TO CART
        await $(btnXPath).click();
    }

    async tapRemoveFor(productName: string): Promise<void> {
        await this.getProductContainer(productName);
        await browser.pause(300);
        const btnXPath = `//*[@content-desc="test-Item" and .//*[@text="${productName}"]]//*[@content-desc="test-REMOVE"]`;
        for (let attempt = 0; attempt < 4; attempt++) {
            const exists = await $(btnXPath).isExisting();
            if (exists) break;
            await browser.action('pointer', { parameters: { pointerType: 'touch' } })
                .move({ x: 540, y: 1200 }).down().pause(30)
                .move({ x: 540, y: 1100, duration: 400 }).pause(50).up().perform();
            await browser.pause(200);
        }
        await $(btnXPath).click();
    }

    async isAddToCartVisibleFor(productName: string): Promise<boolean> {
        try {
            await this.getProductContainer(productName);
            const btn = await $(`//*[@content-desc="test-Item" and .//*[@text="${productName}"]]//*[@content-desc="test-ADD TO CART"]`);
            return btn.isDisplayed().catch(() => false);
        } catch { return false; }
    }

    async isRemoveButtonVisibleFor(productName: string): Promise<boolean> {
        try {
            await this.getProductContainer(productName);
            const btn = await $(`//*[@content-desc="test-Item" and .//*[@text="${productName}"]]//*[@content-desc="test-REMOVE"]`);
            return btn.isDisplayed().catch(() => false);
        } catch { return false; }
    }

    async getCartBadgeCount(): Promise<string> {
        try {
            const cart = await $('~test-Cart');
            const text = await cart.$('android.widget.TextView');
            return text.getText();
        } catch {
            return '0';
        }
    }

    async isCartBadgeVisible(): Promise<boolean> {
        try {
            const cart = await $('~test-Cart');
            const textEl = await cart.$('android.widget.TextView');
            const text = await textEl.getText();
            return text.length > 0 && !isNaN(parseInt(text));
        } catch {
            return false;
        }
    }

    async openCart(): Promise<void> {
        await this.tap('~test-Cart');
    }

    async switchToListView(): Promise<void> {
        await this.tap('~test-Toggle');
        await browser.pause(500);
    }

    async switchToGridView(): Promise<void> {
        await this.tap('~test-Toggle');
        await browser.pause(500);
    }

    async tapPlusFor(productName: string): Promise<void> {
        const card = await this.getProductContainer(productName);
        const btn = await card.$('~test-ADD TO CART');
        await btn.click();
    }

    async tapMinusFor(productName: string): Promise<void> {
        const card = await this.getProductContainer(productName);
        const btn = await card.$('~test-REMOVE');
        await btn.click();
    }

    async getQuantityFor(productName: string): Promise<string> {
        const card = await this.getProductContainer(productName);
        const qty = await card.$('android.widget.TextView');
        return qty.getText();
    }

    async tapProductName(productName: string): Promise<void> {
        await this.getProductContainer(productName);
        const nameEl = await $(`//*[@content-desc="test-Item title" and @text="${productName}"]`);
        await nameEl.waitForDisplayed({ timeout: 10000 });
        await nameEl.click();
    }
}

export default new InventoryPage();
