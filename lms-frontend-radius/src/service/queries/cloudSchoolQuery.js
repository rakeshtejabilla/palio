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
          created_at
          updated_at
        }
      }
    `;
};


// ## Mutation: Create School
export const createSchoolQuery = (name) => {
  return `
        mutation {
          createSchool(input: {
            name: "${name}",
          }) {
            id
            name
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

// ## Mutation: Delete School
export const deleteSchoolQuery = (id) => {
  return `
    mutation {
      deleteSchool(id: "${id}")
    }
  `;
};

