# Ilm — a free learning platform

Ilm is the Phase 1 front end for a capstone project built around **UN Sustainable Development Goal 4: quality education for everyone**. It is a small, complete learning platform: browse a catalog, open a course, work through lessons, take a quiz, and watch your progress bar fill up. Everything is free, and no account is required to look around.

The visual direction is **Concept A — "Ilm"**: a warm academic look with a paper background, deep teal, amber accents, the Fraunces serif for headings and Inter for body text.

## Pages

| Page | File | What it does |
| --- | --- | --- |
| Home | `index.html` | Hero, live search, stats, featured courses, how it works, SDG 4 section, testimonial, call to action |
| Catalog | `courses.html` | All six courses with live text search, subject chips, level filter, sorting, result count and an empty state |
| Course detail | `course.html?id=…` | Course overview, lesson checklist, progress panel, saved-score quiz, outcomes sidebar |
| My learning | `dashboard.html` | Enrolled courses, per-course progress, quiz score table, overall progress ring, reset progress |
| Sign up | `signup.html` | Full form validation: required fields, email format, numeric goal range, password rules, password match |
| Sign in | `signin.html` | Email and password validation, password visibility toggle, demo sign-in |

Every page shares the same sticky navigation, the same `css/styles.css`, the same `js/app.js`, and a skip-to-content link.

## How to run

The site is plain HTML, CSS and JavaScript — no build step, no dependencies.

**Option 1: open it directly.** Double-click `index.html`. Everything works from the file system.

**Option 2: use a tiny local server (recommended).**

```bash
cd ilm
python -m http.server 5501
```

Then open <http://localhost:5501/index.html>.

Any static server works. A server avoids browser restrictions on `file://` URLs and lets lazy-loaded images and fonts behave exactly as they would in production.

The only network request is the Google Fonts stylesheet for Fraunces and Inter. If you are offline, the page falls back to Georgia and the system sans-serif and remains fully usable.

## Try it in two minutes

1. Open the catalog and type `python`, then clear the filters with the button in the toolbar.
2. Open **Python for Absolute Beginners**, press **Enroll now — free**, then tick a lesson. The progress bar and the numbers update immediately.
3. Answer the three quiz questions and press **Check my answers**. The score, the explanations and your best score are saved.
4. Open **My learning** to see the course, overall progress and the score table.
5. Go to **Sign up**, submit the empty form to see every error message, then fill it in properly. The account name appears in the navigation.
6. Sign out from the navigation, then sign back in with any valid email and a password of at least 8 characters.

## What is stored, and where

This phase has no back end. The browser's `localStorage` holds three keys:

- `ilm.user` — the demo account (name, email, weekly goal)
- `ilm.enrolled` — course ids the learner joined
- `ilm.progress` — completed lessons and quiz scores per course

Nothing is sent anywhere. **Reset my progress** on the dashboard clears lessons, enrolment and scores. Clearing site data also resets everything. Phase 2 replaces this with a Django database and real authentication.

All course content, instructors, ratings, learners and reviews are **fake test data** written for this project.

## Requirement checklist

| Requirement | Where it is met |
| --- | --- |
| At least five linked pages | Six pages, all reachable through the navigation or in-page links |
| Navigation bar on every page | Sticky header with Home, Courses, My learning and account actions |
| Two forms with JavaScript validation | `signup.html` and `signin.html` in `js/app.js` |
| Required fields | Name, email, weekly goal, password, confirm password, terms |
| Email format check | `validateEmail()` uses a format check and a clear message |
| Number range check | Weekly study goal must be a whole number from 1 to 40 |
| Password length check | At least 8 characters, with at least one letter and one number |
| Clear error messages | Inline red messages under each field plus a form-level status message |
| Three DOM/event features | Live catalog filtering and sorting, lesson checklist with progress bar, quiz marking and saved best score (plus mobile menu, password toggles and animated counters) |
| One shared external stylesheet | `css/styles.css`, linked from every page |
| Uses ids and classes | Layout and page hooks (`#main`, `#course-root`, `#catalog-empty`) plus a documented class system |
| CSS box model | Global `box-sizing: border-box` with padding, borders, radii and spacing throughout |
| Styled link states | Global `:link`, `:visited`, `:hover`, `:active`, with component overrides for nav, footer, buttons and cards |
| Mobile responsive | Breakpoints at 1024, 900, 640 and 400 px; verified with no horizontal overflow at 375 px and 768 px |
| Labels on every form field | Visible labels on forms, screen-reader-only labels on search fields |
| Alt text on every image | Every cover image has descriptive alt text; decorative icons use `aria-hidden` |
| JavaScript in `js/app.js` | All behaviour lives in one shared file |
| README | This file |

## Accessibility and quality checks

- Lighthouse on all six pages: **100 accessibility, 100 best practices, 100 SEO**.
- Colour contrast was tuned to WCAG AA (the amber accent uses a darker `--amber-ink` for text, and footer labels were lightened).
- Keyboard support: skip link, visible focus rings, Escape closes the mobile menu, native controls throughout.
- `prefers-reduced-motion` disables the smooth scrolling and counter animation.
- No horizontal overflow at 375 px or 768 px on any page.
- No console errors on any page.

## Project structure

```
ilm/
├── index.html          Home
├── courses.html        Catalog with filters
├── course.html         Course detail, lessons and quiz
├── dashboard.html      Progress and saved scores
├── signup.html         Create account form
├── signin.html         Sign in form
├── css/
│   └── styles.css      Single shared stylesheet
├── js/
│   └── app.js          All page behaviour and validation
├── images/             Hand-authored SVG covers and favicon
└── designs/            The three concept explorations from the design stage
    ├── index.html      Comparison gallery
    ├── concept-a.html  Chosen direction (Ilm)
    ├── concept-b.html  Alternate direction
    ├── concept-c.html  Alternate direction
    └── viewer.js       Fit / zoom / pan toolbar for the mockups
```

`designs/` is design history, not part of the running site. The three concepts were built as high-fidelity HTML frames so they could be reviewed in the browser, exported to Figma with the `html.to.design` plugin, or captured as images.

## Design notes

- Type: Fraunces (headings) and Inter (body), loaded from Google Fonts.
- Palette: paper `#FBF7F0`, ink `#20262A`, teal `#0D7C74`, deep teal `#0A5E58`, amber `#B8651B`, amber text `#9A4E10`, line `#E4DACB`.
- Spacing and radii are defined once as custom properties in `:root`.
- All covers are original SVG illustrations, so the project has no third-party image licences to clear.
- Course cards, quizzes and progress are rendered from a single `COURSES` data array in `js/app.js`, which keeps the fake data honest and easy to replace in Phase 2.

## Phase 2 plan (Django)

The front end is deliberately shaped for the next phase:

- Two apps: `catalog` (courses, lessons, quizzes) and `accounts` (learners, staff, enrolment, progress).
- Models: `Course`, `Lesson`, `Question`, `Choice`, `Enrolment`, `LessonProgress`, `QuizAttempt`, with relationships that can be browsed in Django admin.
- Authentication with sign up, log in, log out, and two roles: learner and staff.
- Staff-only pages for creating and editing courses; learners get the catalog, lessons, quizzes and dashboard.
- Server-side validation that mirrors the JavaScript rules already in place.
- Server-side search and filtering for the catalog, replacing the client-side filter.
- A custom 404 page, a shared `base.html`, and the same `styles.css` moved into the static files pipeline.
- At least ten automated tests covering models, views, permissions, search and forms.

## Credits

Built as a student capstone project. Fonts by Google Fonts. Illustrations and icons authored for this project. Course content is fictional and written for demonstration only.
