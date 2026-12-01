# Pepagora Buying Request QA Test Plan

## Application Overview

Assessment test plan for https://www.sandbox.pepagora.org/post-buying-request. Explored public unauthenticated registration/login and buying-request Basic and Enrichment screens on 2026-11-26. Test-plan-only deliverable: no Playwright automation code is generated. Test case titles carry unique ID, module/scenario, priority, and automation feasibility; first steps record fresh-state preconditions and test data. Application observations retained: signup/login use a mobile number and country picker (default India +91); country picker contains 236 options and supports search. Blank/invalid mobile submission displays “Enter a valid phone number.” and does not reach OTP. No test number/OTP mechanism was provided, so OTP, successful auth, final Publish/Skip, and submitted-request confirmation remain blocked; never use an unauthorized number or hardcoded OTP. Public Basic step has Product Name autocomplete, Quantity Required (initial 1), Unit selector, and Enriched post/Post basic radio. Empty Continue shows “Product name is required” and “Unit is required”; zero and negative quantities show “Quantity must be greater than 0”; 0.5 was accepted and carried into enrichment, and no maximum was visible. Product suggestions were served dynamically (Cotton returned cotton bag/tee/rug/tops/bags/rugs/tape/hats); selecting Cotton tee made the unit Piece. Unit options observed: Piece, Box, Ton, Set, Litre, Kg, Meter, Dozen, Sqft, Can, Roll, Coil, Style, kms, Person. Post basic selection changed the action to “Post Requirement” (not clicked). Enrichment exposes a smart product attribute (fiber composition, marked *), Add value and Add More Attributes; Required Lead Time; recurring order; destination country and port/city (prefilled in this session as India / Coimbatore, Tamil Nadu); preferred shipping terms; budget yes/no with conditional From/To and currency; payment methods/custom terms; Additional Details and AI suggestion controls. Currency choices observed: INR, USD, AED, EUR, GBP, JPY. Sample navigation demonstrated data retention both backward and forward. Enrichment copy says enriched requests go through AI moderation and has publish/skip actions; neither was activated. Cookie dialog was observed on first visit and Accept was clicked during exploration; Decline and persistence across reloads were not tested. Consent policy and behavior where persistence is unsupported must be confirmed rather than assumed. Current session was logged out and no request was created. Confirmed defects: none. Do not treat unknown quantity fractional/maximum policy, autocomplete empty-state/clear semantics, dynamic prefill, consent persistence, option-toggle retention, console warnings, or unattempted auth/submission paths as defects; clarify product behavior before asserting unknown rules. Test isolation requires independent browser contexts, explicit storage/cookie setup, unique approved non-production data, cleanup/teardown before any data-creating tests, and order-independent execution. Techniques used: equivalence partitioning, boundary-value analysis, negative/positive testing, state transitions, exploratory testing, and end-to-end testing. Suggested future spec paths are traceability only; no automation files are created.

## Test Scenarios

### 1. A. Registration and Login

**Seed:** `tests\seed.spec.ts`

#### 1.1. AUTH-001 | Registration | Empty mobile validation | Priority: High | Automation feasibility: Automatable

**File:** `tests\planned\auth-registration-empty.spec.ts`

**Steps:**
  1. Preconditions: fresh browser, logged out, signup mode; clear cookies/storage and reset consent. Test data: blank mobile, default country code India +91.
    - expect: Signup form shows Mobile number, country-code selector, consent control, and Continue with Phone.
  2. Click Continue with Phone with the mobile number empty.
    - expect: Stay on signup; display “Enter a valid phone number.”; do not enter OTP flow.

#### 1.2. AUTH-002 | Login | Invalid mobile equivalence classes | Priority: High | Automation feasibility: Automatable

**File:** `tests\planned\auth-invalid-mobile.spec.ts`

**Steps:**
  1. Preconditions: fresh browser, logged out, login mode. Test data: alphabetic value “abc”; never use a real number.
    - expect: Login form exposes mobile input and Continue with Phone.
  2. Enter “abc” and click Continue with Phone.
    - expect: Stay on login and show “Enter a valid phone number.”; do not request OTP. Record whether the invalid input is retained or cleared (observed value was cleared).

#### 1.3. AUTH-003 | Registration/Login | Search and select country code | Priority: Medium | Automation feasibility: Automatable

**File:** `tests\planned\auth-country-picker.spec.ts`

**Steps:**
  1. Preconditions: fresh logged-out signup or login page. Test data: search for United States; choose the displayed +1 option.
    - expect: Country picker opens, supports Search country, filters to United States (+1), and updates its selected country label/code after selection. Do not enter a phone number.

#### 1.4. AUTH-004 | Registration/Login | Navigate between signup and login | Priority: Medium | Automation feasibility: Automatable

**File:** `tests\planned\auth-mode-navigation.spec.ts`

**Steps:**
  1. Preconditions: fresh browser, logged out. Test data: signup/login mode links.
    - expect: Signup and login pages show their corresponding headings and provide navigation to the opposite mode; no authentication is attempted.
  2. Use Sign in from signup, then Create an account from login.
    - expect: URL mode and heading update to the selected form; mobile entry is not submitted.

#### 1.5. AUTH-005 | OTP | Empty OTP validation | Priority: High | Automation feasibility: Blocked

**File:** `tests\planned\auth-empty-otp.spec.ts`

**Steps:**
  1. Preconditions: authorized test mobile and approved OTP delivery/test mechanism are required; neither is currently provided. Fresh signup/login state. Test data: leave OTP empty.
    - expect: Blocked before OTP screen. Once access is provided, verify empty OTP cannot complete verification and record the actual validation message; do not assume OTP length or wording.

#### 1.6. AUTH-006 | OTP | Invalid OTP validation | Priority: High | Automation feasibility: Blocked

**File:** `tests\planned\auth-invalid-otp.spec.ts`

**Steps:**
  1. Preconditions: authorized test mobile plus approved, non-hardcoded invalid OTP strategy. Test data: invalid code supplied by approved test mechanism only.
    - expect: Blocked before OTP screen. Once authorized access exists, invalid OTP must not authenticate; capture the application response without guessing copy or code length.

#### 1.7. AUTH-007 | OTP | Resend, back navigation and state transition | Priority: Medium | Automation feasibility: Blocked

**File:** `tests\planned\auth-otp-resend-navigation.spec.ts`

**Steps:**
  1. Preconditions: authorized test mobile and OTP mechanism required. Test data: user-entered mobile and approved resend action.
    - expect: Blocked before OTP screen. With access, verify resend availability/cooldown, duplicate request behavior, return/edit-number navigation, and that OTP state does not falsely indicate verification.

#### 1.8. AUTH-008 | Registration/Login | Successful registration and login | Priority: High | Automation feasibility: Blocked

**File:** `tests\planned\auth-success.spec.ts`

**Steps:**
  1. Preconditions: authorized dedicated test mobile and approved OTP retrieval mechanism required; do not use personal/third-party numbers. Test data: no hardcoded OTP.
    - expect: Blocked until test credentials/mechanism are provided. With access, verify successful registration and returning-user login, destination after auth, and authenticated state.

#### 1.9. AUTH-009 | Session/Consent | Accept, decline and reload persistence | Priority: Medium | Automation feasibility: Automatable

**File:** `tests\planned\auth-cookie-consent.spec.ts`

**Steps:**
  1. Preconditions: two independent fresh browser contexts with isolated cookies/storage; consent dialog visible in a fresh state. Test data: accept in context A; decline in context B.
    - expect: Record each selected action and verify the consent dialog closes. Do not share context state between the two runs.
  2. Reload each page; if supported by the consent policy, repeat on a new page in the same context and inspect the consent state.
    - expect: Record whether the banner reappears and whether the prior choice is retained. Assert persistence or re-prompt behavior only after the product's consent policy confirms it; neither behavior was verified during exploration.

### 2. B. Post Buying Request — Basic Flow

**Seed:** `tests\seed.spec.ts`

#### 2.1. BAS-001 | Basic | Empty required fields | Priority: High | Automation feasibility: Automatable

**File:** `tests\planned\pbr-basic-empty-validation.spec.ts`

**Steps:**
  1. Preconditions: fresh logged-out browser, post-buying-request page, fresh consent state. Test data: product empty, unit unselected, default quantity 1.
    - expect: Basic screen shows Product Name, Quantity Required, Unit, two post types, and Continue to Enrich.
  2. Click Continue to Enrich without entering product or unit.
    - expect: Remain on Basic and show “Product name is required” and “Unit is required”; no request is submitted.

#### 2.2. BAS-002 | Basic | Product autocomplete and selection | Priority: High | Automation feasibility: Partially Automatable

**File:** `tests\planned\pbr-product-autocomplete.spec.ts`

**Steps:**
  1. Preconditions: fresh Basic screen. Test data: type Cotton, then select a currently returned cotton tee suggestion if available.
    - expect: Typing opens product suggestions; selection fills Product Name and establishes a selectable/default unit. Suggestions are API-backed and may vary, so use a deterministic fixture or assert against the live returned list.
  2. Continue with the selected product and valid unit.
    - expect: Proceed to Enrichment and show the selected product and quantity/unit summary.

#### 2.3. BAS-003 | Basic | Unit options and selection | Priority: Medium | Automation feasibility: Automatable

**File:** `tests\planned\pbr-unit-selector.spec.ts`

**Steps:**
  1. Preconditions: fresh Basic screen. Test data: valid selected product; inspect Unit options and choose Piece.
    - expect: Unit selector displays available options; observed set: Piece, Box, Ton, Set, Litre, Kg, Meter, Dozen, Sqft, Can, Roll, Coil, Style, kms, Person. Selected unit is reflected in the form and subsequent summary.

#### 2.4. BAS-004 | Basic | Quantity zero and negative boundary | Priority: High | Automation feasibility: Automatable

**File:** `tests\planned\pbr-quantity-boundaries.spec.ts`

**Steps:**
  1. Preconditions: fresh Basic screen with valid product and unit selected. Test data: quantity 0, then -1 in independent fresh runs.
    - expect: Quantity control initially shows 1; input exposes min 0.
  2. For each value click Continue to Enrich.
    - expect: Remain on Basic and show “Quantity must be greater than 0”; no submission.

#### 2.5. BAS-005 | Basic | Fractional and large quantity policy | Priority: Medium | Automation feasibility: Partially Automatable

**File:** `tests\planned\pbr-fractional-large-quantity.spec.ts`

**Steps:**
  1. Preconditions: fresh Basic screen with valid product/unit. Test data: 0.5 and a large positive value within a product-approved boundary; choose each in independent fresh runs.
    - expect: Current UI accepted 0.5 and displayed “0.5 Pieces” in enrichment; no maximum was visible. Do not assume fractions or a maximum are valid/invalid. Confirm product-unit precision and supported maximum with the product owner, then verify boundary behavior and accurate persistence at those agreed limits.

#### 2.6. BAS-006 | Basic | Enriched versus Post basic selection | Priority: High | Automation feasibility: Automatable

**File:** `tests\planned\pbr-post-type.spec.ts`

**Steps:**
  1. Preconditions: fresh Basic screen with valid product/unit/quantity. Test data: select each post type in separate fresh runs.
    - expect: Enriched post is initially selected and presents Continue to Enrich. Selecting Post basic updates selection and changes the action to “Post Requirement”.
  2. Stop before activating Post Requirement.
    - expect: No request is created during this test; final action requires authenticated/approved test access.

#### 2.7. BAS-007 | Basic | Valid details continue to enrichment | Priority: High | Automation feasibility: Automatable

**File:** `tests\planned\pbr-basic-to-enrichment.spec.ts`

**Steps:**
  1. Preconditions: fresh logged-out session. Test data: select a valid live product suggestion, quantity 1, unit Piece, Enriched post.
    - expect: Continue to Enrich navigates to phase 2 and summarizes product, quantity, and unit. This step does not publish.

#### 2.8. BAS-008 | Basic | Autocomplete no-results, clear and changed query states | Priority: Medium | Automation feasibility: Partially Automatable

**File:** `tests\planned\pbr-product-autocomplete-states.spec.ts`

**Steps:**
  1. Preconditions: fresh Basic screen and isolated browser context. Test data: begin with a query that the current environment confirms has no matching product; then search Cotton, clear the field, and enter a different query.
    - expect: Record the displayed no-results state for a query confirmed to have no matches; do not require specific copy absent product specification.
  2. Change the search term, clear it, enter a different term, then select a suggestion returned for the latest term.
    - expect: Verify suggestions correspond to the current query and the selected suggestion populates Product Name. Record whether clearing also clears any prior selected product/unit; expected reset/retention behavior requires product clarification and must not be assumed.

#### 2.9. BAS-009 | Basic | Empty quantity and invalid characters | Priority: Medium | Automation feasibility: Partially Automatable

**File:** `tests\planned\pbr-quantity-empty-invalid.spec.ts`

**Steps:**
  1. Preconditions: fresh Basic screen with valid product and unit. Test data: clear Quantity Required; in a separate fresh run attempt alphabetic and mixed invalid characters.
    - expect: Record whether the number input accepts, rejects, or normalizes each value and whether any validation appears. Do not assume exact empty-value handling or validation wording; confirm the requiredness and invalid-character policy before asserting. No request should be submitted during this check.

### 3. C. Post Buying Request — Enrichment Flow

**Seed:** `tests\seed.spec.ts`

#### 3.1. ENR-001 | Enrichment | Product attribute options, required marker and Add value | Priority: High | Automation feasibility: Automatable

**File:** `tests\planned\pbr-enrichment-attributes.spec.ts`

**Steps:**
  1. Preconditions: fresh Basic-to-Enrichment path with Cotton tee. Test data: inspect fiber composition choices; select a value; open Add value and cancel in a separate run.
    - expect: Smart Questions shows fiber composition marked * and options including 100% Cotton, blends, polyester/viscose, bamboo viscose, and Other. In the observed session 100% Cotton was already selected on entry; verify default selection behavior. Add value opens an Add Value editor with Add/Cancel.

#### 3.2. ENR-002 | Enrichment | Add More Attributes custom name/value | Priority: Medium | Automation feasibility: Automatable

**File:** `tests\planned\pbr-enrichment-custom-attribute.spec.ts`

**Steps:**
  1. Preconditions: fresh Enrichment step. Test data: enter a harmless custom attribute name and value; do not publish.
    - expect: Add More Attributes opens Attribute name and Value fields and an Add action; valid custom attribute is added once, empty/duplicate handling is explicit, and values remain visible. Confirm exact empty/duplicate rules with product requirements.

#### 3.3. ENR-003 | Enrichment | Lead time, recurring order and shipping terms | Priority: High | Automation feasibility: Automatable

**File:** `tests\planned\pbr-enrichment-logistics.spec.ts`

**Steps:**
  1. Preconditions: fresh Enrichment step. Test data: exercise each visible choice in independent runs.
    - expect: Required Lead Time choices observed: Under 7 Days, 7-14 Days, 15-30 Days, Flexible. Recurring choices: One-time, Monthly recurring, Quarterly. Preferred Shipping Terms: CIF, FOB, DDP, Any / Negotiable. Selecting a choice updates selected state and score as appropriate; no invented requiredness assertion.

#### 3.4. ENR-004 | Enrichment | Destination Country and Port / City | Priority: Medium | Automation feasibility: Automatable

**File:** `tests\planned\pbr-enrichment-destination.spec.ts`

**Steps:**
  1. Preconditions: fresh Enrichment step. Test data: record initial values, then enter a valid test destination/city and navigate away/back.
    - expect: Destination Country and Port / City are editable. Observed this session prefills India and Coimbatore, Tamil Nadu; treat prefill as environment-dependent, not a fixed expected value. Edited values persist through step navigation.

#### 3.5. ENR-005 | Enrichment | Optional budget conditional fields and currencies | Priority: Medium | Automation feasibility: Partially Automatable

**File:** `tests\planned\pbr-enrichment-budget.spec.ts`

**Steps:**
  1. Preconditions: fresh Enrichment step. Test data: select Yes, set a harmless From/To range, inspect currency options, then select No, I'll evaluate quotes.
    - expect: Yes reveals From, To and Currency controls. Currency options observed: INR, USD, AED, EUR, GBP, JPY. No hides From/To fields.
  2. After entering a range under Yes, toggle to No and back to Yes; inspect the range values after each toggle.
    - expect: Record whether values are retained, cleared, or reset when hidden and restored. Retention behavior and range requiredness/order/bounds are unverified; clarify product rules before asserting.

#### 3.6. ENR-006 | Enrichment | Payment choices and custom terms | Priority: Medium | Automation feasibility: Automatable

**File:** `tests\planned\pbr-enrichment-payment.spec.ts`

**Steps:**
  1. Preconditions: fresh Enrichment step. Test data: select one or more visible methods; enable Custom Payment Terms and enter a sample value.
    - expect: Payment Terms You Accept exposes LC, TT, 100% Advanced, 50% Advance and 50% Dispatch, Net 30/60, Escrow, Cash on delivery, and Custom Payment Terms. Custom selection reveals “Your custom payment terms”; verify selections and text persist. Confirm whether multi-select is intended.
  2. Deselect Custom Payment Terms and select it again; inspect visibility and value of its text field.
    - expect: Record whether the custom field hides and whether its value is retained or cleared after toggling. The expected retention behavior is not established; clarify before asserting.

#### 3.7. ENR-007 | Enrichment | Additional Details and AI suggestion controls | Priority: Low | Automation feasibility: Partially Automatable

**File:** `tests\planned\pbr-enrichment-details-ai.spec.ts`

**Steps:**
  1. Preconditions: fresh Enrichment step. Test data: enter a short non-sensitive Additional Details note; inspect AI suggestion and Apply controls without invoking external generation.
    - expect: Additional Details textarea accepts and retains input. AI suggestion/Apply controls are visible; do not assert AI content without a stable approved fixture and do not submit.

#### 3.8. ENR-008 | Enrichment | Back/forward data retention and score update | Priority: High | Automation feasibility: Automatable

**File:** `tests\planned\pbr-enrichment-retention.spec.ts`

**Steps:**
  1. Preconditions: fresh Basic-to-Enrichment flow. Test data: use non-sensitive sample destination, budget, terms, and details; select representative options.
    - expect: Record all values and selected choices before leaving Enrichment.
  2. Click Back to Basic, verify product/quantity/unit, then Continue to Enrich again.
    - expect: Basic product/quantity/unit and enrichment text/choices remain intact in both directions. Observed values and selections persisted across this round trip; score changed with data entry.

#### 3.9. ENR-009 | Enrichment | Final publish, moderation and confirmation | Priority: High | Automation feasibility: Blocked

**File:** `tests\planned\pbr-enrichment-publish.spec.ts`

**Steps:**
  1. Preconditions: authenticated account with approved OTP access and approved non-production test-data policy. Test data: dedicated request fixture; no real supplier commitment.
    - expect: Blocked: logged-out and no OTP mechanism supplied. Once access is granted, verify required enrichment validation, Publish action, moderation/published status, confirmation, and submitted values; do not assume these outcomes.

#### 3.10. ENR-010 | Enrichment | Skip enrichment and post basic | Priority: High | Automation feasibility: Blocked

**File:** `tests\planned\pbr-enrichment-skip-basic.spec.ts`

**Steps:**
  1. Preconditions: authenticated/approved test environment; fresh valid Basic details and Enrichment step. Test data: disposable test request only.
    - expect: Blocked: “Skip & post basic” is a final posting action and was intentionally not activated. With authorized test access, verify whether it posts an Active/basic listing and displays confirmation.

#### 3.11. ENR-011 | Enrichment | Conditional option visibility and toggle retention | Priority: Medium | Automation feasibility: Partially Automatable

**File:** `tests\planned\pbr-enrichment-toggle-retention.spec.ts`

**Steps:**
  1. Preconditions: fresh Enrichment step. Test data: enter temporary budget values with Yes, then toggle No and back; separately enter custom payment terms, deselect and reselect Custom Payment Terms.
    - expect: Verify From/To fields appear for Yes and are hidden for No; verify the custom terms input appears only when its option is selected. These visibility states were observed for budget, and custom terms visibility was observed when selected.
  2. After each toggle cycle, record whether hidden values are retained, cleared, or reset.
    - expect: Do not assert a retention outcome until the product owner confirms expected behavior. Keep the two conditional controls independent and verify one toggle does not unexpectedly alter the other.

### 4. D. End-to-End Workflow

**Seed:** `tests\seed.spec.ts`

#### 4.1. E2E-001 | Public workflow | Basic to enrichment, stop before publish | Priority: High | Automation feasibility: Partially Automatable

**File:** `tests\planned\pbr-public-pre-submit-e2e.spec.ts`

**Steps:**
  1. Preconditions: fresh logged-out browser and cleared consent/storage. Test data: live selectable product suggestion, quantity 1, Piece, representative optional enrichment values.
    - expect: Public user can reach Basic and Enrichment, select/edit values, and round-trip without losing state. Stop before Publish/Skip; no request is created. This covers the pre-submit public path only.

#### 4.2. E2E-002 | End to end | Authenticate, create request, publish, verify confirmation/data | Priority: High | Automation feasibility: Blocked

**File:** `tests\planned\pbr-authenticated-e2e.spec.ts`

**Steps:**
  1. Preconditions: dedicated authorized mobile plus approved OTP retrieval/test mechanism and permission to create disposable sandbox requests. Test data: approved product, quantity/unit, enrichment values; never hardcode OTP.
    - expect: Blocked at authentication. When enabled, verify successful signup/login, Basic data, Enrichment data, final submission, confirmation, and submitted-data integrity. Current coverage cannot verify persistence after submission, notification, moderation, or supplier visibility.

### 5. E. Test Isolation and Data Management

**Seed:** `tests\seed.spec.ts`

#### 5.1. ISO-001 | Test Isolation | Independent contexts, storage control, clean data and order independence | Priority: High | Automation feasibility: Automatable

**File:** `tests\planned\pbr-test-isolation.spec.ts`

**Steps:**
  1. Preconditions: start each test in a new browser context; no shared authenticated state. Test data: isolated empty cookies/local storage/session storage; use unique run-scoped non-production identifiers only where approved.
    - expect: Each test begins from its declared fresh state, explicitly sets or clears consent/storage as needed, and does not rely on cookies or local data left by another test.
  2. Run the same scenarios in a different order and with independent contexts; use separate contexts for consent accept/decline checks. Keep this public pre-submit plan non-destructive and stop before Publish/Skip.
    - expect: Results do not depend on suite order or another test's state. No buying requests are created by public tests. For future authenticated/data-creating tests, require a dedicated disposable account/data namespace and an approved cleanup/teardown method before execution; do not invent or assume backend cleanup behavior.
