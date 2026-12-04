export const getAllUsersQuery = (role) => {
  return `
      query{
            findAllUsers(role: ${role.toUpperCase()}){
                email_id,
                user_id,
                last_name,
                first_name,
                phone_number,
                is_active,
                courses{
                  course_id
                }
                role{
                    role_name,
                    permission,
                    role_id
                }
            }
        }
    `;
};

export const createUserQuery = (payload) => {
  return `mutation{
  createUser(
  course_ids: [${payload.course_ids}]
  createUserDto:{
    email_id:"${payload.email_id}",
    phone_number:"${payload.phone_number}",
    first_name:"${payload.first_name}",
    last_name:"${payload.last_name}",
    role:${payload.role},
    password:"${payload.password}",
    profile_pic:"${payload.profile_pic}",
    is_active:${payload.is_active},
  }){
    userData{
      user_id
    }
  }
}`;
};

export const removeUserQuery = (payload) => {
  return `mutation{
            removeUser(user_id: "${payload}")
        }`;
};

export const softDeleteUserQuery = (payload) => {
  return `mutation{
    softDeleteUser(user_id: "${payload}")
  }`;
};

export const updateUserQuery = (payload) => {
  // if (payload.courseIds === "") {
  //   return `mutation{
  //     updateUser(user_id:"${payload.userId}"
  //       updateUserDto:{
  //         email_id:"${payload.email}",
  //         role: ${payload.role},
  //         phone_number:"${payload.phoneNumber}",
  //         first_name:"${payload.firstName}",
  //         last_name:"${payload.lastName}",
  //     })
  //   }`;
  // } 
  // else {
    return `mutation{
      updateUser(user_id:"${payload.userId}"
        updateUserDto:{
          email_id:"${payload.email}",
          role: "${payload.role}",
          phone_number:"${payload.phoneNumber || ""}",
          first_name:"${payload.firstName}",
          last_name:"${payload.lastName}",
      })
    }`;
  // }
};

export const updateUserAssignCourseQuery = (payload) => {
    return `mutation{
      updateUser(user_id:"${payload.userId}"
      course_ids: ${payload.courseIds}
        updateUserDto:{
          email_id:"${payload.email}",
          role: ${payload.role},
          phone_number:"${payload.phoneNumber}",
          first_name:"${payload.firstName}",
          last_name:"${payload.lastName}",
      })
    }`;
};

export const updateUserActiveQuery = (userId) => {
  return `mutation {
    updateUser(
    user_id: "${userId}"
    updateUserDto: { is_active: true }
  )
  }`;
};

export const updateUserInactiveQuery = (userId) => {
  return `mutation {
    updateUser(
    user_id: "${userId}"
    updateUserDto: { is_active: false }
  )
  }`;
};

export const updateUserPasswordQuery = (payload) => {
  return `mutation{
    updateUser(user_id:"${payload.userId}"
      updateUserDto:{
      password: "${payload.confirmPassword}"
    })
  }`;
};
