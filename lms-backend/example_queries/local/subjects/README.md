# Sample Queries for Subjects (Local)

## Headers
```
{
  "Authorization": "Bearer <teacher_or_admin_token>"
}
```

---

## Query: Get All Subjects
```
query {
  getAllSubjects {
    id
    name
    code
  }
}
```

---

## Query: Get All Subjects By Class Id
```
query {
  getAllSubjectsByClassId(classId: 1) {
    id
    name
    code
  }
}
```
