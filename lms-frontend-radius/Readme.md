# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

<!-- mutation CreateSuperAdmin {
  createSuperAdmin(input: {
     email: "superadmin@lms.com",
    first_name: "Super",
    last_name: "Admin1",
    password: "superadmin@123"}) {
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

{
  "x-platform-secret": "platformsecret123"
}

mutation CloudLogin {
  cloudLogin(email: "superadmin@lms.com", password: "superadmin@123") {
    access_token
    user_id
    email
    role
  }
}

mutation CreateSchool {
  createSchool(input: {
    name: "School 1"
  }) {
    id
    name
  }
}

mutation CreateSchoolAdmin {
  createSchoolAdmin(input: {
    email: "admin@school.com"
    first_name: "Admin"
    last_name: "1"
    password: "Welcome@01"
    school_id: "528d3197-18a6-4265-a6c7-fcdbb44484d6"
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

{
   "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6InN1cGVyYWRtaW5AbG1zLmNvbSIsInN1YiI6IjM0MWRkOWU0LWY3MGEtNDhlNC1hNjhjLWE3YzFhZWU4ZDM0YiIsInJvbGUiOiJzdXBlcmFkbWluIiwib3JpZ2luIjoiY2xvdWQiLCJzY2hvb2xfaWQiOm51bGwsImlhdCI6MTc2MTYzNjkyMSwiZXhwIjoxNzYxNjgwMTIxfQ.49GkFATQfCk5ueCPUYxsPBfv63pzlfivAS66COn2IYk"
}

mutation {
  pullDataFromCloud(
    input: {
      entities: [USERS, SCHOOLS, USER_QUESTION_STATS, USER_CLASS_ENROLLMENTS]
      batchSize: 100
    }
  ) {
    id
    school_id
    direction
    status
    progress_percentage
    initiated_by_role
    initiated_from
    created_at
  }
}


//////////////////

INSERT INTO palio_local.practice_questions (
    practice_question_id, deep_topic_id, blooms_id, difficulty_level,
    question, options, answer, solution,
    label1, label2, label3, label4,
    created_at, updated_at, deleted_at, metadata
) VALUES (
    4936,
    1,
    1,
    'Easy',
    'Which of these is a natural number? $3$',
    '["$0$", "$-2$", "$3$", "$-1$"]',
    '$3$',
    '3 is a positive counting number starting from 1.',
    'Natural',
    'Positive',
    'Basic',
    'Number',
    '2025-06-18 23:15:53.907594',
    '2025-06-18 23:15:53.907594',
    NULL,
    NULL
);

COPY practice_questions (
  practice_question_id,
  difficulty,
  question,
  options,
  answer,
  explanation,
  category,
  sign,
  level,
  topic,
  created_at,
  updated_at
)
FROM '/absolute/path/to/practice_questions_final.csv'
WITH (
  FORMAT CSV,
  HEADER TRUE,
  QUOTE '"',
  ESCAPE '"',
  DELIMITER ',',
  ENCODING 'UTF8'
);

sudo mv /home/code/Downloads/practice-questions-data.csv /var/lib/postgresql/data/

psql -U postgres -d radiuslocal -h localhost -p 5432 -c "\copy palio_local.practice_questions FROM '/tmp/practice-questions-final-data-2.csv' DELIMITER ',' CSV HEADER;" -L import_log.txt
-->
