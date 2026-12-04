# Sample Queries and Mutations for Classes (Local)

## Headers
```
{
  "Authorization": "Bearer <teacher_or_admin_token>"
}
```

---

## Query: Get All Classes
```
query {
  getAllClasses {
    id
    name
    section
  }
}
```

---

## Query: Get User Enrollments
```
query {
  getUserEnrollments(userId: 1) {
    classId
    userId
    enrollmentDate
  }
}
```

---

## Mutation: Assign Class to User
```
mutation {
  assignClassToUser(assignClassToUserInput: {
    userId: 1,
    classId: 2
  })
}
```

---

## Mutation: Assign Subject to User
```
mutation {
  assignSubjectToUser(assignSubjectToUserInput: {
    userId: 1,
    subjectId: 3
  })
}
```

---

## Mutation: Assign Subject to Teacher
```
mutation {
  assignSubjectToTeacher(assignSubjectToTeacherInput: {
    teacherId: 2,
    subjectId: 3
  })
}
```

---

## Mutation: Assign Topic to User
```
mutation {
  assignTopicToUser(assignTopicToUserInput: {
    userId: 1,
    topicId: 4
  })
}
```

---

## Mutation: Assign SubTopic to User
```
mutation {
  assignSubTopicToUser(assignSubTopicToUserInput: {
    userId: 1,
    subTopicId: 5
  })
}
```

---

## Mutation: Assign DeepTopic to User
```
mutation {
  assignDeepTopicToUser(assignDeepTopicToUserInput: {
    userId: 1,
    deepTopicId: 6
  })
}
```

---

## Mutation: Assign Topic, SubTopic, DeepTopic to User
```
mutation {
  assignTopicSubTopicDeepTopicToUser(assignTopicSubTopicDeepTopicToUserInput: {
    userId: 1,
    topicId: 4,
    subTopicId: 5,
    deepTopicId: 6
  })
}
```
