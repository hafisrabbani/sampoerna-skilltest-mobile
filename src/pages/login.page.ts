import BasePage from './base.page';

class LoginPage extends BasePage {
    get usernameInput(): ChainablePromiseElement { return $('~test-Username'); }
    get passwordInput(): ChainablePromiseElement { return $('~test-Password'); }
    get loginButton(): ChainablePromiseElement { return $('~test-LOGIN'); }
    get errorMessage(): ChainablePromiseElement { return $('~test-Error message'); }

    /**
     * Smart navigation to login screen.
     * App may start on inventory (saved session) or login screen.
     * If on inventory, logout first.
     */
    async navigateToLoginScreen(): Promise<void> {
        await browser.pause(2000);

        // Already on login screen?
        try {
            if (await (await this.usernameInput).isDisplayed()) return;
        } catch {}

        // Helper: try menu → logout
        const tryMenuLogout = async (): Promise<boolean> => {
            try {
                const menuEl = await $('~test-Menu');
                if (!(await menuEl.isDisplayed())) return false;
                await menuEl.click();
                await browser.pause(800);
                const logoutEl = await $('~test-LOGOUT');
                await logoutEl.waitForDisplayed({ timeout: 6000 });
                await logoutEl.click();
                await browser.pause(1500);
                return true;
            } catch { return false; }
        };

        // First attempt: logout from current screen (works on inventory/root)
        if (await tryMenuLogout()) return;

        // Menu not visible — we're on a pushed screen (cart, checkout, product detail).
        // Press Android back button to return to inventory, then retry.
        for (let i = 0; i < 5; i++) {
            try {
                const onInventory = await $('~test-PRODUCTS').isDisplayed().catch(() => false);
                if (onInventory) break;
            } catch {}
            await browser.back();
            await browser.pause(800);
        }

        // Second attempt: logout from inventory
        if (await tryMenuLogout()) return;

        // Final wait for login screen (in case we're already there after back presses)
        await (await this.usernameInput).waitForDisplayed({ timeout: 30000 });
    }

    async login(username: string | null, password: string | null): Promise<void> {
        const el = await this.usernameInput;
        await el.waitForDisplayed({ timeout: 15000 });

        if (username) {
            await el.clearValue();
            await el.setValue(username);
        } else {
            await el.clearValue();
        }

        const pwEl = await this.passwordInput;
        if (password) {
            await pwEl.clearValue();
            await pwEl.setValue(password);
        } else {
            await pwEl.clearValue();
        }

        await (await this.loginButton).click();
    }

    async getErrorText(): Promise<string> {
        const el = await this.errorMessage;
        await el.waitForDisplayed({ timeout: 10000 });
        // Container getText() may return '' — get text from child TextView
        const direct = await el.getText().catch(() => '');
        if (direct.trim()) return direct.trim();
        try {
            const child = await el.$('android.widget.TextView');
            return (await child.getText()).trim();
        } catch { return ''; }
    }

    async isOnLoginScreen(): Promise<boolean> {
        try {
            return (await this.usernameInput).isDisplayed();
        } catch {
            return false;
        }
    }

    async logout(): Promise<void> {
        await this.tap('~test-Menu');
        await browser.pause(500);
        const logoutItem = await $('~test-LOGOUT');
        await logoutItem.waitForDisplayed({ timeout: 10000 });
        await logoutItem.click();
        await browser.pause(1000);
    }
}

export default new LoginPage();
