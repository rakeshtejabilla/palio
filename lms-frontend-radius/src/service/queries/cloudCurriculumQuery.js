export const getCloudClassesQuery = () => `
  query {
    cloudClasses {
      id: class_id
      name
      subjects {
        id: subject_id
        name
      }
    }
  }
`;

export const getCloudSubjectsQuery = (classId) => `
  query {
    cloudSubjects${classId ? `(classId: ${classId})` : ''} {
      id: subject_id
      class_id
      name
      pdf_url
      class {
        id: class_id
        name
      }
      topics {
        id: topic_id
        name
      }
    }
  }
`;

export const getCloudTopicsQuery = (subjectId) => `
  query {
    cloudTopics${subjectId ? `(subjectId: ${subjectId})` : ''} {
      id: topic_id
      subject_id
      name
      subTopics {
        id: sub_topic_id
        name
      }
    }
  }
`;

export const getCloudSubTopicsQuery = (topicId) => `
  query {
    cloudSubTopics${topicId ? `(topicId: ${topicId})` : ''} {
      id: sub_topic_id
      topic_id
      name
      deepTopics {
        id: deep_topic_id
        name
        simulation_url
      }
    }
  }
`;

export const getCloudDeepTopicsQuery = (subTopicId) => `
  query {
    cloudDeepTopics${subTopicId ? `(subTopicId: ${subTopicId})` : ''} {
      id: deep_topic_id
      sub_topic_id
      name
      simulation_url
    }
  }
`;

export const getCloudPracticeQuestionsQuery = (deepTopicId) => `
  query {
    cloudPracticeQuestions${deepTopicId ? `(deepTopicId: ${deepTopicId})` : ''} {
      id: practice_question_id
      deep_topic_id
      blooms_id
      difficulty_level
      question
      options
      answer
      solution
      label1
      label2
      label3
      label4
    }
  }
`;

export const createCloudClassMutation = (name) => `
  mutation {
    createCloudClass(input: { name: "${name}" }) {
      id: class_id
      name
    }
  }
`;

export const createCloudSubjectMutation = (class_id, name) => `
  mutation {
    createCloudSubject(input: { class_id: ${class_id}, name: "${name}" }) {
      id: subject_id
      name
      class_id
    }
  }
`;

export const createCloudTopicMutation = (subject_id, name) => `
  mutation {
    createCloudTopic(input: { subject_id: ${subject_id}, name: "${name}" }) {
      id: topic_id
      name
      subject_id
    }
  }
`;

export const createCloudSubTopicMutation = (topic_id, name) => `
  mutation {
    createCloudSubTopic(input: { topic_id: ${topic_id}, name: "${name}" }) {
      id: sub_topic_id
      name
      topic_id
    }
  }
`;

export const createCloudDeepTopicMutation = (sub_topic_id, name, simulation_url) => `
  mutation {
    createCloudDeepTopic(input: { 
      sub_topic_id: ${sub_topic_id}, 
      name: "${name}"
      ${simulation_url ? `, simulation_url: "${simulation_url}"` : ''}
    }) {
      id: deep_topic_id
      name
      simulation_url
    }
  }
`;

export const allocateSubjectsToSchoolMutation = (school_id, subject_ids) => `
  mutation {
    allocateSubjectsToSchool(input: {
      school_id: "${school_id}",
      subject_ids: [${subject_ids.join(',')}]
    }) {
      id
      school_id
      subject_id
      is_active
    }
  }
`;

export const allocateClassesToSchoolMutation = (school_id, class_ids) => `
  mutation {
    allocateClassesToSchool(
      schoolId: "${school_id}",
      classIds: [${class_ids.join(',')}]
    ) {
      id
      school_id
      class_id
      is_active
    }
  }
`;

export const removeSubjectFromSchoolMutation = (school_id, subject_id) => `
  mutation {
    removeSubjectFromSchool(schoolId: "${school_id}", subjectId: ${subject_id})
  }
`;

export const removeClassFromSchoolMutation = (school_id, class_id) => `
  mutation {
    removeClassFromSchool(schoolId: "${school_id}", classId: ${class_id})
  }
`;

export const getSchoolAllocatedClassesQuery = (schoolId) => `
  query {
    schoolAllocatedClasses(schoolId: "${schoolId}") {
      id: class_id
      name
    }
  }
`;

export const getAllSchoolClassAllocationsQuery = () => `
  query {
    allSchoolClassAllocations {
      id
      school_id
      class_id
      is_active
      allocated_at
      school {
        id
        name
      }
      class {
        id: class_id
        name
      }
    }
  }
`;

export const getSchoolAllocatedSubjectsQuery = (schoolId) => `
  query {
    schoolAllocatedSubjects(schoolId: "${schoolId}") {
      id: subject_id
      name
      class_id
      class {
        id: class_id
        name
      }
    }
  }
`;

export const getAllSchoolAllocationsQuery = () => `
  query {
    allSchoolAllocations {
      id
      school_id
      subject_id
      is_active
      allocated_at
      school {
        id
        name
      }
      subject {
        id: subject_id
        name
        class {
          id: class_id
          name
        }
      }
    }
  }
`;
