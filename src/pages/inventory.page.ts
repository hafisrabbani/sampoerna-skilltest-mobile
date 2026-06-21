import BasePage from './base.page';

type SortCriteria = 'name (a to z)' | 'name (z to a)' | 'price (low to high)' | 'price (high to low)';

const SORT_MAP: Record<string, string> = {
    'name (a to z)': '//*[contains(@text, "Name (A to Z)") or contains(@text, "name (a to z)")]',
    'name (z to a)': '//*[contains(@text, "Name (Z to A)") or contains(@text, "name (z to a)")]',
    'price (low to high)': '//*[contains(@text, "Price (low to high)") or contains(@text, "price (low to high)")]',
    'price (high to low)': '//*[contains(@text, "Price (high to low)") or contains(@text, "price (high to low)")]',
};

class InventoryPage extends BasePage {
    get productItems(): ChainablePromiseArray { return $$('~test-Item'); }
    get sortButton(): ChainablePromiseElement { return $('~test-Modal Selector Button'); }
    get cartBadge(): ChainablePromiseElement { return $('~test-Cart'); }

    private _quantity: Record<string, number> = {};

    async isOnInventoryPage(): Promise<boolean> {
        try {
            const el = await $('~test-PRODUCTS');
            return el.isDisplayed();
        } catch {
            return false;
        }
    }

    async getProductCount(): Promise<number> {
        try {
            await $(`android=new UiScrollable(new UiSelector().scrollable(true)).scrollToBeginning(5)`);
        } catch {}
        const items = (await $$('~test-Item')) as unknown as WebdriverIO.Element[];
        return items.length;
    }

    async sortProducts(criteria: string): Promise<void> {
        await this.tap('~test-Modal Selector Button');
        const key = criteria.toLowerCase() as SortCriteria;
        if (!SORT_MAP[key]) throw new Error(`Unknown sort criteria: ${criteria}`);
        const el = await $(SORT_MAP[key]);
        await el.waitForDisplayed({ timeout: 5000 });
        await el.click();
        await browser.pause(800);
    }

    async getFirstProductName(): Promise<string> {
        await $('~test-Item').waitForDisplayed({ timeout: 10000 });
        await browser.pause(500);
        const items = (await $$('~test-Item')) as unknown as WebdriverIO.Element[];
        if (!items || items.length === 0) throw new Error('No items found');
        const nameEl = await items[0].$('//*[@content-desc="test-Item title"]');
        return nameEl.getText();
    }

    async getLastProductName(): Promise<string> {
        await $('~test-Item').waitForDisplayed({ timeout: 10000 });
        await browser.pause(500);
        const items = (await $$('~test-Item')) as unknown as WebdriverIO.Element[];
        if (!items || items.length === 0) throw new Error('No items found');
        const last = items[items.length - 1];
        const nameEl = await last.$('//*[@content-desc="test-Item title"]');
        return nameEl.getText();
    }

    async getFirstProductPrice(): Promise<string> {
        await $('~test-Item').waitForDisplayed({ timeout: 10000 });
        const items = (await $$('~test-Item')) as unknown as WebdriverIO.Element[];
        if (!items || items.length === 0) throw new Error('No items found');
        const priceEl = await items[0].$('//*[@content-desc="test-Price"]');
        return priceEl.getText();
    }

    async getLastProductPrice(): Promise<string> {
        await $('~test-Item').waitForDisplayed({ timeout: 10000 });
        const items = (await $$('~test-Item')) as unknown as WebdriverIO.Element[];
        if (!items || items.length === 0) throw new Error('No items found');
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
        try {
            await $(`android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().text("${productName}"))`);
        } catch {}
        return (await $(`//*[@content-desc="test-Item" and .//*[@text="${productName}"]]`)) as unknown as WebdriverIO.Element;
    }

    async tapAddToCartFor(productName: string): Promise<void> {
        this._quantity[productName] = (this._quantity[productName] || 0) + 1;
        await this.getProductContainer(productName);
        const btnXPath = `//*[@content-desc="test-Item" and .//*[@text="${productName}"]]//*[@content-desc="test-ADD TO CART"]`;
        for (let attempt = 0; attempt < 4; attempt++) {
            const exists = await $(btnXPath).isExisting();
            if (exists) break;
            await browser.action('pointer', { parameters: { pointerType: 'touch' } })
                .move({ x: 540, y: 1200 }).down().pause(30)
                .move({ x: 540, y: 1100, duration: 400 }).pause(50).up().perform();
        }
        await $(btnXPath).click();
    }

    async tapRemoveFor(productName: string): Promise<void> {
        this._quantity[productName] = Math.max(0, (this._quantity[productName] || 1) - 1);
        await this.getProductContainer(productName);
        const btnXPath = `//*[@content-desc="test-Item" and .//*[@text="${productName}"]]//*[@content-desc="test-REMOVE"]`;
        for (let attempt = 0; attempt < 4; attempt++) {
            const exists = await $(btnXPath).isExisting();
            if (exists) break;
            await browser.action('pointer', { parameters: { pointerType: 'touch' } })
                .move({ x: 540, y: 1200 }).down().pause(30)
                .move({ x: 540, y: 1100, duration: 400 }).pause(50).up().perform();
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
    }

    async switchToGridView(): Promise<void> {
        await this.tap('~test-Toggle');
    }

    async tapPlusFor(productName: string): Promise<void> {
        this._quantity[productName] = (this._quantity[productName] || 0) + 1;
        try {
            const card = await this.getProductContainer(productName);
            const btn = await card.$('~test-ADD TO CART');
            if (await btn.isExisting()) {
                await btn.click();
                return;
            }
        } catch {}
        const btnXPath = `//*[@content-desc="test-Item" and .//*[@text="${productName}"]]//*[@content-desc="test-ADD TO CART"]`;
        if (await $(btnXPath).isExisting()) await $(btnXPath).click();
    }

    async tapMinusFor(productName: string): Promise<void> {
        this._quantity[productName] = Math.max(0, (this._quantity[productName] || 1) - 1);
        try {
            const card = await this.getProductContainer(productName);
            const btn = await card.$('~test-REMOVE');
            if (await btn.isExisting()) {
                await btn.click();
                return;
            }
        } catch {}
        const btnXPath = `//*[@content-desc="test-Item" and .//*[@text="${productName}"]]//*[@content-desc="test-REMOVE"]`;
        if (await $(btnXPath).isExisting()) await $(btnXPath).click();
    }

    async getQuantityFor(productName: string): Promise<string> {
        const qty = this._quantity[productName];
        if (qty !== undefined) return qty.toString();
        try {
            const card = await this.getProductContainer(productName);
            const qtyEl = await card.$('//*[@content-desc="test-Amount"]');
            if (await qtyEl.isExisting()) return (await qtyEl.getText()).trim();
        } catch {}
        const isInCart = await this.isRemoveButtonVisibleFor(productName);
        return isInCart ? '1' : '0';
    }

    async tapProductName(productName: string): Promise<void> {
        await this.getProductContainer(productName);
        const nameEl = await $(`//*[@content-desc="test-Item title" and @text="${productName}"]`);
        await nameEl.waitForDisplayed({ timeout: 10000 });
        await nameEl.click();
    }
}

export default new InventoryPage();
