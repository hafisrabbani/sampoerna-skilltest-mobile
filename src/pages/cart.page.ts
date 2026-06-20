import BasePage from './base.page';

interface CartItemDetail {
    name: string;
    price: string;
}

class CartPage extends BasePage {
    get continueShoppingButton(): ChainablePromiseElement { return $('~test-CONTINUE SHOPPING'); }
    get checkoutButton(): ChainablePromiseElement { return $('~test-CHECKOUT'); }
    get cartItems(): ChainablePromiseArray { return $$('~test-Item'); }

    async isOnCartPage(): Promise<boolean> {
        try {
            // Scroll to CHECKOUT button which may be below item cards
            try {
                await $(`android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().description("test-CHECKOUT"))`);
            } catch { /* already visible or not on cart page */ }
            const el = await $('~test-CHECKOUT');
            return el.isDisplayed().catch(() => false);
        } catch {
            return false;
        }
    }

    async isCartEmpty(): Promise<boolean> {
        const items = (await $$('~test-Item')) as unknown as WebdriverIO.Element[];
        return items.length === 0;
    }

    async clearCart(): Promise<void> {
        // Check if cart has items via badge
        try {
            const badge = await $('~test-Cart');
            const badgeText = await badge.$('android.widget.TextView');
            const txt = await badgeText.getText();
            if (!txt || txt.trim() === '' || txt.trim() === '0') return;
        } catch {
            return; // No badge = empty cart
        }
        // Navigate to cart
        await $('~test-Cart').click();
        await browser.pause(500);
        // Remove all items
        let removeButtons = (await $$('~test-REMOVE')) as unknown as WebdriverIO.Element[];
        while (removeButtons.length > 0) {
            await removeButtons[0].click();
            await browser.pause(300);
            removeButtons = (await $$('~test-REMOVE')) as unknown as WebdriverIO.Element[];
        }
        // Return to inventory
        await $('~test-CONTINUE SHOPPING').click();
        await browser.pause(500);
    }

    async getCartItemCount(): Promise<number> {
        const items = (await $$('~test-Item')) as unknown as WebdriverIO.Element[];
        return items.length;
    }

    async tapGoShopping(): Promise<void> {
        await this.tap('~test-CONTINUE SHOPPING');
        await browser.pause(500);
    }

    async tapProceedToCheckout(): Promise<void> {
        await this.tap('~test-CHECKOUT');
        await browser.pause(500);
    }

    async getItemRowByName(productName: string): Promise<WebdriverIO.Element> {
        return (await $(`//*[@content-desc="test-Item" and .//*[@text="${productName}"]]`)) as unknown as WebdriverIO.Element;
    }

    async tapRemoveForItem(productName: string): Promise<void> {
        const row = await this.getItemRowByName(productName);
        const removeBtn = await row.$('~test-REMOVE');
        await removeBtn.click();
        await browser.pause(1000);
    }

    async swipeRemoveItem(productName: string): Promise<void> {
        const row = await this.getItemRowByName(productName);
        await this.swipeLeft(row);
        await browser.pause(500);
    }

    async isProductInCart(productName: string): Promise<boolean> {
        return this.isDisplayed(`//*[@content-desc="test-Item" and .//*[@text="${productName}"]]`);
    }

    async getItemQuantity(productName: string): Promise<string> {
        const row = await this.getItemRowByName(productName);
        const qty = await row.$('//*[@content-desc="test-Amount"]');
        return qty.getText();
    }

    async getItemPrice(productName: string): Promise<string> {
        const row = await this.getItemRowByName(productName);
        const price = await row.$('//*[@content-desc="test-Price"]');
        return price.getText();
    }

    async getCartItemsDetails(): Promise<CartItemDetail[]> {
        const rows = (await $$('~test-Item')) as unknown as WebdriverIO.Element[];
        const items: CartItemDetail[] = [];
        for (const row of rows) {
            const nameEl = await row.$('//*[@content-desc="test-Item title"]');
            const priceEl = await row.$('//*[@content-desc="test-Price"]');
            const name = await nameEl.getText();
            const price = await priceEl.getText();
            items.push({ name, price });
        }
        return items;
    }
}

export default new CartPage();
