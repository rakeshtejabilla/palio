// ## Query: Get All Subjects

export const getAllSubjectsQuery = () => {
  return `
        query {
          getAllSubjects {
            class_id
            subject_id
            name
            pdf_url
            class_name
            class {
              class_id
              name
            }
          }
        }
    `;
};

// ## Query: Get All Subjects By Class Id

export const getAllSubjectsByClassIdQuery = (topicId) => {
  return `
        query {
          getAllSubjectsByClassId(classId: ${topicId}) {
            id
            name
            code
            class_name
            class {
              class_id
              name
            }
          }
        }
    `;
};

export const getSubjectsByUserEnrolledClassesQuery = (userId) => {
  return `
        query {
          getSubjectsByUserEnrolledClasses(
            userId: "${userId}"
          ) {
            subject_id
            class_id
            name
            class_name
            class {
              class_id
              name
            }
          }
        }
    `;
};
