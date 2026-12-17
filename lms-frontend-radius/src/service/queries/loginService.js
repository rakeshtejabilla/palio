export const sendOtp = (phoneNumber) => {
  return `
        mutation{
            sendOtp(phone_number: "${phoneNumber}")
            {
            message,
            code,
            }
        }
    `;
};

export const resendOtp = (phoneNumber) => {
  return `
    mutation{
        resendOtp(phone_number: "${phoneNumber}"){
            message,
                code,
                userData{
                phone_number,
                    name,
          },
            access_token,
        }
    }`;
};

export const verifyOtp = (otp, phoneNumber) => {
  return `
    query{
        verifyOtp(otp: ${otp}, phone_number: "${phoneNumber}"){
            message,
            code,
            studentData {
                student_id
                name
                phone_number
                course_id
              }
            access_token,
        }
    }`;
};

export const createStudent = (phone_number, name) => {
  return `
    mutation{
        createStudent(phone_number:"${phone_number}",name:"${name}"){
            studentData {
                student_id
                name
                phone_number
                course_id
            }
          access_token
        }
    }`;
};

export const createStudentQuery = (payload) => {
  return `mutation {
      createStudent(
        createUserDto: {
          email_id: "${payload.email}",
          phone_number: "${payload.phone}",
          is_active: ${payload.status},
          password: "${payload.password}",
          last_name: "${payload.lastName}",
          first_name: "${payload.firstName}",
          role: ${payload.userRole}
        }
      ) {
        userData {
          first_name,
          last_name,
          user_id,
          is_active,
          phone_number
          role{
           role_name
          }
        }
        access_token
      }
    }
    `;
};

export const forgotPasswordQuery = (payload) => {
  return `mutation{
  sendVerificationEmail(emailInputData:{
    email_name: "Forgot Password",
    to: "${payload}"
  })
}
  `;
};

export const verifyAccountQuery = (payload) => {
  return `
  mutation{
  verifyAccount(token: "${payload}")
}
  `;
};

export const resetPasswordQuery = (payload) => {
  return `mutation {
  updateUserPassword(token: "${payload.token}", password: "${payload.password}") {
    user_id
  }
}
  `;
};

export const getMyAccountQuery = () => `
  query {
    getMyAccount {
      email
      first_name
      last_name
      phone_number
    }
  }
`;

export const updateMyAccountQuery = () => `
  mutation UpdateMyAccount($input: UpdateMyAccountInput!) {
    updateMyAccount(input: $input) {
      access_token
    }
  }
`;

export const loginUserQuery = (payload) => {
  return `query{
    userLogin(email_id: "${payload.email}", password: "${payload.password}"){
        userData{
          first_name,
          last_name,
          user_id,
          is_active,
          phone_number
          role{
           role_name
          }
        }
        access_token
    }
  }`;
};
