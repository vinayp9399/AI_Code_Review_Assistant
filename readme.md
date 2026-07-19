# AI Code Review Assistant

An AI-powered, full-stack web application that automatically reviews source code for bugs, code smells, complexity, security issues, and missing documentation — combining traditional static analysis with an AI model, the way a senior developer would review a pull request.

---

## 1. Introduction

Manual code review is one of the biggest bottlenecks in software development. Junior developers often wait hours or days for a senior developer to review their code, and even experienced developers spend a significant portion of their time reviewing routine issues that tooling could catch automatically.

**AI Code Review Assistant** solves this by letting a developer paste a code snippet or upload a source file and instantly receive:

- **Static analysis** — syntax errors, unused variables, undefined
  references, and style violations (via ESLint)
- **AI-generated review** — bugs, optimization suggestions, code smells,
  performance concerns, security recommendations, and best-practice
  advice (via an LLM)
- **Complexity analysis** — cyclomatic complexity, function/class counts,
  and lines of code, with overly complex functions flagged automatically
- **Auto-generated documentation** — plain-language descriptions of what
  each function and class does

Every review is saved to the user's history, so past feedback is always available for reference — turning code review from a one-time, person -dependent event into a fast, repeatable, on-demand process.

---

## 2. Use Cases

| Use Case | Description |
| --- | --- |
| **Students** | Check an assignment for bugs and quality issues before submitting it |
| **Internship Preparation** | Review personal projects before adding them to a resume or portfolio |
| **Software Developers** | Get a first-pass review on a change before sending it for peer review |
| **Coding Bootcamps** | Instructors can have students self-review code before formal submission |
| **Freelancers** | Improve the quality of client deliverables before handoff |
| **Small Development Teams** | Get a quick review on small changes without needing a senior developer available every time |

---

## 3. Industry Value

- **Faster feedback loops** — developers get review feedback in seconds
  instead of waiting on a colleague's availability.
- **Consistency** — automated checks apply the same standard to every
  submission, removing reviewer-to-reviewer variance.
- **Early bug detection** — catching issues before code reaches a human
  reviewer (or production) reduces the cost of fixing them.
- **Reduced senior-developer load** — routine, mechanical review work
  (style, unused variables, obvious bugs) is offloaded from experienced
  engineers, freeing them for higher-value review.
- **Documentation debt reduction** — auto-generated documentation lowers
  the barrier to keeping codebases documented, which is one of the most
  commonly skipped engineering practices under deadline pressure.
- **Learning tool** — for students and juniors, seeing *why* something is
  flagged (with an explanation and suggested fix) is a faster way to learn
  than a terse pass/fail linter output.

---

## 4. Roles

The current implementation supports a single role:

### User (implemented)
A registered developer who can:
- Sign up, log in, log out, and manage their profile
- Submit code (paste or file upload)
- Run static analysis, AI review, complexity analysis, and documentation
  generation on their own submissions
- View, search, filter, and delete their own review history

There is no role hierarchy or shared/multi-user data in the current build — every user only sees their own projects and reviews (enforced at the database query level via `userId`).

### Admin (not implemented — future scope)
The original project scope lists an **Admin Dashboard** as a *bonus feature for advanced students*, not part of the core two-week build. An admin role would typically be able to:
- View platform-wide usage (all users' review counts, activity)
- Manage user accounts
- Monitor AI/API usage and costs

This is called out here for completeness but does not exist in the current codebase — there is no `role` field on the `User` model and no admin-only routes or pages.

---

## 5. Tech Stack (and why)

| Layer | Technology | Why |
| --- | --- | --- |
| Frontend | React.js (JavaScript) + Vite | Fast dev server, component-based UI, no TypeScript overhead for a project this size |
| Routing | React Router | Standard client-side routing + protected-route support for auth pages |
| HTTP Client | Axios | Simple promise-based API calls, used inline per page |
| Backend | Node.js + Express.js | Lightweight, widely-used REST API framework that pairs naturally with a JS frontend |
| Database | PostgreSQL | Relational data (users → projects → reviews → findings) fits a relational model well |
| ORM | Prisma | Type-safe queries, easy migrations, and a schema file that doubles as documentation of the data model |
| Authentication | JWT + bcryptjs | Stateless auth (no server-side session store needed), industry-standard password hashing |
| File Uploads | Multer | Standard Express middleware for handling multipart file uploads |
| Static Analysis | ESLint (+ espree, @eslint/js, globals) | Mature, widely-adopted JS linter; used programmatically instead of the CLI so results can be captured and stored |
| AI Review | Groq API (`openai/gpt-oss-20b`) | Fast inference, OpenAI-compatible API, matches the doc's "OpenAI API or another LLM provider" requirement |
| Testing | Node's built-in test runner | Zero extra dependency for basic unit test coverage |

---

## 6. Technologies Used

**Frontend:** React, React DOM, React Router DOM, Axios, Vite,
`@vitejs/plugin-react`

**Backend:** Express, CORS, dotenv, Prisma Client, jsonwebtoken, bcryptjs,
Multer, ESLint, `@eslint/js`, espree, globals

**Database:** PostgreSQL, managed through Prisma ORM and Prisma Migrate

**AI:** Groq's chat completions API (OpenAI-compatible), called directly
via the Node.js built-in `fetch`

**Tooling:** Git, npm, Node's built-in test runner (`node --test`)

---

## 7. Functionality Flow

### 7.1 Overall Architecture

```mermaid
flowchart LR
    subgraph Client
        FE[React Frontend]
    end

    subgraph Server
        API[Express API]
        DB[(PostgreSQL via Prisma)]
        FS[/Local File Storage - uploads//]
    end

    subgraph External
        AI[Groq AI API]
    end

    FE -->|REST calls with JWT| API
    API --> DB
    API --> FS
    API -->|AI review + documentation requests| AI
```

### 7.2 Authentication Flow

```mermaid
flowchart TD
    A[User visits app] --> B{Has account?}
    B -- No --> C[Sign Up form]
    C --> D[POST /api/auth/signup]
    D --> E[Password hashed with bcrypt, User row created]
    E --> F[Redirect to Login]

    B -- Yes --> F[Login form]
    F --> G[POST /api/auth/login]
    G --> H{Credentials valid?}
    H -- No --> F
    H -- Yes --> I[JWT issued, stored in localStorage]
    I --> J[Redirected to Dashboard]

    J --> K[Every protected request sends JWT in Authorization header]
    K --> L{Token valid?}
    L -- No --> F
    L -- Yes --> M[Request proceeds]
```

### 7.3 Code Submission and Review Flow

```mermaid
flowchart TD
    A[User opens Submit Code page] --> B{Paste code or upload file?}
    B -- Paste --> C[POST /api/projects]
    B -- Upload --> D[POST /api/projects/upload]
    C --> E[Project saved: sourceCode in DB]
    D --> F[Project saved: file stored in backend/uploads, path in DB]

    E --> G[Redirect to Dashboard]
    F --> G

    G --> H[User opens a project's detail page]
    H --> I{Choose analysis type}
    I -- Static Analysis --> J[ESLint runs on the code]
    I -- AI Code Review --> K[Code sent to Groq, structured JSON returned]
    I -- Complexity Analysis --> L[Code parsed to AST, metrics computed]
    I -- Documentation --> M[Functions/classes extracted, AI writes descriptions]

    J --> N[Review + Review Findings saved to DB]
    K --> N
    L --> N
    M --> N

    N --> O[Results displayed on project detail page]
    O --> P[Visible later in Dashboard: search, filter by severity, delete]
```

### 7.4 Review Dashboard (History, Search, Filter, Delete)

```mermaid
flowchart TD
    A[User opens Dashboard] --> B[GET /api/projects]
    B --> C[List of projects with latest review score]
    C --> D{User action}
    D -- Types in search box --> E[Debounced search term applied]
    D -- Selects severity filter --> F[Filter applied]
    D -- Clicks Delete --> G[DELETE /api/projects/:id]
    D -- Clicks View --> H[Navigate to Project Detail page]

    E --> B
    F --> B
    G --> I[Project + its Reviews + Findings deleted - cascading delete]
    I --> B
```

---

## 8. Conclusion

The AI Code Review Assistant demonstrates a complete, production-shaped full-stack workflow: authenticated users, persistent relational data, file handling, third-party AI integration, and multiple analysis engines working together to turn raw source code into structured, actionable feedback.