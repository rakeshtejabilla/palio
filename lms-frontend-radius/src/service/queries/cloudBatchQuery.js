// ## Query: Get All Batches

export const getAllBatchesQuery = () => {
  return `
      query {
        getAllBatches {
          id
          name
          school_id
        }
      }
    `;
};

// ## Query: Get All Academic Years

export const getAllAcademicYearsQuery = (batchIds) => {
  return `
      query {
        getCloudAcademicYears(batchIds: [${batchIds.map((id) => `"${id}"`).join(", ")}]) {
          batch_id
          batch_name
          academic_year
        }
      }
    `;
};
