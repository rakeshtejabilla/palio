// ## Query: Get All Subjects

export const getAllTopicsQuery = () => {
  return `
        query {
          getAllTopics {
            id
            name
            subjectId
          }
        }
    `;
};

// ## Query: Get All Subjects By Class Id

export const getAllTopicsBySubjectIdQuery = (subjectId) => {
  return `
        query {
          getAllTopicsBySubjectId(subject_id: ${subjectId}) {
            subject_id
            topic_id
            name
          }
        }
    `;
};

export const getEnrolledUsersBySubjectIdQuery = (subjectId) => {
  return `
        query {
             getEnrolledUsersBySubjectId(subject_id: ${subjectId}) {
               id
               email
               first_name
               last_name
               role{
                  name
                }
             }
           }
    `;
};

export const getEnrolledUsersByTopicIdQuery = (topicId) => {
  return `
        query{
          getEnrolledUsersByTopicId(topic_id: ${topicId}){
            id
            email
            first_name
            last_name
            role{
              name
            }
          }
        }
    `;
};

export const assignTopicToUserQuery = (userId, topicId) => {
  return `
    mutation {
      assignTopicToUser(data: { user_id: "${userId}", topic_id: ${topicId} })
    }
  `;
};

export const assignTopicToBatchQuery = (batchId, topicId, academicYear) => {
  return `
    mutation {
      assignTopicToBatch(data: { 
        batch_id: "${batchId}", 
        topic_id: ${topicId}, 
        academic_year: "${academicYear}" 
      })
    }
  `;
};
