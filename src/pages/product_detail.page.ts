import BasePage from './base.page';

class ProductDetailPage extends BasePage {
    get productName(): ChainablePromiseElement { return $('~test-Item title'); }
    get productDescription(): ChainablePromiseElement { return $('~test-Description'); }
    get productPrice(): ChainablePromiseElement { return $('~test-Price'); }
    get productImage(): ChainablePromiseElement { return $('~test-Image Container'); }
    get addToCartButton(): ChainablePromiseElement { return $('~test-ADD TO CART'); }
    get removeButton(): ChainablePromiseElement { return $('~test-REMOVE'); }
    get backButton(): ChainablePromiseElement { return $('~test-back button'); }

    async isOnProductDetailPage(): Promise<boolean> {
        return (await this.isDisplayed('~test-Item title')) || (await this.isDisplayed('~test-Image Container'));
    }

    async getProductName(): Promise<string> {
        const el = await this.productName;
        await el.waitForDisplayed({ timeout: 10000 });
        return el.getText();
    }

    async getProductPrice(): Promise<string> {
        try {
            const el = await this.productPrice;
            await el.waitForDisplayed({ timeout: 5000 });
            return await el.getText();
        } catch {
            await this.scrollDown();
            const fallback = await $('//*[@content-desc="test-Price"] | //*[contains(@text, "$")]');
            await fallback.waitForDisplayed({ timeout: 5000 });
            return await fallback.getText();
        }
    }

    async getProductDescription(): Promise<string> {
        const el = await this.productDescription;
        await el.waitForDisplayed({ timeout: 10000 });
        return el.getText();
    }

    async isProductImageDisplayed(): Promise<boolean> {
        return this.isDisplayed('~test-Image Container');
    }

    async tapAddToCart(): Promise<void> {
        try {
            await this.tap('~test-ADD TO CART');
        } catch {
            await this.scrollDown();
            const btn = await $('//*[@content-desc="test-ADD TO CART"] | //*[contains(@text, "ADD TO CART")]');
            await btn.click();
        }
    }

    async tapRemove(): Promise<void> {
        try {
            await this.tap('~test-REMOVE');
        } catch {
            await this.scrollDown();
            const btn = await $('//*[@content-desc="test-REMOVE"] | //*[contains(@text, "REMOVE")]');
            await btn.click();
        }
    }

    async tapBackToProducts(): Promise<void> {
        await browser.back();
    }

    async isAddToCartVisible(): Promise<boolean> {
        try {
            if (await $('~test-ADD TO CART').isDisplayed()) return true;
        } catch {}
        await this.scrollDown();
        const fallback = await $('//*[@content-desc="test-ADD TO CART"] | //*[contains(@text, "ADD TO CART")]');
        return fallback.isDisplayed().catch(() => false);
    }

    async isRemoveVisible(): Promise<boolean> {
        try {
            if (await $('~test-REMOVE').isDisplayed()) return true;
        } catch {}
        await this.scrollDown();
        const fallback = await $('//*[@content-desc="test-REMOVE"] | //*[contains(@text, "REMOVE")]');
        return fallback.isDisplayed().catch(() => false);
    }
}

export default new ProductDetailPage();
