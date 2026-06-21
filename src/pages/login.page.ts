import BasePage from './base.page';

class LoginPage extends BasePage {
    get usernameInput(): ChainablePromiseElement { return $('~test-Username'); }
    get passwordInput(): ChainablePromiseElement { return $('~test-Password'); }
    get loginButton(): ChainablePromiseElement { return $('~test-LOGIN'); }
    get errorMessage(): ChainablePromiseElement { return $('~test-Error message'); }

    async navigateToLoginScreen(): Promise<void> {
        try {
            await (await this.usernameInput).waitForDisplayed({ timeout: 5000 });
            return;
        } catch {}

        try {
            await $('~test-PRODUCTS').waitForDisplayed({ timeout: 3000 });
        } catch {}

        const tryMenuLogout = async (): Promise<boolean> => {
            try {
                const menuEl = await $('~test-Menu');
                if (!(await menuEl.isDisplayed())) return false;
                await menuEl.click();
                const logoutEl = await $('~test-LOGOUT');
                await logoutEl.waitForDisplayed({ timeout: 6000 });
                await logoutEl.click();
                await (await this.usernameInput).waitForDisplayed({ timeout: 8000 });
                return true;
            } catch { return false; }
        };

        if (await tryMenuLogout()) return;

        for (let i = 0; i < 5; i++) {
            try {
                const onInventory = await $('~test-PRODUCTS').isDisplayed().catch(() => false);
                if (onInventory) break;
                const onLogin = await (await this.usernameInput).isDisplayed().catch(() => false);
                if (onLogin) return;
            } catch {}
            await browser.back();
            await browser.pause(500);
        }

        if (await tryMenuLogout()) return;

        try {
            const onLogin = await (await this.usernameInput).isDisplayed().catch(() => false);
            if (onLogin) return;
        } catch {}

        try {
            await browser.terminateApp('com.swaglabsmobileapp');
            await browser.activateApp('com.swaglabsmobileapp');
            await (await this.usernameInput).waitForDisplayed({ timeout: 20000 });
        } catch {
            await (await this.usernameInput).waitForDisplayed({ timeout: 10000 });
        }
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
        const logoutItem = await $('~test-LOGOUT');
        await logoutItem.waitForDisplayed({ timeout: 10000 });
        await logoutItem.click();
    }
}

export default new LoginPage();
