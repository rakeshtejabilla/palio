# Sample Queries for DeepTopics (Local)

## Headers
```
{
  "Authorization": "Bearer <teacher_or_admin_token>"
}
```

---

## Query: Get All DeepTopics By SubTopic Id
```
query {
  getAllDeepTopicsBySubTopicId(subTopicId: 1) {
    id
    name
    subTopicId
  }
}
```
