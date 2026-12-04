# Sample Queries and Mutations for User (Cloud)

## Headers
```
{
  "Authorization": "Bearer <super_admin_token>"
}
```

---

## Mutation: Create Super Admin

### Headers (Platform Secret)
```
{
  "x-platform-secret": "platformsecret123"
}
```

```
mutation {
  createSuperAdmin(createSuperAdminInput: {
    email: "superadmin@platform.com",
    password: "superpass",
    name: "Super Admin"
  }) {
    id
    email
    name
    role
  }
}
```

---

## Mutation: Create School Admin
```
mutation {
  createSchoolAdmin(createSchoolAdminInput: {
    email: "schooladmin@school.com",
    password: "schoolpass",
    name: "School Admin",
    schoolId: 1
  }) {
    id
    email
    name
    role
    school {
      id
      name
    }
  }
}
```

---

## Query: Get All Users
```
query {
  cloudUsers {
    id
    email
    name
    role
  }
}
```
