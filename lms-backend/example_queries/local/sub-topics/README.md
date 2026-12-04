# Sample Queries for SubTopics (Local)

## Headers
```
{
  "Authorization": "Bearer <teacher_or_admin_token>"
}
```

---

## Query: Get All SubTopics By Topic ID
```
query {
  getAllSubTopicsByTopicID(topicId: 1) {
    id
    name
    topicId
  }
}
```
