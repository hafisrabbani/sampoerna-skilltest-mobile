# =============================================================================
#  Makefile — QA Automation Mobile (WebdriverIO + Appium + TypeScript)
#  Sauce Labs Demo App — Android E2E Test Suite
# =============================================================================
# Usage:  make <target>
#         make help          → show all targets with descriptions
# =============================================================================

SHELL := /bin/bash
.DEFAULT_GOAL := help

# ── Config ───────────────────────────────────────────────────────────────────
APK_URL       := https://github.com/saucelabs/sample-app-mobile/releases/download/2.7.1/Android.SauceLabs.Mobile.Sample.app.2.7.1.apk
APK_DIR       := ./app
APK_FILE      := $(APK_DIR)/saucelabs-demo-app.apk
WDIO_CONF     := wdio.conf.ts
APPIUM_PORT   := 4723
ALLURE_DIR    := allure-results
REPORT_DIR    := allure-report
EMU_SCRIPT    := scripts/manage-emulator.sh

# ── Colors ───────────────────────────────────────────────────────────────────
CYAN  := \033[0;36m
GREEN := \033[0;32m
YELLOW:= \033[1;33m
BOLD  := \033[1m
NC    := \033[0m

define log
	@echo -e "$(CYAN)▶$(NC)  $(BOLD)$(1)$(NC)"
endef

# =============================================================================
#  SETUP
# =============================================================================

.PHONY: install
install: ## Install all npm dependencies
	$(call log,Installing npm dependencies...)
	npm install

.PHONY: install-appium
install-appium: ## Install Appium globally (requires npm/npx)
	$(call log,Installing Appium globally...)
	npm install -g appium@latest

.PHONY: install-driver
install-driver: ## Install UIAutomator2 driver for Appium
	$(call log,Installing UIAutomator2 driver...)
	appium driver install uiautomator2

.PHONY: setup
setup: install install-appium install-driver ## Full one-time project setup (install + appium + driver)
	$(call log,Setup complete! Run 'make pull-apk' to download the app.)

# =============================================================================
#  APK MANAGEMENT
# =============================================================================

.PHONY: pull-apk
pull-apk: ## Download the Sauce Labs demo APK from GitHub releases
	$(call log,Downloading APK from GitHub releases...)
	@mkdir -p $(APK_DIR)
	@if [ -f "$(APK_FILE)" ]; then \
		echo -e "$(YELLOW)⚠$(NC)  APK already exists at $(APK_FILE). Delete it first to re-download."; \
	else \
		curl -L --progress-bar "$(APK_URL)" -o "$(APK_FILE)" && \
		echo -e "$(GREEN)✔$(NC)  APK saved to $(APK_FILE)"; \
	fi

.PHONY: pull-apk-force
pull-apk-force: ## Force re-download the APK (overwrites existing)
	$(call log,Force downloading APK...)
	@mkdir -p $(APK_DIR)
	curl -L --progress-bar "$(APK_URL)" -o "$(APK_FILE)"
	@echo -e "$(GREEN)✔$(NC)  APK saved to $(APK_FILE)"

.PHONY: check-apk
check-apk: ## Verify APK exists in ./app/
	@if [ -f "$(APK_FILE)" ]; then \
		echo -e "$(GREEN)✔$(NC)  APK found: $(APK_FILE)"; \
		ls -lh "$(APK_FILE)"; \
	else \
		echo -e "$(YELLOW)✘$(NC)  APK not found. Run: make pull-apk"; \
		exit 1; \
	fi

# =============================================================================
#  DEV TOOLS
# =============================================================================

.PHONY: typecheck
typecheck: ## Validate TypeScript — runs tsc --noEmit (no output files)
	$(call log,Running TypeScript type check...)
	npx tsc --noEmit
	@echo -e "$(GREEN)✔$(NC)  TypeScript: no errors"

.PHONY: lint
lint: ## Run ESLint on src/ (requires eslint to be configured)
	$(call log,Running ESLint...)
	npx eslint src/ --ext .ts || true

# =============================================================================
#  APPIUM SERVER
# =============================================================================

.PHONY: appium-start
appium-start: ## Start Appium server in background on port 4723
	$(call log,Starting Appium server on port $(APPIUM_PORT)...)
	@nohup appium --port $(APPIUM_PORT) > appium.log 2>&1 & \
		echo $$! > .appium.pid && \
		echo -e "$(GREEN)✔$(NC)  Appium started (PID: $$(cat .appium.pid)) — log: appium.log"

.PHONY: appium-stop
appium-stop: ## Stop the Appium server started by make appium-start
	$(call log,Stopping Appium server...)
	@if [ -f ".appium.pid" ]; then \
		kill $$(cat .appium.pid) 2>/dev/null && \
		rm -f .appium.pid && \
		echo -e "$(GREEN)✔$(NC)  Appium stopped"; \
	else \
		echo -e "$(YELLOW)⚠$(NC)  No .appium.pid found. Killing by port $(APPIUM_PORT)..."; \
		lsof -ti :$(APPIUM_PORT) | xargs kill -9 2>/dev/null || true; \
	fi

.PHONY: appium-status
appium-status: ## Check if Appium server is running
	@if lsof -ti :$(APPIUM_PORT) >/dev/null 2>&1; then \
		echo -e "$(GREEN)✔$(NC)  Appium is running on port $(APPIUM_PORT)"; \
	else \
		echo -e "$(YELLOW)⚠$(NC)  Appium is NOT running on port $(APPIUM_PORT)"; \
	fi

.PHONY: appium-log
appium-log: ## Tail the Appium server log
	tail -f appium.log

# =============================================================================
#  EMULATOR MANAGEMENT
# =============================================================================

.PHONY: emulator-start
emulator-start: ## Launch interactive emulator selector (choose AVD + boot mode)
	$(call log,Opening emulator manager...)
	@bash $(EMU_SCRIPT) start

.PHONY: emulator-stop
emulator-stop: ## Stop a running emulator (interactive selection)
	$(call log,Opening emulator stop menu...)
	@bash $(EMU_SCRIPT) stop

.PHONY: emulator-list
emulator-list: ## List all installed Android AVDs
	$(call log,Listing installed AVDs...)
	@bash $(EMU_SCRIPT) list

.PHONY: emulator-status
emulator-status: ## Show currently running emulators
	$(call log,Checking running emulators...)
	@bash $(EMU_SCRIPT) status

.PHONY: emulator-menu
emulator-menu: ## Open the full interactive emulator management menu
	@bash $(EMU_SCRIPT) menu

# =============================================================================
#  TESTS — Run All
# =============================================================================

.PHONY: test
test: ## Run the full test suite (all features)
	$(call log,Running all tests...)
	npx wdio run $(WDIO_CONF)

.PHONY: test-dry
test-dry: ## Dry run — validate step definitions without executing against device
	$(call log,Dry run — checking step definitions...)
	npx wdio run $(WDIO_CONF) --cucumberOpts.dryRun=true

# =============================================================================
#  TESTS — By Tag
# =============================================================================

.PHONY: test-smoke
test-smoke: ## Run @smoke scenarios only
	$(call log,Running SMOKE tests...)
	npx wdio run $(WDIO_CONF) --cucumberOpts.tagExpression=@smoke

.PHONY: test-positive
test-positive: ## Run @positive scenarios only
	$(call log,Running POSITIVE tests...)
	npx wdio run $(WDIO_CONF) --cucumberOpts.tagExpression=@positive

.PHONY: test-negative
test-negative: ## Run @negative scenarios only
	$(call log,Running NEGATIVE tests...)
	npx wdio run $(WDIO_CONF) --cucumberOpts.tagExpression=@negative

.PHONY: test-e2e
test-e2e: ## Run @e2e end-to-end scenarios only
	$(call log,Running E2E full flow tests...)
	npx wdio run $(WDIO_CONF) --cucumberOpts.tagExpression=@e2e

.PHONY: test-edge
test-edge: ## Run @edge scenarios only
	$(call log,Running EDGE case tests...)
	npx wdio run $(WDIO_CONF) --cucumberOpts.tagExpression=@edge

# =============================================================================
#  TESTS — By Feature File
# =============================================================================

.PHONY: test-login
test-login: ## Run login feature scenarios
	$(call log,Running login feature...)
	npx wdio run $(WDIO_CONF) --spec src/features/login.feature

.PHONY: test-inventory
test-inventory: ## Run inventory feature scenarios
	$(call log,Running inventory feature...)
	npx wdio run $(WDIO_CONF) --spec src/features/inventory.feature

.PHONY: test-cart
test-cart: ## Run cart feature scenarios
	$(call log,Running cart feature...)
	npx wdio run $(WDIO_CONF) --spec src/features/cart.feature

.PHONY: test-checkout
test-checkout: ## Run checkout feature scenarios
	$(call log,Running checkout feature...)
	npx wdio run $(WDIO_CONF) --spec src/features/checkout.feature

.PHONY: test-nav
test-nav: ## Run navigation feature scenarios
	$(call log,Running navigation feature...)
	npx wdio run $(WDIO_CONF) --spec src/features/navigation.feature

.PHONY: test-pdp
test-pdp: ## Run product detail page feature scenarios
	$(call log,Running product detail feature...)
	npx wdio run $(WDIO_CONF) --spec src/features/product_detail.feature

.PHONY: test-e2e-flow
test-e2e-flow: ## Run the full E2E flow feature file
	$(call log,Running E2E full flow feature...)
	npx wdio run $(WDIO_CONF) --spec src/features/e2e_full_flow.feature

# =============================================================================
#  ALLURE REPORTS
# =============================================================================

.PHONY: report-generate
report-generate: ## Generate Allure HTML report from test results
	$(call log,Generating Allure report...)
	@if [ ! -d "$(ALLURE_DIR)" ] || [ -z "$$(ls -A $(ALLURE_DIR) 2>/dev/null)" ]; then \
		echo -e "$(YELLOW)⚠$(NC)  No allure-results found. Run tests first."; \
		exit 1; \
	fi
	npx allure generate $(ALLURE_DIR) --clean -o $(REPORT_DIR)
	@echo -e "$(GREEN)✔$(NC)  Report generated at: $(REPORT_DIR)/index.html"

.PHONY: report-open
report-open: ## Open the Allure HTML report in browser
	$(call log,Opening Allure report...)
	@if [ ! -d "$(REPORT_DIR)" ]; then \
		echo -e "$(YELLOW)⚠$(NC)  No report found. Run: make report-generate"; \
		exit 1; \
	fi
	npx allure open $(REPORT_DIR)

.PHONY: report-clean
report-clean: ## Delete allure-results and allure-report directories
	$(call log,Cleaning Allure reports...)
	npx rimraf $(ALLURE_DIR) $(REPORT_DIR)
	@echo -e "$(GREEN)✔$(NC)  Allure directories cleaned."

.PHONY: report
report: report-generate report-open ## Generate AND open Allure report (shortcut)

# =============================================================================
#  FULL LIFECYCLE SHORTCUTS
# =============================================================================

.PHONY: dev-start
dev-start: check-apk appium-start ## Check APK + start Appium (ready to run tests)
	$(call log,Dev environment ready. Run: make test-smoke)

.PHONY: ci
ci: typecheck test ## TypeScript check + full test suite (for CI pipelines)

.PHONY: ci-smoke
ci-smoke: typecheck test-smoke report-generate ## TypeScript check + smoke tests + generate report (CI smoke gate)

.PHONY: full-run
full-run: pull-apk typecheck test report-generate report-open ## Pull APK → typecheck → test all → open report

# =============================================================================
#  CLEANUP
# =============================================================================

.PHONY: clean
clean: ## Remove node_modules, dist, and all report directories
	$(call log,Cleaning project...)
	npx rimraf node_modules dist $(ALLURE_DIR) $(REPORT_DIR)
	@rm -f .appium.pid appium.log
	@echo -e "$(GREEN)✔$(NC)  Clean complete."

.PHONY: clean-results
clean-results: ## Remove only test result/report directories (keep node_modules)
	$(call log,Cleaning test results...)
	npx rimraf $(ALLURE_DIR) $(REPORT_DIR)
	@echo -e "$(GREEN)✔$(NC)  Results cleaned."

# =============================================================================
#  HELP
# =============================================================================

.PHONY: help
help: ## Show this help message
	@echo ""
	@echo -e "$(BOLD)$(CYAN)━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━$(NC)"
	@echo -e "$(BOLD)$(CYAN)  QA Automation Mobile — Make Targets$(NC)"
	@echo -e "$(BOLD)$(CYAN)  Sauce Labs Demo App · WebdriverIO · Appium · TypeScript$(NC)"
	@echo -e "$(BOLD)$(CYAN)━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━$(NC)"
	@echo ""
	@awk 'BEGIN {FS = ":.*##"; section=""} \
		/^# =+/ { \
			gsub(/^# =+ */, ""); gsub(/ =+$$/, ""); \
			printf "\n$(BOLD)$(YELLOW)%-30s$(NC)\n", $$0; \
		} \
		/^[a-zA-Z_-]+:.*?##/ { \
			printf "  $(GREEN)%-22s$(NC) %s\n", $$1, $$2 \
		}' $(MAKEFILE_LIST)
	@echo ""
	@echo -e "$(CYAN)Example workflow:$(NC)"
	@echo -e "  make setup          → install everything"
	@echo -e "  make pull-apk       → download the APK"
	@echo -e "  make emulator-start → choose & boot an AVD"
	@echo -e "  make test-smoke     → run smoke tests"
	@echo -e "  make report         → generate + open Allure report"
	@echo ""
