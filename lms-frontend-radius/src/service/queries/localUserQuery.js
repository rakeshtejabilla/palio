// ## Mutation: Create Students (Bulk)
export const createStudentsQuery = (studentsData) => {
  const inputs = studentsData.map(student => `{
    email: "${student.email}",
    first_name: "${student.first_name}",
    last_name: "${student.last_name}",
    phone_number: "${student.phone_number || ""}",
    password: "${student.password}",
    batch_id: "${student.batch_id}",
    academic_year: "${student.academic_year}"${
      student.class_id !== undefined && student.class_id !== null && student.class_id !== ""
        ? `,\n    class_id: ${student.class_id}`
        : ""
    }
  }`).join(',');

  return `
    mutation {
      createStudents(inputs: [${inputs}]) {
        success {
          id
          universal_id
          school {
            id
            name
            sync_status
            created_at
            updated_at
            deleted_at
          }
          batchEnrollments {
            id
            academic_year
            enrolled_at
            completed_at
            status
            sync_status
            created_at
            updated_at
            deleted_at
            batch {
              id
              name
              created_at
              updated_at
            }
          }
          role {
            id
            name
            sync_status
          }
          email
          first_name
          last_name
          is_active
          is_verified
          sync_status
          created_at
          updated_at
          deleted_at
        }
        failures {
          index
          email
          error
        }
        totalAttempted
        successCount
        failureCount
      }
    }
  `;
};

// ## Mutation: Create Teacher

export const createTeacherQuery = (payload) => {
  const classIdsInput = payload.class_ids && payload.class_ids.length > 0 
    ? `, class_ids: [${payload.class_ids.join(',')}]` 
    : '';
  const subjectIdsInput = payload.subject_ids && payload.subject_ids.length > 0 
    ? `, subject_ids: [${payload.subject_ids.join(',')}]` 
    : '';
    
  return `
        mutation {
            createTeacher(input: {
                email: "${payload.email_id}",
                password: "${payload.password}",
                first_name: "${payload.first_name}",
                last_name: "${payload.last_name}",
                phone_number: "${payload.phone_number || ""}"${classIdsInput}${subjectIdsInput}
        }) {
            user {
                id
                universal_id
                school {
                  id
                  name
                  sync_status
                  created_at
                  updated_at
                  deleted_at
                }
                batchEnrollments {
                  id
                  academic_year
                  enrolled_at
                  completed_at
                  status
                  sync_status
                  created_at
                  updated_at
                  deleted_at
                  batch {
                    id
                    name
                    created_at
                    updated_at
                  }
                }
                role {
                  id
                  name
                  sync_status
                }
                email
                first_name
                last_name
                is_active
                is_verified
                sync_status
                created_at
                updated_at
                deleted_at
            }
            classAssignments {
                success
                failures {
                    class_id
                    error
                }
            }
        }
      }
    `;
};

// ## Query: Get All Users (All Roles)

// export const allLocalUsersQuery = () => {
//   return `
//         query {
//           localUsers {
//             id
//             email
//             first_name
//             role{
//               name
//             }
//           }
//         }
//     `;
// };

// ## Query: Get Only Students

export const StudentLocalUsersQuery = (role) => {
  return `
        query {
          localUsers(role: ${role}) {
            id
            email
            name
            role
          }
        }
    `;
};

// ## Query: Get Only Teachers

export const TeacherLocalUsersQuery = (role) => {
  return `
        query {
          localUsers(role: ${role}) {
            id
            email
            name
            role
          }
        }
    `;
};

export const roleLocalUsersQuery = (role) => {
  return `
        query {
          localUsers(role: "${role}") {
            id
            universal_id
            login_id
            school {
              id
              name
              sync_status
              created_at
              updated_at
              deleted_at
            }
            batchEnrollments {
              id
              academic_year
              enrolled_at
              completed_at
              status
              sync_status
              created_at
              updated_at
              deleted_at
              batch {
                id
                name
                created_at
                updated_at
              }
            }
            role {
              id
              name
              sync_status
            }
            email
            first_name
            last_name
            phone_number
            is_active
            is_verified
            sync_status
            created_at
            updated_at
            deleted_at
          }
        }
    `;
};

export const getStudentsWithEnrollmentsInfoQuery = (filters) => {
  const {
    schoolIds = [],
    batchIds = [],
    academicYears = [],
    page = 1,
    limit = 10,
  } = filters;
  return `
    query {
      localStudents(filters: { 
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

export const getLocalStudentAnalysisQuery = (userId) => {
  return `
    query {
      localStudentAnalysis(userId: "${userId}") {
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

export const assignTeacherCurriculumQuery = (userId, classIds = [], subjectIds = []) => {
  return `
    mutation {
      assignTeacherCurriculum(
        user_id: "${userId}"
        class_ids: [${classIds.join(',')}]
        subject_ids: [${subjectIds.join(',')}]
      )
    }
  `;
};

export const assignStudentCurriculumQuery = (userId, classIds = [], subjectIds = []) => `
    mutation {
      assignStudentCurriculum(
        user_id: "${userId}"
        class_ids: [${classIds.join(',')}]
        subject_ids: [${subjectIds.join(',')}]
      )
    }
  `;

export const getUserEnrollmentsQuery = (userId) => {
  return `
    query {
      getUserEnrollments(user_id: "${userId}") {
        id
        class_id
        subject_id
        is_current
      }
    }
  `;
};