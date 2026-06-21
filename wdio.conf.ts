import type { Options } from '@wdio/types';

export const config: Options.Testrunner = {
    runner: 'local',
    port: 4723,

    // ── Specs ─────────────────────────────────────────────────────────────────
    specs: ['./src/features/**/*.feature'],
    exclude: [],

    // ── Parallelism ───────────────────────────────────────────────────────────
    maxInstances: 1,

    // ── Capabilities (Android / UiAutomator2) ─────────────────────────────────
    capabilities: [{
        platformName: 'Android',
        'appium:deviceName': process.env.DEVICE_NAME ?? 'emulator-5554',
        'appium:platformVersion': process.env.PLATFORM_VERSION ?? '9',
        'appium:automationName': 'UiAutomator2',
        'appium:app': process.env.APP_PATH ?? './app/saucelabs-demo-app.apk',
        'appium:appPackage': 'com.swaglabsmobileapp',
        'appium:appActivity': 'com.swaglabsmobileapp.SplashActivity',
        'appium:newCommandTimeout': 240,
        'appium:noReset': true,
        'appium:fullReset': false,
        'appium:uiautomator2ServerInstallTimeout': 60000,
        'appium:uiautomator2ServerLaunchTimeout': 60000,
        'appium:skipUnlock': true,
        'appium:disableWindowAnimation': true,
        'appium:autoGrantPermissions': true,
    }],

    // ── Logging ───────────────────────────────────────────────────────────────
    logLevel: 'warn',
    bail: 0,
    waitforTimeout: 10000,
    connectionRetryTimeout: 120000,
    connectionRetryCount: 3,

    // ── Appium Service ────────────────────────────────────────────────────────
    services: [['appium', {
        args: { port: 4723 },
        readyTimeout: 60000,
        logPath: './',
    }]],

    // ── Framework ─────────────────────────────────────────────────────────────
    framework: 'cucumber',

    // ── Reporters ─────────────────────────────────────────────────────────────
    reporters: [
        'spec',
        ['allure', {
            outputDir: 'allure-results',
            disableWebdriverStepsReporting: true,
            disableWebdriverScreenshotsReporting: false,
            useCucumberStepReporter: true,
            addConsoleLogs: true,
        }],
    ],

    // ── Cucumber Options ──────────────────────────────────────────────────────
    cucumberOpts: {
        // ts-node is registered automatically by @wdio/cli when tsconfig.json is present
        require: ['./src/steps/**/*.ts'],
        backtrace: false,
        dryRun: false,
        failFast: false,
        snippets: true,
        source: true,
        strict: false,
        tagExpression: process.env.TAGS ?? '',
        timeout: 120000,
        ignoreUndefinedDefinitions: false,
    },

    // ── Hooks ─────────────────────────────────────────────────────────────────
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    afterStep: async function (_step, _scenario, { error }): Promise<void> {
        if (error) {
            try {
                await browser.takeScreenshot();
            } catch { /* ignore screenshot failures */ }
        }
    },
} as Options.Testrunner;
