# Sample Queries for Topics (Local)

## Headers
```
{
  "Authorization": "Bearer <teacher_or_admin_token>"
}
```

---

## Query: Get All Topics
```
query {
  getAllTopics {
    id
    name
    subjectId
  }
}
```

---

## Query: Get All Topics By Subject Id
```
query {
  getAllTopicsBySubjectId(subjectId: 1) {
    id
    name
    subjectId
  }
}
```
