mutation CreateSuperAdmin {
  createSuperAdmin(input: { 
     email: "superadmin@lms.com",
    first_name: "Super",
    last_name: "Admin", 
    password: "superadmin123"}) {
    id
    email
    first_name
    last_name
    role {
      id
      name
    }
    is_active
    is_verified
    created_at
    updated_at
    
  }
}

Header
{
  "x-platform-secret": "platformsecret123"
}


mutation CloudLogin {
  cloudLogin(email: "superadmin@lms.com", password: "Welcome@01") {
    access_token
    user_id
    email
    role
  }
}

Response : 
{
  "data": {
    "cloudLogin": {
      "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6InN1cGVyYWRtaW5AbG1zLmNvbSIsInN1YiI6Mywicm9sZSI6InN1cGVyYWRtaW4iLCJpYXQiOjE3NjEzMDE0ODUsImV4cCI6MTc2MTM0NDY4NX0.jXHtWHWseM2w2UcTvsjtqJtVXzA-D7LnlB1pJOQ5VO0",
      "user_id": 3,
      "email": "superadmin@lms.com",
      "role": "superadmin"
    }
  }
}

mutation CreateSchool {
  createSchool(input: {
    name: "Example School"
  }) {
    id
    name
  }
}

Response: 
{
  "data": {
    "createSchool": {
      "id": "07fe952b-1da4-4a2b-8d9b-ed568869dc65",
      "name": "Example School 2"
    }
  }
}

Header
{
   "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6InN1cGVyYWRtaW5AbG1zLmNvbSIsInN1YiI6Mywicm9sZSI6InN1cGVyYWRtaW4iLCJpYXQiOjE3NjEyODczODUsImV4cCI6MTc2MTMzMDU4NX0.k0yFbmiLoof9yjIsIhJnnX9mK2ILERKPWB8y7gzfM3I"
}


mutation CreateSchoolAdmin {
  createSchoolAdmin(input: {
    email: "admin2@school.com"
    first_name: "Chandra 2"
    last_name: "H"
    password: "Welcome@01"
    school_id: "a051bb93-81a7-4a20-a2f2-985c8d5546ee"
  }) {
    id
    email
    first_name
    last_name
    role {
      name
    }
    school {
      name
      id
    }
    created_at
    updated_at
    sync_status
  }
}

Header;
{
   "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6InN1cGVyYWRtaW5AbG1zLmNvbSIsInN1YiI6Mywicm9sZSI6InN1cGVyYWRtaW4iLCJpYXQiOjE3NjEyODczODUsImV4cCI6MTc2MTMzMDU4NX0.k0yFbmiLoof9yjIsIhJnnX9mK2ILERKPWB8y7gzfM3I"
}

Response:

{
  "data": {
    "createSchoolAdmin": {
      "id": 8,
      "email": "admin2@school.com",
      "first_name": "Chandra 2",
      "last_name": "H",
      "role": {
        "name": "admin"
      },
      "school": {
        "name": "Example School",
        "id": "a051bb93-81a7-4a20-a2f2-985c8d5546ee"
      },
      "created_at": "2025-10-24T10:28:11.394Z",
      "updated_at": "2025-10-24T10:28:11.394Z",
      "sync_status": "pending"
    }
  }
}
