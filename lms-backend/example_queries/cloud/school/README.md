# Sample Queries and Mutations for School (Cloud)

## Headers
```
{
  "Authorization": "Bearer <admin_token>"
}
```

---

## Query: Get All Schools
```
query {
  schools {
    id
    name
    address
    ...
  }
}
```

### Example Response
```
{
  "data": {
    "schools": [
      {
        "id": "1",
        "name": "Springfield High",
        "address": "123 Main St"
      }
    ]
  }
}
```

---

## Mutation: Create School
```
mutation {
  createSchool(createSchoolInput: {
    name: "Springfield High",
    address: "123 Main St"
  }) {
    id
    name
    address
  }
}
```

### Example Response
```
{
  "data": {
    "createSchool": {
      "id": "1",
      "name": "Springfield High",
      "address": "123 Main St"
    }
  }
}
```
