import { axiosInstance } from "../middleware";
import {
  assignClassToUserQuery,
  assignDeepTopicToUserQuery,
  assignSubjectToTeacherQuery,
  assignSubjectToUserQuery,
  assignSubjectToBatchQuery,
  assignSubTopicToUserQuery,
  assignTopicSubTopicDeepTopicToUserQuery,
  assignTopicToUserQuery,
  getAllClassesQuery,
  getEnrolledUsersByClassIdQuery,
  getUserEnrollmentsQuery,
} from "../queries/localClassesPalioManagementQuery";

const baseUrl = import.meta.env;

let accessToken = window.localStorage.getItem("token");

// export const getAllClassesApi = async () => {
//   try {
//     const { data } = await axiosInstance.post("/", {
//       query: getAllClassesQuery(),
//     });
//     return data;
//   } catch (error) {
//     throw error;
//   }
// };

export const getAllClassesApi = async () => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      {
        query: getAllClassesQuery(),
      },
      {
        headers: {
          Authorization: `Bearer ${window.localStorage.getItem("token")}`,
        },
      }
    );
    return data;
  } catch (error) {
    throw error;
  }
};

export const getUserEnrollmentApi = async (userId) => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      {
        query: getUserEnrollmentsQuery(userId),
      },
      {
        headers: {
          Authorization: `Bearer ${window.localStorage.getItem("token")}`,
        },
      }
    );
    return data;
  } catch (error) {
    throw error;
  }
};

export const getEnrolledUsersByClassIdApi = async (classId) => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      {
        query: getEnrolledUsersByClassIdQuery(classId),
      },
      {
        headers: {
          Authorization: `Bearer ${window.localStorage.getItem("token")}`,
        },
      }
    );
    return data;
  } catch (error) {
    throw error;
  }
};

export const assignClassToUserApi = async (userId, classId) => {
  // console.log(classId);
  // console.log(userId, classId);
  console.log(
    userId?.createStudent?.role?.name === "student" ? "student" : "not stud"
  );
  console.log(
    userId?.createTeacher?.role?.name === "teacher" ? "teacher" : "not teach"
  );

  try {
    const { data } = await axiosInstance.post(
      "/",
      {
        query:
          userId?.createTeacher?.role?.name === "teacher"
            ? assignClassToUserQuery(userId?.createTeacher?.id, classId)
            : userId?.createStudent?.role?.name === "student"
              ? assignClassToUserQuery(userId?.createStudent?.id, classId)
              : "",
        // assignClassToUserQuery(userId, classId),
      },
      {
        headers: {
          Authorization: `Bearer ${window.localStorage.getItem("token")}`,
        },
      }
    );
    return data;
  } catch (error) {
    throw error;
  }
};

export const assignSubjectToUserApi = async (userId, subjectId) => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      { query: assignSubjectToUserQuery(userId, subjectId) },
      { headers: { Authorization: `Bearer ${window.localStorage.getItem("token")}` } }
    );
    return data;
  } catch (error) {
    throw error;
  }
};

// Assign Subject to Teacher
export const assignSubjectToTeacherApi = async (
  teacherId,
  subjectIds // Changed to subjectIds (can be array or single value)
) => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      { query: assignSubjectToTeacherQuery(teacherId, subjectIds) },
      { headers: { Authorization: `Bearer ${window.localStorage.getItem("token")}` } }
    );
    return data;
  } catch (error) {
    throw error;
  }
};


export const assignSubjectToBatchApi = async (batchId, subjectId, academicYear, assignAllContents = false) => {
  try {
    const currentToken = window.localStorage.getItem("token") || accessToken;
    const { data } = await axiosInstance.post(
      "/",
      { query: assignSubjectToBatchQuery(batchId, subjectId, academicYear, assignAllContents) },
      { headers: { Authorization: `Bearer ${currentToken}` } }
    );
    return data;
  } catch (error) {
    throw error;
  }
}

// Assign Topic to User
export const assignTopicToUserApi = async (userId, topicId) => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      { query: assignTopicToUserQuery(userId, topicId) },
      { headers: { Authorization: `Bearer ${window.localStorage.getItem("token")}` } }
    );
    return data;
  } catch (error) {
    throw error;
  }
};

// Assign SubTopic to User
export const assignSubTopicToUserApi = async (userId, subTopicId) => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      { query: assignSubTopicToUserQuery(userId, subTopicId) },
      { headers: { Authorization: `Bearer ${window.localStorage.getItem("token")}` } }
    );
    return data;
  } catch (error) {
    throw error;
  }
};

// Assign DeepTopic to User
export const assignDeepTopicToUserApi = async (userId, deepTopicId) => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      { query: assignDeepTopicToUserQuery(userId, deepTopicId) },
      { headers: { Authorization: `Bearer ${window.localStorage.getItem("token")}` } }
    );
    return data;
  } catch (error) {
    throw error;
  }
};

// Assign Topic, SubTopic, DeepTopic to User
export const assignTopicSubTopicDeepTopicToUserApi = async (
  userId,
  classId,
  subjectId
) => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      {
        query: assignTopicSubTopicDeepTopicToUserQuery(
          userId,
          classId,
          subjectId
        ),
      },
      { headers: { Authorization: `Bearer ${window.localStorage.getItem("token")}` } }
    );
    return data;
  } catch (error) {
    throw error;
  }
};

//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

// export const adminLiveSessionApi = async (subTopicId) => {
//   try {
//     let accessToken = window.localStorage.getItem("token");

//     const response = await axiosInstance.get(
//       `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/sub-topic/adminJoinMeeting/${subTopicId}`,
//       {
//         headers: {
//           Authorization: `Bearer ${window.localStorage.getItem("token")}`,
//         },
//       }
//     );
//     return response.data;
//   } catch (error) {
//     throw error;
//   }
// };

// export const getAllSubjectsApi = async () => {
//   try {
//     const { data } = await axiosInstance.post("/", {
//       query: getAllSubjectsQuery(),
//     });
//     return data;
//   } catch (error) {
//     throw error;
//   }
// };

// export const getAllTopicsApi = async () => {
//   try {
//     const { data } = await axiosInstance.post("/", {
//       query: getAllTopicsQuery(),
//     });
//     return data;
//   } catch (error) {
//     throw error;
//   }
// };

// export const getAllSubjectTopicsApi = async (subject_id) => {
//   try {
//     const { data } = await axiosInstance.post("/", {
//       query: getAllSubjectTopicsQuery(subject_id),
//     });
//     return data;
//   } catch (error) {
//     throw error;
//   }
// };

// export const getAllSubTopicsApi = async () => {
//   try {
//     const { data } = await axiosInstance.post("/", {
//       query: getAllSubTopicsQuery(),
//     });
//     return data;
//   } catch (error) {
//     throw error;
//   }
// };

// export const getAllTopicSubTopicsApi = async (topic_id) => {
//   try {
//     const { data } = await axiosInstance.post("/", {
//       query: getAllTopicSubTopicsQuery(topic_id),
//     });
//     return data;
//   } catch (error) {
//     throw error;
//   }
// };

// export const getAllDeepTopicsApi = async () => {
//   try {
//     const { data } = await axiosInstance.post("/", {
//       query: getAllDeepTopicsQuery(),
//     });
//     return data;
//   } catch (error) {
//     throw error;
//   }
// };

// export const getAllSubTopicDeepTopicsApi = async (sub_topic_id) => {
//   try {
//     const { data } = await axiosInstance.post("/", {
//       query: getAllSubTopicDeepTopicsQuery(sub_topic_id),
//     });
//     return data;
//   } catch (error) {
//     throw error;
//   }
// };

// export const assignClassToUserApi = async (user_id, class_id) => {
//   try {
//     const { data } = await axiosInstance.post("/", {
//       query: assignClassToUserQuery(user_id, class_id),
//     });
//     return data;
//   } catch (error) {
//     throw error;
//   }
// };

// //////////////////////////         Teachers Query      //////////////////////////////////////

// export const getTeacherAssignedSubjectssApi = async () => {
//   try {
//     const { data } = await axiosInstance.post("/", {
//       query: getTeacherAssignedSubjectsQuery(),
//     });
//     return data;
//   } catch (error) {
//     throw error;
//   }
// };

// //////////////////////////         Students Query      //////////////////////////////////////

// export const getAllClassSubjectsApi = async (clas_id) => {
//   try {
//     const { data } = await axiosInstance.post("/", {
//       query: getAllClassSubjectsQuery(clas_id),
//     });
//     return data;
//   } catch (error) {
//     throw error;
//   }
// };

// export const getStdAssignedClassApi = async () => {
//   try {
//     const { data } = await axiosInstance.post("/", {
//       query: getStdAssignedClassQuery(),
//     });
//     return data;
//   } catch (error) {
//     throw error;
//   }
// };

// //////////////////////////         Batch Query      //////////////////////////////////////

// export const createBatch = async (batch_name,class_id,academic_year) => {
//   try {
//     const { data } = await axiosInstance.post("/", {
//       query: createBatchQuery(batch_name,class_id,academic_year),
//     });
//     return data;
//   } catch (error) {
//     throw error;
//   }
// };

// export const getAllBatchesApi = async () => {
//   try{
//    const {data} = await axiosInstance.post("/",{
//     query: getAllBatchestoAdminQuery()
//    });
//    return data;
//   }catch(error){
//     throw (error)
//   }
// }

// //////////////////////////        Simulation API     //////////////////////////////////////

// // export const fetchSimulationZip = async (
// //   subjectName,
// //   topicName,
// //   subTopicName,
// //   deeperTopicName
// // ) => {
// //   try {
// //     const accessToken = window.localStorage.getItem("token");
// // const filename = `${subjectName}-${topicName}-${subTopicName}-${deeperTopicName}.zip`

// //     const response = await axios.get(
// //       `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/files/${filename}`,
// //       {
// //         responseType: 'blob',
// //         headers: {
// //           "Content-Type": "application/zip",
// //           Authorization: `Bearer ${window.localStorage.getItem("token")}`,
// //         },
// //       }
// //     );
// //     console.log("data",response)
// //     if (!response.data) {
// //       throw new Error("No data received");
// //     }

// //     return response.data;
// //   } catch (error) {
// //     console.error("Download error:", error);
// //     throw error;
// //   }
// // };

// export const fetchSimulationZip = async (
//   subjectName,
//   topicName,
//   subTopicName,
//   deeperTopicName
// ) => {
//   try {
//     const accessToken = window.localStorage.getItem("token");

//     const formatComponent = (str) => {
//       return str
//         .replace(/\s+/g, '_')
//         .replace(/[^a-zA-Z0-9_-]/g, '')
//         .toLowerCase();
//     };

//     const filename = `${formatComponent(subjectName)}&${formatComponent(topicName)}&${formatComponent(subTopicName)}&${formatComponent(deeperTopicName)}.zip`;

//     const response = await axios.get(
//       `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/files/${filename}`,
//       {
//         responseType: 'blob',
//         headers: {
//           "Content-Type": "application/zip",
//           Authorization: `Bearer ${window.localStorage.getItem("token")}`,
//         },
//       }
//     );

//     if (!response.data) {
//       throw new Error("No data received");
//     }

//     return response.data;
//   } catch (error) {
//     console.error("Download error:", error);
//     throw error;
//   }
// };
