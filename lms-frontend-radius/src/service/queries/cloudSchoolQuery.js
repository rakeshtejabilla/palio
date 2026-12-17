// # Sample Queries and Mutations for School (Cloud)

// ## Headers
// ```
// {
//   "Authorization": "Bearer <admin_token>"
// }
// ```;

// ## Query: Get All Schools

export const getAllSchoolsQuery = () => {
  return `
      query {
        getSchools {
          id
          name
          cloud_only
          created_at
          updated_at
        }
      }
    `;
};


// ## Mutation: Create School
export const createSchoolQuery = (name, cloudOnly = false) => {
  return `
        mutation {
          createSchool(input: {
            name: "${name}",
            cloud_only: ${cloudOnly},
          }) {
            id
            name
            cloud_only
          }
        }
    `;
};

// ## Mutation: Update School
export const updateSchoolQuery = (id, name) => {
  return `
    mutation {
      updateSchool(id: "${id}", name: "${name}") {
        id
        name
        created_at
        updated_at
      }
    }
  `;
};

// ## Mutation: Switch a school between Cloud mode and Local mode
export const setSchoolCloudOnlyQuery = (id, cloudOnly) => {
  return `
    mutation {
      setSchoolCloudOnly(id: "${id}", cloudOnly: ${cloudOnly}) {
        id
        cloud_only
      }
    }
  `;
};

// ## Query: Record counts and last Push of a school
export const getSchoolSyncSummaryQuery = (id) => {
  return `
    query {
      getSchoolSyncSummary(id: "${id}") {
        students
        teachers
        batches
        answers
        last_push_at
        last_push_error
      }
    }
  `;
};

// ## Mutation: Delete School
export const deleteSchoolQuery = (id) => {
  return `
    mutation {
      deleteSchool(id: "${id}")
    }
  `;
};

