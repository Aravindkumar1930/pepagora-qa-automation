# Pepagora QA Automation

Playwright automation for safe, observable UI behavior in Pepagora's Quick Post, Login/Signup, and Enrichment flows. The reviewed Excel workbook is the source of truth for test-case IDs, expected coverage, and feasibility; code creation or a passing test does not by itself change a workbook execution status.

## Application under test

[Pepagora Sandbox — Post Buying Request](https://www.sandbox.pepagora.org/post-buying-request)

The Playwright configuration uses `https://www.sandbox.pepagora.org` as its base URL. Tests exercise the sandbox and may depend on its current data and behavior.

## Technology and prerequisites

- Node.js and npm. The project does not declare a required Node.js version.
- TypeScript.
- Playwright Test (`@playwright/test`, declared as `^1.65.1`).
- Chromium, installed using Playwright's browser installer.

The package manifest does not define npm scripts. Use the `npx` commands below from the project root.

## Project structure

```text
.
├── tests/                         # Playwright specifications grouped by workflow
│   ├── auth-invalid-mobile.spec.ts
│   ├── auth-mode-navigation.spec.ts
│   ├── auth-registration-empty.spec.ts
│   ├── auth-safe-batch1.spec.ts
│   ├── enrichment-batch1.spec.ts
│   ├── enrichment-batch2.spec.ts
│   ├── pbr-basic-empty-validation.spec.ts
│   ├── pbr-basic-to-enrichment.spec.ts
│   ├── pbr-enrichment-attributes.spec.ts
│   ├── pbr-enrichment-details-ai.spec.ts
│   ├── pbr-post-type.spec.ts
│   ├── pbr-quantity-boundaries.spec.ts
│   ├── qp-batch1.spec.ts
│   └── qp-batch2.spec.ts
├── pages/                          # Page Object Model classes
│   ├── BasePage.ts
│   ├── BuyingRequestPage.ts
│   ├── EnrichmentPage.ts
│   ├── LoginPage.ts
│   └── RegistrationPage.ts
├── fixtures/
│   └── test-fixtures.ts             # Typed Playwright page-object fixtures
├── test-data/
│   └── Pepagora_Test_Cases_Reviewed_v3.xlsx
├── specs/
│   ├── README.md
│   └── pepagora-test-plan.md        # Supplementary project notes
├── utils/                           # Presently empty
├── playwright.config.ts
├── package.json
├── package-lock.json
├── playwright-report/               # Generated HTML report
└── test-results/                    # Run metadata and failure artifacts
```

The workspace also contains `.github/`, `.vscode/`, `.playwright-mcp/`, and root-level `.yml` UI snapshots/evidence. `pbr-basic-empty-validation.spec.ts` currently contains no tests.

## Installation

From the project root:

```bash
npm ci
npx playwright install chromium
```

`npm ci` installs the versions recorded by `package-lock.json`. The Playwright configuration currently enables the Chromium project.

## Running tests

Run all configured tests:

```bash
npx playwright test
```

Run Chromium tests:

```bash
npx playwright test --project=chromium
```

### Controlled execution

The controlled execution command used for the recorded result is:

```bash
npx playwright test --project=chromium --workers=1 --grep-invert "QP-25|QP-29|LG-09|LG-10"
```

The saved controlled-run report records **55 passed and 0 failed**. The filter excluded **QP-25, QP-29, LG-09, and LG-10**; those four tests were not run and must not be reported as passed. The result is a record of that execution, not a guarantee of future runs.

QP-25 and QP-29 concern a potentially persistent Basic Post submission and are guarded pending authorization. LG-09 and LG-10 are guarded because the unapproved number inputs previously advanced toward OTP. Do not remove these safeguards without approved test data and authorization.

## HTML report and failure artifacts

The configured `list` and `html` reporters produce the HTML report after a test run. Open the latest report with:

```bash
npx playwright show-report
```

The report is written to `playwright-report/`.

On failures, Playwright is configured to retain screenshots, traces, and videos under `test-results/`, in per-test/project result folders. The settings are `screenshot: 'only-on-failure'`, `trace: 'retain-on-failure'`, and `video: 'retain-on-failure'`. Successful tests do not produce these failure-only artifacts.

## Page Objects and fixtures

Specifications import `test` and `expect` from `fixtures/test-fixtures.ts`. That fixture extends Playwright's base test and provides typed instances of `BuyingRequestPage`, `EnrichmentPage`, `LoginPage`, and `RegistrationPage`.

The Page Objects hold UI locators and workflow helpers. `BasePage` provides shared page operations, including navigation. Tests use these fixtures to share locators and keep workflow assertions in the specifications.

## Known limitations and safety

- **OTP:** No company-approved test mobile number or OTP mechanism is available. OTP and valid-number flows remain unverified. Do not use personal numbers or hardcode OTPs.
- **Authentication and submissions:** No approved authenticated test account or request-cleanup procedure is available. Do not activate `Post Requirement`, `Publish`, or similar final actions unless the environment and data are explicitly authorized.
- **Quotes:** Live and Receiving Quotes workflows require approved authenticated access and known test data; they are not covered by the current safe suite.
- **Enrichment:** Some controls and reversible interactions are covered, but coverage is incomplete. EN-30 currently verifies that the Add More Attributes entry form opens; it does not prove that an attribute section was added. Add Value tests likewise do not prove an additional value was committed. AI side effects and several product rules remain unverified.
- **Product rules:** Empty, decimal, and very large quantity behavior; some mobile-number and consent rules; session-dependent destination defaults; and budget boundaries require observation or product-owner confirmation. Do not turn an unknown behavior into an expected result.

## Reviewing coverage and execution status

- Use `test-data/Pepagora_Test_Cases_Reviewed_v3.xlsx`—especially its Coverage Traceability sheet—as the authoritative case inventory and feasibility source.
- A test title or Page Object does not establish that a workbook case is implemented. Compare the assertions and test data with the case's intended validation; visibility-only assertions establish visibility, not downstream functionality.
- Some specifications group multiple workbook IDs, and some workflow cases are cross-covered by module tests. Follow the actual assertions and report rather than counting titles as one-to-one case coverage.
- Treat **Passed** as an execution result only for tests included in a specific run whose report shows they passed. Filtered-out, skipped, conditional, manual, and blocked cases are not passed.
- Keep workbook feasibility and execution status separate. Do not change a workbook status based solely on code existing or test discovery.
- This project does not claim 100% coverage. Use the HTML report for run results and the workbook for the full 153-case scope and outstanding feasibility decisions.
