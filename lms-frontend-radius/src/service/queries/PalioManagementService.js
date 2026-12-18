export const getAllClassesQuery = () => {
  return `
        query {
            getAllClasses {
                class_id
                name
            }
        }
    `;
};

export const getAllSubjectsQuery = () => {
  return `
        query {
            getAllSubjects {
                class_id
                subject_id
                name
            }
        }
    `;
};

export const getAllTopicsQuery = () => {
  return `
        query{
            getAllTopics{
                topic_id
                subject_id
                name
            }
        }
    `;
};

export const getAllSubjectTopicsQuery = (subject_id) => {
  return `
        query {
            getAllSubjectTopics(subject_id: ${subject_id}) {
                subject_id
                topic_id
                name
            }
        }
    `;
};

export const getAllSubTopicsQuery = () => {
  return `
        query {
            getAllSubTopics {
                topic_id
                sub_topic_id
                name
            }
        }
    `;
};

export const getAllTopicSubTopicsQuery = (topic_id) => {
  return `
        query{
            getAllTopicSubTopics(topic_id:${topic_id}){
                topic_id
                sub_topic_id
                name
            }
        }  
    `;
};

export const getAllDeepTopicsQuery = () => {
  return `
        query {
            getAllDeepTopics{
                sub_topic_id
                deep_topic_id
                name
            }
        }
    `;
};

export const getAllSubTopicDeepTopicsQuery = (sub_topic_id) => {
  return `
        query {
            getAllSubtopicDeepTopics(sub_topic_id: ${sub_topic_id}) {
                sub_topic_id
                deep_topic_id
                name
            }
        }
    `;
};

export const assignClassToUserQuery = (user_id, clas_id) => {
  return `
        mutation {
            assignClassSubjectTopicSubtopicDeeperTopicToUser(
                data: { user_id: "${user_id}", class_id: ${clas_id} }
            )
        }
    `;
};

//////////////////////////         Teachers Query      //////////////////////////////////////

export const getTeacherAssignedSubjectsQuery = () => {
  return `
        query{
            getassignClassToUser{
                subject{
                    subject_id
                    name
                }
            }
        }
    `;
};

//////////////////////////         Students Query      //////////////////////////////////////

export const getAllClassSubjectsQuery = (class_id) => {
  return `
        query {
            getAllClassSubjects(class_id: ${class_id}) {
                class_id
                subject_id
                name
            }
        }
    `;
};

export const getStdAssignedClassQuery = () => {
  return `
        query{
            getassignClassToUser{
                class{
                    class_id
                    name
                }
            }
        }
    `;
};

//////////////////////////         Batch Query      //////////////////////////////////////

export const createBatchQuery = (batch_name) => {
  return `
         mutation {
  createBatch(name: ${JSON.stringify(batch_name)}) {
    id
    name
    created_at
  }
}
`;
};


export const updateBatchQuery = (id, name) => `
  mutation {
    updateBatch(id: ${JSON.stringify(id)}, name: ${JSON.stringify(name)}) { id name }
  }
`;

export const promoteBatchQuery = (input) => `
  mutation {
    promoteBatch(input: {
      from_batch_id: ${JSON.stringify(input.from_batch_id)}
      from_academic_year: ${JSON.stringify(input.from_academic_year)}
      ${input.to_batch_id ? `to_batch_id: ${JSON.stringify(input.to_batch_id)}` : `to_batch_name: ${JSON.stringify(input.to_batch_name)}`}
      to_academic_year: ${JSON.stringify(input.to_academic_year)}
      ${input.class_id ? `class_id: ${Number(input.class_id)}` : ""}
      ${input.user_ids?.length ? `user_ids: ${JSON.stringify(input.user_ids)}` : ""}
      end_old_classes: ${input.end_old_classes ? "true" : "false"}
    }) { batch_id batch_name moved already_there content_copied left_behind }
  }
`;

export const deleteBatchQuery = (id) => `
  mutation {
    deleteBatch(id: ${JSON.stringify(id)})
  }
`;

export const  getAllBatchestoAdminQuery = () =>{
    return`
    query{
  getBatches{
    id
    name
    created_at
  }
}`;
}

// Get academic years for a specific batch
export const getBatchAcademicYearsQuery = (batchId) => {
  return `
    query {
      getBatchAcademicYears(batchId: "${batchId}")
    }
  `;
};

// Get batch users with optional academic year filtering
export const getBatchUsersQuery = (batchId, academicYears = null) => {
  const academicYearsFilter = academicYears && academicYears.length > 0 
    ? `academicYears: ${JSON.stringify(academicYears)}` 
    : '';
  
  return `
    query {
      getBatchUsers(batchId: "${batchId}"${academicYearsFilter ? `, ${academicYearsFilter}` : ''}) {
        userId
        email
        loginId
        role
        firstName
        lastName
        enrollmentId
        academicYear
        enrolledAt
        completedAt
        status
        syncStatus
        batchId
        batchName
      }
    }
  `;
};


export const getBatchesEnrolledForClassQuery = (classId) => {
  return `
    query {
      getBatchesEnrolledForClass(classId: ${classId}) {
        batchId
        batchName
        academicYear
      }
    }
  `;
};

export const getBatchesEnrolledForSubjectQuery = (subjectId) => {
  return `
    query {
      getBatchesEnrolledForSubject(subjectId: ${subjectId}) {
        batchId
        batchName
        academicYear
      }
    }
  `;
};

export const getBatchesEnrolledForTopicQuery = (topicId) => {
  return `
    query {
      getBatchesEnrolledForTopic(topicId: ${topicId}) {
        batchId
        batchName
        academicYear
      }
    }
  `;
};

export const getBatchesEnrolledForSubTopicQuery = (subTopicId) => {
  return `
    query {
      getBatchesEnrolledForSubTopic(subTopicId: ${subTopicId}) {
        batchId
        batchName
        academicYear
      }
    }
  `;
};

export const getBatchesEnrolledForDeepTopicQuery = (deepTopicId) => {
  return `
    query {
      getBatchesEnrolledForDeepTopic(deepTopicId: ${deepTopicId}) {
        batchId
        batchName
        academicYear
      }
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

export const assignSubTopicToBatchQuery = (batchId, subTopicId, academicYear) => {
  return `
    mutation {
      assignSubTopicToBatch(data: { 
        batch_id: "${batchId}", 
        sub_topic_id: ${subTopicId}, 
        academic_year: "${academicYear}" 
      })
    }
  `;
};

export const assignDeepTopicToBatchQuery = (batchId, deepTopicId, academicYear) => {
  return `
    mutation {
      assignDeepTopicToBatch(data: { 
        batch_id: "${batchId}", 
        deep_topic_id: ${deepTopicId}, 
        academic_year: "${academicYear}" 
      })
    }
  `;
};

export const getAllAcademicYearsQuery = (batchIds) => {
  return `
      query {
        getAllAcademicYears(batchIds: [${batchIds.map((id) => `"${id}"`).join(", ")}]) {
          batch_id
          batch_name
          academic_year
        }
      }
    `;
};