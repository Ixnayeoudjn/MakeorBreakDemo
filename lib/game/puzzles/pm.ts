import { Puzzle } from "./types";

export const pmPuzzles: Puzzle[] = [
  // ─── LOOP 1 — Scope Blocking ───────────────────────────────────────────────
  // Mechanic: multi-select — pick all items that should be BLOCKED from the sprint
  {
    id: "PM-L1-01",
    title: "The Feature Flood",
    role: "pm",
    loop: 1,
    timer: 80,
    hintCost: 0,
    scenario:
      'Your sprint goal is: "Ship the user login and registration flow." Three feature requests just landed in your inbox. Block what doesn\'t belong.',
    task: "Select all requests that are out-of-scope and should be blocked from the sprint.",
    type: "multi",
    options: [
      {
        id: "a",
        label: "A) Implement email/password login form",
        isCorrect: false,
      },
      {
        id: "b",
        label: "B) Add social login with Google and GitHub",
        isCorrect: true,
      },
      {
        id: "c",
        label: "C) Build the registration form with validation",
        isCorrect: false,
      },
      {
        id: "d",
        label: "D) Design a dark mode toggle for the entire app",
        isCorrect: true,
      },
    ],
    explanation:
      "B is a separate epic unrelated to the current sprint goal. D is completely unrelated to auth. A and C are core deliverables.",
    hasBugDisruption: false,
  },
  {
    id: "PM-L1-02",
    title: "Mid-Sprint Add-On",
    role: "pm",
    loop: 1,
    timer: 80,
    hintCost: 0,
    scenario:
      'Sprint is 60% done. A stakeholder drops in and says: "Can we also add a notification bell before the demo?" Your sprint goal is: "Complete the profile settings page."',
    task: "Select all items that are scope creep and should be blocked.",
    type: "multi",
    options: [
      {
        id: "a",
        label: "A) Finish the password change feature (already in backlog)",
        isCorrect: false,
      },
      {
        id: "b",
        label: "B) Add a notification bell with unread count",
        isCorrect: true,
      },
      {
        id: "c",
        label: "C) Fix broken avatar upload (bug already in sprint)",
        isCorrect: false,
      },
      {
        id: "d",
        label: 'D) Rename "Settings" to "My Account" in the nav',
        isCorrect: true,
      },
    ],
    explanation:
      "B is a new feature not in the sprint goal. D is a cosmetic change not in the sprint plan. A is already in the backlog and committed. C is a sprint bug that must be fixed.",
    hasBugDisruption: false,
  },
  {
    id: "PM-L1-03",
    title: "The Stakeholder Wishlist",
    role: "pm",
    loop: 1,
    timer: 80,
    hintCost: 0,
    scenario:
      'You\'re running a sprint planning meeting. The sprint goal is: "Build the job board listing page." Three stakeholders each added a request.',
    task: "Select all requests that should be blocked or deferred from this sprint.",
    type: "multi",
    options: [
      {
        id: "a",
        label: "A) Display job listings with title, company, and date",
        isCorrect: false,
      },
      {
        id: "b",
        label: 'B) Add a "Save Job" bookmark feature',
        isCorrect: true,
      },
      {
        id: "c",
        label: "C) Show salary range on each listing",
        isCorrect: false,
      },
      {
        id: "d",
        label: "D) Build a full applicant tracking dashboard",
        isCorrect: true,
      },
    ],
    explanation:
      "D is an entirely different system — out of scope. B is a nice-to-have enhancement to defer. A and C are core listing page content.",
    hasBugDisruption: false,
  },
  {
    id: "PM-L1-04",
    title: "The Last-Minute Request",
    role: "pm",
    loop: 1,
    timer: 80,
    hintCost: 0,
    scenario:
      'Sprint demo is tomorrow. Sprint goal: "Deliver working checkout flow." A developer adds 3 last-minute items to the sprint board.',
    task: "Select all items that should be blocked.",
    type: "multi",
    options: [
      {
        id: "a",
        label: 'A) Fix the broken "Place Order" button (regression found today)',
        isCorrect: false,
      },
      {
        id: "b",
        label: "B) Add a loyalty points display on the order summary page",
        isCorrect: true,
      },
      {
        id: "c",
        label: "C) Show a success confirmation screen after checkout",
        isCorrect: false,
      },
      {
        id: "d",
        label: "D) Integrate a third-party shipping tracker",
        isCorrect: true,
      },
    ],
    explanation:
      "B is a new feature, D is a third-party integration — both out of scope. A is a critical regression that must be fixed. C is already defined in the sprint.",
    hasBugDisruption: false,
  },
  {
    id: "PM-L1-05",
    title: "Sprint Goal vs. Everyone Else",
    role: "pm",
    loop: 1,
    timer: 80,
    hintCost: 0,
    scenario:
      'Sprint goal: "Build the onboarding wizard — steps 1 through 3." Your team is small. Four items are being debated for inclusion.',
    task: "Select all items that are outside the sprint goal and should be blocked.",
    type: "multi",
    options: [
      { id: "a", label: "A) Step 1: Welcome screen with CTA", isCorrect: false },
      { id: "b", label: "B) Step 2: Role selection dropdown", isCorrect: false },
      { id: "c", label: "C) Step 4: Integrations setup screen", isCorrect: true },
      { id: "d", label: "D) Step 3: Profile photo upload", isCorrect: false },
    ],
    explanation:
      "Step 4 is explicitly beyond the sprint goal of Steps 1–3. A, B, D are all within scope.",
    hasBugDisruption: false,
  },

  // ─── LOOP 2 ────────────────────────────────────────────────────────────────
  {
    id: "PM-L2-01",
    title: "The Creeping Definition of Done",
    role: "pm",
    loop: 2,
    timer: 55,
    hintCost: 1,
    scenario:
      'A ticket\'s Definition of Done is being expanded mid-sprint. Original DoD: "User can reset password via email." Block what wasn\'t in the original.',
    task: "Select all proposed additions that were NOT in the original Definition of Done.",
    type: "multi",
    options: [
      {
        id: "a",
        label: "A) Email is sent within 5 seconds — original acceptance criteria",
        isCorrect: false,
      },
      {
        id: "b",
        label: "B) Add SMS reset as an alternative — new requirement",
        isCorrect: true,
      },
      {
        id: "c",
        label: "C) Reset link expires after 30 minutes — original acceptance criteria",
        isCorrect: false,
      },
      {
        id: "d",
        label: "D) Log all password reset attempts to an analytics dashboard — new requirement",
        isCorrect: true,
      },
      {
        id: "e",
        label: "E) Show an in-app toast confirming the email was sent — new requirement",
        isCorrect: true,
      },
    ],
    explanation:
      "A and C were in the original DoD. B, D, and E are new requirements being added scope creep — they belong in the backlog, not this ticket.",
    hasBugDisruption: false,
  },
  {
    id: "PM-L2-02",
    title: "Priority vs. Urgency",
    role: "pm",
    loop: 2,
    timer: 55,
    hintCost: 1,
    scenario:
      "You have 4 items on your board. Rank them by priority (not urgency) using the MoSCoW method.",
    brokenCode: `A) Fix login bug affecting 80% of users — production is broken
B) Build an analytics export feature (requested 3 months ago)
C) Update the copyright year in the footer
D) Implement SSO for enterprise clients (contract deadline: next sprint)`,
    task: "Select the correct MoSCoW priority order (Must Have → Won't Have).",
    type: "single",
    options: [
      { id: "a", label: "A → D → B → C (production fix first, then contractual)", isCorrect: true },
      { id: "b", label: "A → B → D → C (urgency over contract)", isCorrect: false },
      { id: "c", label: "D → A → B → C (contract over production)", isCorrect: false },
      { id: "d", label: "A → B → C → D (ignores contractual obligation)", isCorrect: false },
    ],
    explanation:
      "A is Must Have (production-breaking). D is Must Have (contractual obligation — not urgent today but high priority). B is Should Have. C is Won't Have (cosmetic).",
    hasBugDisruption: false,
  },
  {
    id: "PM-L2-03",
    title: "Velocity Blowout",
    role: "pm",
    loop: 2,
    timer: 55,
    hintCost: 1,
    scenario:
      "Your team's average sprint velocity is 30 story points. The sprint backlog totals 47 points. Trim it to ≤ 30 points by deferring low-priority items.",
    brokenCode: `A) Auth bug fix        —  3 pts (P1)
B) Profile page UI     —  8 pts (P2)
C) API rate limiting   — 13 pts (P2)
D) Admin panel MVP     — 13 pts (P3)
E) Email notifications —  5 pts (P3)
F) Dark mode           —  8 pts (P4)
G) Onboarding tooltip  —  3 pts (P4)`,
    task: "Select all items that should be deferred to bring the sprint within 30 points.",
    type: "multi",
    options: [
      { id: "a", label: "A) Auth bug fix — 3 pts (P1)", isCorrect: false },
      { id: "b", label: "B) Profile page UI — 8 pts (P2)", isCorrect: false },
      { id: "c", label: "C) API rate limiting — 13 pts (P2)", isCorrect: false },
      { id: "d", label: "D) Admin panel MVP — 13 pts (P3)", isCorrect: true },
      { id: "e", label: "E) Email notifications — 5 pts (P3)", isCorrect: false },
      { id: "f", label: "F) Dark mode — 8 pts (P4)", isCorrect: true },
      { id: "g", label: "G) Onboarding tooltip — 3 pts (P4)", isCorrect: true },
    ],
    explanation:
      "Deferring D (13) + F (8) + G (3) = 24 points deferred → 23 points remain. Prioritize by P-level: P3/P4 items defer first. A (P1) must stay; B, C (P2) stay.",
    hasBugDisruption: false,
  },
  {
    id: "PM-L2-04",
    title: "The Blocker Chain",
    role: "pm",
    loop: 2,
    timer: 55,
    hintCost: 1,
    scenario:
      "Four tasks have dependencies. The team is blocked. Put the tasks in the correct execution order.",
    brokenCode: `A) Deploy to production
B) Write unit tests
C) Merge feature branch to main
D) Fix failing tests

Dependencies:
  A requires C
  C requires D
  D requires B`,
    task: "Select the correct execution order.",
    type: "single",
    options: [
      { id: "a", label: "B → D → C → A", isCorrect: true },
      { id: "b", label: "D → B → C → A", isCorrect: false },
      { id: "c", label: "B → C → D → A", isCorrect: false },
      { id: "d", label: "A → C → D → B", isCorrect: false },
    ],
    explanation:
      "Following dependencies: write tests (B) → fix failing tests (D) → merge to main (C) → deploy (A). Skipping B is a common trap — tests must exist before they can fail.",
    hasBugDisruption: false,
  },
  {
    id: "PM-L2-05",
    title: "Stakeholder Conflict",
    role: "pm",
    loop: 2,
    timer: 55,
    hintCost: 1,
    scenario:
      'The CEO just said: "Add an AI chatbot to this sprint." Engineering says it\'s a 3-week project. The sprint is 1 week. What\'s your correct PM response?',
    task: "Select the correct PM action.",
    type: "single",
    options: [
      {
        id: "a",
        label: "Add the chatbot to the current sprint to keep the CEO happy",
        isCorrect: false,
      },
      {
        id: "b",
        label: "Tell the CEO the estimate is wrong",
        isCorrect: false,
      },
      {
        id: "c",
        label:
          "Create a chatbot epic, document the engineering estimate, schedule a priority discussion for next sprint planning, protect the current sprint commitment",
        isCorrect: true,
      },
      {
        id: "d",
        label: "Remove two existing sprint items to make room for the chatbot",
        isCorrect: false,
      },
    ],
    explanation:
      "Never commit to work that can't be properly scoped in the remaining sprint time. Create an epic, acknowledge the idea, and route it through the proper planning process.",
    hasBugDisruption: false,
  },

  // ─── LOOP 3+ ───────────────────────────────────────────────────────────────
  {
    id: "PM-L3-01",
    title: "The Invisible Scope Creep",
    role: "pm",
    loop: 3,
    timer: 35,
    hintCost: 1,
    scenario:
      'Sprint goal: "Ship V1 search functionality." Four tickets are in-sprint. One has been silently expanded. Find it.',
    brokenCode: `A) Search bar input with debounce — returns results from /api/search
B) Display search results as a list with title and date
C) Paginate results (10/page), add filter by category, tag cloud, and saved search history
D) Show "No results found" empty state`,
    task: "Which ticket contains hidden scope creep that should be blocked?",
    type: "single",
    options: [
      { id: "a", label: "A) Search bar input with debounce", isCorrect: false },
      { id: "b", label: "B) Display results as a list", isCorrect: false },
      {
        id: "c",
        label:
          "C) Paginate + filter by category + tag cloud + saved search history",
        isCorrect: true,
      },
      { id: "d", label: 'D) "No results found" empty state', isCorrect: false },
    ],
    explanation:
      'C hides three extra features inside one ticket: filter by category, tag cloud, and saved search history. The scope should be pagination only — the rest belong in separate tickets.',
    hasBugDisruption: true,
  },
  {
    id: "PM-L3-02",
    title: "Sprint Review Retrospective Trap",
    role: "pm",
    loop: 3,
    timer: 35,
    hintCost: 1,
    scenario:
      "Your sprint retrospective notes have been shuffled. Some items belong in Sprint Planning, not Retro. Select all items that belong in the Retrospective.",
    brokenCode: `A) "We should start writing tests before features in the next sprint"
B) "We need to estimate story points for the login epic"
C) "Deployment took 4 hours due to a misconfigured CI pipeline"
D) "Let's add a new column to the Kanban board"
E) "We should discuss which features make it into the next sprint"`,
    task: "Select all items that belong in the Retrospective (not Sprint Planning).",
    type: "multi",
    options: [
      {
        id: "a",
        label: "A) Write tests before features — process improvement",
        isCorrect: true,
      },
      {
        id: "b",
        label: "B) Estimate story points for login epic — Sprint Planning",
        isCorrect: false,
      },
      {
        id: "c",
        label: "C) CI pipeline took 4 hours — process issue from this sprint",
        isCorrect: true,
      },
      {
        id: "d",
        label: "D) Add a Kanban column — process improvement",
        isCorrect: true,
      },
      {
        id: "e",
        label: "E) Discuss which features are in next sprint — Sprint Planning",
        isCorrect: false,
      },
    ],
    explanation:
      "Retrospectives cover what happened THIS sprint and how to improve. B and E are planning activities about FUTURE work, not reflection.",
    hasBugDisruption: true,
  },
  {
    id: "PM-L3-03",
    title: "The Phantom Dependency",
    role: "pm",
    loop: 3,
    timer: 30,
    hintCost: 1,
    scenario:
      "The sprint board shows 6 tickets as 'In Progress' but only 3 developers are available. Identify the ticket that is blocked but not marked as blocked.",
    brokenCode: `A) Frontend login form — assigned to Dev A
B) Backend auth API — assigned to Dev B
C) Database schema migration — assigned to Dev C
D) Connect login form to auth API — assigned to Dev A
   (note: requires B to be done first)`,
    task: "Which ticket is a phantom — actively being worked but actually blocked?",
    type: "single",
    options: [
      { id: "a", label: "A) Frontend login form", isCorrect: false },
      { id: "b", label: "B) Backend auth API", isCorrect: false },
      { id: "c", label: "C) Database schema migration", isCorrect: false },
      {
        id: "d",
        label:
          "D) Connect login form to auth API — requires B which isn't done",
        isCorrect: true,
      },
    ],
    explanation:
      "D cannot start until B (Backend auth API) is complete. Marking it In Progress is false progress. It should be in the BLOCKED column with a dependency note.",
    hasBugDisruption: true,
  },
  {
    id: "PM-L3-04",
    title: "Three-Way Feature Negotiation",
    role: "pm",
    loop: 3,
    timer: 35,
    hintCost: 1,
    scenario:
      'Three stakeholders have competing interpretations of the same feature. Engineering: "Store user preferences in DB." Design: "Let users toggle dark mode." Business: "Increase user engagement." Select the correct user story.',
    task: "Which user story correctly captures all stakeholder needs without gold-plating?",
    type: "single",
    options: [
      {
        id: "a",
        label:
          "A) As a user, I want dark mode, notification preferences, font size controls, and a custom theme builder — scope creep",
        isCorrect: false,
      },
      {
        id: "b",
        label:
          "B) As a user, I want to toggle dark mode so I can use the app comfortably in low-light environments",
        isCorrect: true,
      },
      {
        id: "c",
        label:
          "C) As an engineer, I want a preferences table in the database so that settings persist — technical task, not a user story",
        isCorrect: false,
      },
      {
        id: "d",
        label:
          "D) As the business, I want better engagement metrics — not a story, not actionable",
        isCorrect: false,
      },
    ],
    explanation:
      "B is the correct user story: one outcome, one user, one clear value. It satisfies all three stakeholders without scope creep and follows the 'As a [user], I want [goal] so that [benefit]' format.",
    hasBugDisruption: true,
  },
  {
    id: "PM-L3-05",
    title: "The Dual-Track Ambush",
    role: "pm",
    loop: 3,
    timer: 30,
    hintCost: 1,
    scenario:
      "Two teams run parallel sprints: Team A (Discovery) and Team B (Delivery). Five items are mixed up. Select all items that belong to the Discovery team.",
    brokenCode: `A) User interview synthesis for new onboarding flow
B) Build the onboarding step 1 component
C) A/B test hypothesis for the pricing page copy
D) Implement pricing page with new copy variants
E) Deploy the onboarding update to staging`,
    task: "Select all items that belong to the Discovery team.",
    type: "multi",
    options: [
      {
        id: "a",
        label: "A) User interview synthesis — research activity",
        isCorrect: true,
      },
      {
        id: "b",
        label: "B) Build onboarding step 1 component — building",
        isCorrect: false,
      },
      {
        id: "c",
        label: "C) A/B test hypothesis for pricing copy — discovery",
        isCorrect: true,
      },
      {
        id: "d",
        label: "D) Implement pricing page — building",
        isCorrect: false,
      },
      {
        id: "e",
        label: "E) Deploy onboarding update to staging — delivery",
        isCorrect: false,
      },
    ],
    explanation:
      "Discovery team handles research and hypothesis work (A, C). Delivery team builds and ships (B, D, E). Mixing them creates unclear ownership and slows both tracks.",
    hasBugDisruption: true,
  },
];
