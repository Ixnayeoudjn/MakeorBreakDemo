import { Puzzle } from "./types";

export const qaPuzzles: Puzzle[] = [
  // ─── LOOP 1 — Edge Case Hunting ────────────────────────────────────────────
  // Mechanic: multi-select — pick all valid edge cases to add to the ATTACK pile
  {
    id: "QA-L1-01",
    title: "The Login Form",
    role: "qa",
    loop: 1,
    timer: 80,
    hintCost: 0,
    scenario:
      "You're testing a basic login form with two fields: Email (text) and Password (text, min 8 chars). Find all valid edge cases.",
    task: "Select all valid edge cases to add to your attack pile.",
    type: "multi",
    options: [
      {
        id: "a",
        label: "A) Enter a valid email and correct password — happy path, not an edge case",
        isCorrect: false,
      },
      {
        id: "b",
        label: "B) Submit with both fields empty — empty input edge case",
        isCorrect: true,
      },
      {
        id: "c",
        label: 'C) Enter email without "@" symbol — invalid format bypass',
        isCorrect: true,
      },
      {
        id: "d",
        label: 'D) Enter a common password like "password123" — not a technical edge case',
        isCorrect: false,
      },
      {
        id: "e",
        label: "E) Enter a password with exactly 7 characters — boundary value (just under min)",
        isCorrect: true,
      },
      {
        id: "f",
        label: "F) Enter correct credentials twice in a row — not an edge case",
        isCorrect: false,
      },
    ],
    explanation:
      "B tests empty input handling. C tests format validation bypass. E is a boundary value test (one below the minimum). A, D, F are normal use cases with no edge behavior.",
    hasBugDisruption: false,
  },
  {
    id: "QA-L1-02",
    title: "The Registration Form",
    role: "qa",
    loop: 1,
    timer: 80,
    hintCost: 0,
    scenario:
      "Registration form with: Username, Email, Password, Confirm Password. Find all valid edge cases.",
    task: "Select all valid edge cases to add to your attack pile.",
    type: "multi",
    options: [
      {
        id: "a",
        label: "A) Submit with the username field blank — empty input edge case",
        isCorrect: true,
      },
      {
        id: "b",
        label: "B) Enter a unique, valid username — happy path",
        isCorrect: false,
      },
      {
        id: "c",
        label: "C) Enter different values in Password and Confirm Password — mismatch edge case",
        isCorrect: true,
      },
      {
        id: "d",
        label: "D) Enter a common email like test@gmail.com — normal input",
        isCorrect: false,
      },
      {
        id: "e",
        label: "E) Enter a 256-character username — overlong string edge case",
        isCorrect: true,
      },
      {
        id: "f",
        label: "F) Copy-paste the same valid data again — not an edge case",
        isCorrect: false,
      },
    ],
    explanation:
      "A tests required field enforcement. C tests password mismatch validation. E tests string length limits. B, D, F are normal, non-edge inputs.",
    hasBugDisruption: false,
  },
  {
    id: "QA-L1-03",
    title: "The Search Bar",
    role: "qa",
    loop: 1,
    timer: 80,
    hintCost: 0,
    scenario:
      "A search bar on a product listing page with no visible character limit. Find what could break it.",
    task: "Select all valid edge cases to add to your attack pile.",
    type: "multi",
    options: [
      {
        id: "a",
        label: "A) Submit an empty search — empty input",
        isCorrect: true,
      },
      {
        id: "b",
        label: 'B) Search for "laptop" — normal use',
        isCorrect: false,
      },
      {
        id: "c",
        label: "C) Search for <script>alert('xss')</script> — XSS injection attempt",
        isCorrect: true,
      },
      {
        id: "d",
        label: 'D) Search for "gaming mouse" — normal use',
        isCorrect: false,
      },
      {
        id: "e",
        label: "E) Search a string with 10,000 characters — overlong input",
        isCorrect: true,
      },
      {
        id: "f",
        label: "F) Search for a brand name — normal use",
        isCorrect: false,
      },
    ],
    explanation:
      "A tests empty state handling. C tests XSS sanitization — critical for any user-facing input. E tests if the server handles extremely long strings gracefully.",
    hasBugDisruption: false,
  },
  {
    id: "QA-L1-04",
    title: "The Quantity Input",
    role: "qa",
    loop: 1,
    timer: 80,
    hintCost: 0,
    scenario:
      "An e-commerce cart quantity field. Accepts numbers. Min: 1, Max: 99. Find all the edge cases.",
    task: "Select all valid edge cases to add to your attack pile.",
    type: "multi",
    options: [
      {
        id: "a",
        label: "A) Enter quantity = 0 — below minimum boundary",
        isCorrect: true,
      },
      {
        id: "b",
        label: "B) Enter quantity = 5 — normal input",
        isCorrect: false,
      },
      {
        id: "c",
        label: "C) Enter quantity = 100 — above maximum boundary",
        isCorrect: true,
      },
      {
        id: "d",
        label: "D) Enter quantity = 50 — normal input",
        isCorrect: false,
      },
      {
        id: "e",
        label: 'E) Enter quantity = -1 — negative number edge case',
        isCorrect: true,
      },
      {
        id: "f",
        label: 'F) Type "abc" into the quantity field — non-numeric input',
        isCorrect: true,
      },
    ],
    explanation:
      "A (0) is at the boundary below min. C (100) is above max. E (-1) is a negative number. F is non-numeric in a numeric field. All four expose different validation failures.",
    hasBugDisruption: false,
  },
  {
    id: "QA-L1-05",
    title: "The Date Picker",
    role: "qa",
    loop: 1,
    timer: 80,
    hintCost: 0,
    scenario:
      "A booking form date picker. Events can only be booked for future dates. Find what could break it.",
    task: "Select all valid edge cases to add to your attack pile.",
    type: "multi",
    options: [
      {
        id: "a",
        label: "A) Select today's date — boundary (is 'today' allowed or only future?)",
        isCorrect: true,
      },
      {
        id: "b",
        label: "B) Select a date 2 weeks from today — normal input",
        isCorrect: false,
      },
      {
        id: "c",
        label: "C) Select a date in the past — should be blocked by validation",
        isCorrect: true,
      },
      {
        id: "d",
        label: "D) Select a date 3 months away — normal input",
        isCorrect: false,
      },
      {
        id: "e",
        label: 'E) Manually type "30/02/2025" — impossible date (Feb has no 30th)',
        isCorrect: true,
      },
      {
        id: "f",
        label: "F) Select a date next week — normal input",
        isCorrect: false,
      },
    ],
    explanation:
      "A tests the today boundary (ambiguous requirement). C tests past-date rejection. E tests impossible date handling — bypassing the date picker UI to test raw input validation.",
    hasBugDisruption: false,
  },

  // ─── LOOP 2 ────────────────────────────────────────────────────────────────
  {
    id: "QA-L2-01",
    title: "The File Upload",
    role: "qa",
    loop: 2,
    timer: 55,
    hintCost: 1,
    scenario:
      "A profile photo uploader. Accepted types: JPG, PNG. Max size: 2MB. Find all meaningful edge cases.",
    task: "Select all valid edge cases to add to your attack pile.",
    type: "multi",
    options: [
      { id: "a", label: "A) Upload a .gif file — wrong file type", isCorrect: true },
      { id: "b", label: "B) Upload a valid 500KB PNG — happy path", isCorrect: false },
      {
        id: "c",
        label: "C) Upload a 2.1MB JPG — just over the size limit (boundary)",
        isCorrect: true,
      },
      {
        id: "d",
        label: "D) Upload a file with no extension — unknown type edge case",
        isCorrect: true,
      },
      {
        id: "e",
        label: "E) Upload an .exe renamed to .jpg — type spoofing security test",
        isCorrect: true,
      },
      { id: "f", label: "F) Upload a 100KB JPG — normal input", isCorrect: false },
      {
        id: "g",
        label: "G) Upload an empty file (0 bytes) — zero-byte file edge case",
        isCorrect: true,
      },
    ],
    explanation:
      "A tests type validation. C tests the exact size boundary. D tests extension-less files. E is a critical security test — servers must validate actual file content, not just the extension. G tests zero-byte handling.",
    hasBugDisruption: false,
  },
  {
    id: "QA-L2-02",
    title: "The Payment Form",
    role: "qa",
    loop: 2,
    timer: 55,
    hintCost: 1,
    scenario:
      "Checkout form: Card Number (16 digits), Expiry (MM/YY), CVV (3 digits), Billing Zip. Find the edge cases.",
    task: "Select all valid edge cases to add to your attack pile.",
    type: "multi",
    options: [
      {
        id: "a",
        label: "A) Enter a card number with 15 digits — below boundary",
        isCorrect: true,
      },
      {
        id: "b",
        label: "B) Enter an expired card date (past month/year) — past expiry",
        isCorrect: true,
      },
      { id: "c", label: "C) Enter valid test card data — happy path", isCorrect: false },
      { id: "d", label: "D) Enter CVV with 2 digits — below boundary", isCorrect: true },
      {
        id: "e",
        label: "E) Enter letters in the card number field — non-numeric in numeric field",
        isCorrect: true,
      },
      {
        id: "f",
        label: 'F) Enter zip code "00000" — boundary/invalid zip',
        isCorrect: true,
      },
    ],
    explanation:
      "A and D test boundary values. B tests temporal validation. E tests type enforcement. F tests whether all-zero zips are rejected. C is normal expected behavior.",
    hasBugDisruption: false,
  },
  {
    id: "QA-L2-03",
    title: "The Comment Box",
    role: "qa",
    loop: 2,
    timer: 55,
    hintCost: 1,
    scenario:
      "A blog comment text area. Max 500 characters. No stated minimum. Find the edge cases.",
    task: "Select all valid edge cases to add to your attack pile.",
    type: "multi",
    options: [
      {
        id: "a",
        label: "A) Submit an empty comment — empty input (is blank comment allowed?)",
        isCorrect: true,
      },
      { id: "b", label: "B) Submit a 200-character comment — normal input", isCorrect: false },
      {
        id: "c",
        label: "C) Submit exactly 500 characters — at the exact boundary (is max inclusive?)",
        isCorrect: true,
      },
      {
        id: "d",
        label: "D) Submit 501 characters — just over the boundary",
        isCorrect: true,
      },
      {
        id: "e",
        label: "E) Paste HTML tags <b>bold</b> in the comment — HTML injection test",
        isCorrect: true,
      },
      {
        id: "f",
        label: "F) Submit a comment with only whitespace — whitespace-only input",
        isCorrect: true,
      },
    ],
    explanation:
      "A tests empty validation. C tests if max is inclusive. D tests over-max rejection. E tests HTML sanitization. F tests trimming — whitespace-only should behave like empty.",
    hasBugDisruption: false,
  },
  {
    id: "QA-L2-04",
    title: "The API Response Handler",
    role: "qa",
    loop: 2,
    timer: 55,
    hintCost: 1,
    scenario:
      "A frontend component fetches user data from an API. Which API response scenarios does the code probably fail to handle?",
    brokenCode: `// Expected: { user: { name: "Ryan", role: "dev" } }
// Reality: many things can go wrong`,
    task: "Select all edge-case API responses that the code must handle but likely doesn't.",
    type: "multi",
    options: [
      {
        id: "a",
        label: 'A) API returns { user: { name: "Ryan", role: "dev" } } — expected response',
        isCorrect: false,
      },
      {
        id: "b",
        label: "B) API returns { user: null } — null user object",
        isCorrect: true,
      },
      {
        id: "c",
        label: "C) API returns empty object {} — missing 'user' key entirely",
        isCorrect: true,
      },
      {
        id: "d",
        label: "D) API returns a 500 error — server crash, no error boundary?",
        isCorrect: true,
      },
      {
        id: "e",
        label: "E) API takes 30 seconds to respond — timeout scenario",
        isCorrect: true,
      },
      {
        id: "f",
        label: "F) API returns the expected response twice — not an edge case",
        isCorrect: false,
      },
    ],
    explanation:
      "B tests null handling. C tests missing key access. D tests error state UI. E tests timeout/loading state. A and F are expected behavior with no edge conditions.",
    hasBugDisruption: false,
  },
  {
    id: "QA-L2-05",
    title: "The Permission Wall",
    role: "qa",
    loop: 2,
    timer: 55,
    hintCost: 1,
    scenario:
      "App has two roles: Admin (can delete records) and User (cannot). Find every edge case that might let a User access Admin features.",
    task: "Select all scenarios that could expose an unauthorized access vulnerability.",
    type: "multi",
    options: [
      {
        id: "a",
        label: "A) Log in as User and manually navigate to /admin/delete — direct URL bypass",
        isCorrect: true,
      },
      {
        id: "b",
        label: "B) Log in as Admin and delete a record — expected Admin behavior",
        isCorrect: false,
      },
      {
        id: "c",
        label: "C) Log in as User, inspect the page, find and click the hidden delete button — UI hiding ≠ access control",
        isCorrect: true,
      },
      {
        id: "d",
        label: "D) Log in as User and send a DELETE request directly via Postman — API-level bypass",
        isCorrect: true,
      },
      {
        id: "e",
        label: "E) Log out and navigate to /admin/dashboard without logging in — unauthenticated access",
        isCorrect: true,
      },
      {
        id: "f",
        label: "F) Log in as Admin and view the admin dashboard — expected behavior",
        isCorrect: false,
      },
    ],
    explanation:
      "A, C, D, E all test authorization bypass vectors. Security must be enforced server-side, not just hidden in the UI. B and F are expected behavior with no edge conditions.",
    hasBugDisruption: false,
  },

  // ─── LOOP 3+ ───────────────────────────────────────────────────────────────
  {
    id: "QA-L3-01",
    title: "The Concurrent User Problem",
    role: "qa",
    loop: 3,
    timer: 35,
    hintCost: 1,
    scenario:
      "Two users are editing the same record simultaneously. Identify every concurrency edge case the system fails to handle.",
    task: "Select all valid concurrency attack vectors.",
    type: "multi",
    options: [
      {
        id: "a",
        label: "A) User A reads a record. User B deletes it. User A saves. — lost update on deleted record",
        isCorrect: true,
      },
      {
        id: "b",
        label: "B) User A reads and saves immediately — normal flow",
        isCorrect: false,
      },
      {
        id: "c",
        label: "C) User A and B both edit the same field; B saves first, A saves over B's change — last-write-wins",
        isCorrect: true,
      },
      {
        id: "d",
        label: "D) User A opens a record, network drops mid-edit, saves when connection restores — stale data save",
        isCorrect: true,
      },
      {
        id: "e",
        label: "E) User A submits a form twice by double-clicking — duplicate submission",
        isCorrect: true,
      },
    ],
    explanation:
      "A, C, D, E all expose concurrency flaws: deleted records, lost updates, stale data, and idempotency issues. B is a normal sequential operation with no concurrency risk.",
    hasBugDisruption: true,
  },
  {
    id: "QA-L3-02",
    title: "The Localization Landmine",
    role: "qa",
    loop: 3,
    timer: 30,
    hintCost: 1,
    scenario:
      "The app launches in both the Philippines and Germany. Find every input/display that will break due to locale differences.",
    task: "Select all scenarios that expose a localization bug.",
    type: "multi",
    options: [
      {
        id: "a",
        label: 'A) Date "04/05/2025" — is it April 5 or May 4? Locale-dependent.',
        isCorrect: true,
      },
      {
        id: "b",
        label: "B) User enters their full name — locale-neutral",
        isCorrect: false,
      },
      {
        id: "c",
        label: 'C) Currency "1,000.00" — Germany uses . as thousands separator, meaning this is one, not one thousand',
        isCorrect: true,
      },
      {
        id: "d",
        label: "D) A button label truncates in German because German words are much longer — UI overflow",
        isCorrect: true,
      },
      {
        id: "e",
        label: "E) A Filipino user's name contains ñ and the DB throws an error — character encoding",
        isCorrect: true,
      },
      {
        id: "f",
        label: "F) A user submits a form in English — no locale difference",
        isCorrect: false,
      },
    ],
    explanation:
      "A tests date format parsing. C tests number format differences. D tests UI overflow from longer translated strings. E tests UTF-8/character encoding. B and F have no locale-specific behavior.",
    hasBugDisruption: true,
  },
  {
    id: "QA-L3-03",
    title: "The Security Checklist",
    role: "qa",
    loop: 3,
    timer: 35,
    hintCost: 1,
    scenario:
      "Security-focused test pass on a user profile update form. Fields: Display Name, Bio, Website URL, Twitter Handle. Identify every attack surface.",
    task: "Select all valid security attack vectors.",
    type: "multi",
    options: [
      {
        id: "a",
        label: "A) Enter `'; DROP TABLE users; --` in Display Name — SQL injection",
        isCorrect: true,
      },
      {
        id: "b",
        label: "B) Enter `javascript:alert(1)` in Website URL — JavaScript protocol injection",
        isCorrect: true,
      },
      {
        id: "c",
        label: "C) Enter `<img src=x onerror=alert(1)>` in Bio — stored XSS",
        isCorrect: true,
      },
      {
        id: "d",
        label: "D) Enter a normal display name — happy path",
        isCorrect: false,
      },
      {
        id: "e",
        label: "E) Enter `http://internal-server/admin` in Website URL — SSRF attempt",
        isCorrect: true,
      },
      {
        id: "f",
        label: "F) Enter a 10,000-character bio — buffer overflow / DoS",
        isCorrect: true,
      },
    ],
    explanation:
      "A=SQL injection, B=JS protocol injection, C=Stored XSS (most dangerous — persists for all viewers), E=SSRF (server fetching internal URLs), F=DoS via oversized input. D is normal.",
    hasBugDisruption: true,
  },
  {
    id: "QA-L3-04",
    title: "The Regression Minefield",
    role: "qa",
    loop: 3,
    timer: 30,
    hintCost: 1,
    scenario:
      "A developer refactored the authentication module. Nothing 'visually changed.' Identify every area that may have silently regressed.",
    task: "Select all areas that need regression testing after the auth module refactor.",
    type: "multi",
    options: [
      {
        id: "a",
        label: "A) Login with email/password — directly touches auth module",
        isCorrect: true,
      },
      {
        id: "b",
        label: "B) The marketing homepage — no dependency on auth module",
        isCorrect: false,
      },
      {
        id: "c",
        label: "C) 'Remember me' checkbox and persistent session — auth session behavior",
        isCorrect: true,
      },
      {
        id: "d",
        label: "D) Password reset email flow — uses auth tokens",
        isCorrect: true,
      },
      {
        id: "e",
        label: "E) OAuth login (Google, GitHub) — may share refactored token logic",
        isCorrect: true,
      },
      {
        id: "f",
        label: "F) Admin user accessing the admin panel — role-based auth",
        isCorrect: true,
      },
      {
        id: "g",
        label: "G) Product listing page (no login required) — no auth dependency",
        isCorrect: false,
      },
    ],
    explanation:
      "A, C, D, E, F all touch or depend on the auth module. B and G have no auth dependency and are safe from this refactor.",
    hasBugDisruption: true,
  },
  {
    id: "QA-L3-05",
    title: "The State Machine Probe",
    role: "qa",
    loop: 3,
    timer: 35,
    hintCost: 1,
    scenario:
      "Order states: draft → submitted → approved → shipped → delivered. Find every invalid state transition the system must reject.",
    brokenCode: `Valid transitions:
  draft → submitted (user submits)
  submitted → approved (admin approves)
  approved → shipped (warehouse ships)
  shipped → delivered (delivery confirmed)`,
    task: "Select all INVALID state transitions that the system must block.",
    type: "multi",
    options: [
      {
        id: "a",
        label: "A) draft → submitted — valid (normal submit)",
        isCorrect: false,
      },
      {
        id: "b",
        label: "B) draft → shipped — INVALID (skips submitted and approved)",
        isCorrect: true,
      },
      {
        id: "c",
        label: "C) delivered → approved — INVALID (backward transition)",
        isCorrect: true,
      },
      {
        id: "d",
        label: "D) submitted → approved — valid (admin approves)",
        isCorrect: false,
      },
      {
        id: "e",
        label: "E) approved → draft — INVALID (regression to draft after approval)",
        isCorrect: true,
      },
      {
        id: "f",
        label: "F) shipped → submitted — INVALID (backward in the chain)",
        isCorrect: true,
      },
      {
        id: "g",
        label: "G) approved → shipped — valid (warehouse ships it)",
        isCorrect: false,
      },
    ],
    explanation:
      "B, C, E, F are all invalid: B skips states, C/E/F move backwards. State machines must enforce forward-only transitions and prevent state skipping. A, D, G are valid forward transitions.",
    hasBugDisruption: true,
  },
];
