// ## Mutation: Create Super Admin

// ### Headers (Platform Secret)

export const createSuperAdminQuery = (emailId, password, name) => {
  return `
       mutation {
        createSuperAdmin(createSuperAdminInput: {
          email: ${emailId},
          password: ${password},
          name: ${name}
        }) {
          id
          email
          name
          role
        }
      }
    `;
};

// {
//   "x-platform-secret": "platformsecret123"
// }

// ## Mutation: Create School Admin

export const createSchoolAdminQuery = (payload) => {
  const { email, password, first_name, last_name, school_id } = payload;
  return `
    mutation {
      createSchoolAdmin(input: {
        email: "${email}",
        password: "${password}",
        first_name: "${first_name}",
        last_name: "${last_name}",
        school_id: "${school_id}"
      }) {
        id
        email
        first_name
        role {
          id
          name
        }
        school {
          id
          name
        }
      }
    }
  `;
};

// ## Query: Get All Users
export const cloudAllUsersQuery = () => {
  return `
    query {
      cloudUsers {
        id
        login_id
        email
        first_name
        last_name
        is_active
        created_at
        updated_at
        role {
          id
          name
        }
        school {
          id
          name
        }
      }
    }
  `;
};

export const cloudUsersQuery = () => {
  return cloudAllUsersQuery();
};

// ## Query: Get All Users
export const cloudUsersQueryByRole = (role) => {
  return `
       query {
        cloudUsers(role: "${role}") {
          id
          login_id
          email
          first_name
          last_name
          role {
            id
            name
          }
          school{
             name
          }
             created_at
             updated_at
      }
}
    `;
};

export const cloudLogoutQuery = () => {
  return `
    mutation {
      cloudLogout
    }
  `;
};

// ## Query: Get Students with Filters

export const getStudentsQuery = (filters) => {
  const {
    schoolIds = [],
    batchIds = [],
    academicYears = [],
    page = 1,
    limit = 10,
  } = filters;
  return `
    query {
      students(filters: { 
        schoolIds: [${schoolIds.map((id) => `"${id}"`).join(", ")}], 
        batchIds: [${batchIds.map((id) => `"${id}"`).join(", ")}], 
        academicYears: [${academicYears.map((year) => `"${year}"`).join(", ")}], 
        page: ${page}, 
        limit: ${limit}
      }) {
        data {
          id
          universal_id
          first_name
          last_name
          email
          batch_enrollments {
            batch_id
            batch_name
            academic_year
          } 
          school_name
          enrolled_deep_topics {
            deep_topic_id
            deep_topic_name
          }
        }
        meta {
          page
          limit
          total_pages
          total_count
        }
      }
    }
  `;
};

// ## Query: Get Student Analysis

export const getStudentAnalysisQuery = (userId) => {
  return `
    query {
      getStudentAnalysis(userId: "${userId}") {
        user_id
        first_name
        last_name
        email
        school_name
        universal_id
        deep_topics_summary {
          id
          deep_topic_id
          deep_topic_name
          summary
          verdict_summary  
          verdict_score  
          created_at
          updated_at
        }
        total_deep_topics
      }
    }
  `;
};
