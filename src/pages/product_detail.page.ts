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
        return this.isDisplayed('~test-Item title');
    }

    async getProductName(): Promise<string> {
        const el = await this.productName;
        await el.waitForDisplayed({ timeout: 15000 });
        return el.getText();
    }

    async getProductPrice(): Promise<string> {
        const el = await this.productPrice;
        await el.waitForDisplayed({ timeout: 15000 });
        return el.getText();
    }

    async getProductDescription(): Promise<string> {
        const el = await this.productDescription;
        await el.waitForDisplayed({ timeout: 15000 });
        return el.getText();
    }

    async isProductImageDisplayed(): Promise<boolean> {
        return this.isDisplayed('~test-Image Container');
    }

    async tapAddToCart(): Promise<void> {
        await this.tap('~test-ADD TO CART');
    }

    async tapRemove(): Promise<void> {
        await this.tap('~test-REMOVE');
    }

    async tapBackToProducts(): Promise<void> {
        await browser.back();
    }

    async isAddToCartVisible(): Promise<boolean> {
        return this.isDisplayed('~test-ADD TO CART');
    }

    async isRemoveVisible(): Promise<boolean> {
        return this.isDisplayed('~test-REMOVE');
    }
}

export default new ProductDetailPage();
