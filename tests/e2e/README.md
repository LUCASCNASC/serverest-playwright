# E2E Tests

**Languages / Idiomas:** English | [Português](README.pt-BR.md)

Organize browser scenarios by feature and flow, using filenames such as `register-user.spec.ts`, `register-user-admin.spec.ts`, and `register-user-access.spec.ts`. Use Page Objects from `src/pages` and create test data dynamically through the API instead of relying on persistent users.

## Page Object Model

The Page Object owns selectors and user interactions. A spec should describe the behavior being validated, not repeat locator details.

Current Page Objects:

- `LoginPage`: opens login, submits credentials by button or keyboard, and checks the login route.
- `RegisterPage`: opens registration, submits normal or administrator users, and navigates to login.
- `AdminRegisterPage`: submits users through the administrator area.
- `UsersListPage`: checks that an administrator-created user appears with the submitted name, e-mail, password, and role.
- `ProductRegisterPage`: submits product registration form values and validates mandatory-field errors.
- `ProductsListPage`: verifies a product's details in the administrator list.
- `HomePage`: opens administrator registration screens from the home page.

When adding a screen:

1. Create one Page Object in `src/pages`.
2. Keep locators private inside the class.
3. Add methods named after user actions, such as `open`, `submit`, or `goToLogin`.
4. Keep assertions in the spec unless the assertion represents the Page Object's loaded state.
5. Prefer `data-testid`, accessible roles, and stable placeholders over CSS classes or DOM position.

## Test organization

Keep each spec focused on a feature or flow:

- `management.spec.ts`: administrative deletion of test users and products.
- `session-and-access.spec.ts`: session persistence, logout, and unauthenticated access.
- `product-discovery-and-shopping-list.spec.ts`: product details and shopping-list behavior.

Shared scenario records are prepared by `src/fixtures/test-records.ts`. Fixture implementations live in `src/fixtures`; tests that verify their cleanup behavior live in `tests/fixtures`.

## Test Data

Use `createUserData()` for registration scenarios. Use the `user` fixture when a test needs a user that already exists, such as login or duplicate e-mail validation.

Do not share credentials between tests. Each test should create or receive its own data so execution order and parallel workers do not affect the result.
Admin-area registration tests use a newly created administrator fixture and dynamically generated users; they verify successful registrations in the users list, including the `Administrador` value. UI-created users and products are tracked and removed by the shared cleanup fixtures. Product scenarios create a fresh administrator and unique product data.

The external environment resets data nightly, including users. Do not rely on that reset for routine cleanup: fixtures remove only records created by the current test, while the nightly reset is a fallback for records left behind by an interrupted run.
When testing one missing field, the other values are valid and only that field's required alert is expected. Unexpected validation alerts therefore fail the scenario instead of being ignored.
The image scenario checks the displayed filename after reloading the list, not the stored file contents. Product name uniqueness and numeric limits follow the public ServeRest OpenAPI contract.

## Registration validation and authorization

Required-field scenarios assert the corresponding visible validation messages, and malformed e-mails are checked against the browser's native email constraint. Administrator registration and list routes are also tested with no session and with a normal user.

The public ServeRest frontend allows a normal user to open the administrator registration and users list routes. The two authorization scenarios are marked with `test.fail()` after login and navigation. Do not try to create an administrator through this unauthorized path in tests.

On 24/11/2026, product tests also exposed the registration form to a normal user and failed to complete registration after correcting a missing name. Both scenarios are marked with `test.fail()` after their setup; the authorization test does not submit a product as a normal user. Expected failures do not fix the defects or fail the run. Remove the annotations when the application is corrected; Playwright reports an unexpected pass if the marked scenario succeeds.

## Assertions and Stability

- Prefer Playwright web-first assertions such as `toHaveURL`, `toBeVisible`, and `toHaveValue`.
- Match complete routes, including a path boundary, so assertions cannot pass on a different route with a matching substring.
- Avoid `waitForTimeout`; wait for an observable state instead.
- Assert the business result, not only that a click completed.
- Keep negative scenarios explicit about the invalid field or combination.
- If a test depends on the external API, check whether the failure happened during data setup or in the UI flow.
- Keep one worker while tests share the public ServeRest environment. CI retries once for diagnostics, but fails the run if a retry was needed; retries can create additional temporary users before the nightly reset.

## Accessibility Scenarios

Accessibility checks are kept in `accessibility.spec.ts`. They combine Axe rules with keyboard and accessible-name checks. Do not remove a failing accessibility assertion only to make the pipeline pass; identify whether the defect belongs to this test project or the external frontend first.
