# ER Diagram (text) — A+

## Entities (5 models)
- **users** (id, name, email, password_hash, role, created_at)
- **subjects** (id, user_id, name, description, created_at)
- **lectures** (id, subject_id, user_id, title, content, summary, created_at)
- **quizzes** (id, lecture_id, user_id, question, option_a..d, correct_option, created_at)
- **flashcards** (id, lecture_id, user_id, front, back, created_at)

## Relationships
- users 1 — * subjects      (a user owns many subjects)
- users 1 — * lectures      (a user owns many lectures)
- subjects 1 — * lectures   (a subject contains many lectures)
- lectures 1 — * quizzes    (a lecture has many quiz questions)
- lectures 1 — * flashcards (a lecture has many flashcards)

## ASCII sketch
```
users (1) ----< subjects (1) ----< lectures (1) ----< quizzes
  |                                   |
  |                                   +----< flashcards
  |
  +----------------------------------< lectures/quizzes/flashcards (owner)
```

## Notes
- Foreign keys are enforced (`PRAGMA foreign_keys = ON`).
- Deleting a subject cascades to its lectures (and their quizzes/flashcards).
- `role` is constrained to `user` or `admin`.
