import { Injectable, Logger } from '@nestjs/common';

export interface CloudAPIConfig {
  cloudServerUrl: string;
  userToken: string; // JWT token from authenticated local user
  timeout?: number;
}

export interface TriggerLLMResponse {
  success: boolean;
  triggeredJobs: number;
  affectedUsers: number;
  affectedTopics: number;
  errors: string[];
  message: string;
}

export interface SyncPushApiResult {
  success: boolean;
  processedCount: number;
  failedCount: number;
  errors: string[];
  message?: string;
}

export interface PushQuestionStatsApiResult extends SyncPushApiResult {
  llmTriggered?: boolean;
  llmJobsQueued?: number;
}

export type PulledEntity =
  | 'USERS'
  | 'BATCHES'
  | 'USER_BATCH_ENROLLMENTS'
  | 'USER_CLASS_ENROLLMENTS'
  | 'USER_QUESTION_STATS';

export interface PulledRecord {
  id: string; // universal_id for USERS
  updated_at: string | Date;
}

/**
 * CloudAPIService - Makes HTTP GraphQL calls to cloud server
 * Uses authenticated local user's JWT token for authorization
 */
@Injectable()
export class CloudAPIService {
  private readonly logger = new Logger(CloudAPIService.name);

  constructor(private config: CloudAPIConfig) {}

  // ─── Pull/Push requested on the cloud site ──────────────────────────────────

  async claimSyncRequests(): Promise<
    Array<{ id: string; direction: any; entities: any[] }>
  > {
    const res = await this.makeGraphQLRequest(
      `mutation { claimSyncRequests { id direction entities } }`,
    );
    return res.data.claimSyncRequests;
  }

  async completeSyncRequest(
    id: string,
    success: boolean,
    errorMessage?: string,
  ): Promise<void> {
    await this.makeGraphQLRequest(
      `mutation ($id: String!, $success: Boolean!, $errorMessage: String) {
        completeSyncRequest(id: $id, success: $success, errorMessage: $errorMessage)
      }`,
      { id, success, errorMessage },
    );
  }

  /** Mode of this school, and whether the cloud has data to pull */
  async getSchoolState(): Promise<{
    cloud_only: boolean;
    has_changes: boolean;
  }> {
    const res = await this.makeGraphQLRequest(
      `query { syncGetSchoolState { cloud_only has_changes } }`,
    );
    return res.data.syncGetSchoolState;
  }

  /** Analyses all answers on the cloud that still need it; returns how many */
  async startAnalysis(): Promise<number> {
    const res = await this.makeGraphQLRequest(
      `mutation { syncStartAnalysis }`,
    );
    return res.data.syncStartAnalysis;
  }

  /** Tells the cloud when this school last pushed (shown to the super admin) */
  async reportPushFinished(errorMessage?: string): Promise<void> {
    await this.makeGraphQLRequest(
      `mutation ($errorMessage: String) {
        syncReportPushFinished(errorMessage: $errorMessage)
      }`,
      { errorMessage },
    );
  }

  /** Confirms that pulled records are stored, so the cloud stops sending them */
  async acknowledgePull(
    entity: PulledEntity,
    records: PulledRecord[],
  ): Promise<void> {
    await this.makeGraphQLRequest(
      `mutation ($entity: String!, $records: [PulledRecordInput!]!) {
        syncAcknowledgePull(entity: $entity, records: $records)
      }`,
      { entity, records },
    );
  }

  // ─── PULL queries ───────────────────────────────────────────────────────────

  async pullSchool(lastPullAt?: Date): Promise<{
    found: boolean;
    school?: {
      id: string;
      name: string;
      sync_status?: string;
      created_at?: string;
      updated_at?: string;
    };
  }> {
    const query = `
      query SyncPullSchool($lastPullAt: DateTime) {
        syncPullSchool(lastPullAt: $lastPullAt) {
          found
          school {
            id
            name
            school_code
            sync_status
            created_at
            updated_at
          }
        }
      }
    `;
    const res = await this.makeGraphQLRequest(query, {
      lastPullAt: lastPullAt ? new Date(lastPullAt).toISOString() : undefined,
    });
    return res.data.syncPullSchool;
  }

  async pullUsers(
    hasLocalUsers: boolean,
    lastPullAt?: Date,
  ): Promise<{ users: any[]; total: number }> {
    const query = `
      query SyncPullUsers($hasLocalUsers: Boolean!, $lastPullAt: DateTime) {
        syncPullUsers(hasLocalUsers: $hasLocalUsers, lastPullAt: $lastPullAt) {
          total
          users {
            cloud_id
            universal_id
            login_id
            email
            first_name
            last_name
            phone_number
            password
            is_active
            is_verified
            role_name
            school_id
            sync_status
            created_at
            updated_at
          }
        }
      }
    `;
    const res = await this.makeGraphQLRequest(query, {
      hasLocalUsers,
      lastPullAt: lastPullAt ? new Date(lastPullAt).toISOString() : undefined,
    });
    return res.data.syncPullUsers;
  }

  async pullDeepTopicSummaries(
    lastPullAt?: Date,
  ): Promise<{ summaries: any[]; total: number }> {
    const query = `
      query SyncPullDeepTopicSummaries($lastPullAt: DateTime) {
        syncPullDeepTopicSummaries(lastPullAt: $lastPullAt) {
          total
          summaries {
            id
            universal_id
            user_universal_id
            school_id
            deep_topic_id
            deep_topic_name
            summary
            verdict_summary
            verdict_score
            sync_status
            created_at
            updated_at
          }
        }
      }
    `;
    const res = await this.makeGraphQLRequest(query, {
      lastPullAt: lastPullAt ? new Date(lastPullAt).toISOString() : undefined,
    });
    return res.data.syncPullDeepTopicSummaries;
  }

  async pullCurriculum(): Promise<{
    classes?: Array<{ id: number; name: string }>;
    subjects: any[];
    totalSubjects: number;
    totalTopics: number;
  }> {
    const query = `
      query SyncPullCurriculum {
        syncPullCurriculum {
          totalSubjects
          totalTopics
          classes {
            id
            name
          }
          subjects {
            id
            name
            pdf_url
            class_id
            class {
              id
              name
            }
            topics {
              id
              name
              subTopics {
                id
                name
                deepTopics {
                  id
                  name
                  simulation_url
                  practiceQuestions {
                    id
                    question
                    options
                    answer
                    solution
                    difficulty_level
                    blooms_id
                    label1
                    label2
                  }
                }
              }
            }
          }
        }
      }
    `;
    const res = await this.makeGraphQLRequest(query, {});
    return res.data.syncPullCurriculum;
  }

  async pullBatches(
    hasLocalBatches: boolean,
    lastPullAt?: Date,
  ): Promise<{ batches: any[]; total: number }> {
    const query = `
      query SyncPullBatches($hasLocalBatches: Boolean!, $lastPullAt: DateTime) {
        syncPullBatches(hasLocalBatches: $hasLocalBatches, lastPullAt: $lastPullAt) {
          total
          batches {
            id
            universal_id
            name
            school_id
            sync_status
            created_at
            updated_at
            deleted_at
          }
        }
      }
    `;
    const res = await this.makeGraphQLRequest(query, {
      hasLocalBatches,
      lastPullAt: lastPullAt ? new Date(lastPullAt).toISOString() : undefined,
    });
    return res.data.syncPullBatches;
  }

  async pullUserBatchEnrollments(
    hasLocalEnrollments: boolean,
    lastPullAt?: Date,
  ): Promise<{ enrollments: any[]; total: number }> {
    const query = `
      query SyncPullUserBatchEnrollments($hasLocalEnrollments: Boolean!, $lastPullAt: DateTime) {
        syncPullUserBatchEnrollments(hasLocalEnrollments: $hasLocalEnrollments, lastPullAt: $lastPullAt) {
          total
          enrollments {
            id
            universal_id
            user_universal_id
            batch_universal_id
            school_id
            academic_year
            status
            enrolled_at
            completed_at
            created_at
            updated_at
          }
        }
      }
    `;
    const res = await this.makeGraphQLRequest(query, {
      hasLocalEnrollments,
      lastPullAt: lastPullAt ? new Date(lastPullAt).toISOString() : undefined,
    });
    return res.data.syncPullUserBatchEnrollments;
  }

  async pullUserClassEnrollments(
    hasLocalEnrollments: boolean,
    lastPullAt?: Date,
  ): Promise<{ enrollments: any[]; total: number }> {
    const query = `
      query SyncPullUserClassEnrollments($hasLocalEnrollments: Boolean!, $lastPullAt: DateTime) {
        syncPullUserClassEnrollments(hasLocalEnrollments: $hasLocalEnrollments, lastPullAt: $lastPullAt) {
          total
          enrollments {
            id
            universal_id
            user_universal_id
            school_id
            class_id
            class_name
            subject_id
            subject_name
            topic_id
            sub_topic_id
            deep_topic_id
            start_date
            end_date
            is_current
            created_at
            updated_at
          }
        }
      }
    `;
    const res = await this.makeGraphQLRequest(query, {
      hasLocalEnrollments,
      lastPullAt: lastPullAt ? new Date(lastPullAt).toISOString() : undefined,
    });
    return res.data.syncPullUserClassEnrollments;
  }

  async pullUserQuestionStats(
    hasLocalStats: boolean,
    lastPullAt?: Date,
  ): Promise<{ stats: any[]; total: number }> {
    const query = `
      query SyncPullUserQuestionStats($hasLocalStats: Boolean!, $lastPullAt: DateTime) {
        syncPullUserQuestionStats(hasLocalStats: $hasLocalStats, lastPullAt: $lastPullAt) {
          total
          stats {
            id
            universal_id
            user_universal_id
            school_id
            batch_id
            blooms_id
            deep_topic_id
            practice_question_id
            metadata
            verdict
            answered_at
            options
            answer
            selected_answer
            solution
            time_taken
            question
            label1
            label2
            label3
            label4
            deep_topic_name
            created_at
            updated_at
          }
        }
      }
    `;
    const res = await this.makeGraphQLRequest(query, {
      hasLocalStats,
      lastPullAt: lastPullAt ? new Date(lastPullAt).toISOString() : undefined,
    });
    return res.data.syncPullUserQuestionStats;
  }

  async cloudLogin(
    email: string,
    password: string,
  ): Promise<{
    access_token: string;
    user_id: string;
    email: string;
    role: string;
    origin: string;
    school_id?: string | null;
  }> {
    const query = `
      mutation CloudLogin($email: String!, $password: String!) {
        cloudLogin(email: $email, password: $password) {
          access_token
          user_id
          email
          role
          origin
          school_id
        }
      }
    `;
    const res = await this.makeGraphQLRequest(query, { email, password });
    return res.data.cloudLogin;
  }

  // ─── PUSH mutations ─────────────────────────────────────────────────────────

  async pushUsers(records: any[]): Promise<SyncPushApiResult> {
    const query = `
      mutation SyncPushUsers($records: [PushUserRecord!]!) {
        syncPushUsers(records: $records) {
          success
          processedCount
          failedCount
          errors
          message
        }
      }
    `;
    const res = await this.makeGraphQLRequest(query, { records });
    return res.data.syncPushUsers;
  }

  async pushBatches(records: any[]): Promise<SyncPushApiResult> {
    const query = `
      mutation SyncPushBatches($records: [PushBatchRecord!]!) {
        syncPushBatches(records: $records) {
          success
          processedCount
          failedCount
          errors
          message
        }
      }
    `;
    const res = await this.makeGraphQLRequest(query, { records });
    return res.data.syncPushBatches;
  }

  async pushUserBatchEnrollments(records: any[]): Promise<SyncPushApiResult> {
    const query = `
      mutation SyncPushUserBatchEnrollments($records: [PushUserBatchEnrollmentRecord!]!) {
        syncPushUserBatchEnrollments(records: $records) {
          success
          processedCount
          failedCount
          errors
          message
        }
      }
    `;
    const res = await this.makeGraphQLRequest(query, { records });
    return res.data.syncPushUserBatchEnrollments;
  }

  async pushUserClassEnrollments(records: any[]): Promise<SyncPushApiResult> {
    const query = `
      mutation SyncPushUserClassEnrollments($records: [PushUserClassEnrollmentRecord!]!) {
        syncPushUserClassEnrollments(records: $records) {
          success
          processedCount
          failedCount
          errors
          message
        }
      }
    `;
    const res = await this.makeGraphQLRequest(query, { records });
    return res.data.syncPushUserClassEnrollments;
  }

  async pushUserQuestionStats(
    records: any[],
  ): Promise<PushQuestionStatsApiResult> {
    const query = `
      mutation SyncPushUserQuestionStats($records: [PushUserQuestionStatRecord!]!) {
        syncPushUserQuestionStats(records: $records, analyse: false) {
          success
          processedCount
          failedCount
          errors
          llmTriggered
          llmJobsQueued
        }
      }
    `;
    const res = await this.makeGraphQLRequest(query, { records });
    return res.data.syncPushUserQuestionStats;
  }

  async deleteCloudUser(universalId: string): Promise<SyncPushApiResult> {
    const query = `
      mutation SyncDeleteUser($universalId: String!) {
        syncDeleteUser(universalId: $universalId) {
          success
          processedCount
          failedCount
          errors
          message
        }
      }
    `;
    const res = await this.makeGraphQLRequest(query, { universalId });
    return res.data.syncDeleteUser;
  }

  /**
   * Trigger LLM analysis on cloud server after data push
   */
  async triggerLLMAnalysis(
    schoolId: string,
    options?: {
      pushedRecordIds?: string[];
    },
  ): Promise<TriggerLLMResponse> {
    try {
      const query = `
        mutation TriggerLLMAnalysis(
          $schoolId: String!
          $pushedRecordIds: [String!]
        ) {
          triggerLLMAnalysis(
            schoolId: $schoolId
            pushedRecordIds: $pushedRecordIds
          ) {
            success
            triggeredJobs
            affectedUsers
            affectedTopics
            errors
            message
          }
        }
      `;

      const variables = {
        schoolId,
        pushedRecordIds: options?.pushedRecordIds,
      };

      this.logger.debug(
        `Triggering LLM analysis for school: ${schoolId} with ${options?.pushedRecordIds?.length || 0} record IDs`,
      );

      const response = await this.makeGraphQLRequest(query, variables);
      return response.data.triggerLLMAnalysis;
    } catch (error) {
      this.logger.error(`Failed to trigger LLM analysis: ${error.message}`);

      return {
        success: false,
        triggeredJobs: 0,
        affectedUsers: 0,
        affectedTopics: 0,
        errors: [error.message],
        message: `Failed to trigger LLM analysis: ${error.message}`,
      };
    }
  }

  /**
   * Make GraphQL HTTP request to cloud server
   */
  private async makeGraphQLRequest(
    query: string,
    variables?: any,
  ): Promise<any> {
    const timeoutMs = this.config.timeout || 30000;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const requestBody = JSON.stringify({
        query,
        variables,
      });

      const baseUrl = this.config.cloudServerUrl
        .replace(/\/+$/, '')
        .replace('://localhost:', '://127.0.0.1:')
        .replace('://localhost/', '://127.0.0.1/');
      const graphqlUrl = baseUrl.endsWith('/graphql')
        ? baseUrl
        : `${baseUrl}/graphql`;

      const response = await fetch(graphqlUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(this.config.userToken
            ? { Authorization: `Bearer ${this.config.userToken}` }
            : {}),
        },
        body: requestBody,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        let errorDetails = `HTTP ${response.status}: ${response.statusText}`;
        try {
          const errorBody = await response.text();
          if (errorBody) {
            errorDetails += ` - Response: ${errorBody}`;
          }
        } catch {
          // Ignore error reading response body
        }
        throw new Error(errorDetails);
      }

      const result = await response.json();

      if (result.errors) {
        const errorDetails = result.errors
          .map((e: any) => {
            return `${e.message}${e.extensions?.code ? ` (${e.extensions.code})` : ''}`;
          })
          .join(', ');

        this.logger.error('GraphQL errors received:', result.errors);

        throw new Error(`GraphQL errors: ${errorDetails}`);
      }

      return result;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') {
        throw new Error(`Request timeout after ${timeoutMs}ms`);
      }
      if (error.cause) {
        this.logger.error(
          `Fetch error cause: ${error.cause.message || error.cause}`,
          error.cause,
        );
      }
      throw error;
    }
  }
}
