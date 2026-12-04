// Query: Get All DeepTopics By SubTopic Id

export const getAllDeepTopicsBySubTopicIdQuery = (subTopicId) => {
  return `
        query {
          getAllDeepTopicsBySubTopicId(sub_topic_id: ${subTopicId}) {
            sub_topic_id
            deep_topic_id
            name
          }
        }
    `;
};

export const getEnrolledUsersByDeepTopicIdQuery = (deepTopicId) => {
  return `
        query {
            getEnrolledUsersByDeepTopicId(deep_topic_id: ${deepTopicId}) {
              id
              first_name
              last_name
              email
              role { name }
          }
        }
    `;
};

export const assignDeepTopicToUserQuery = (userId, deepTopicId) => {
  return `
        mutation {
           assignDeepTopicToUser(user_id: "${userId}", deep_topic_id: ${deepTopicId})
        }
    `;
};
