# Sample Queries for Practice Questions (Local)

## Headers
```
{
  "Authorization": "Bearer <student_token>"
}
```

---

## Query: Get Practice Questions
```
query {
  getPracticeQuestion(getPracticeQuestionArgs: {
    topicId: 1,
    subTopicId: 2,
    deepTopicId: 3
  }) {
    id
    question
    options
    answer
  }
}
```
