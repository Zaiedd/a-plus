# Use Case — Generate and take a quiz (A+)

**Actor:** Student (signed-in user)  
**Goal:** Turn a lecture into AI-generated study material and practice questions, then check understanding.  
**Related SDG:** SDG 4 — Quality Education (free, accessible study support).

## Preconditions
- The student has an account and is signed in.
- The student has at least one subject.

## Main flow
1. Student opens **Library** (`/dashboard`).
2. Student creates a subject (if none exists).
3. Student clicks **New lecture** and fills in subject, title, content, and number of quiz questions (1–20).
4. System validates the input on the server (required fields, lengths, number range).
5. System saves the lecture, then uses Gemini AI (with local fallback) to generate a summary, flashcards, and quiz questions, and redirects to the lecture page.
6. Student opens **Quiz**, selects the lecture, and answers the questions.
7. System scores the answers and shows the result with the correct options.

## Alternative flows
- **A1 (invalid input):** System re-renders the form with clear field errors; nothing is saved.
- **A2 (not signed in):** System redirects to Sign in.
- **A3 (no lectures):** Quiz page shows a message and a link to add a lecture.

## Postconditions
- Lecture, flashcards, and quiz questions are stored in the database and can be edited/deleted by the owner.
