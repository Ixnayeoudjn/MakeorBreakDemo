import { Puzzle } from "./types";

/**
 * Sub-Boss pool — 10 tickets drawn at random when Sprint Gauge crosses 50%.
 * Targets 1 random player. Timer: 45s. Bug disruptions active.
 */
export const subbossPuzzles: Puzzle[] = [
  {
    id: "SB-01",
    title: "The Deployment Broke Everything",
    role: "webdev",
    loop: "subboss",
    timer: 45,
    hintCost: 1,
    scenario:
      "You just pushed to production. Monitoring shows a spike of 500 errors: `Cannot read properties of null (reading 'id')`. The previous deployment was fine. Three commits landed. Find the culprit.",
    brokenCode: `Commit A: Updated CSS variables for the new brand colors
Commit B: Refactored getUser() to return null instead of throwing when user not found
Commit C: Changed deployment pipeline Node.js version from 16 to 20`,
    task: "Which commit introduced the regression?",
    type: "single",
    options: [
      {
        id: "a",
        label: "Commit A — CSS variable update",
        isCorrect: false,
      },
      {
        id: "b",
        label: "Commit B — getUser() now returns null instead of throwing",
        isCorrect: true,
      },
      {
        id: "c",
        label: "Commit C — Node.js version bump",
        isCorrect: false,
      },
    ],
    explanation:
      "Commit B changed `getUser()` from throwing an error to returning `null`. Code that expected an error to be thrown now receives `null` and tries to access `.id` on it — causing the crash.",
    hasBugDisruption: true,
  },
  {
    id: "SB-02",
    title: "Scope War",
    role: "pm",
    loop: "subboss",
    timer: 45,
    hintCost: 1,
    scenario:
      'CTO says: "Dark mode is 30 minutes of work." CEO wants it for brand alignment. Engineering says it\'s a 3-sprint effort. The sprint is 70% committed. What\'s your move?',
    task: "Select the correct PM response.",
    type: "single",
    options: [
      {
        id: "a",
        label: "Add dark mode to the current sprint to keep both stakeholders happy",
        isCorrect: false,
      },
      {
        id: "b",
        label: "Tell the CTO his estimate is wrong",
        isCorrect: false,
      },
      {
        id: "c",
        label:
          "Create a dark mode epic, document the engineering estimate, schedule a priority discussion for next sprint planning, and protect the current sprint commitment",
        isCorrect: true,
      },
      {
        id: "d",
        label: "Remove two existing sprint items to make room for dark mode",
        isCorrect: false,
      },
    ],
    explanation:
      "Never sacrifice the current sprint commitment to accommodate a stakeholder disagreement on scope. Create an epic, capture the correct estimate, and route it through planning.",
    hasBugDisruption: true,
  },
  {
    id: "SB-03",
    title: "The Bug That Isn't a Bug",
    role: "qa",
    loop: "subboss",
    timer: 45,
    hintCost: 1,
    scenario:
      'A user filed a bug report: "The app won\'t let me enter my birthday as 02/30." Triage this ticket correctly.',
    task: "Select the correct resolution for this ticket.",
    type: "single",
    options: [
      {
        id: "a",
        label: "Assign to Engineering as a bug — the date field is broken",
        isCorrect: false,
      },
      {
        id: "b",
        label:
          "Mark as 'Not a Bug — Working as Intended.' February 30 does not exist. Close with explanation.",
        isCorrect: true,
      },
      {
        id: "c",
        label: "Escalate to the PM — it needs product decision",
        isCorrect: false,
      },
      {
        id: "d",
        label: "Mark as a UI/UX improvement to show a better error message",
        isCorrect: false,
      },
    ],
    explanation:
      "February 30 does not exist. The form is correctly rejecting an impossible date. The right resolution is 'Not a Bug — Working as Intended' with a clear explanation for the user.",
    hasBugDisruption: true,
  },
  {
    id: "SB-04",
    title: "The Cascading Failure",
    role: "webdev",
    loop: "subboss",
    timer: 45,
    hintCost: 1,
    scenario:
      "The user profile update API is broken. The error is not in the profile service — it's downstream. Service map: User Service → Auth Service → Token Validation Service. Error: `Token Validation Service: JWT secret not set`.",
    task: "Which action fixes the root cause?",
    type: "single",
    options: [
      { id: "a", label: "Fix the User Service — wrong layer", isCorrect: false },
      {
        id: "b",
        label: "Restart the Auth Service — treats the symptom",
        isCorrect: false,
      },
      {
        id: "c",
        label:
          "Set the missing JWT secret environment variable in the Token Validation Service",
        isCorrect: true,
      },
      {
        id: "d",
        label: "Roll back the last User Service deployment — wrong layer",
        isCorrect: false,
      },
    ],
    explanation:
      "The error message names the exact service and the exact problem: `JWT secret not set`. Set the environment variable in the Token Validation Service. Always fix at the root cause layer.",
    hasBugDisruption: true,
  },
  {
    id: "SB-05",
    title: "The Sprint That Can't End",
    role: "pm",
    loop: "subboss",
    timer: 45,
    hintCost: 1,
    scenario:
      'Sprint end date is tomorrow. 3 tickets are still "In Progress." Dev says: "We\'re almost done." QA says: "I haven\'t gotten anything to test yet." What do you do?',
    task: "Select the correct PM action.",
    type: "single",
    options: [
      {
        id: "a",
        label: "Extend the sprint by 3 days — disrupts cadence, rewards bad planning",
        isCorrect: false,
      },
      {
        id: "b",
        label: "Tell QA to skip testing and ship — unacceptable quality risk",
        isCorrect: false,
      },
      {
        id: "c",
        label:
          "Move incomplete tickets back to the backlog, hold a retro on why they weren't finished, start the new sprint clean",
        isCorrect: true,
      },
      {
        id: "d",
        label: "Mark all 3 tickets as Done to close the sprint — dishonest, pollutes metrics",
        isCorrect: false,
      },
    ],
    explanation:
      "The sprint boundary is sacred. Close the sprint cleanly, move incomplete work to the backlog, and improve your estimation in the retro. Never ship untested code or falsify Done status.",
    hasBugDisruption: true,
  },
  {
    id: "SB-06",
    title: "The Input That Nuked the Database",
    role: "qa",
    loop: "subboss",
    timer: 45,
    hintCost: 1,
    scenario:
      "A QA test on staging: inputting `' OR '1'='1` into the username field logged in without a password. What's the vulnerability and the correct fix?",
    task: "Select the correct fix recommendation.",
    type: "single",
    options: [
      {
        id: "a",
        label: "Add a minimum length requirement to the username field — doesn't fix injection",
        isCorrect: false,
      },
      {
        id: "b",
        label: "Encode the username in Base64 before sending — obfuscation, not a fix",
        isCorrect: false,
      },
      {
        id: "c",
        label: "Use parameterized queries / prepared statements in the backend",
        isCorrect: true,
      },
      {
        id: "d",
        label: "Add a CAPTCHA to the login form — doesn't fix injection",
        isCorrect: false,
      },
    ],
    explanation:
      "This is SQL Injection — user input is being concatenated directly into the SQL string. The only real fix is parameterized queries / prepared statements, which treat user input as data, never as SQL.",
    hasBugDisruption: true,
  },
  {
    id: "SB-07",
    title: "The Midnight Hotfix",
    role: "webdev",
    loop: "subboss",
    timer: 45,
    hintCost: 1,
    scenario:
      "Production is down at 2 AM. Error: `Error: too many clients already`. The database connection pool is exhausted. You need the right long-term fix.",
    task: "Select the correct long-term root cause fix.",
    type: "single",
    options: [
      {
        id: "a",
        label: "Increase server RAM — doesn't fix a connection leak",
        isCorrect: false,
      },
      {
        id: "b",
        label: "Add more database replicas — scaling, not fixing the root cause",
        isCorrect: false,
      },
      {
        id: "c",
        label:
          "Audit the code for unclosed DB connections and implement connection pooling limits",
        isCorrect: true,
      },
      {
        id: "d",
        label: "Migrate to a different database — drastic, wrong scope",
        isCorrect: false,
      },
    ],
    explanation:
      "The immediate fix is restarting the pool for temporary relief. The real fix is finding and closing connection leaks in the code, then setting pool size limits to prevent future exhaustion.",
    hasBugDisruption: true,
  },
  {
    id: "SB-08",
    title: "The Acceptance Criteria Gap",
    role: "pm",
    loop: "subboss",
    timer: 45,
    hintCost: 1,
    scenario:
      'A developer marks a ticket Done. QA rejects it. AC says: "User can update their email address." It was implemented. QA says no confirmation email was sent. Who\'s right? What\'s the correct PM action?',
    task: "Select the correct PM resolution.",
    type: "single",
    options: [
      {
        id: "a",
        label: "Side with the developer — the AC was met as written",
        isCorrect: false,
      },
      {
        id: "b",
        label:
          "Side with QA — reject the ticket and add 'confirmation email' to it",
        isCorrect: false,
      },
      {
        id: "c",
        label:
          "The AC was ambiguous. Create a new linked ticket for the confirmation email. Mark original as Done. Update your AC template to always include communication flows.",
        isCorrect: true,
      },
      {
        id: "d",
        label: "Escalate to the CTO — unnecessary escalation",
        isCorrect: false,
      },
    ],
    explanation:
      "The AC was genuinely ambiguous. Mark the original Done (AC was met). Create a new ticket for the confirmation email. Fix the AC template so this ambiguity can't repeat.",
    hasBugDisruption: true,
  },
  {
    id: "SB-09",
    title: "The Regression Nobody Ran",
    role: "qa",
    loop: "subboss",
    timer: 45,
    hintCost: 1,
    scenario:
      "Three features shipped this sprint: new OAuth login provider, product listing page redesign, cart checkout flow refactor. No regression tests ran. Which area has the HIGHEST regression risk?",
    task: "Select the area with the highest regression risk from the existing system.",
    type: "single",
    options: [
      {
        id: "a",
        label: "A) Email/password login — may be affected by OAuth auth module changes",
        isCorrect: false,
      },
      {
        id: "b",
        label: "B) User profile update — not related to any new feature",
        isCorrect: false,
      },
      {
        id: "c",
        label:
          "C) Add to cart and checkout — directly related to the refactored checkout flow",
        isCorrect: true,
      },
      {
        id: "d",
        label: "D) Product search — adjacent to the redesigned listing page",
        isCorrect: false,
      },
    ],
    explanation:
      "C is highest risk — the checkout flow was directly refactored, making it the most likely to have regressions. Priority order: C (directly touched) → A (auth changes) → D (adjacent) → B (unrelated).",
    hasBugDisruption: true,
  },
  {
    id: "SB-10",
    title: "The Three-Way Crash",
    role: "any",
    loop: "subboss",
    timer: 45,
    hintCost: 1,
    scenario:
      "Three systems crashed after a single config file changed. Frontend: blank white screen. API: all calls return 403 Forbidden. Database: all queries failing. Identify the config change that caused all three.",
    brokenCode: `System 1 — Frontend: blank white screen
System 2 — API: all calls return 403 Forbidden
System 3 — Database: all queries failing`,
    task: "Which set of config changes correctly maps all three failures to their root causes?",
    type: "single",
    options: [
      {
        id: "a",
        label:
          "1→ API key expired | 2→ CORS blocked | 3→ DB password wrong",
        isCorrect: false,
      },
      {
        id: "b",
        label:
          "1→ NEXT_PUBLIC_API_URL removed (no URL to call) | 2→ CORS origin list cleared (all origins rejected) | 3→ DB password overwritten with empty string",
        isCorrect: true,
      },
      {
        id: "c",
        label:
          "1→ Missing viewport meta | 2→ Auth middleware broken | 3→ Wrong DB host",
        isCorrect: false,
      },
      {
        id: "d",
        label:
          "1→ Build failed | 2→ API rate limit hit | 3→ DB connection pool exhausted",
        isCorrect: false,
      },
    ],
    explanation:
      "Removing NEXT_PUBLIC_API_URL means the frontend has no API to call → blank screen. Clearing the CORS origin list rejects all origins → 403. Overwriting the DB password → auth fails on every query.",
    hasBugDisruption: true,
  },
];

/**
 * Final Boss pool — 10 tickets triggered at 90% Sprint Gauge.
 * Targets all players simultaneously. Maximum difficulty.
 */
export const finalbossPuzzles: Puzzle[] = [
  {
    id: "FB-WD-01",
    title: "The Full Stack Meltdown",
    role: "webdev",
    loop: "finalboss",
    timer: 35,
    hintCost: 1,
    scenario:
      "Production is failing. API returns `{ user: { id: 1, name: null } }` — the `name` column was renamed to `full_name` in the last migration. The ORM still maps to `name`. The frontend calls `.toUpperCase()` on null. Three fixes needed. What's the correct order?",
    task: "Select the correct order to apply all three fixes.",
    type: "single",
    options: [
      {
        id: "a",
        label: "1. Update ORM mapping (name→full_name) → 2. Update API response → 3. Add null guard in frontend",
        isCorrect: true,
      },
      {
        id: "b",
        label: "1. Add null guard in frontend → 2. Update API → 3. Fix ORM",
        isCorrect: false,
      },
      {
        id: "c",
        label: "Roll back the migration",
        isCorrect: false,
      },
      {
        id: "d",
        label: "Fix only the frontend null guard — masks the root cause",
        isCorrect: false,
      },
    ],
    explanation:
      "Fix the data source first (ORM), then the API contract (response shape), then add a defensive null guard in the frontend. Rolling back removes the intended migration.",
    hasBugDisruption: true,
  },
  {
    id: "FB-WD-02",
    title: "Deploy or Die",
    role: "webdev",
    loop: "finalboss",
    timer: 30,
    hintCost: 1,
    scenario:
      "CI/CD pipeline fails at stage 3 (Build production bundle): `Error: Cannot find module 'dotenv'`. Config shows dotenv in devDependencies. Stages 1 and 2 passed.",
    brokenCode: `{
  "dependencies": { "next": "14.0.0", "react": "18.2.0" },
  "devDependencies": { "dotenv": "^16.0.0" }
}`,
    task: "Select the correct fix.",
    type: "single",
    options: [
      {
        id: "a",
        label: "Move dotenv from devDependencies to dependencies",
        isCorrect: true,
      },
      {
        id: "b",
        label: "Delete all devDependencies — breaks the test suite",
        isCorrect: false,
      },
      {
        id: "c",
        label: "Add NODE_ENV=development to the build command — workaround, not a fix",
        isCorrect: false,
      },
      {
        id: "d",
        label: "Reinstall node_modules — doesn't fix the categorization",
        isCorrect: false,
      },
    ],
    explanation:
      "Production builds don't install devDependencies. `dotenv` is needed at runtime (to load env vars during the build), so it must live in `dependencies`.",
    hasBugDisruption: true,
  },
  {
    id: "FB-WD-03",
    title: "The Auth Token Heist",
    role: "webdev",
    loop: "finalboss",
    timer: 30,
    hintCost: 1,
    scenario:
      "Security audit: JWTs are stored in localStorage. Three vulnerabilities flagged. What's the correct mitigation?",
    brokenCode: `Vulnerability A: XSS can steal the token via localStorage access
Vulnerability B: No automatic expiry enforcement client-side
Vulnerability C: Token accessible to any JavaScript on the page including third-party scripts`,
    task: "Select the correct mitigation strategy.",
    type: "single",
    options: [
      {
        id: "a",
        label: "Store JWT in an HttpOnly cookie — inaccessible to JavaScript entirely",
        isCorrect: true,
      },
      {
        id: "b",
        label: "Store in sessionStorage — same XSS vulnerability",
        isCorrect: false,
      },
      {
        id: "c",
        label: "Encrypt the token before storing in localStorage — still accessible to XSS",
        isCorrect: false,
      },
      {
        id: "d",
        label: "Add a SameSite attribute to the localStorage item — SameSite is a cookie attribute, not localStorage",
        isCorrect: false,
      },
    ],
    explanation:
      "HttpOnly cookies are the correct solution — they're sent automatically with requests but are completely inaccessible to JavaScript, eliminating all three XSS-based token theft vectors.",
    hasBugDisruption: true,
  },
  {
    id: "FB-PM-01",
    title: "The Impossible Sprint",
    role: "pm",
    loop: "finalboss",
    timer: 35,
    hintCost: 1,
    scenario:
      "Leadership mandates 5 features in a 2-week sprint. Engineering says 6-week body of work. QA needs 1 week minimum. Team: 3 devs, 1 designer, 1 QA. What's your response?",
    task: "Select the correct PM action.",
    type: "single",
    options: [
      {
        id: "a",
        label: "Agree and commit — the team will work overtime",
        isCorrect: false,
      },
      {
        id: "b",
        label: "Say nothing and let the sprint fail",
        isCorrect: false,
      },
      {
        id: "c",
        label:
          "Present a prioritized list of 2–3 features that can ship in 2 weeks with proper QA. Propose a phased delivery roadmap for the rest. Request a meeting to align on trade-offs.",
        isCorrect: true,
      },
      {
        id: "d",
        label: "Defer all 5 features and push back the deadline indefinitely",
        isCorrect: false,
      },
    ],
    explanation:
      "Never commit to an impossible sprint. The PM's job is to present trade-offs, propose a feasible scope, and facilitate a conversation about what can realistically be done with quality.",
    hasBugDisruption: true,
  },
  {
    id: "FB-PM-02",
    title: "Post-Mortem in Real Time",
    role: "pm",
    loop: "finalboss",
    timer: 30,
    hintCost: 1,
    scenario:
      "Production went down for 4 hours. You're running the blameless post-mortem. Put the 5 sections in the correct order.",
    brokenCode: `A) Action Items & Owners
B) Timeline of Events
C) Contributing Factors (not "who is to blame")
D) Impact Summary
E) What Went Well / What We Can Improve`,
    task: "Select the correct post-mortem section order.",
    type: "single",
    options: [
      { id: "a", label: "D → B → C → E → A", isCorrect: true },
      { id: "b", label: "B → D → C → A → E", isCorrect: false },
      { id: "c", label: "A → D → B → C → E", isCorrect: false },
      { id: "d", label: "C → B → D → E → A", isCorrect: false },
    ],
    explanation:
      "D (Impact) → B (Timeline) → C (Contributing Factors) → E (Learnings) → A (Action Items). Establish scope first, reconstruct events, identify causes, extract learnings, then assign concrete next steps.",
    hasBugDisruption: true,
  },
  {
    id: "FB-PM-03",
    title: "The Political Feature Request",
    role: "pm",
    loop: "finalboss",
    timer: 35,
    hintCost: 1,
    scenario:
      "The CEO calls you directly. They want to add their feature idea to the sprint that starts tomorrow. The sprint backlog is fully committed. Select all correct actions.",
    task: "Select all correct PM actions (there are 3).",
    type: "multi",
    options: [
      {
        id: "a",
        label: "A) Acknowledge the request positively and document it in the product backlog",
        isCorrect: true,
      },
      {
        id: "b",
        label: "B) Explain the current sprint commitment and the risk of last-minute scope addition",
        isCorrect: true,
      },
      {
        id: "c",
        label:
          "C) Immediately remove the lowest-priority sprint item to fit the request — disrupts team without proper analysis",
        isCorrect: false,
      },
      {
        id: "d",
        label:
          "D) Schedule a priority session for next sprint planning to review the new request against existing priorities",
        isCorrect: true,
      },
      {
        id: "e",
        label:
          "E) Tell the CEO that features need to go through the backlog like everything else (bluntly) — correct in principle but damages the relationship",
        isCorrect: false,
      },
    ],
    explanation:
      "A, B, D are the correct trio: validate the idea, be transparent about constraints, and route it properly through planning. C is disruptive, E is correct in principle but tactically harmful.",
    hasBugDisruption: true,
  },
  {
    id: "FB-QA-01",
    title: "The Full Regression Suite",
    role: "qa",
    loop: "finalboss",
    timer: 35,
    hintCost: 1,
    scenario:
      "A major refactor just landed. Demo in 30 minutes. You can only run 5 test cases from a list of 10. Choose the 5 highest-risk areas.",
    brokenCode: `A) Homepage hero image
B) User login and authentication
C) Footer links
D) Checkout payment flow
E) Email notification delivery
F) Admin delete-user function
G) 404 error page design
H) Cart add/remove items
I) Search bar autocomplete
J) User role permission enforcement`,
    task: "Select the 5 highest-risk areas to test before the demo.",
    type: "multi",
    options: [
      { id: "a", label: "A) Homepage hero image — cosmetic, low risk", isCorrect: false },
      { id: "b", label: "B) User login and authentication — core flow, high risk", isCorrect: true },
      { id: "c", label: "C) Footer links — low risk", isCorrect: false },
      { id: "d", label: "D) Checkout payment flow — revenue-critical, high risk", isCorrect: true },
      { id: "e", label: "E) Email notifications — async, lower immediate risk", isCorrect: false },
      { id: "f", label: "F) Admin delete-user — security-critical, high risk", isCorrect: true },
      { id: "g", label: "G) 404 error page — cosmetic, low risk", isCorrect: false },
      { id: "h", label: "H) Cart add/remove — core user flow, high risk", isCorrect: true },
      { id: "i", label: "I) Search autocomplete — lower priority", isCorrect: false },
      { id: "j", label: "J) User role permission enforcement — security-critical, high risk", isCorrect: true },
    ],
    explanation:
      "B, D, F, H, J touch core user flows, revenue paths, and security. A, C, G, E, I are low-risk cosmetic or non-critical paths that can wait.",
    hasBugDisruption: true,
  },
  {
    id: "FB-QA-02",
    title: "The Bug Report That Changes Everything",
    role: "qa",
    loop: "finalboss",
    timer: 30,
    hintCost: 1,
    scenario:
      '"Sometimes when I add an item to my cart and check out, I get charged twice." Never reproduced internally. Select all correct steps for your test strategy.',
    task: "Select all correct test strategy steps.",
    type: "multi",
    options: [
      {
        id: "a",
        label: "A) Check server logs for duplicate POST requests to /api/checkout — confirms double-submit",
        isCorrect: true,
      },
      {
        id: "b",
        label: "B) Test double-clicking the checkout button rapidly — reproduces most likely cause",
        isCorrect: true,
      },
      {
        id: "c",
        label: "C) Assume it's a payment gateway bug and escalate immediately — premature escalation",
        isCorrect: false,
      },
      {
        id: "d",
        label: "D) Disable submit button after first click and retest — verifies the fix",
        isCorrect: true,
      },
      {
        id: "e",
        label: "E) Test with slow network (3G simulation) to reproduce delayed response re-submission",
        isCorrect: true,
      },
      {
        id: "f",
        label: "F) Ask the user to clear their browser cache — support response, not a test strategy",
        isCorrect: false,
      },
    ],
    explanation:
      "A, B, D, E form a proper test strategy: reproduce (B), confirm via logs (A), simulate edge case (E), verify fix (D). C and F are not testing strategies.",
    hasBugDisruption: true,
  },
  {
    id: "FB-QA-03",
    title: "The Silent Data Corruption",
    role: "qa",
    loop: "finalboss",
    timer: 35,
    hintCost: 1,
    scenario:
      "Users report saved preferences reset randomly. No error thrown, no unusual logs. Build the correct investigation strategy.",
    task: "Select all correct investigation steps.",
    type: "multi",
    options: [
      {
        id: "a",
        label: "A) Check if preferences are saved to DB or only to memory/local state — persistence check",
        isCorrect: true,
      },
      {
        id: "b",
        label: "B) Reproduce on multiple browsers to rule out browser-specific storage issues",
        isCorrect: true,
      },
      {
        id: "c",
        label: "C) Tell users to re-enter their preferences — support workaround, not investigation",
        isCorrect: false,
      },
      {
        id: "d",
        label: "D) Test what happens after session expires and user logs back in — session handling",
        isCorrect: true,
      },
      {
        id: "e",
        label: "E) Check if a recent deployment modified the preferences schema or storage key — regression check",
        isCorrect: true,
      },
      {
        id: "f",
        label: "F) Add temporary logging to track every write/read on preferences object — observability",
        isCorrect: true,
      },
    ],
    explanation:
      "A, B, D, E, F are all valid investigation steps that narrow down the cause. C is a workaround that bypasses the actual problem.",
    hasBugDisruption: true,
  },
  {
    id: "FB-ALL-01",
    title: "The Launch That Went Wrong",
    role: "any",
    loop: "finalboss",
    timer: 35,
    hintCost: 1,
    scenario:
      "Launch day. The app shows a blank screen on mobile (desktop works). What's the fix?",
    brokenCode: `<!-- index.html — something is missing from the <head> -->
<!DOCTYPE html>
<html>
<head>
  <title>Make or Break</title>
  <!-- ??? -->
</head>
<body>...</body>
</html>`,
    task: "Select the correct fix for the blank mobile screen.",
    type: "single",
    options: [
      {
        id: "a",
        label:
          'Add <meta name="viewport" content="width=device-width, initial-scale=1">',
        code: '<meta name="viewport" content="width=device-width, initial-scale=1">',
        isCorrect: true,
      },
      {
        id: "b",
        label: "Add a CSS media query for mobile",
        isCorrect: false,
      },
      {
        id: "c",
        label: "Add a mobile-specific JavaScript bundle",
        isCorrect: false,
      },
      {
        id: "d",
        label: "Increase font size for mobile screens",
        isCorrect: false,
      },
    ],
    explanation:
      "Without the viewport meta tag, mobile browsers render the page at desktop width and scale it down — often resulting in a blank/unusable screen. This one line fixes mobile rendering.",
    hasBugDisruption: true,
  },
];
