// # Sample Mutations for Auth (Local)

// ## Local Login

// ### Mutation
// ```
// mutation {
//   localLogin(email: "teacher@school.com", password: "teacherpass") {
//     accessToken
//     user {
//       id
//       email
//       role
//     }
//   }
// }
// ```

// ### Example Response
// ```
// {
//   "data": {
//     "localLogin": {
//       "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6...",
//       "user": {
//         "id": "2",
//         "email": "teacher@school.com",
//         "role": "TEACHER"
//       }
//     }
//   }
// }
// ```


export const localLoginQuery = (payload) => {
  return `
      mutation {
        localLogin(email: "${payload.email}", password: "${payload.password}") {
          access_token
          user_id
          email
          role
          school_id
        }
      }
    `;
};
