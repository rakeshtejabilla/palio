# Sample Queries and Mutations for User (Local)

## Headers
```
{
  "Authorization": "Bearer <admin_token>"
}
```

---

## Mutation: Create Student
```
mutation {
  createStudent(createStudentInput: {
    email: "student@school.com",
    password: "studentpass",
    name: "Student One"
  }) {
    id
    email
    name
    role
  }
}
```

---

## Mutation: Create Teacher
```
mutation {
  createTeacher(createTeacherInput: {
    email: "teacher@school.com",
    password: "teacherpass",
    name: "Teacher One"
  }) {
    id
    email
    name
    role
  }
}
```

---

## Query: Get All Users (All Roles)
```
query {
  localUsers {
    id
    email
    name
    role
  }
}
```

## Query: Get Only Students
```
query {
  localUsers(role: "STUDENT") {
    id
    email
    name
    role
  }
}
```

## Query: Get Only Teachers
```
query {
  localUsers(role: "TEACHER") {
    id
    email
    name
    role
  }
}
```
