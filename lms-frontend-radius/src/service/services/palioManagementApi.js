import axios, { AxiosHeaders } from "axios";
import { axiosInstance } from "../middleware";
import {
  assignClassToUserQuery,
  getAllClassesQuery,
  getAllClassSubjectsQuery,
  getAllDeepTopicsQuery,
  getAllSubjectsQuery,
  getAllSubjectTopicsQuery,
  getAllSubTopicDeepTopicsQuery,
  getAllSubTopicsQuery,
  getAllTopicsQuery,
  getAllTopicSubTopicsQuery,
  getStdAssignedClassQuery,
  getTeacherAssignedSubjectsQuery,
  createBatchQuery,
  updateBatchQuery,
  deleteBatchQuery,
  promoteBatchQuery,
  getAllBatchestoAdminQuery,
  getBatchAcademicYearsQuery,
  getBatchUsersQuery,
  getBatchesEnrolledForClassQuery,
  getBatchesEnrolledForSubjectQuery,
  getBatchesEnrolledForTopicQuery,
  getBatchesEnrolledForSubTopicQuery,
  getBatchesEnrolledForDeepTopicQuery,
  assignTopicToBatchQuery,
  assignSubTopicToBatchQuery,
  assignDeepTopicToBatchQuery,
  getAllAcademicYearsQuery
} from "../queries/PalioManagementService";

import {
  unAssignClassToUserQuery,
  unAssignClassToBatchQuery,
  unAssignSubjectToUserQuery,
  unAssignTopicToUserQuery,
  unAssignSubTopicToUserQuery,
  unAssignDeepTopicToUserQuery,
  unAssignSubjectToBatchQuery,
  unAssignTopicToBatchQuery,
  unAssignSubTopicToBatchQuery,
  unAssignDeepTopicToBatchQuery
} from "../queries/localClassesPalioManagementQuery";

const baseUrl = import.meta.env;

export const getAllClassesApi = async () => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: getAllClassesQuery(),
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const getAllSubjectsApi = async () => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: getAllSubjectsQuery(),
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const getAllTopicsApi = async () => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: getAllTopicsQuery(),
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const getAllSubjectTopicsApi = async (subject_id) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: getAllSubjectTopicsQuery(subject_id),
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const getAllSubTopicsApi = async () => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: getAllSubTopicsQuery(),
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const getAllTopicSubTopicsApi = async (topic_id) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: getAllTopicSubTopicsQuery(topic_id),
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const getAllDeepTopicsApi = async () => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: getAllDeepTopicsQuery(),
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const getAllSubTopicDeepTopicsApi = async (sub_topic_id) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: getAllSubTopicDeepTopicsQuery(sub_topic_id),
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const assignClassToUserApi = async (user_id, class_id) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: assignClassToUserQuery(user_id, class_id),
    });
    return data;
  } catch (error) {
    throw error;
  }
};

//////////////////////////         Teachers Query      //////////////////////////////////////

export const getTeacherAssignedSubjectssApi = async () => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: getTeacherAssignedSubjectsQuery(),
    });
    return data;
  } catch (error) {
    throw error;
  }
};

//////////////////////////         Students Query      //////////////////////////////////////

export const getAllClassSubjectsApi = async (clas_id) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: getAllClassSubjectsQuery(clas_id),
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const getStdAssignedClassApi = async () => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: getStdAssignedClassQuery(),
    });
    return data;
  } catch (error) {
    throw error;
  }
};



//////////////////////////         Batch Query      //////////////////////////////////////



export const createBatch = async (batch_name) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: createBatchQuery(batch_name),
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const updateBatchApi = async (id, name) => {
  const { data } = await axiosInstance.post("/", {
    query: updateBatchQuery(id, name),
  });
  return data;
};

export const promoteBatchApi = async (input) => {
  const { data } = await axiosInstance.post("/", {
    query: promoteBatchQuery(input),
  });
  return data;
};

export const deleteBatchApi = async (id) => {
  const { data } = await axiosInstance.post("/", {
    query: deleteBatchQuery(id),
  });
  return data;
};

export const getAllBatchesApi = async () => {
  try{
   const {data} = await axiosInstance.post("/",{
    query: getAllBatchestoAdminQuery()
   });
   return data;
  }catch(error){
    throw (error)
  }
}

// Get academic years for a specific batch
export const getBatchAcademicYearsApi = async (batchId) => {
  const { data } = await axiosInstance.post("/", {
    query: getBatchAcademicYearsQuery(batchId)
  });
  return data;
};

export const getAllAcademicYearsApi = async (batchIds) => {
  const { data } = await axiosInstance.post("/", {
    query: getAllAcademicYearsQuery(batchIds)
  });
  return data;
}

// Get batch users with optional academic year filtering
export const getBatchUsersApi = async (batchId, academicYears = null) => {
  const { data } = await axiosInstance.post("/", {
    query: getBatchUsersQuery(batchId, academicYears)
  });
  return data;
};


export const getBatchesEnrolledForClassApi = async (classId) => {
    const { data } = await axiosInstance.post("/", {
      query: getBatchesEnrolledForClassQuery(classId),
    });
    return data;
}


export const getBatchesEnrolledForSubjectApi = async (subjectId) => {
    const { data } = await axiosInstance.post("/", {
      query: getBatchesEnrolledForSubjectQuery(subjectId),
    });
    return data;
}

export const getBatchesEnrolledForTopicApi = async (topicId) => {
    const { data } = await axiosInstance.post("/", {
      query: getBatchesEnrolledForTopicQuery(topicId),
    });
    return data;
}

export const getBatchesEnrolledForSubTopicApi = async (subTopicId) => {
    const { data } = await axiosInstance.post("/", {
      query: getBatchesEnrolledForSubTopicQuery(subTopicId),
    });
    return data;
}

export const getBatchesEnrolledForDeepTopicApi = async (deepTopicId) => {
    const { data } = await axiosInstance.post("/", {
      query: getBatchesEnrolledForDeepTopicQuery(deepTopicId),
    });
    return data;
}

export const assignTopicToBatchApi = async (batchId, topicId, academicYear) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: assignTopicToBatchQuery(batchId, topicId, academicYear),
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const assignSubTopicToBatchApi = async (batchId, subTopicId, academicYear) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: assignSubTopicToBatchQuery(batchId, subTopicId, academicYear),
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const assignDeepTopicToBatchApi = async (batchId, deepTopicId, academicYear) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: assignDeepTopicToBatchQuery(batchId, deepTopicId, academicYear),
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const unAssignClassToUserApi = async (userId, classId) => {
    const { data } = await axiosInstance.post("/", {
      query: unAssignClassToUserQuery(userId, classId),
    });
    return data;
}

export const unAssignClassToBatchApi = async (batchId, classId, academicYear) => {
      const { data } = await axiosInstance.post("/", {
        query: unAssignClassToBatchQuery(batchId, classId, academicYear),
      });
      return data;

}

export const unAssignSubjectToUserApi = async (userId, subjectId) => {
    const { data } = await axiosInstance.post("/", {
      query: unAssignSubjectToUserQuery(userId, subjectId),
    });
    return data;
}

export const unAssignSubjectToBatchApi = async (batchId, subjectId, academicYear) => {
    const { data } = await axiosInstance.post("/", {
      query: unAssignSubjectToBatchQuery(batchId, subjectId, academicYear),
    });
    return data;
}

export const unAssignTopicToUserApi = async (userId, topicId) => {
    const { data } = await axiosInstance.post("/", {
      query: unAssignTopicToUserQuery(userId, topicId),
    });
    return data;
}

export const unAssignTopicToBatchApi = async (batchId, topicId, academicYear) => {
    const { data } = await axiosInstance.post("/", {
      query: unAssignTopicToBatchQuery(batchId, topicId, academicYear),
    });
    return data;
}

export const unAssignSubTopicToUserApi = async (userId, subTopicId) => {
    const { data } = await axiosInstance.post("/", {
      query: unAssignSubTopicToUserQuery(userId, subTopicId),
    });
    return data;
}

export const unAssignSubTopicToBatchApi = async (batchId, subTopicId, academicYear) => {
    const { data } = await axiosInstance.post("/", {
      query: unAssignSubTopicToBatchQuery(batchId, subTopicId, academicYear),
    });
    return data;
}


export const unAssignDeepTopicToUserApi = async (userId, deepTopicId) => {
    const { data } = await axiosInstance.post("/", {
      query: unAssignDeepTopicToUserQuery(userId, deepTopicId),
    });
    return data;
}

export const unAssignDeepTopicToBatchApi = async (batchId, deepTopicId, academicYear) => {
    const { data } = await axiosInstance.post("/", {
      query: unAssignDeepTopicToBatchQuery(batchId, deepTopicId, academicYear),
    });
    return data;
}





//////////////////////////        Simulation API     //////////////////////////////////////

// export const fetchSimulationZip = async (
//   subjectName,
//   topicName,
//   subTopicName,
//   deeperTopicName
// ) => {
//   try {
//     const accessToken = window.localStorage.getItem("token");
// const filename = `${subjectName}-${topicName}-${subTopicName}-${deeperTopicName}.zip`

//     const response = await axios.get(
//       `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/files/${filename}`,
//       {
//         responseType: 'blob', 
//         headers: {
//           "Content-Type": "application/zip",
//           Authorization: `Bearer ${accessToken}`,
//         },
//       }
//     );
//     console.log("data",response)
//     if (!response.data) {
//       throw new Error("No data received");
//     }

//     return response.data;
//   } catch (error) {
//     console.error("Download error:", error);
//     throw error;
//   }
// };


export const fetchSimulationZip = async (
  subjectName,
  topicName,
  subTopicName,
  deeperTopicName
) => {
  try {
    const accessToken = window.localStorage.getItem("token");
    
    const formatComponent = (str) => {
      return str
        .replace(/\s+/g, '_')  
        .replace(/[^a-zA-Z0-9_-]/g, '') 
        .toLowerCase();       
    };
    
    const filename = `${formatComponent(subjectName)}&${formatComponent(topicName)}&${formatComponent(subTopicName)}&${formatComponent(deeperTopicName)}.zip`;
    
    const response = await axios.get(
      `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/files/${filename}`,
      {
        responseType: 'blob',
        headers: {
          "Content-Type": "application/zip",
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (!response.data) {
      throw new Error("No data received");
    }

    return response.data;
  } catch (error) {
    console.error("Download error:", error);
    throw error;
  }
};



// export const fetchContent = async (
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
    
//     const filename = `${formatComponent(subjectName)}&${formatComponent(topicName)}&${formatComponent(subTopicName)}&${formatComponent(deeperTopicName)}`;
    
//     // First try to fetch as zip
//     try {
//       const response = await axios.get(
//         `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/files/${filename}.zip`,
//         {
//           responseType: 'blob',
//           headers: {
//             "Content-Type": "application/zip",
//             Authorization: `Bearer ${accessToken}`,
//           },
//         }
//       );

//       if (!response.data) {
//         throw new Error("No data received");
//       }

//       return response.data;
//     } catch (zipError) {
//       // If zip fails, try to fetch as video
//       const videoResponse = await axios.get(
//         `${baseUrl.VITE_LLM_BACKEND_BASE_URL_REST}/files/${filename}.mp4`,
//         {
//           responseType: 'blob',
//           headers: {
//             "Content-Type": "video/mp4",
//             Authorization: `Bearer ${accessToken}`,
//           },
//         }
//       );

//       if (!videoResponse.data) {
//         throw new Error("No data received");
//       }

//       return videoResponse.data;
//     }
//   } catch (error) {
//     console.error("Download error:", error);
//     throw error;
//   }
// };



