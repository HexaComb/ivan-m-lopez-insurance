# AGENTS.md

> Instructions for AI coding agents (Codex, Cursor, Claude Code, Aider, Jules, etc.) working in this repository. This file follows the [agents.md](https://agents.md/) convention. If anything here conflicts with a user's explicit instruction, the user wins.

---

## 1. Project overview

**Ivan M. Lopez Insurance** is the bilingual (English/Spanish) marketing website for Ivan M. Lopez, a licensed independent insurance broker (CA License #0F87613) at Van Berg Insurance Services in Brentwood, California. It helps people, many of them seniors, understand their **Medicare and health insurance** options and contact Ivan's office by phone, text or walk-in. Ivan is licensed in CA, AZ, HI, NV, UT, NC, TX and WA.

### Read this first: this is a regulated health-insurance site

Ivan does **not** provide medical care. He is an insurance broker who helps clients choose and enroll in:

- **Medicare Advantage** (Part C) plans
- **Medicare Supplement** (Medigap) plans
- **Medicare Part D** prescription drug plans
- **Employer and group health plans**

That still makes this a high-stakes site. Its visitors are making health-coverage decisions, often as older adults. Medicare marketing is regulated by CMS, and insurance advertising by state insurance departments. Wrong or invented wording can mislead a visitor about their coverage or expose Ivan's license to a compliance problem. So **do not create content or features on the fly**:

- **Never invent facts.** That includes plan names, carriers, premiums, prices, "$0" claims, benefits, enrollment dates or periods, eligibility rules, star ratings, testimonials, client counts, years of experience, licenses, states, awards, or comparisons with other brokers.
- **Use client-supplied wording only.** Medicare and coverage text comes from the client (Yami Rios, Ivan's executive assistant, or Ivan). If a change needs new copy, ask the user for the exact wording instead of writing it. Small UI labels (buttons, headings the client asked for) are fine when the user requested them.
- **Never alter required disclosures.** The CMS-style "We do not offer every plan available in your area…" disclaimer, the independent-broker statement and the consent text in `scripts/build.mjs` (`disclosure`, `independence`, `consent`) must stay word-for-word on both language pages. Tests enforce this.
- **No new data collection.** Don't add forms, fields, uploads, chat widgets, booking tools or anything else that collects personal or health information, Medicare numbers, or medical details. The request forms are intentionally disabled previews (see §4.4). Turning them on needs a decision from the user and client about where data goes, privacy and retention, and consent.
- **No medical or legal advice.** The site explains insurance options; it must not tell visitors what plan to choose, what care they need, or that they qualify for anything.
- **Spanish is a translation, not new content.** Keep both languages saying the same thing. Flag new Spanish text for client review rather than presenting it as approved.
- **When unsure, stop and ask.** A one-line question to the user is always better than a plausible-sounding guess published to a health-insurance site.

| Package / Directory | Stack | Node / Runtime | Dev port |
| --- | --- | --- | --- |
| `scripts/` | Node ES modules that render static HTML (no framework, no npm dependencies) | Node 22+ | — |
| `public/` | Hand-written CSS, small browser ES modules, images, audio, Cloudflare `_headers` | Browser | — |
| `functions/` | One Cloudflare Pages Function (podcast byte ranges) | Cloudflare Workers runtime | — |
| `dist/` | Build output (git-ignored), served locally with `npm run dev` | Python 3 `http.server` | 4173 |

Single package, no build tooling beyond `node scripts/build.mjs`. `README.md` is a long change log of every client revision; read the relevant section before changing an area.

---

## 2. Setup

### First-time bootstrap

```bash
npm run check   # runs the tests, then builds dist/
npm run dev     # serves dist/ at http://localhost:4173 (English at /, Spanish at /es/)
```

No `npm install` is needed: there are no dependencies. No databases or local services.

---

## 3. Common commands

| Command | Purpose |
| --- | --- |
| `npm test` | Runs every `tests/*.test.mjs` with `node --test` |
| `npm run build` | Renders `dist/index.html` and `dist/es/index.html` and copies `public/` into `dist/` |
| `npm run check` | `npm test && npm run build`; this is what CI and Cloudflare run |
| `npm run dev` | Serves the last build from `dist/` on port 4173. It does **not** rebuild; run `npm run build` after every change |
| `node --test tests/site.test.mjs` | Runs a single test file |

---

## 4. Architecture

### 4.1 Page rendering

There is no server and no router. `scripts/build.mjs` exports `page(lang)`, which returns the full HTML string for `'en'` or `'es'`; the build writes both pages. Sections are template-string functions in the same file (`aboutSection`, `coverageMoment`, `requestPanel`, `directoryBadges`, etc.). Tests import `page()` and assert against the HTML string.

### 4.2 Content sources

All visitor-facing words live in these files. Treat them as client-owned content:

- `scripts/build.mjs`: `copy.en` / `copy.es` (UI strings), plus the `disclosure`, `independence` and `consent` constants (required legal wording, do not edit).
- `scripts/client-feedback.mjs`: `clientFaqs` (Yami's 11 FAQs) and `serviceTopics` (the three service descriptions), with Spanish translations.
- `scripts/biography.mjs`: Ivan's biography, supplied by the client.
- `scripts/social-links.mjs`: Ivan's real profile and review URLs.

### 4.3 Third-party integrations

- **Cloudflare Pages**: hosts the site. `functions/assets/ivan-marinhealth-podcast.mp3.js` is the only function; it serves HTTP 206 byte ranges for the podcast so seeking works. It reads the file through the `ASSETS` binding. Don't route anything else through functions.
- **Directory badges**: Medicare Agents Hub and Medicare Broker Directory badges under the hero headshot. The image is self-hosted (`public/assets/top-rated-medicare-agent.png`), and the Broker Directory card is rebuilt in `public/styles.css`, because the CSP blocks third-party images and inline styles.
- **BugSmash** (review tool, not in the code): the client leaves feedback at https://review.bugsmash.io/PdtLn, which proxies the live Pages site.

There are no analytics, trackers, external fonts, third-party scripts, or form backends, and that is deliberate.

### 4.4 Frontend / client layer

`public/guide.js` is the only script the pages load; it imports `menu.js` (mobile menu), `request-modes.js` (Medicare vs employer request tabs) and `coverage-motion.js` (service illustration). Everything is progressive enhancement: with JavaScript off, all content and links still work.

Dormant or intentionally disabled pieces you should not "finish" without being asked:

- **Request forms** (`#request-preview`): a disabled `<fieldset>` with no `<form>`, action, or submit. Calling and texting are the real contact paths.
- **`public/hero-video.js`** and the `forest-path.*` assets: from an older design; no page loads them.
- **Guide question-list code** in `guide.js`: superseded by the FAQs and kept only for its imports and tests.

---

## 5. Environment & secrets

The site needs no environment variables or runtime secrets.

| Variable | Package | Purpose |
| --- | --- | --- |
| `ASSETS` (Pages binding, not an env var) | `functions/` | Lets the podcast function read the static MP3 |

Hardcoded values that must stay exact: phone numbers (925) 684-6712 (Ivan, call/text) and (925) 634-5702 (front office), the office address, the CA license number, and the profile URLs in `social-links.mjs`.

**Never commit** `.env`, `node_modules/`, build artifacts, `*.pem`, real API credentials, Cloudflare tokens, client correspondence, or production data.

---

## 6. Coding conventions

### 6.1 Style

Plain JavaScript ES modules (`"type": "module"`). No linter or formatter. Much of `build.mjs` and `styles.css` is written as long single lines; match the surrounding style rather than reformatting files. CSS is appended in dated or labeled blocks (e.g. `/* V2 review: … */`); later rules intentionally override earlier ones, so check specificity when a change "doesn't take" (the `.split>div>p` rule on line 1 has bitten before).

### 6.2 What not to do

- **Don't invent or paraphrase insurance content.** See §1. Ask for the client's exact words.
- **Don't edit `disclosure`, `independence` or `consent`**, even to fix wording. They are legal text.
- **Don't add data collection, scripts, or external requests.** The CSP in `public/_headers` allows first-party resources only. Loosening it, or adding analytics, embeds, fonts, chat or booking widgets, needs the user's explicit sign-off.
- **Don't enable the request forms** or add a submit path. Activation needs an approved destination, privacy and retention rules, and consent handling.
- **Don't remove `noindex,nofollow`**, the `X-Robots-Tag` header, or the `robots.txt` disallow. The site is still a pre-launch preview.
- **Don't change only one language.** Every visitor-facing change goes into both `en` and `es`.
- **Don't add new sections, pages or features** the client didn't ask for. Improve what was requested; flag ideas instead of building them.
- **Don't shrink text below the senior-friendly sizes** (20px body, labels at least 16px) or drop contrast.

### 6.3 Adding a section or client change (preferred shape)

```
scripts/build.mjs           add a section function; call it from page(lang); EN + ES strings in copy
scripts/client-feedback.mjs client-supplied FAQ/service text (exact wording, both languages)
public/styles.css           append a labeled block at the end
tests/<area>.test.mjs       assert the HTML/CSS for both languages
```

---

## 7. Testing instructions

- **Unit tests:** `npm test` (85+ tests). They render both pages and assert structure, disclosures, consent text, bilingual parity, CSP-safe markup, and client-requested details. Add a test for each client request you implement, covering both languages.
- **UI changes:** `npm run build && npm run dev`, then check `http://localhost:4173/` and `/es/` at desktop width and around 375px wide. Check computed colors and widths, not just markup: CSS specificity has silently undone fixes before. If you can't reach a browser, say so explicitly rather than claiming the change works visually.
- **Hero height:** the client asked that the white section below the beige hero is visible without scrolling on desktop (BugSmash #56). Re-check that after any hero change.

---

## 8. Pull request & commit conventions

Commit messages **MUST** follow [Conventional Commits](https://www.conventionalcommits.org/) with a mandatory scope:

```
<type>(<scope>): <subject>
```

- **`<type>`** — one of: `feat`, `fix`, `chore`, `docs`, `refactor`, `perf`, `test`, `build`, `ci`, `style`, `revert`.
- **`<scope>`** — lowercase; the most specific applicable area (e.g. `hero`, `about`, `faq`, `request`, `styles`, `build`, `podcast`).
- **`<subject>`** — imperative mood, lowercase first letter, no trailing period, ≤ 72 chars.
- **Breaking changes** — append `!` after the scope (`feat(api)!: ...`) and include a `BREAKING CHANGE:` footer.

Examples:
```
fix(about): make biography text black and full width
feat(hero): show directory badges under the headshot
docs(agents.md): add regulated-content rules
```

When a commit addresses BugSmash comments, mention the comment numbers in the body (e.g. `BugSmash #34, #35`).

### AI-assisted commits

Any commit where an AI coding agent wrote or materially edited the diff **MUST** contain the literal token `ai-assisted` somewhere in the commit message.

- **Canonical placement** — a footer trailer (parseable by `git interpret-trailers`):
  ```
  AI-Assisted: true
  ```
- **Acceptable alternative** for single-line commits — append to the subject:
  ```
  fix(auth): correct token expiry check [ai-assisted]
  ```
- The token is case-insensitive but the hyphen is required (`ai-assisted`, not `ai assisted`).
- Do **not** add the marker to commits a human wrote without AI assistance — it's a provenance signal, not decoration. If unsure, add it.
- `Co-Authored-By:` trailers are encouraged alongside but do **not** substitute for the `ai-assisted` token.

### Other PR rules

- Keep PRs scoped to one concern. If a fix reveals unrelated cleanup, flag it for a follow-up.
- Never `push --force` to `main` / `master`. Never amend a published commit. Never skip hooks (`--no-verify`) unless the user explicitly asks.

---

## 9. Deployment

Cloudflare Pages builds from GitHub (`HexaComb/ivan-m-lopez-insurance`) on every push to `main`, running `npm run check` with output directory `dist`. The live preview is https://ivan-m-lopez-insurance.pages.dev/; deploys take about a minute. A push to `main` is visible to the client right away through BugSmash, so only push changes that are tested and that the user asked for.

GitHub Actions (`.github/workflows/ci.yml`) runs `npm run check` and uploads `dist` as an artifact; it does not deploy.

No domain has been purchased yet; it will be registered in Ivan's name when the client approves the design. Launch steps are listed in `README.md` under "Review before launch".

---

## 10. Security considerations

- **Health and personal data** — the site collects none, and visitors are told not to send medical details or Medicare numbers by text or email. Keep it that way unless the user and client explicitly decide otherwise.
- **Misleading health-insurance claims** — treat invented or altered Medicare content as a compliance defect, not a copy tweak. Route it to the user.
- **CSP** — `public/_headers` restricts everything to `'self'` (no inline styles or scripts, no external images). Self-host assets instead of loosening the policy.
- **Third-party links** — only link to URLs the client supplied. Links that open a new tab (the directory badges) use `rel="noopener"`.
- **Podcast function** — validate ranges as the existing function does; don't expand it into a general file or API endpoint.

---

## 11. Pointers for agents

- **Client wording is the source of truth.** Before writing any visitor-facing sentence, check whether the client supplied it (`client-feedback.mjs`, `biography.mjs`, `README.md` history, or the user). If not, ask.
- **Client requests also arrive by email**, not only in BugSmash. Ask the user whether there are outstanding email requests before saying all feedback is handled; a directory-badge request once went unnoticed for ten days.
- **A fix that passes tests can still be invisible.** Many tests check CSS text, not the computed result. Verify in a browser.
- **`README.md` is history, not current state.** Later sections supersede earlier ones (the hero has been redesigned several times). Read the last relevant section, then confirm in the code.
- If a command, script, or env var referenced here no longer exists, prefer reading the current state of the code over trusting this file — and flag the discrepancy so it can be corrected.
