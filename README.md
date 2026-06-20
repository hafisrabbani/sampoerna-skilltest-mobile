# QA Automation Mobile 📱

> End-to-end mobile test automation suite for the **Sauce Labs Demo App** (Android), built with **WebdriverIO v9 + Appium v3 + Cucumber + TypeScript**.

---

## 🛠️ Tech Stack

| Tool | Version | Role |
|------|---------|------|
| [WebdriverIO](https://webdriver.io/) | ^9.27 | Test runner & browser/mobile driver |
| [Appium](https://appium.io/) | ^3.5 | Mobile automation server |
| [UIAutomator2](https://github.com/appium/appium-uiautomator2-driver) | ^7.5 | Android automation driver |
| [Cucumber](https://cucumber.io/) | via `@wdio/cucumber-framework` | BDD framework (Gherkin) |
| [Allure](https://docs.qameta.io/allure/) | ^2.29 | Test reporting |
| TypeScript | ^5.5 | Type-safe test code |
| Node.js | ≥ 20 | Runtime |

---

## 📁 Project Structure

```
qa-automation-mobile/
├── app/                        # APK files (git-ignored, download separately)
├── scripts/
│   └── manage-emulator.sh      # Interactive Android emulator manager
├── src/
│   ├── features/               # Gherkin feature files
│   │   ├── login.feature
│   │   ├── inventory.feature
│   │   ├── cart.feature
│   │   ├── checkout.feature
│   │   ├── navigation.feature
│   │   ├── product_detail.feature
│   │   └── e2e_full_flow.feature
│   ├── pages/                  # Page Object Model (POM)
│   │   ├── base.page.ts
│   │   ├── login.page.ts
│   │   ├── inventory.page.ts
│   │   ├── cart.page.ts
│   │   ├── checkout.page.ts
│   │   ├── navigation.page.ts
│   │   └── product_detail.page.ts
│   └── steps/                  # Cucumber step definitions
│       ├── login.steps.ts
│       ├── inventory.steps.ts
│       ├── cart.steps.ts
│       ├── checkout.steps.ts
│       ├── navigation.steps.ts
│       └── product_detail.steps.ts
├── wdio.conf.ts                # WebdriverIO configuration
├── tsconfig.json               # TypeScript configuration
├── Makefile                    # Task runner (make help for full list)
└── package.json
```

---

## ✅ Prerequisites

Make sure the following are installed and configured on your machine:

- **Node.js** ≥ 20 ([download](https://nodejs.org/))
- **Java JDK** ≥ 11 (required by Android SDK)
- **Android SDK** with `ANDROID_HOME` set in your environment
- **Android Emulator / AVD** or a physical Android device (USB debugging enabled)
- **adb** available in `PATH`

---

## 🚀 Getting Started

### 1. Clone & Install

```bash
git clone <repo-url>
cd qa-automation-mobile
make setup
```

`make setup` runs:
1. `npm install` — installs all project dependencies
2. `npm install -g appium` — installs Appium globally
3. `appium driver install uiautomator2` — installs the Android driver

### 2. Download the APK

```bash
make pull-apk
```

Downloads `Android.SauceLabs.Mobile.Sample.app.2.7.1.apk` from GitHub releases into `./app/`.

### 3. Start an Emulator

```bash
make emulator-start   # Interactive AVD selector
```

Or start any available AVD manually via Android Studio / `emulator` CLI.

### 4. Run Tests

```bash
make test             # Run full test suite
make test-smoke       # Run @smoke scenarios only
make test-positive    # Run @positive scenarios only
make test-negative    # Run @negative scenarios only
make test-e2e         # Run @e2e scenarios only
make test-edge        # Run @edge scenarios only
```

---

## 🏷️ Test Tags

Scenarios are tagged for selective execution:

| Tag | Description |
|-----|-------------|
| `@smoke` | Critical path — fast regression gate |
| `@positive` | Valid input / happy path scenarios |
| `@negative` | Invalid input / error handling scenarios |
| `@e2e` | Full end-to-end user journey |
| `@edge` | Edge cases and unusual user behavior |

Run by tag via npm:

```bash
npm run test:smoke
npm run test:positive
npm run test:negative
npm run test:e2e
```

Or with a custom tag expression:

```bash
npx wdio run wdio.conf.ts --cucumberOpts.tagExpression="@smoke and @positive"
```

---

## 📋 Feature Coverage

| Feature | Scenarios |
|---------|-----------|
| **Authentication** | Login (valid/invalid/locked), logout |
| **Inventory** | Product listing, sorting, add/remove from cart |
| **Product Detail** | PDP display, add to cart from detail |
| **Cart** | View cart, item quantities, remove items |
| **Checkout** | Full checkout flow, form validation |
| **Navigation** | Side menu, back navigation |
| **E2E Full Flow** | Complete user journey across all screens |

---

## 📊 Reports

```bash
make report-generate   # Generate Allure HTML report from results
make report-open       # Open the report in browser
make report            # Generate + open (shortcut)
make report-clean      # Delete allure-results and allure-report
```

---

## ⚙️ Configuration

Key settings in [`wdio.conf.ts`](./wdio.conf.ts) can be overridden via environment variables:

| Environment Variable | Default | Description |
|---------------------|---------|-------------|
| `DEVICE_NAME` | `emulator-5554` | Android device/emulator name |
| `PLATFORM_VERSION` | `9` | Android OS version |
| `APP_PATH` | `./app/saucelabs-demo-app.apk` | Path to the APK |
| `TAGS` | _(empty — run all)_ | Cucumber tag expression filter |

Example:

```bash
DEVICE_NAME="Pixel_6_API_33" PLATFORM_VERSION="13" make test-smoke
```

---

## 🖥️ Emulator Management

```bash
make emulator-start    # Launch interactive AVD selector
make emulator-stop     # Stop a running emulator
make emulator-list     # List all installed AVDs
make emulator-status   # Show currently running emulators
make emulator-menu     # Full interactive emulator menu
```

---

## 🔧 Developer Commands

```bash
make typecheck         # Run TypeScript type check (tsc --noEmit)
make lint              # Run ESLint on src/
make test-dry          # Dry run — validate step definitions without device
make dev-start         # Check APK + start Appium (ready to run tests)
```

---

## 🔄 CI Pipeline

```bash
make ci                # TypeScript check + full test suite
make ci-smoke          # TypeScript check + smoke tests + generate report
make full-run          # Pull APK → typecheck → all tests → open report
```

---

## 🧹 Cleanup

```bash
make clean             # Remove node_modules, dist, and all report directories
make clean-results     # Remove only test results (keep node_modules)
```

---

## 📖 Path Aliases

TypeScript path aliases configured in `tsconfig.json`:

| Alias | Resolves to |
|-------|-------------|
| `@pages/*` | `src/pages/*` |
| `@steps/*` | `src/steps/*` |
| `@features/*` | `src/features/*` |

---

## 🆘 All Make Targets

```bash
make help
```

Prints a full categorized list of all available targets with descriptions.
