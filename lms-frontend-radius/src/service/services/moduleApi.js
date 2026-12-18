import axios from "axios";
import { resolvePostApi, axiosInstance } from "../middleware";
import {
  getAllCourse,
  getAllCourseWithPublishStatus,
  getCourse,
  createCourseQuery,
  getAllCourseInfoQuery,
  updateCourseQuery,
  getCourseWithUserId,
  getAllUnsubscribedCourseInfoQuery,
  getAllUnscribedCoursesCourse,
  getCoursesQuery,
  createQuizQuery,
  getQuizQuery,
  quizAttemptQuery,
  updateQuizAttemptQuery,
  getQuizScoreQuery,
  getTotalQuizScoreQuery,
  getAssignmentStudentsListQuery,
  getStudentsEnrolledQuery,
  deleteAssignmentQuery,
  deleteQuizQuery,
  getParticipantsPerCourseQuery,
  getCourseEngagementDurationQuery,
  getCourseCompletionRateQuery,
  getActiveUsersWekklyQuery,
  getActiveUsersMonthlyQuery,
  getAllStudentsEnrolledQuery,
  updateQuizQuery,
  getUserPracticeModuleQuery,
  UserPracticeModule,
} from "../queries/module";

const baseUrl = import.meta.env;

export const getAllCourseApi = async (is_published) => {
  try {
    const user_id = window.localStorage.getItem("studentId");
    if (user_id) {
      if (is_published !== undefined) {
        const { data } = await axiosInstance.post("/", {
          query: getAllCourseWithPublishStatus(is_published),
        });
        return data;
      }
      const { data } = await axiosInstance.post("/", {
        query: getAllUnscribedCoursesCourse(user_id),
      });
      return data;
    } else {
      if (is_published !== undefined) {
        const { data } = await axiosInstance.post("/", {
          query: getAllCourseWithPublishStatus(is_published),
        });
        return data;
      }
      const { data } = await axiosInstance.post("/", {
        // query: getAllCourse(),
        query: getAllCourseWithPublishStatus(true),
      });
      return data;
    }
  } catch (e) {
    throw e;
  }
};

export const getAllSubscribedCoursesApi = async () => {
  try {
    const token = window.localStorage.getItem("token");

    if (token) {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const { data } = await axiosInstance.post(
        "/",
        {
          query: getAllUnsubscribedCourseInfoQuery(),
        },
        config
      );
      return data;
    }
    return [];
  } catch (e) {
    throw e;
  }
};

export const getAllCourseInfoApi = async () => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: getAllCourseInfoQuery(),
    });
    return data;
  } catch (e) {
    throw e;
  }
};
getCourse;

export const getCourseApi = async (courseId) => {
  try {
    const user_id = window.localStorage.getItem("studentId");
    let data = null;
    if (user_id) {
      data = (
        await axiosInstance.post("/", {
          query: getCourseWithUserId(courseId, user_id),
        })
      ).data;
    } else {
      data = (
        await axiosInstance.post("/", {
          query: getCourse(courseId),
        })
      ).data;
    }

    return data;
  } catch (e) {
    throw e;
  }
};

export const createCourseRestAPI = async (data) => {
  try {
    const formData = new FormData();

    let accessToken = window.localStorage.getItem("token");

    formData.append("file", data.file);

    const courseInputData = {
      is_published: data.is_published,
      course_title: data.course_title,
      course_description: data.course_description,
      course_content: data.course_content,
      course_discount_price: data.course_discount_price,
      course_price: data.course_price,
      course_discount_price: data.course_discount_price,
      skill_level: data.skill_level,
      suggested_courses: data.suggested_courses,
      what_you_will_learn: data.what_you_will_learn,
      topic: data.topic,
    };

    formData.append("courseInputData", JSON.stringify(courseInputData));
    const response = await axiosInstance.post(
      `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/course/create`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return response.data;
  } catch (e) {
    throw e;
  }
};

export const updateCourseRestApi = async (courseId, data) => {
  // console.log(courseId, "data");
  try {
    const formData = new FormData();

    let accessToken = window.localStorage.getItem("token");

    formData.append("file", data.file);

    const courseInputData = {
      course_id: courseId,
      is_published: data.is_published,
      course_title: data.course_title,
      course_description: data.course_description,
      course_content: data.course_content,
      course_discount_price: data.course_discount_price,
      course_price: data.course_price,
      skill_level: data.skill_level,
      suggested_courses: data.suggested_courses,
      what_you_will_learn: data.what_you_will_learn,
    };

    formData.append("courseInputData", JSON.stringify(courseInputData));
    const response = await axiosInstance.put(
      `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/course/update`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return response.data;
  } catch (e) {
    throw e;
  }
};

export const adminLiveSessionApi = async (subTopicId) => {
  try {
    let accessToken = window.localStorage.getItem("token");

    const response = await axiosInstance.get(
      `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/sub-topic/adminJoinMeeting/${subTopicId}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const studentLiveSessionApi = async (subTopicId) => {
  try {
    let accessToken = window.localStorage.getItem("token");

    const response = await axiosInstance.get(
      `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/sub-topic/studentJoinMeeting/${subTopicId}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const publishCourseRestApi = async (data) => {
  try {
    const formData = new FormData();

    let accessToken = window.localStorage.getItem("token");

    formData.append("file", data.file);

    const courseInputData = {
      course_id: data.courseId,
      is_published: data.is_published,
    };

    formData.append("courseInputData", JSON.stringify(courseInputData));
    const response = await axiosInstance.put(
      `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/course/update`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return response.data;
  } catch (e) {
    throw e;
  }
};

export const createTopicData = async (data, courseId) => {
  try {
    let accessToken = window.localStorage.getItem("token");

    const formData = new FormData();

    let response;
    let topicInputData;

    if (data.title !== "" && courseId) {
      topicInputData = {
        topic_title: data.title,
        topic_description: data.description,
        course_id: courseId,
        topic_duration: 0,
        order: data.order || 1,
      };

      formData.append("topicInputData", JSON.stringify(topicInputData));

      response = await axiosInstance.post(
        `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/topic/create`,
        formData,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
    }
    return response.data;
    // console.log(data, courseId);
  } catch (error) {
    throw error;
  }
};

export const createSubTopicData = async (data) => {
  try {
    const formData = new FormData();

    formData.append("file", data.file);

    let accessToken = window.localStorage.getItem("token");
    let subTopicInputData;
    let response;

    if (
      data.topic_id ||
      (data?.data?.topic_id !== 1 && data?.data?.type === "live-class")
    ) {
      if (
        data.topic_id ||
        (data?.data?.topic_id !== 1 && data?.data?.type === "live-class")
      ) {
        if (data?.data?.type === "live-class") {
          subTopicInputData = {
            type: data.data.type,
            sub_topic_title: data.data.sub_topic_title,
            course_id: data.course_id,
            sub_topic_description: "",
            sub_topic_url: data.data.sub_topic_url,
            topic_id: data.data.topic_id,
            start_date: data.data.start_date,
            end_date: data.data.end_date,
            order: data.data.order || 0,
          };
        } else {
          subTopicInputData = {
            sub_topic_title: data.subTopic[0].sub_topic_title,
            sub_topic_description: data.subTopic[0].sub_topic_description,
            sub_topic_file: data.subTopic[0].sub_topic_file,
            // topic_title: data.topic_title,
            time: data.subTopic[0].time,
            sub_topic_url: data.subTopic[0].sub_topic_url,
            order: data.subTopic[0].order || 1,
            course_id: data.course_id,
            topic_id: data.topic_id,
            sub_topic_file_type: data.subTopic[0].sub_topic_file_type,
          };
        }
        if (data?.data?.create_check === true) {
          delete subTopicInputData.sub_topic_url;
        }

        formData.append("subTopicInputData", JSON.stringify(subTopicInputData));

        response = await axiosInstance.post(
          `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/sub-topic/create`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );
      } else {
        if (data?.data?.type === "live-class") {
          // {"topic_description":"Topic description","course_id":"bd35d45d-c90e-4b41-9c48-122a213fd040",
          // "topic_title":"Topic Title 3","topic_duration":10,
          // "subTopic":[{"sub_topic_title":"Image 1","sub_topic_description":"",
          // "course_id":"bd35d45d-c90e-4b41-9c48-122a213fd040",
          // "order":1,"sub_topic_url":"",
          // "sub_topic_file_type":"image/jpeg"}]}
          subTopicInputData = {
            course_id: data.course_id,
            topic_description: data.data.topic_description,
            topic_title: data.data.topic_title,
            topic_duration: 10,
            subTopic: [
              {
                type: data.data.type,
                sub_topic_title: data.data.sub_topic_title,
                course_id: data.course_id,
                sub_topic_description: "",
                sub_topic_url: data.data.sub_topic_url,
                start_date: data.data.start_date,
                end_date: data.data.end_date,
                order: 1,
              },
            ],
          };
        } else {
          subTopicInputData = {
            topic_description: data.topic_description,
            course_id: data.course_id,
            topic_title: data.topic_title,
            topic_duration: data.topic_duration,
            subTopic: [
              {
                sub_topic_title: data.subTopic[0].sub_topic_title,
                sub_topic_description: data.subTopic[0].sub_topic_description,
                course_id: data.course_id,
                order: data.subTopic[0].order,
                sub_topic_url: data.subTopic[0].sub_topic_url,
                sub_topic_file_type: data.subTopic[0].sub_topic_file_type,
                time: data.subTopic[0].time,
              },
            ],
          };
        }

        if (data?.data?.create_check === true) {
          delete subTopicInputData?.subTopic[0]?.sub_topic_url;
        }

        formData.append("topicInputData", JSON.stringify(subTopicInputData));
        response = await axiosInstance.post(
          `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/topic/create`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );
      }
    }
    return response.data;
  } catch (e) {
    throw e;
  }
};

export const createAssignmentData = async (data) => {
  try {
    const formData = new FormData();

    let accessToken = window.localStorage.getItem("token");

    formData.append("file", data.assignment_file);

    let assignmentInputData;
    let response;
    if (data.topic_id) {
      assignmentInputData = {
        assignment_title: data.assignment_title,
        start_date: data.start_date,
        end_date: data.end_date,
        assignment_weightage: data.assignment_weightage,
        submission_type: data.submission_type,
        topic_id: data.topic_id,
        is_published: data.is_published,
      };

      formData.append(
        "assignmentInputData",
        JSON.stringify(assignmentInputData)
      );

      response = await axiosInstance.post(
        `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/assignment/create`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
    }
    return response.data;
  } catch (e) {
    throw e;
  }
};

export const updateAssignmentData = async (data) => {
  try {
    const formData = new FormData();

    let accessToken = window.localStorage.getItem("token");
    {
      !!data.assignment_file && formData.append("file", data.assignment_file);
    }

    let assignmentInputData;
    let response;
    if (data.topic_id) {
      assignmentInputData = {
        assignment_id: data.assignment_id,
        assignment_title: data.assignment_title,
        start_date: data.start_date,
        end_date: data.end_date,
        assignment_weightage: data.assignment_weightage,
        submission_type: data.submission_type,
        topic_id: data.topic_id,
        is_published: data.is_published,
      };

      formData.append(
        "assignmentInputData",
        JSON.stringify(assignmentInputData)
      );

      response = await axiosInstance.put(
        `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/assignment/update?assignment_id=${data.assignment_id}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
    }
    return response.data;
  } catch (e) {
    throw e;
  }
};

export const createAssignmentSubmission = async (data) => {
  try {
    const formData = new FormData();

    formData.append("file", data.file);

    let accessToken = window.localStorage.getItem("token");

    let assignmentSubmissionInputData;
    let assignmentSubmissionId = data.assignment_submission_id;
    let response;
    if (data.assignment_submission_id) {
      assignmentSubmissionInputData = {
        assignment_submission_id: data.assignment_submission_id,
        assignment_submission_url: data.assignment_submission_url,
        assignment_submission_description:
          data.assignment_submission_description,
        assignment_submission_stage: data.assignment_submission_stage,
      };

      formData.append(
        "assignmentSubmissionInputData",
        JSON.stringify(assignmentSubmissionInputData)
      );

      response = await axiosInstance.put(
        `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/assignment-submission?assignment_submission_id=${assignmentSubmissionId}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
    }
    return response.data;
  } catch (e) {
    throw e;
  }
};

export const updateAssignmentViewed = async (assignmentId) => {
  try {
    let accessToken = window.localStorage.getItem("token");

    const response = await axiosInstance.post(
      `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/assignment/viewed?assignment_id=${assignmentId}`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return response.data;
  } catch (e) {
    throw e;
  }
};

export const updateAssignmentProgress = async (assignmentId) => {
  try {
    let accessToken = window.localStorage.getItem("token");

    const response = await axiosInstance.put(
      `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/user-progress/assignment/${assignmentId}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return response.data;
  } catch (e) {
    throw e;
  }
};

export const updateStudentAssignmentMarks = async (payload) => {
  try {
    let accessToken = window.localStorage.getItem("token");

    // console.log(payload);

    // const response = await axiosInstance.put(
    //   `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/user-progress/assignment/${assignmentId}`,
    //   {
    //     headers: {
    //       Authorization: `Bearer ${accessToken}`,
    //     },
    //   }
    // );
    // return response.data;
  } catch (e) {
    throw e;
  }
};

export const createCourseTopic = async (data) => {
  try {
    let accessToken = window.localStorage.getItem("token");
    const response = await axiosInstance.post(
      `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/topic/create`,
      data,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return response.data;
  } catch (e) {
    throw e;
  }
};

export const updateCourseTopicApi = async (data) => {
  try {
    let accessToken = window.localStorage.getItem("token");
    const response = await axiosInstance.put(
      `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/topic/update`,
      data,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return response.data;
  } catch (e) {
    throw e;
  }
};

export const deleteTopicAPi = async (data) => {
  try {
    let accessToken = window.localStorage.getItem("token");
    const response = await axiosInstance.delete(
      `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/topic/delete`,
      // data,
      {
        data: data,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return response.data;
  } catch (e) {
    throw e;
  }
};

export const deleteSubTopicAPi = async (data) => {
  try {
    let accessToken = window.localStorage.getItem("token");
    const response = await axiosInstance.delete(
      `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/sub-topic/delete`,
      {
        data: data,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return response.data;
  } catch (e) {
    throw e;
  }
};

export const deleteCourseApi = async (course_id) => {
  // console.log(course_id);
  try {
    let accessToken = window.localStorage.getItem("token");
    const response = await axiosInstance.delete(
      `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/course/delete`,
      {
        data: course_id,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return response.data;
  } catch (e) {
    throw e;
  }
};

export const createCourseAPI = async (payload) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: createCourseQuery(payload),
    });
    return data;
  } catch (e) {
    throw e;
  }
};

export const updateCourseAPI = async (courseId, payload) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: updateCourseQuery(courseId, payload),
    });
    return data;
  } catch (e) {
    throw e;
  }
};

export const getCoursesApi = async (courseIds) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: getCoursesQuery(courseIds),
    });
    return data;
  } catch (e) {
    throw e;
  }
};

export const createQuizApi = async (quizData) => {
  // console.log(quizData);
  try {
    const { data } = await axiosInstance.post("/", {
      query: createQuizQuery(quizData),
    });
    return data;
  } catch (e) {
    throw e;
  }
};

// export const updateQuizApi = async (quizId, quizData) => {
//   try {
//     const { data } = await axiosInstance.post("/", {
//       query: updateQuizQuery(quizId, quizData),
//     });
//     return data;
//   } catch (e) {
//     throw e;
//   }
// };

export const updateQuizApi = async (quizId, quizData) => {
  // try {
  //   const response = await api.put(`/quiz/update`, quizData);
  //   return response.data; // Return the entire response data
  // }
  try {
    const { data } = await axiosInstance.post("/", {
      query: updateQuizQuery(quizId, quizData),
    });
    return data;
  } catch (error) {
    // Return the error response if available
    if (error.response) {
      return error.response.data;
    }
    throw error;
  }
};

export const getQuizApi = async (quizId) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: getQuizQuery(quizId),
    });
    return data;
  } catch (e) {
    throw e;
  }
};

export const createQuizAttemptApi = async (quizId) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: quizAttemptQuery(quizId),
    });
    return data;
  } catch (e) {
    throw e;
  }
};

export const updateQuizProgressApi = async (quizId) => {
  try {
    let accessToken = window.localStorage.getItem("token");

    const response = await axiosInstance.put(
      `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/user-progress/quiz/${quizId}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return response.data;
  } catch (e) {
    throw e;
  }
};

export const updateQuizAttemptApi = async (quizAttemptId, payload) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: updateQuizAttemptQuery(quizAttemptId, payload),
    });
    return data;
  } catch (e) {
    throw e;
  }
};

export const getQuizScoreApi = async (quizAttemptId) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: getQuizScoreQuery(quizAttemptId),
    });
    return data;
  } catch (e) {
    throw e;
  }
};

export const getTotalQuizScoreApi = async (quizAttemptId, payload) => {
  try {
    // console.log(payload);
    const { data } = await axiosInstance.post("/", {
      query: getTotalQuizScoreQuery(),
      variables: {
        quiz_attempt_id: quizAttemptId,
        quizAttemptInput: payload,
      },
    });
    return data;
  } catch (e) {
    throw e;
  }
};

export const updateSubTopicTitleApi = async (data) => {
  try {
    // console.log(data);
    const formData = new FormData();

    let accessToken = window.localStorage.getItem("token");

    const subTopicInputData = {
      sub_topic_id: data.sub_topic_id,
      sub_topic_title: data.sub_topic_title,
    };

    formData.append("subTopicInputData", JSON.stringify(subTopicInputData));

    const response = await axiosInstance.put(
      `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/sub-topic/update`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return response.data;
  } catch (e) {
    throw e;
  }
};

export const updateSubTopicTimeApi = async (data) => {
  try {
    const formData = new FormData();

    let accessToken = window.localStorage.getItem("token");

    const subTopicInputData = {
      sub_topic_id: data.sub_topic_id,
      time: data.time,
    };

    formData.append("subTopicInputData", JSON.stringify(subTopicInputData));

    const response = await axiosInstance.put(
      `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/sub-topic/update`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return response.data;
  } catch (e) {
    throw e;
  }
};

export const updateTopicProgressApi = async (topicId) => {
  try {
    let accessToken = window.localStorage.getItem("token");

    const response = await axiosInstance.put(
      `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/user-progress/topic/${topicId}`,
      {},
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return response.data;
  } catch (e) {
    throw e;
  }
};

export const updateSubTopicProgressApi = async (data) => {
  try {
    let accessToken = window.localStorage.getItem("token");

    const response = await axiosInstance.put(
      `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/user-progress/sub-topic/${data.sub_topic_id}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return response.data;
  } catch (e) {
    throw e;
  }
};

export const getAssignmentStudentsListApi = async (assignmentId) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: getAssignmentStudentsListQuery(assignmentId),
    });
    return data;
  } catch (e) {
    throw e;
  }
};

export const getStudentsEnrolledApi = async (courseId) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: getStudentsEnrolledQuery(courseId),
    });
    return data;
  } catch (e) {
    throw e;
  }
};

export const getAllStudentsEnrolledApi = async (courseId) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: getAllStudentsEnrolledQuery(courseId),
    });
    return data;
  } catch (e) {
    throw e;
  }
};

export const deleteAssignmentApi = async (assignmentId) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: deleteAssignmentQuery(assignmentId),
    });
    return data;
  } catch (e) {
    throw e;
  }
};

export const deleteQuizApi = async (quizId) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: deleteQuizQuery(quizId),
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const getParticipantsPerCourseApi = async (courseIds) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: getParticipantsPerCourseQuery(courseIds),
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const getCourseEngagementDurationApi = async (courseIds) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: getCourseEngagementDurationQuery(courseIds),
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const getCourseCompletionRateApi = async (courseIds) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: getCourseCompletionRateQuery(courseIds),
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const getActiveUsersWeeklyApi = async (courseIds) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: getActiveUsersWekklyQuery(courseIds),
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const getActiveUsersMonthlyApi = async (courseIds) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: getActiveUsersMonthlyQuery(courseIds),
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const getUserPracticeModuleData = async (
  deep_topic_id,
  cacheBuster = false
) => {
  try {
    const token = window.localStorage.getItem("token");
    if (!token) return [];

    const config = {
      headers: { Authorization: `Bearer ${token}` },
      params: cacheBuster ? { _: Date.now() } : {},
    };

    const { data } = await axiosInstance.post(
      "/",
      {
        query: getUserPracticeModuleQuery(deep_topic_id),
      },
      config
    );
    return data;
  } catch (e) {
    throw e;
  }
};

export const sendPracticeModule = async (payload) => {
  try {
    console.log("Full payload:", payload);

    // Prepare the questions data with proper formatting
    const questions = payload.questions.map((question) => ({
      deep_topic_id: question.deep_topic_id,
      timeSpent: question.timeSpent,
      practice_question_id: question.practice_question_id,
      options: question.options, // Keep as array
      answer: question.answer,
      selectedAnswer: question.selectedAnswer || null,
      solution: question.solution || "",
      blooms_id: question.blooms_id || 1,
    }));

    const fullPayload = {
      status: payload.status,
      leftEarly: payload.leftEarly,
      questions: questions,
    };

    const query = UserPracticeModule(fullPayload);

    const token = window.localStorage.getItem("token");

    if (token) {
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      };

      const graphqlRequest = {
        query: query,
      };

      const { data } = await axiosInstance.post("/", graphqlRequest, config);

      return data;
    }
    return [];
  } catch (e) {
    console.error("Error in sendPracticeModule:", e);
    throw e;
  }
};
