# Sample Mutation for User Question Stats (Local)

## Headers
```
{
  "Authorization": "Bearer <student_token>"
}
```

---

## Mutation: Submit Answers
```
mutation {
  submitAnswers(submitAnswersInput: {
    userId: 1,
    answers: [
      { questionId: 101, answer: "A" },
      { questionId: 102, answer: "C" }
    ]
  }) {
    correctCount
    totalCount
    details {
      questionId
      isCorrect
    }
  }
}
```
