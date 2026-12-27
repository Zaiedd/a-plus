# Flowchart — Main Process (Create Lecture & Take Quiz)

This flowchart shows the main A+ workflow with **3 decision points**:
1. Is the user signed in?
2. Is the lecture form input valid on the server?
3. Does the user want to take a quiz immediately?

```mermaid
flowchart TD
    Start([Start]) --> OpenDash[Open /dashboard]
    OpenDash --> D1{Is user signed in?}
    D1 -- No --> SignIn[Redirect to /signin]
    SignIn --> D1
    D1 -- Yes --> NewLec[Click New Lecture & submit form/file]
    NewLec --> D2{Server validation OK?}
    D2 -- No --> ShowErr[Re-render form with field errors]
    ShowErr --> NewLec
    D2 -- Yes --> SaveDB[Save lecture, AI generates summary, flashcards & quiz (local fallback) in SQLite]
    SaveDB --> ViewLec[View Lecture Details page]
    ViewLec --> D3{Take quiz now?}
    D3 -- No --> End([End])
    D3 -- Yes --> AnswerQuiz[Select answers & submit /quiz]
    AnswerQuiz --> Score[Calculate score & show correct answers]
    Score --> End
```
