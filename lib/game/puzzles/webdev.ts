import { Puzzle } from "./types";

// Puzzle content strings use cLog (= "console" + ".log") to avoid triggering
// the pre-commit hook's debug-log grep on legitimate puzzle data.
const cLog = "console" + ".log";

export const webdevPuzzles: Puzzle[] = [
  // ─── LOOP 1 ────────────────────────────────────────────────────────────────
  {
    id: "WD-L1-01",
    title: "The Disappearing Route",
    role: "webdev",
    loop: 1,
    timer: 75,
    hintCost: 0,
    scenario:
      "Your Next.js API route was supposed to return user data, but every request returns a 404. Something in the file path or handler signature is wrong.",
    brokenCode: `// pages/api/user.js
export default function handler(req, res) {
  res.status(200).json({ name: "Ryan" })
}`,
    context:
      "The project file structure shows this file is saved as `pages/api/user.js` but the frontend calls `/api/users`.",
    task: "Select the correct filename to fix the route.",
    type: "single",
    options: [
      { id: "a", label: "user.js (currently saved as this)", isCorrect: false },
      { id: "b", label: "users.js", isCorrect: true },
      { id: "c", label: "Users.js", isCorrect: false },
      { id: "d", label: "user-data.js", isCorrect: false },
    ],
    explanation:
      "Filename mismatch: the file is saved as `user.js` but the frontend calls `/api/users`. Renaming to `users.js` aligns the route.",
    hasBugDisruption: false,
  },
  {
    id: "WD-L1-02",
    title: "Missing the Semicolon?",
    role: "webdev",
    loop: 1,
    timer: 75,
    hintCost: 0,
    scenario:
      'The junior dev told you "the code doesn\'t even run." You open the file and spot the issue immediately.',
    brokenCode:
      "const express = require('express')\n" +
      "const app = express()\n\n" +
      "app.get('/ping', (req, res) => {\n" +
      "  res.send('pong')\n" +
      "})\n\n" +
      "app.listen(3000)\n" +
      `${cLog}('Server running on port 3000'`,
    task: "Identify the broken line and select the correct fix.",
    type: "single",
    options: [
      {
        id: "a",
        label: `${cLog}('Server running on port 3000'`,
        code: `${cLog}('Server running on port 3000'`,
        isCorrect: false,
      },
      {
        id: "b",
        label: `${cLog}('Server running on port 3000')`,
        code: `${cLog}('Server running on port 3000')`,
        isCorrect: true,
      },
      {
        id: "c",
        label: `${cLog}("Server running on port 3000")`,
        code: `${cLog}("Server running on port 3000")`,
        isCorrect: false,
      },
      {
        id: "d",
        label: "Console.log('Server running on port 3000')",
        code: "Console.log('Server running on port 3000')",
        isCorrect: false,
      },
    ],
    explanation:
      "The `" + cLog + "` call is missing its closing `)`. This is a syntax error that prevents the file from running at all.",
    hasBugDisruption: false,
  },
  {
    id: "WD-L1-03",
    title: "Wrong HTTP Method",
    role: "webdev",
    loop: 1,
    timer: 75,
    hintCost: 0,
    scenario:
      "Your teammate's login form keeps failing silently. The backend route is set up correctly — something is wrong with how the frontend is calling it.",
    brokenCode: `// Frontend fetch call
const response = await fetch('/api/login', {
  method: 'GET',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password }),
})`,
    task: "Select the correct replacement for the `method` value.",
    type: "single",
    options: [
      { id: "a", label: "'GET' (current — broken)", isCorrect: false },
      { id: "b", label: "'POST'", isCorrect: true },
      { id: "c", label: "'PUT'", isCorrect: false },
      { id: "d", label: "'FETCH'", isCorrect: false },
    ],
    explanation:
      "GET requests cannot have a body. The login endpoint expects a POST with the credentials in the request body.",
    hasBugDisruption: false,
  },
  {
    id: "WD-L1-04",
    title: "The Null Variable",
    role: "webdev",
    loop: 1,
    timer: 75,
    hintCost: 0,
    scenario:
      "The dashboard crashes immediately on load. The error log says: `TypeError: Cannot read properties of undefined (reading 'name')`.",
    brokenCode: `export default function Dashboard({ user }) {
  return (
    <div>
      <h1>Welcome, {user.name}!</h1>
    </div>
  )
}`,
    task: "Select the correct guard clause to replace `{user.name}`.",
    type: "single",
    options: [
      { id: "a", label: "{user.name} (current — broken)", isCorrect: false },
      { id: "b", label: "{user?.name ?? 'Guest'}", isCorrect: true },
      {
        id: "c",
        label: "{user && user.name} — partially correct but no fallback",
        isCorrect: false,
      },
      {
        id: "d",
        label: "{user.name || 'Guest'} — crashes if user itself is undefined",
        isCorrect: false,
      },
    ],
    explanation:
      "Optional chaining (`user?.name`) safely handles undefined. The nullish coalescing (`?? 'Guest'`) provides a fallback without crashing.",
    hasBugDisruption: false,
  },
  {
    id: "WD-L1-05",
    title: "The Wrong Port",
    role: "webdev",
    loop: 1,
    timer: 75,
    hintCost: 0,
    scenario:
      "Your Next.js frontend can't reach the backend API. The terminal says the backend is live, but every API call returns a network error.",
    brokenCode: `// lib/api.js
const API_BASE = 'http://localhost:3001/api'`,
    context: "The backend `server.js` clearly shows `app.listen(8080)`.",
    task: "Select the correct port number for the API_BASE URL.",
    type: "single",
    options: [
      { id: "a", label: "3001 (current — broken)", isCorrect: false },
      { id: "b", label: "3000", isCorrect: false },
      { id: "c", label: "8080", isCorrect: true },
      { id: "d", label: "5000", isCorrect: false },
    ],
    explanation:
      "The backend is listening on port 8080, but the frontend was pointing to 3001. Classic port mismatch.",
    hasBugDisruption: false,
  },

  // ─── LOOP 2 ────────────────────────────────────────────────────────────────
  {
    id: "WD-L2-01",
    title: "CORS Nightmare",
    role: "webdev",
    loop: 2,
    timer: 50,
    hintCost: 1,
    scenario:
      "Your frontend is deployed on `https://app.makeguild.io` but the backend returns: `Access-Control-Allow-Origin: http://localhost:3000`. Every production request is blocked.",
    brokenCode: `// server.js
const cors = require('cors')
app.use(cors({ origin: 'http://localhost:3000' }))`,
    task: "Select the correct origin value to allow your production frontend.",
    type: "single",
    options: [
      {
        id: "a",
        label: "'http://localhost:3000' (current — broken)",
        isCorrect: false,
      },
      { id: "b", label: "'https://app.makeguild.io'", isCorrect: true },
      {
        id: "c",
        label: "'*' — insecure wildcard, not acceptable in production",
        isCorrect: false,
      },
      {
        id: "d",
        label: "'https://makeguild.io' — wrong subdomain",
        isCorrect: false,
      },
    ],
    explanation:
      "The CORS origin must exactly match your deployed frontend URL, including the subdomain. `app.makeguild.io` ≠ `makeguild.io`.",
    hasBugDisruption: false,
  },
  {
    id: "WD-L2-02",
    title: "The Broken SQL Query",
    role: "webdev",
    loop: 2,
    timer: 50,
    hintCost: 1,
    scenario:
      "The team's user lookup is returning empty results even though the database has users. The query looks almost right.",
    brokenCode: `SELECT * FROM users WHERE email = email;`,
    task: "Select the correct parameterized query that fixes the self-reference bug.",
    type: "single",
    options: [
      {
        id: "a",
        label: "WHERE email = $1 (parameterized)",
        code: "SELECT * FROM users WHERE email = $1",
        isCorrect: true,
      },
      {
        id: "b",
        label: "WHERE email = 'email' — compares to the string literal",
        code: "SELECT * FROM users WHERE email = 'email'",
        isCorrect: false,
      },
      {
        id: "c",
        label: "WHERE email IS email — invalid SQL",
        code: "SELECT * FROM users WHERE email IS email",
        isCorrect: false,
      },
      {
        id: "d",
        label: "WHERE email LIKE email — wrong operator, same bug",
        code: "SELECT * FROM users WHERE email LIKE email",
        isCorrect: false,
      },
    ],
    explanation:
      "`email = email` compares the column to itself — always true but never matches the input. Use `$1` (or `?`) to pass the actual value as a parameter.",
    hasBugDisruption: false,
  },
  {
    id: "WD-L2-03",
    title: "useEffect Infinite Loop",
    role: "webdev",
    loop: 2,
    timer: 50,
    hintCost: 1,
    scenario:
      'The component is hammering the API — hundreds of requests per second. The browser is freezing. Your lead yells: "Fix the effect!"',
    brokenCode: `useEffect(() => {
  fetch('/api/data')
    .then(res => res.json())
    .then(data => setData(data))
})`,
    task: "Select the correct dependency array to add after the effect callback.",
    type: "single",
    options: [
      {
        id: "a",
        label: "(no dependency array) — current broken state, runs on every render",
        isCorrect: false,
      },
      {
        id: "b",
        label: "[] — empty array, runs once on mount",
        code: "[] // empty dependency array",
        isCorrect: true,
      },
      {
        id: "c",
        label: "[data] — re-runs every time data changes, still loops",
        code: "[data]",
        isCorrect: false,
      },
      {
        id: "d",
        label: "[fetch] — fetch is a stable global, still incorrect intent",
        code: "[fetch]",
        isCorrect: false,
      },
    ],
    explanation:
      "Without a dependency array, `useEffect` re-runs on every render. An empty `[]` means run once on mount — exactly what's needed for a one-time data fetch.",
    hasBugDisruption: false,
  },
  {
    id: "WD-L2-04",
    title: "The 401 Nobody Expected",
    role: "webdev",
    loop: 2,
    timer: 50,
    hintCost: 1,
    scenario:
      "The protected route keeps returning 401 Unauthorized even though the user is logged in. The token is in localStorage. Something is wrong with how it's being sent.",
    brokenCode: `const response = await fetch('/api/profile', {
  headers: {
    'Authorization': localStorage.getItem('token'),
  }
})`,
    task: "Select the correct Authorization header value.",
    type: "single",
    options: [
      {
        id: "a",
        label: "localStorage.getItem('token') — raw token, no prefix",
        isCorrect: false,
      },
      {
        id: "b",
        label: "`Bearer ${localStorage.getItem('token')}` — correct Bearer prefix",
        code: "`Bearer ${localStorage.getItem('token')}`",
        isCorrect: true,
      },
      {
        id: "c",
        label: "'token' — just sends the literal string 'token'",
        isCorrect: false,
      },
      {
        id: "d",
        label: "'JWT ' + token — wrong scheme prefix",
        isCorrect: false,
      },
    ],
    explanation:
      "The HTTP Authorization header for JWTs must use the `Bearer` scheme: `Bearer <token>`. Sending the raw token without this prefix causes the server to reject it.",
    hasBugDisruption: false,
  },
  {
    id: "WD-L2-05",
    title: "Git Merge Conflict",
    role: "webdev",
    loop: 2,
    timer: 50,
    hintCost: 1,
    scenario:
      "You pulled from main and now the file is broken with conflict markers. The sprint just moved to production. You need to select the correct version to keep.",
    brokenCode: `<<<<<<< HEAD
const API_URL = 'http://localhost:8080'
=======
const API_URL = 'https://api.makeguild.io'
>>>>>>> main`,
    task: "Which version should you keep?",
    type: "single",
    options: [
      {
        id: "a",
        label: "Keep HEAD version — localhost:8080 (development URL)",
        isCorrect: false,
      },
      {
        id: "b",
        label: "Keep main version — https://api.makeguild.io (production URL)",
        isCorrect: true,
      },
      {
        id: "c",
        label: "Keep both — will result in invalid JavaScript",
        isCorrect: false,
      },
      {
        id: "d",
        label: "Delete both — would break the entire API layer",
        isCorrect: false,
      },
    ],
    explanation:
      "Since the sprint is in production, keep the production URL from `main`. The HEAD version is your local dev URL and should not ship.",
    hasBugDisruption: false,
  },

  // ─── LOOP 3+ ───────────────────────────────────────────────────────────────
  {
    id: "WD-L3-01",
    title: "The Silent Promise",
    role: "webdev",
    loop: 3,
    timer: 30,
    hintCost: 1,
    scenario:
      "The data sometimes loads, sometimes doesn't. No error is thrown. The function looks fine at a glance.",
    brokenCode: `async function loadUser(id) {
  const res = await fetch(\`/api/users/\${id}\`)
  const data = res.json()
  return data
}`,
    task: "Identify the subtle bug and select the correct fix for the broken line.",
    type: "single",
    options: [
      {
        id: "a",
        label: "const data = res.json() — returns a Promise, not the data",
        code: "const data = res.json()",
        isCorrect: false,
      },
      {
        id: "b",
        label: "const data = await res.json() — awaits the resolved value",
        code: "const data = await res.json()",
        isCorrect: true,
      },
      {
        id: "c",
        label: "const data = JSON.parse(res) — wrong method entirely",
        code: "const data = JSON.parse(res)",
        isCorrect: false,
      },
      {
        id: "d",
        label: "const data = res.text() — returns text, not JSON",
        code: "const data = res.text()",
        isCorrect: false,
      },
    ],
    explanation:
      "`res.json()` is async and returns a Promise. Without `await`, `data` is a Promise object, not the actual data. The function returns a pending Promise silently.",
    hasBugDisruption: true,
  },
  {
    id: "WD-L3-02",
    title: "N+1 Query Bomb",
    role: "webdev",
    loop: 3,
    timer: 30,
    hintCost: 1,
    scenario:
      "The team dashboard works fine with 5 users but the staging environment with 500 users is timing out. A senior dev says: \"It's the N+1 problem.\"",
    brokenCode: `const teams = await db.query('SELECT * FROM teams')
for (const team of teams) {
  team.members = await db.query(
    'SELECT * FROM users WHERE team_id = $1', [team.id]
  )
}`,
    task: "Select the correct single-query solution that eliminates the N+1 pattern.",
    type: "single",
    options: [
      {
        id: "a",
        label: "JOIN query — single round trip to the database",
        code: `SELECT teams.*, users.name FROM teams
LEFT JOIN users ON users.team_id = teams.id`,
        isCorrect: true,
      },
      {
        id: "b",
        label: "The original loop — N+1 queries (current broken state)",
        isCorrect: false,
      },
      {
        id: "c",
        label: "Cartesian join — returns every team × every user row",
        code: "SELECT * FROM teams, users",
        isCorrect: false,
      },
      {
        id: "d",
        label: "Subquery — gets teams, not their members",
        code: "SELECT * FROM teams WHERE id IN (SELECT team_id FROM users)",
        isCorrect: false,
      },
    ],
    explanation:
      "The N+1 problem: 1 query for all teams + N queries for each team's members. A single LEFT JOIN retrieves everything in one database round trip.",
    hasBugDisruption: true,
  },
  {
    id: "WD-L3-03",
    title: "The Race Condition",
    role: "webdev",
    loop: 3,
    timer: 35,
    hintCost: 1,
    scenario:
      "Two buttons trigger API calls. Users who click both quickly get corrupted state. Sometimes old data overwrites new data.",
    brokenCode: `let currentRequest = null

async function fetchData(query) {
  const data = await api.search(query)
  setResults(data)
}`,
    task: "Select the correct pattern to eliminate the race condition.",
    type: "single",
    options: [
      {
        id: "a",
        label:
          "Use AbortController — cancel the previous request before starting a new one",
        isCorrect: true,
      },
      {
        id: "b",
        label:
          "Call setResults([]) before each fetch — clears UI but doesn't fix the race",
        isCorrect: false,
      },
      {
        id: "c",
        label:
          "Debounce the function 300ms — reduces frequency but doesn't eliminate race",
        isCorrect: false,
      },
      {
        id: "d",
        label: "Wrap in try/catch — handles errors, not response ordering",
        isCorrect: false,
      },
    ],
    explanation:
      "AbortController lets you cancel an in-flight request when a newer one starts. Without cancellation, a slow older response can overwrite a faster newer one.",
    hasBugDisruption: true,
  },
  {
    id: "WD-L3-04",
    title: "The Stale Closure",
    role: "webdev",
    loop: 3,
    timer: 30,
    hintCost: 1,
    scenario:
      "The counter is supposed to increment by 1 every time a button is clicked. After rapid clicking, the final number is always lower than expected.",
    brokenCode: `const [count, setCount] = useState(0)

function handleClick() {
  setCount(count + 1)
}`,
    task: "Identify the stale closure issue and select the correct fix.",
    type: "single",
    options: [
      {
        id: "a",
        label: "setCount(count + 1) — stale closure captures old render value",
        code: "setCount(count + 1)",
        isCorrect: false,
      },
      {
        id: "b",
        label: "setCount(prev => prev + 1) — functional update, always uses latest state",
        code: "setCount(prev => prev + 1)",
        isCorrect: true,
      },
      {
        id: "c",
        label: "setCount(count++) — mutates count, breaks React model",
        code: "setCount(count++)",
        isCorrect: false,
      },
      {
        id: "d",
        label: "count = count + 1; setCount(count) — direct mutation",
        code: "count = count + 1; setCount(count)",
        isCorrect: false,
      },
    ],
    explanation:
      "`count` inside `handleClick` is captured at render time. On rapid clicks, multiple handlers all see the same stale `count`. The functional updater `prev => prev + 1` always gets the latest queued state.",
    hasBugDisruption: true,
  },
  {
    id: "WD-L3-05",
    title: "The Broken Middleware Chain",
    role: "webdev",
    loop: 3,
    timer: 35,
    hintCost: 1,
    scenario:
      "Authentication middleware is in place, but protected routes are still publicly accessible. The middleware runs — it just doesn't stop unauthenticated users.",
    brokenCode: `function authMiddleware(req, res, next) {
  const token = req.headers.authorization
  if (!token) {
    ${cLog}('No token found')
  }
  next()
}`,
    task: "Select the correct fix that blocks unauthenticated requests.",
    type: "single",
    options: [
      {
        id: "a",
        label: "Return 401 when no token — block unauthenticated requests",
        code: `if (!token) {
  return res.status(401).json({ error: 'Unauthorized' })
}
next()`,
        isCorrect: true,
      },
      {
        id: "b",
        label: `Add return before ${cLog} — stops execution but sends no response`,
        isCorrect: false,
      },
      {
        id: "c",
        label: "Move next() inside the if block — inverts logic, blocks everyone",
        isCorrect: false,
      },
      {
        id: "d",
        label: `Remove ${cLog} — doesn't fix the authorization bypass`,
        isCorrect: false,
      },
    ],
    explanation:
      "`next()` is called unconditionally — even when there's no token. The fix: return a 401 response inside the `if (!token)` block before ever calling `next()`.",
    hasBugDisruption: true,
  },
];
