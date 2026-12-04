# Sample Mutations for Auth (Local)

## Local Login

### Mutation
```
mutation {
  localLogin(email: "teacher@school.com", password: "teacherpass") {
    accessToken
    user {
      id
      email
      role
    }
  }
}
```

### Example Response
```
{
  "data": {
    "localLogin": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6...",
      "user": {
        "id": "2",
        "email": "teacher@school.com",
        "role": "TEACHER"
      }
    }
  }
}
```
