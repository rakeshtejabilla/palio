import { cloudAxiosInstance } from '../cloudMiddleware';
import axios from 'axios';
import {
  getCloudClassesQuery,
  getCloudSubjectsQuery,
  getCloudTopicsQuery,
  getCloudSubTopicsQuery,
  getCloudDeepTopicsQuery,
  getCloudPracticeQuestionsQuery,
  createCloudClassMutation,
  createCloudSubjectMutation,
  createCloudTopicMutation,
  createCloudSubTopicMutation,
  createCloudDeepTopicMutation,
  allocateSubjectsToSchoolMutation,
  allocateClassesToSchoolMutation,
  removeSubjectFromSchoolMutation,
  removeClassFromSchoolMutation,
  getSchoolAllocatedClassesQuery,
  getAllSchoolClassAllocationsQuery,
  getSchoolAllocatedSubjectsQuery,
  getAllSchoolAllocationsQuery,
} from '../../queries/cloudCurriculumQuery';

export const getCloudClassesAPI = async () => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: getCloudClassesQuery(),
  });
  return data;
};

export const getCloudSubjectsAPI = async (classId) => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: getCloudSubjectsQuery(classId),
  });
  return data;
};

export const getCloudTopicsAPI = async (subjectId) => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: getCloudTopicsQuery(subjectId),
  });
  return data;
};

export const getCloudSubTopicsAPI = async (topicId) => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: getCloudSubTopicsQuery(topicId),
  });
  return data;
};

export const getCloudDeepTopicsAPI = async (subTopicId) => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: getCloudDeepTopicsQuery(subTopicId),
  });
  return data;
};

export const getCloudPracticeQuestionsAPI = async (deepTopicId) => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: getCloudPracticeQuestionsQuery(deepTopicId),
  });
  return data;
};

export const createCloudClassAPI = async (name) => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: createCloudClassMutation(name),
  });
  return data;
};

export const createCloudSubjectAPI = async (class_id, name) => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: createCloudSubjectMutation(class_id, name),
  });
  return data;
};

export const createCloudTopicAPI = async (subject_id, name) => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: createCloudTopicMutation(subject_id, name),
  });
  return data;
};

export const createCloudSubTopicAPI = async (topic_id, name) => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: createCloudSubTopicMutation(topic_id, name),
  });
  return data;
};

export const createCloudDeepTopicAPI = async (sub_topic_id, name, simulation_url) => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: createCloudDeepTopicMutation(sub_topic_id, name, simulation_url),
  });
  return data;
};

// Excel returns numeric cells as numbers, but these fields are GraphQL Strings;
// a single number would make the server reject the whole import.
const QUESTION_TEXT_FIELDS = [
  'question', 'answer', 'solution', 'difficulty_level',
  'label1', 'label2', 'label3', 'label4',
];
const withTextFields = (question) => {
  const result = { ...question };
  QUESTION_TEXT_FIELDS.forEach((field) => {
    if (result[field] !== undefined && result[field] !== null) {
      result[field] = String(result[field]);
    }
  });
  if (Array.isArray(result.options)) {
    result.options = result.options.map((o) => (typeof o === 'number' || typeof o === 'boolean' ? String(o) : o));
  }
  return result;
};

export const bulkCreateCloudQuestionsAPI = async (questions) => {
  const mutation = `
    mutation BulkCreateQuestions($input: BulkCreateCloudPracticeQuestionsInput!) {
      bulkCreateCloudPracticeQuestions(input: $input) {
        id: practice_question_id
        question
        difficulty_level
      }
    }
  `;
  const { data } = await cloudAxiosInstance.post('/', {
    query: mutation,
    variables: {
      input: { questions: questions.map(withTextFields) },
    },
  });
  // GraphQL reports resolver/database failures with HTTP 200 + `errors`;
  // surface them so the import is not shown as successful when nothing was saved.
  if (data?.errors?.length) {
    throw new Error(data.errors.map((e) => e.message).join('; '));
  }
  return data;
};

export const allocateSubjectsToSchoolAPI = async (school_id, subject_ids) => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: allocateSubjectsToSchoolMutation(school_id, subject_ids),
  });
  return data;
};

export const allocateClassesToSchoolAPI = async (school_id, class_ids) => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: allocateClassesToSchoolMutation(school_id, class_ids),
  });
  return data;
};

export const removeSubjectFromSchoolAPI = async (school_id, subject_id) => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: removeSubjectFromSchoolMutation(school_id, subject_id),
  });
  return data;
};

export const removeClassFromSchoolAPI = async (school_id, class_id) => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: removeClassFromSchoolMutation(school_id, class_id),
  });
  return data;
};

export const getSchoolAllocatedClassesAPI = async (schoolId) => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: getSchoolAllocatedClassesQuery(schoolId),
  });
  return data;
};

export const getAllSchoolClassAllocationsAPI = async () => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: getAllSchoolClassAllocationsQuery(),
  });
  return data;
};

export const getSchoolAllocatedSubjectsAPI = async (schoolId) => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: getSchoolAllocatedSubjectsQuery(schoolId),
  });
  return data;
};

export const getAllSchoolAllocationsAPI = async () => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: getAllSchoolAllocationsQuery(),
  });
  return data;
};

export const uploadCloudSimulationAPI = async (deepTopicId, file) => {
  const token = window.localStorage.getItem('token');
  const formData = new FormData();
  formData.append('file', file);
  formData.append('deep_topic_id', deepTopicId);

  const baseUrl = import.meta.env.VITE_LLM_BACKEND_FETCH_BASE_URL || 'http://localhost:3500';
  const { data } = await axios.post(`${baseUrl}/cloud/files/upload-simulation`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
      Authorization: `Bearer ${token}`,
    },
  });
  return data;
};

/** Uploads (or replaces) a subject's study PDF */
export const uploadCloudSubjectPdfAPI = async (subjectId, file) => {
  const token = window.localStorage.getItem('token');
  const formData = new FormData();
  formData.append('file', file);
  formData.append('subject_id', String(subjectId));
  const baseUrl = import.meta.env.VITE_LLM_BACKEND_FETCH_BASE_URL || 'http://localhost:3500';
  const { data } = await axios.post(`${baseUrl}/cloud/files/upload-subject-pdf`, formData, {
    headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${token}` },
  });
  return data;
};

export const deleteCloudSubjectPdfAPI = async (subjectId) => {
  const token = window.localStorage.getItem('token');
  const baseUrl = import.meta.env.VITE_LLM_BACKEND_FETCH_BASE_URL || 'http://localhost:3500';
  const { data } = await axios.post(
    `${baseUrl}/cloud/files/delete-subject-pdf`,
    { subject_id: String(subjectId) },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return data;
};

export const deleteCloudSimulationAPI = async (deepTopicId, simulationUrl) => {
  const token = window.localStorage.getItem('token');
  const baseUrl = import.meta.env.VITE_LLM_BACKEND_FETCH_BASE_URL || 'http://localhost:3500';
  const { data } = await axios.post(
    `${baseUrl}/cloud/files/delete-simulation`,
    { deep_topic_id: String(deepTopicId), simulation_url: simulationUrl || '' },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return data;
};

export const deleteCloudClassAPI = async (id) => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: `mutation { deleteCloudClass(id: ${id}) }`,
  });
  return data;
};

export const deleteCloudSubjectAPI = async (id) => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: `mutation { deleteCloudSubject(id: ${id}) }`,
  });
  return data;
};

export const deleteCloudTopicAPI = async (id) => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: `mutation { deleteCloudTopic(id: ${id}) }`,
  });
  return data;
};

export const deleteCloudSubTopicAPI = async (id) => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: `mutation { deleteCloudSubTopic(id: ${id}) }`,
  });
  return data;
};

export const deleteCloudDeepTopicAPI = async (id) => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: `mutation { deleteCloudDeepTopic(id: ${id}) }`,
  });
  return data;
};

// Returns how many questions were deleted
export const deleteCloudPracticeQuestionsAPI = async (ids) => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: `mutation DeleteQuestions($ids: [Int!]!) { deleteCloudPracticeQuestions(ids: $ids) }`,
    variables: { ids: ids.map(Number) },
  });
  if (data?.errors?.length) throw new Error(data.errors[0].message);
  return data.data.deleteCloudPracticeQuestions;
};

export const deleteCloudPracticeQuestionAPI = async (id) => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: `mutation { deleteCloudPracticeQuestion(id: ${id}) }`,
  });
  return data;
};

export const updateCloudClassAPI = async (id, name) => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: `mutation { updateCloudClass(id: ${id}, name: "${name}") { id: class_id name } }`,
  });
  return data;
};

export const updateCloudSubjectAPI = async (id, name) => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: `mutation { updateCloudSubject(id: ${id}, name: "${name}") { id: subject_id name } }`,
  });
  return data;
};

export const updateCloudTopicAPI = async (id, name) => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: `mutation { updateCloudTopic(id: ${id}, name: "${name}") { id: topic_id name } }`,
  });
  return data;
};

export const updateCloudSubTopicAPI = async (id, name) => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: `mutation { updateCloudSubTopic(id: ${id}, name: "${name}") { id: sub_topic_id name } }`,
  });
  return data;
};

export const updateCloudDeepTopicAPI = async (id, name) => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: `mutation { updateCloudDeepTopic(id: ${id}, name: "${name}") { id: deep_topic_id name } }`,
  });
  return data;
};

export const createCloudPracticeQuestionAPI = async (input) => {
  const query = `
    mutation CreateQuestion($input: CreateCloudPracticeQuestionInput!) {
      createCloudPracticeQuestion(input: $input) {
        id: practice_question_id
        deep_topic_id
        question
        options
        answer
        difficulty_level
      }
    }
  `;
  const { data } = await cloudAxiosInstance.post('/', {
    query,
    variables: { input },
  });
  if (data?.errors?.length) {
    throw new Error(data.errors.map((e) => e.message).join('; '));
  }
  return data;
};

/** Counts and allocated schools of one subject ("View Details") */
export const getCloudSubjectDetailsAPI = async (subjectId) => {
  const token = window.localStorage.getItem('token');
  const baseUrl = import.meta.env.VITE_LLM_BACKEND_FETCH_BASE_URL || 'http://localhost:3500';
  const { data } = await axios.get(`${baseUrl}/cloud/files/subject-details`, {
    params: { subject_id: subjectId },
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};

/** Downloads one subject's curriculum, questions and files as a zip */
export const exportCloudSubjectAPI = async (subjectId, onProgress) => {
  const token = window.localStorage.getItem('token');
  const baseUrl = import.meta.env.VITE_LLM_BACKEND_FETCH_BASE_URL || 'http://localhost:3500';
  const res = await axios.get(`${baseUrl}/cloud/files/subject-export`, {
    params: { subject_id: subjectId },
    headers: { Authorization: `Bearer ${token}` },
    responseType: 'blob',
    onDownloadProgress: (e) => onProgress?.(e.loaded),
  });
  const match = /filename="?([^"]+)"?/.exec(res.headers['content-disposition'] || '');
  const fileName = match ? match[1] : `subject_${subjectId}_curriculum.zip`;
  const url = URL.createObjectURL(res.data);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return fileName;
};

/** Saves one Bulk Import / Export run in the shared history (never throws) */
export const recordBulkOperationAPI = async (input) => {
  try {
    const { data } = await cloudAxiosInstance.post('/', {
      query: `mutation ($input: RecordBulkOperationInput!) {
        recordBulkOperation(input: $input) { id }
      }`,
      variables: { input },
    });
    if (data?.errors?.length) console.error('History not saved:', data.errors);
  } catch (err) {
    console.error('History not saved:', err);
  }
};

/** Shared history, newest first, shaped for the history panels */
export const getBulkOperationLogsAPI = async (operation, limit = 50) => {
  const { data } = await cloudAxiosInstance.post('/', {
    query: `query ($operation: String, $limit: Int) {
      bulkOperationLogs(operation: $operation, limit: $limit) {
        id data_type status record_count total_count file_name file_format
        target error_message user_name created_at
      }
    }`,
    variables: { operation, limit },
  });
  if (data?.errors?.length) {
    throw new Error(data.errors.map((e) => e.message).join('; '));
  }
  return (data?.data?.bulkOperationLogs || []).map((l) => ({
    id: l.id,
    type: l.data_type,
    status: l.status,
    records:
      l.total_count != null && l.total_count !== l.record_count
        ? `${l.record_count}/${l.total_count} records`
        : `${l.record_count} records`,
    format: l.file_format,
    fileName: l.file_name,
    target: l.target,
    error: l.error_message,
    by: l.user_name,
    timestamp: new Date(l.created_at).toLocaleString(),
  }));
};
