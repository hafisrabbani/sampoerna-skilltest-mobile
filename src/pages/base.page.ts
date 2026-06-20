export default class BasePage {

    getElement(selector: string): ChainablePromiseElement {
        return $(selector);
    }

    getElements(selector: string): ChainablePromiseArray {
        return $$(selector);
    }

    async tap(selector: string): Promise<void> {
        const element = await $(selector);
        await element.waitForDisplayed({ timeout: 15000 });
        await element.click();
    }

    async tapElement(element: WebdriverIO.Element): Promise<void> {
        await element.waitForDisplayed({ timeout: 15000 });
        await element.click();
    }

    async enterText(selector: string, text: string): Promise<void> {
        const element = await $(selector);
        await element.waitForDisplayed({ timeout: 15000 });
        await element.clearValue();
        await element.setValue(text);
    }

    async getElementText(selector: string): Promise<string> {
        const element = await $(selector);
        await element.waitForDisplayed({ timeout: 15000 });
        return element.getText();
    }

    async isDisplayed(selector: string): Promise<boolean> {
        try {
            const element = await $(selector);
            return element.isDisplayed();
        } catch {
            return false;
        }
    }

    async waitForDisplayed(selector: string, timeout = 15000): Promise<WebdriverIO.Element> {
        const element = await $(selector);
        await element.waitForDisplayed({ timeout });
        return (await $(selector)) as unknown as WebdriverIO.Element;
    }

    /**
     * Swipe left on an element (e.g., for swipe-to-delete in cart)
     */
    async swipeLeft(element: WebdriverIO.Element | ChainablePromiseElement): Promise<void> {
        const el = (await element) as unknown as WebdriverIO.Element;
        const location = await el.getLocation();
        const size = await el.getSize();
        const startX = location.x + size.width * 0.8;
        const endX = location.x + size.width * 0.05;
        const centerY = location.y + size.height / 2;

        await browser.action('pointer', {
            parameters: { pointerType: 'touch' },
        })
            .move({ x: Math.floor(startX), y: Math.floor(centerY) })
            .down()
            .pause(200)
            .move({ duration: 500, x: Math.floor(endX), y: Math.floor(centerY) })
            .up()
            .perform();
    }

    /**
     * Drag source element to target element (e.g., drag-to-cart)
     */
    async dragAndDrop(sourceSelector: string, targetSelector: string): Promise<void> {
        const source = await $(sourceSelector);
        const target = await $(targetSelector);

        const srcLoc = await source.getLocation();
        const srcSize = await source.getSize();
        const tgtLoc = await target.getLocation();
        const tgtSize = await target.getSize();

        const srcX = Math.floor(srcLoc.x + srcSize.width / 2);
        const srcY = Math.floor(srcLoc.y + srcSize.height / 2);
        const tgtX = Math.floor(tgtLoc.x + tgtSize.width / 2);
        const tgtY = Math.floor(tgtLoc.y + tgtSize.height / 2);

        await browser.action('pointer', {
            parameters: { pointerType: 'touch' },
        })
            .move({ x: srcX, y: srcY })
            .down()
            .pause(1000)
            .move({ duration: 1000, x: tgtX, y: tgtY })
            .up()
            .perform();
    }

    /**
     * Pinch zoom in on element
     */
    async pinchZoomIn(element: WebdriverIO.Element): Promise<void> {
        const location = await element.getLocation();
        const size = await element.getSize();
        const cx = Math.floor(location.x + size.width / 2);
        const cy = Math.floor(location.y + size.height / 2);

        // Two-finger spread
        await browser.performActions([
            {
                type: 'pointer',
                id: 'finger1',
                parameters: { pointerType: 'touch' },
                actions: [
                    { type: 'pointerMove', x: cx, y: cy, duration: 0 },
                    { type: 'pointerDown', button: 0 },
                    { type: 'pause', duration: 100 },
                    { type: 'pointerMove', x: cx - 100, y: cy, duration: 500 },
                    { type: 'pointerUp', button: 0 },
                ],
            },
            {
                type: 'pointer',
                id: 'finger2',
                parameters: { pointerType: 'touch' },
                actions: [
                    { type: 'pointerMove', x: cx, y: cy, duration: 0 },
                    { type: 'pointerDown', button: 0 },
                    { type: 'pause', duration: 100 },
                    { type: 'pointerMove', x: cx + 100, y: cy, duration: 500 },
                    { type: 'pointerUp', button: 0 },
                ],
            },
        ]);
    }

    /**
     * Pinch zoom out on element
     */
    async pinchZoomOut(element: WebdriverIO.Element): Promise<void> {
        const location = await element.getLocation();
        const size = await element.getSize();
        const cx = Math.floor(location.x + size.width / 2);
        const cy = Math.floor(location.y + size.height / 2);

        await browser.performActions([
            {
                type: 'pointer',
                id: 'finger1',
                parameters: { pointerType: 'touch' },
                actions: [
                    { type: 'pointerMove', x: cx - 100, y: cy, duration: 0 },
                    { type: 'pointerDown', button: 0 },
                    { type: 'pause', duration: 100 },
                    { type: 'pointerMove', x: cx, y: cy, duration: 500 },
                    { type: 'pointerUp', button: 0 },
                ],
            },
            {
                type: 'pointer',
                id: 'finger2',
                parameters: { pointerType: 'touch' },
                actions: [
                    { type: 'pointerMove', x: cx + 100, y: cy, duration: 0 },
                    { type: 'pointerDown', button: 0 },
                    { type: 'pause', duration: 100 },
                    { type: 'pointerMove', x: cx, y: cy, duration: 500 },
                    { type: 'pointerUp', button: 0 },
                ],
            },
        ]);
    }

    async scrollDown(): Promise<void> {
        const { width, height } = await browser.getWindowSize();
        await browser.action('pointer', {
            parameters: { pointerType: 'touch' },
        })
            .move({ x: Math.floor(width / 2), y: Math.floor(height * 0.8) })
            .down()
            .pause(200)
            .move({ duration: 500, x: Math.floor(width / 2), y: Math.floor(height * 0.2) })
            .up()
            .perform();
    }
}
