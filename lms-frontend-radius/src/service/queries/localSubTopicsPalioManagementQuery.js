//  Query: Get All SubTopics By Topic ID

export const getAllSubTopicsByTopicIDQuery = (topicId) => {
  return `
        query {
          getAllSubTopicsByTopicID(topic_id: ${topicId}) {
            topic_id
            sub_topic_id
            name
          }
        }
    `;
};

export const getEnrolledUsersBySubTopicIdQuery = (subTopicId) => {
  return `
        query {
          getEnrolledUsersBySubTopicId(sub_topic_id: ${subTopicId}) {
            id
            first_name
            last_name
            email
            role {
              name
            }
          }
        }
    `;
};

export const assignSubTopicToUserQuery = (userId, subTopicId) => {
  return `
        mutation {
             assignSubTopicToUser(data: { user_id: "${userId}", sub_topic_id: ${subTopicId} })
           }
    `;
};
