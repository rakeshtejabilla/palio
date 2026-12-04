// # Sample Mutations for Auth (Cloud)

// ## Cloud Login

// ### Headers
// ```
// {
//   "x-platform-secret": "platformsecret123"
// }
// ```

// ### Mutation

export const cloudLoginQuery = (payload) => {
  return `
      mutation {
        cloudLogin(email: "${payload.email}", password: "${payload.password}") {
          access_token
          user_id
          email
          role
        }
      }
    `;
};

// ### Example Response

// ```
// {
//   "data": {
//     "cloudLogin": {
//       "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6...",
//       "user": {
//         "id": "1",
//         "email": "admin@platform.com",
//         "role": "SUPER_ADMIN"
//       }
//     }
//   }
// }
// ```
