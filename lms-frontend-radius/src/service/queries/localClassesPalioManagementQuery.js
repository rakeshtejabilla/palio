//  Query: Get All Classes

export const getAllClassesQuery = () => {
  return `
        query {
          getAllClasses {
            name
            class_id
          }
        }
    `;
};

// Query: Get User Enrollments

export const getUserEnrollmentsQuery = (userId) => {
  return `
        query {
            getUserEnrollments(userId: ${userId}) {
                classId
                userId
                enrollmentDate
          }
        }
    `;
};

export const getEnrolledUsersByClassIdQuery = (classId) => {
  return `
        query {
             getEnrolledUsersByClassId(class_id: ${classId}) {
               id
               first_name
               last_name
               email
               role { name }
             }
           }
    `;
};

// Mutation: Assign Class to User

export const assignClassToUserQuery = (userId, classId) => {
  return `
        mutation {
          assignClassesToUser(
            data: { user_id: "${userId}", class_ids: [${classId}] }
          )
            {
            success
            failures {
              class_id
              error
            }
        }
    `;
};

export const assignSubjectToUserQuery = (userId, subjectId) => {
  return `
    mutation {
      assignSubjectToUser(data: { user_id: "${userId}", subject_id: ${subjectId} })
    }
  `;
};

export const assignSubjectToTeacherQuery = (userId, subjectIds) => {
  // Convert array to GraphQL list format
  const subjectIdsString = Array.isArray(subjectIds) 
    ? `[${subjectIds.join(', ')}]` 
    : `[${subjectIds}]`;
  
  return `  
      mutation {
      assignSubjectToTeacher(
        data: { user_id: "${userId}", subject_ids: ${subjectIdsString} }
      )
    }      
  `;
};

export const assignSubjectToBatchQuery = (batchId, subjectId, academicYear, assignAllContents = false) => {
  return `
    mutation {
      assignSubjectToBatch(data: { batch_id: "${batchId}", subject_id: ${subjectId}, academic_year: "${academicYear}", assignAllContents: ${assignAllContents} })
    }    
  `;
}

export const assignTopicToUserQuery = (userId, topicId) => {
  return `
    mutation {
      assignTopicToUser(assignTopicToUserInput: {
        userId: ${userId},
        topicId: ${topicId}
      })
    }    
  `;
};

export const assignSubTopicToUserQuery = (userId, subTopicId) => {
  return `
    mutation {
      assignSubTopicToUser(assignSubTopicToUserInput: {
        userId: ${userId},
        subTopicId: ${subTopicId}
      })
    }
  `;
};

export const assignDeepTopicToUserQuery = (userId, deepTopicId) => {
  return `
    mutation {
      assignDeepTopicToUser(assignDeepTopicToUserInput: {
        userId: ${userId},
        deepTopicId: ${deepTopicId}
      })
    }
  `;
};

export const assignTopicSubTopicDeepTopicToUserQuery = (
  userId,
  classId,
  subjectId
) => {
  return `
    mutation {
      assignTopicSubTopicDeepTopicToUser(
        data: {
          user_id: "${userId}"
          class_id: ${classId}
          subject_id: ${subjectId}
        }
      )
    }
  `;
};

export const unAssignClassToUserQuery = (userId, classId) => {
  return `
       mutation {
          unAssignClassToUser(data: { user_id: "${userId}", class_id: ${classId} })
        }
    `;
}

export const unAssignClassToBatchQuery = (batchId, classId, academicYear) => {
  return `
       mutation {
        unAssignClassToBatch(
          data: { batch_id: "${batchId}", class_id: ${classId}, academic_year: "${academicYear}" }
        )
      }
    `;
}

export const unAssignSubjectToUserQuery = (userId, subjectId) => {
  return `
       mutation {
          unAssignSubjectToUser(data: { user_id: "${userId}", subject_id: ${subjectId} })
        }
    `;
}

export const unAssignSubjectToBatchQuery = (batchId, subjectId, academicYear) => {
  return `
       mutation {
          unAssignSubjectToBatch(data: { batch_id: "${batchId}", subject_id: ${subjectId}, academic_year: "${academicYear}" })
        }
    `;
}

export const unAssignTopicToUserQuery = (userId, topicId) => {
  return `
       mutation {
          unAssignTopicToUser(data: { user_id: "${userId}", topic_id: ${topicId} })
        }
    `;
}

export const unAssignTopicToBatchQuery = (batchId, topicId, academicYear) => {
  return `
       mutation {
          unAssignTopicToBatch(data: { batch_id: "${batchId}", topic_id: ${topicId}, academic_year: "${academicYear}" })
        }
    `;
}

export const unAssignSubTopicToUserQuery = (userId, subTopicId) => {
  return `
       mutation {
          unAssignSubTopicToUser(data: { user_id: "${userId}", sub_topic_id: ${subTopicId} })
        }
    `;
}

export const unAssignSubTopicToBatchQuery = (batchId, subTopicId, academicYear) => {
  return `
       mutation {
          unAssignSubTopicToBatch(data: { batch_id: "${batchId}", sub_topic_id: ${subTopicId}, academic_year: "${academicYear}" })
        }
    `;
}

export const unAssignDeepTopicToUserQuery = (userId, deepTopicId) => {
  return `
       mutation {
          unAssignDeepTopicToUser(data: { user_id: "${userId}", deep_topic_id: ${deepTopicId} })
        }
    `;
}

export const unAssignDeepTopicToBatchQuery = (batchId, deepTopicId, academicYear) => {
  return `
       mutation {
          unAssignDeepTopicToBatch(data: { batch_id: "${batchId}", deep_topic_id: ${deepTopicId}, academic_year: "${academicYear}" })
        }
    `;
}

// // Mutation: Assign Subject to User

// export const assignSubjectToUserQuery = () => {
//   return `
//         mutation {
//             assignSubjectToUser(assignSubjectToUserInput: {
//                 userId: 1,
//                 subjectId: 3
//             })
//         }
//     `;
// };

// // Mutation: Assign Subject to Teacher

// export const assignSubjectToTeacherQuery = () => {
//   return `
//         mutation {
//             assignSubjectToTeacher(assignSubjectToTeacherInput: {
//                 teacherId: 2,
//                 subjectId: 3
//             })
//         }
//     `;
// };

// // Mutation: Assign Topic to User

// export const assignTopicToUserQuery = () => {
//   return `
//         mutation {
//             assignTopicToUser(assignTopicToUserInput: {
//                 userId: 1,
//                 topicId: 4
//             })
//         }
//     `;
// };

// // Mutation: Assign SubTopic to User

// export const assignSubTopicToUserQuery = () => {
//   return `
//         mutation {
//             assignSubTopicToUser(assignSubTopicToUserInput: {
//                 userId: 1,
//                 subTopicId: 5
//             })
//         }
//     `;
// };

// // Mutation: Assign DeepTopic to User

// export const assignDeepTopicToUserQuery = () => {
//   return `
//         mutation {
//           assignDeepTopicToUser(assignDeepTopicToUserInput: {
//             userId: 1,
//             deepTopicId: 6
//           })
//         }
//     `;
// };

// // Mutation: Assign Topic, SubTopic, DeepTopic to User

// export const assignTopicSubTopicDeepTopicToUserQuery = () => {
//   return `
//         mutation {
//           assignTopicSubTopicDeepTopicToUser(assignTopicSubTopicDeepTopicToUserInput: {
//             userId: 1,
//             topicId: 4,
//             subTopicId: 5,
//             deepTopicId: 6
//           })
//         }
//     `;
// };

//
//
//

// export const getAllSubjectsQuery = () => {
//   return `
//         query {
//             getAllSubjects {
//                 class_id
//                 subject_id
//                 name
//             }
//         }
//     `;
// };

// export const getAllTopicsQuery = () => {
//   return `
//         query{
//             getAllTopics{
//                 topic_id
//                 subject_id
//                 name
//             }
//         }
//     `;
// };

// export const getAllSubjectTopicsQuery = (subject_id) => {
//   return `
//         query {
//             getAllSubjectTopics(subject_id: ${subject_id}) {
//                 subject_id
//                 topic_id
//                 name
//             }
//         }
//     `;
// };

// export const getAllSubTopicsQuery = () => {
//   return `
//         query {
//             getAllSubTopics {
//                 topic_id
//                 sub_topic_id
//                 name
//             }
//         }
//     `;
// };

// export const getAllTopicSubTopicsQuery = (topic_id) => {
//   return `
//         query{
//             getAllTopicSubTopics(topic_id:${topic_id}){
//                 topic_id
//                 sub_topic_id
//                 name
//             }
//         }
//     `;
// };

// export const getAllDeepTopicsQuery = () => {
//   return `
//         query {
//             getAllDeepTopics{
//                 sub_topic_id
//                 deep_topic_id
//                 name
//             }
//         }
//     `;
// };

// export const getAllSubTopicDeepTopicsQuery = (sub_topic_id) => {
//   return `
//         query {
//             getAllSubtopicDeepTopics(sub_topic_id: ${sub_topic_id}) {
//                 sub_topic_id
//                 deep_topic_id
//                 name
//             }
//         }
//     `;
// };

// export const assignClassToUserQuery = (user_id, clas_id) => {
//   return `
//         mutation {
//             assignClassSubjectTopicSubtopicDeeperTopicToUser(
//                 data: { user_id: "${user_id}", class_id: ${clas_id} }
//             )
//         }
//     `;
// };

// //////////////////////////         Teachers Query      //////////////////////////////////////

// export const getTeacherAssignedSubjectsQuery = () => {
//   return `
//         query{
//             getassignClassToUser{
//                 subject{
//                     subject_id
//                     name
//                 }
//             }
//         }
//     `;
// };

// //////////////////////////         Students Query      //////////////////////////////////////

// export const getAllClassSubjectsQuery = (class_id) => {
//   return `
//         query {
//             getAllClassSubjects(class_id: ${class_id}) {
//                 class_id
//                 subject_id
//                 name
//             }
//         }
//     `;
// };

// export const getStdAssignedClassQuery = () => {
//   return `
//         query{
//             getassignClassToUser{
//                 class{
//                     class_id
//                     name
//                 }
//             }
//         }
//     `;
// };

// //////////////////////////         Batch Query      //////////////////////////////////////

// export const createBatchQuery = (batch_name, class_id, academic_year) => {
//   const Name = JSON.stringify(batch_name);
//   return `
//          mutation {
//   createBatch(data: { name:  ${Name}, class_id: ${class_id}, academic_year: ${academic_year} }) {
//     batch_id
//     name
//     academic_year
//     class{
//       class_id
//       name
//     }
//   }
// }
// `;
// };

// export const getAllBatchestoAdminQuery = () => {
//   return `
//     query{
//   getAllBatches{
//     batch_id
//     name
//     academic_year
//     class{
//       class_id
//       name
//     }
//   }
// }`;
// };
