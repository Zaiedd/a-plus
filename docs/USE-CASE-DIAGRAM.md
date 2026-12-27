# Use Case Diagram — A+ (Phase 2)

## Actors & Use Cases
- **Guest (Unauthenticated):** View Home, Sign Up, Sign In.
- **Student (`user` role):** All Guest actions + Log Out, Create/Delete Subjects, Create/Read/Update/Delete Lectures, Upload/Download lecture files, Search lectures, Take Quiz (lecture / subject / final review).
- **Admin (`admin` role):** All Student actions + Open Admin Dashboard (`/admin`), View all users/subjects/lectures/quizzes statistics.

```mermaid
flowchart LR
    Guest([Guest])
    Student([Student - user])
    Admin([Admin - admin])

    subgraph APlus["A+ Study Workspace"]
        UC1((View Home))
        UC2((Sign Up / Sign In))
        UC3((Log Out))
        UC4((Manage Subjects CRUD))
        UC5((Manage Lectures CRUD + Upload))
        UC6((Search Lectures))
        UC7((Take Quiz & View Score))
        UC8((Open Admin Dashboard))
    end

    Guest --> UC1
    Guest --> UC2

    Student --> UC3
    Student --> UC4
    Student --> UC5
    Student --> UC6
    Student --> UC7

    Admin --> UC8
    Admin -. inherits .-> Student
```
