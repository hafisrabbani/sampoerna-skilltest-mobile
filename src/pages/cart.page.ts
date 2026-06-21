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
            const title = await $('//*[@text="YOUR CART"] | //*[@content-desc="test-Cart Content"] | //*[@content-desc="test-CHECKOUT"]');
            await title.waitForDisplayed({ timeout: 5000 });
            return true;
        } catch {
            return false;
        }
    }

    async isCartEmpty(): Promise<boolean> {
        const items = (await $$('~test-Item')) as unknown as WebdriverIO.Element[];
        return items.length === 0;
    }

    async clearCart(): Promise<void> {

        try {
            const badge = await $('~test-Cart');
            const badgeText = await badge.$('android.widget.TextView');
            const txt = await badgeText.getText();
            if (!txt || txt.trim() === '' || txt.trim() === '0') return;
        } catch {
            return;
        }

        await $('~test-Cart').click();

        let removeButtons = (await $$('~test-REMOVE')) as unknown as WebdriverIO.Element[];
        let attempts = 0;
        while (removeButtons.length > 0 && attempts < 10) {
            await removeButtons[0].click();
            await browser.pause(500); // small wait for UI update
            removeButtons = (await $$('~test-REMOVE')) as unknown as WebdriverIO.Element[];
            if (removeButtons.length === 0) {
                await this.scrollDown();
                removeButtons = (await $$('~test-REMOVE')) as unknown as WebdriverIO.Element[];
            }
            attempts++;
        }

        const continueBtn = await $('~test-CONTINUE SHOPPING');
        if (await continueBtn.isDisplayed()) {
            await continueBtn.click();
        } else {
            await browser.back();
        }
    }

    async getCartItemCount(): Promise<number> {
        const items = (await $$('~test-Item')) as unknown as WebdriverIO.Element[];
        return items.length;
    }

    async tapGoShopping(): Promise<void> {
        await this.tap('~test-CONTINUE SHOPPING');
    }

    async tapProceedToCheckout(): Promise<void> {
        await this.tap('~test-CHECKOUT');
    }

    async getItemRowByName(productName: string): Promise<WebdriverIO.Element> {
        return (await $(`//*[@content-desc="test-Item" and .//*[@text="${productName}"]]`)) as unknown as WebdriverIO.Element;
    }

    async tapRemoveForItem(productName: string): Promise<void> {
        const row = await this.getItemRowByName(productName);
        const removeBtn = await row.$('~test-REMOVE');
        await removeBtn.click();
    }

    async swipeRemoveItem(productName: string): Promise<void> {
        const row = await this.getItemRowByName(productName);
        await this.swipeLeft(row);
        
        // The trash icon usually appears after swipe. Try to click it.
        try {
            const trashBtn = await $('~test-Delete');
            await trashBtn.waitForDisplayed({ timeout: 5000 });
            await trashBtn.click();
        } catch {
            // fallback if selector is different
            const fallbackBtn = await $('//*[contains(@content-desc, "Delete") or contains(@content-desc, "REMOVE")]');
            if (await fallbackBtn.isDisplayed()) {
                await fallbackBtn.click();
            }
        }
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
