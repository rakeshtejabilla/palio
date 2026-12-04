# Sample Mutations for Auth (Cloud)

## Cloud Login

### Headers
```
{
  "x-platform-secret": "platformsecret123"
}
```

### Mutation
```
mutation {
  cloudLogin(email: "admin@platform.com", password: "adminpass") {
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
    "cloudLogin": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6...",
      "user": {
        "id": "1",
        "email": "admin@platform.com",
        "role": "SUPER_ADMIN"
      }
    }
  }
}
```
