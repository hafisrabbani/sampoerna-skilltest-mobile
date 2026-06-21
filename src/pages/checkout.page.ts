import BasePage from './base.page';

class CheckoutPage extends BasePage {
    get step1Title(): ChainablePromiseElement { return $('//*[@text="Checkout: Your Information"]'); }
    get step2Title(): ChainablePromiseElement { return $('//*[@text="Checkout: Overview"]'); }
    get confirmationTitle(): ChainablePromiseElement { return $('//*[@text="Checkout: Complete!"]'); }

    get firstNameInput(): ChainablePromiseElement { return $('~test-First Name'); }
    get lastNameInput(): ChainablePromiseElement { return $('~test-Last Name'); }
    get zipCodeInput(): ChainablePromiseElement { return $('~test-Zip/Postal Code'); }
    get continueButton(): ChainablePromiseElement { return $('~test-CONTINUE'); }
    get cancelButton(): ChainablePromiseElement { return $('~test-CANCEL'); }

    get subtotalLabel(): ChainablePromiseElement { return $('//*[@content-desc="test-Item total label"] | //*[contains(@text, "Item total")]'); }
    get taxLabel(): ChainablePromiseElement { return $('//*[@content-desc="test-Tax label"] | //*[contains(@text, "Tax:")]'); }
    get totalLabel(): ChainablePromiseElement { return $('//*[@content-desc="test-Total label"] | //*[contains(@text, "Total:")]'); }
    get finishButton(): ChainablePromiseElement { return $('~test-FINISH'); }

    get backHomeButton(): ChainablePromiseElement { return $('~test-BACK HOME'); }

    private async _scrollTo(description: string): Promise<void> {
        try {
            if (await $(`~${description}`).isDisplayed()) return;
            await this.scrollDown();
            if (await $(`~${description}`).isDisplayed()) return;
            await this.scrollDown();
        } catch {}
    }

    async isOnStep1(): Promise<boolean> {
        try {
            return (await $('~test-First Name')).isDisplayed();
        } catch { return false; }
    }

    async isOnStep2(): Promise<boolean> {
        await this._scrollTo('test-FINISH');
        return (await $('~test-FINISH')).isDisplayed().catch(() => false);
    }

    async isOnConfirmationPage(): Promise<boolean> {
        try {
            return (await $('~test-BACK HOME')).isDisplayed();
        } catch { return false; }
    }

    async fillShippingInfo(
        firstName: string | null,
        lastName: string | null,
        zipCode: string | null,
    ): Promise<void> {
        if (firstName) await this.enterText('~test-First Name', firstName);
        if (lastName)  await this.enterText('~test-Last Name', lastName);
        if (zipCode)   await this.enterText('~test-Zip/Postal Code', zipCode);
    }

    async tapContinue(): Promise<void> {
        await this.tap('~test-CONTINUE');
    }

    /** Cancel on step 1 — button is at the top, visible */
    async tapCancel(): Promise<void> {
        await this.tap('~test-CANCEL');
    }

    /** Cancel on step 2 — button is at the bottom, needs scroll */
    async tapCancelStep2(): Promise<void> {
        await this._scrollTo('test-CANCEL');
        await $('~test-CANCEL').click();
    }

    async tapFinish(): Promise<void> {
        await this._scrollTo('test-FINISH');
        await $('~test-FINISH').click();
    }

    async tapBackHome(): Promise<void> {
        await this.tap('~test-BACK HOME');
    }

    async getSubtotalText(): Promise<string> {
        await this._scrollTo('test-Item total label');
        return (await this.subtotalLabel).getText();
    }

    async getTaxText(): Promise<string> {
        await this._scrollTo('test-Tax label');
        return (await this.taxLabel).getText();
    }

    async getTotalText(): Promise<string> {
        await this._scrollTo('test-Total label');
        return (await this.totalLabel).getText();
    }

    async getErrorText(): Promise<string> {
        try {
            const el = await $('~test-Error message');
            await el.waitForDisplayed({ timeout: 5000 });
            const direct = await el.getText();
            if (direct && direct.trim()) return direct.trim();
            const child = await el.$('android.widget.TextView');
            return (await child.getText()).trim();
        } catch {
            try {
                const errEl = await $('//*[contains(@text,"required") or contains(@text,"Required")]');
                return (await errEl.getText()).trim();
            } catch { return ''; }
        }
    }

    async getOverviewItems(): Promise<string[]> {
        const rows = await $$('~test-Item');
        const items: string[] = [];
        for (const row of rows) {
            try {
                const nameEl = await row.$('//*[@content-desc="test-Item title"]');
                const name = await nameEl.getText();
                items.push(name);
            } catch { /* skip */ }
        }
        return items;
    }
}

export default new CheckoutPage();
