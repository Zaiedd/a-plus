# Test Cases (A+) — 10 cases

| # | Area | Scenario | Steps | Expected result |
|---|---|---|---|---|
| 1 | Sign up | Valid registration | Open `/signup`, enter a valid name/email/password/confirm, submit | Account is created, user is signed in and redirected to `/dashboard` |
| 2 | Sign up | Duplicate email | Sign up with an email that already exists | Server shows a clear error: "An account with this email already exists." No duplicate user created |
| 3 | Sign in | Wrong password | Open `/signin`, enter a valid email and wrong password | Server shows "Invalid email or password." and does not sign the user in |
| 4 | Validation | Missing required fields | Submit the sign-up form with empty fields | Server-side validation returns errors for each required field (name, email, password, confirm) |
| 5 | Validation | Quiz count out of range | Create a lecture with "Number of quiz questions" = 0 or 25 | Server rejects with "Enter a number between 1 and 20." (client also blocks it) |
| 6 | AuthZ | Student blocked from admin page | Sign in as a normal user and open `/admin` | Access denied (403 page). Admin dashboard is not shown |
| 7 | CRUD + AI | Create + read lecture | Create a subject, then add a lecture with valid content | Lecture is saved, AI (or local fallback) generates summary/flashcards/quiz, lecture detail page shows them |
| 8 | CRUD | Update + delete lecture | Edit a lecture title/content, save; then delete it | Changes persist after edit; after delete the lecture no longer appears in the library |
| 9 | Search | Server-side filter | On `/dashboard`, search for a keyword that exists in a lecture | Only matching lectures are returned; clearing search shows all lectures |
| 10 | Routing/Auth | Custom 404 + logout | Visit `/nope` then log out | `/nope` renders the custom 404 page; logout clears the session and redirects home |

## How to run manually
1. `cd a+2 && npm install && npm run db:init && npm run dev`
2. Open `http://localhost:3000` and follow the steps above.
3. Use the seeded admin (`admin@aplus.local` / `Admin123!`) for the role test.
