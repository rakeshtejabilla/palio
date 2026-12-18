// ## Mutation: Start Pull Sync

// mutation {
//   startPullSync(startPullSyncInput: {
//     entity: USER,
//     direction: PULL
//   }) {
//     id
//     status
//     entity
//     direction
//   }
// }

export const startPullSyncQuery = (payload) => {
  return `
      mutation {
        pullDataFromCloud(
          input: {
            entities: [${payload.join(", ")}]
            batchSize: 100
          }
        ) {
          id
          school_id
          direction
          status
          progress_percentage
          initiated_by_role
          initiated_from
          created_at
        }
      }
    `;
};



// ## Mutation: Start Push Sync

export const startPushSyncQuery = (payload) => {
  return `
      mutation {
        pushDataToCloud(input: {
          entities:  [${payload.join(", ")}],
          batchSize: 100
        }) {
         id
          school_id
          direction
          status
          progress_percentage
          initiated_by_role
          initiated_from
          created_at
        }
      }
    `;
};

// ## Query: Get Sync Job
export const getSyncJobQuery = (id) => {
  return `
      query {
        getSyncJob(id: "${id}") {
          id
          status
          progress_percentage
          current_step
          error_message
          cloud_to_local_total_records
          cloud_to_local_processed_records
        }
      }
    `;
};

// ## Query: answers waiting for analysis (cloud site only)
export const getAnalysisStatusQuery = () => {
  return `
      query {
        getAnalysisStatus {
          waiting
          running
          cloud_only
        }
      }
    `;
};

// ## Query: mode of the school (cloud site, all roles)
export const isSchoolInCloudModeQuery = () => {
  return `
      query {
        isSchoolInCloudMode
      }
    `;
};

// ## Query: automatic push (local server only)
export const getAutoSyncStatusQuery = () => {
  return `
      query {
        getAutoSyncStatus {
          connected
          cloud_mode
          unsent
          last_sync_at
          notices
        }
      }
    `;
};
