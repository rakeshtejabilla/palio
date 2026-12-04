import {
  Injectable,
  Logger,
  BadRequestException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { VertexAI } from '@google-cloud/vertexai';

/**
 * GeminiService - LLM integration with Google Vertex AI
 */
@Injectable()
export class GeminiService {
  private readonly logger = new Logger(GeminiService.name);
  private vertexAI?: VertexAI;
  private readonly isLocalServer: boolean;

  constructor() {
    this.isLocalServer = process.env.IS_LOCAL_SERVER === 'true';

    if (!this.isLocalServer) {
      if (this.getGoogleCloudProject()) {
        this.initializeVertexAI();
      } else {
        this.logger.warn(
          'GOOGLE_CLOUD_PROJECT is not configured. Gemini (Vertex AI) is disabled; ' +
            'student analysis will use deterministic fallback summaries.',
        );
      }
    }
  }

  private getGoogleCloudProject(): string | undefined {
    const project = process.env.GOOGLE_CLOUD_PROJECT?.trim();
    return project ? project : undefined;
  }

  /**
   * Initializes Vertex AI. Never throws: on failure Gemini stays disabled
   * and the backend keeps running.
   */
  private initializeVertexAI(): boolean {
    const project = this.getGoogleCloudProject();
    if (!project) {
      return false;
    }

    try {
      this.vertexAI = new VertexAI({
        project,
        location: process.env.GOOGLE_CLOUD_REGION || 'us-east1',
        googleAuthOptions: {
          keyFilename: process.env.GOOGLE_AUTH_KEY_FILE,
        },
      });
      this.logger.log('Vertex AI initialized');
      return true;
    } catch (error) {
      this.vertexAI = undefined;
      this.logger.error(
        `Failed to initialize Vertex AI, continuing without Gemini: ${error.message}`,
      );
      return false;
    }
  }

  /**
   * Returns the Vertex AI client, lazily (re)trying initialization if it is
   * not yet available, or undefined when Vertex AI is not configured.
   */
  private getVertexAI(): VertexAI | undefined {
    if (this.isLocalServer) {
      return undefined;
    }
    if (!this.vertexAI) {
      this.initializeVertexAI();
    }
    return this.vertexAI;
  }

  private requireVertexAI(): VertexAI {
    const vertexAI = this.getVertexAI();
    if (!vertexAI) {
      throw new ServiceUnavailableException(
        'Google Vertex AI is not configured. Set GOOGLE_CLOUD_PROJECT (and valid Google Cloud credentials) to enable Gemini.',
      );
    }
    return vertexAI;
  }

  async testConnection(): Promise<string> {
    this.preventInLocalMode();
    const vertexAI = this.requireVertexAI();

    try {
      const model = vertexAI.getGenerativeModel({
        model: 'gemini-2.5-flash',
      });

      const result = await model.generateContent('Say "Connection Successful"');
      const response =
        result.response?.candidates?.[0]?.content?.parts?.[0]?.text ||
        'No response';

      return response;
    } catch (error) {
      this.logger.error(`Gemini connection test failed: ${error.message}`);
      throw error;
    }
  }

  async analyzeStudentSubmissions(submissionData: any): Promise<any[]> {
    try {
      const vertexAI = this.getVertexAI();
      const model =
        !this.isLocalServer && vertexAI
          ? vertexAI.getGenerativeModel({
              model: 'gemini-2.5-flash',
            })
          : null;

      const students = submissionData?.data?.localUsersSubmissions || [];
      const results = [];

      for (const student of students) {
        // Process each topic submission separately
        for (const submission of student.submissions || []) {
          const verdictSummary = this.generateVerdictSummary(submission);
          const verdictScore = this.calculateVerdictScore(verdictSummary);

          let geminiOutput: string;
          if (model) {
            try {
              const prompt = this.buildTopicAnalysisPrompt(student, submission);
              const response = await model.generateContent(prompt);
              geminiOutput =
                response.response?.candidates?.[0]?.content?.parts?.[0]?.text ||
                this.buildFallbackTopicSummary(
                  submission,
                  verdictSummary,
                  verdictScore,
                );
            } catch (llmErr) {
              this.logger.warn(
                `Vertex AI call failed, using deterministic summary fallback: ${llmErr.message}`,
              );
              geminiOutput = this.buildFallbackTopicSummary(
                submission,
                verdictSummary,
                verdictScore,
              );
            }
          } else {
            geminiOutput = this.buildFallbackTopicSummary(
              submission,
              verdictSummary,
              verdictScore,
            );
          }

          results.push({
            user_id: student.user_id,
            universal_id: student.universal_id,
            deep_topic_id: submission.deep_topic_id,
            deep_topic_name: submission.deep_topic_name,
            summary: geminiOutput,
            verdict_summary: verdictSummary,
            verdict_score: verdictScore,
          });
        }
      }

      return results;
    } catch (error) {
      this.logger.error(`Student analysis failed: ${error.message}`);
      throw error;
    }
  }

  async generateContent(prompt: string): Promise<string> {
    this.preventInLocalMode();
    const vertexAI = this.requireVertexAI();

    try {
      const model = vertexAI.getGenerativeModel({
        model: 'gemini-2.5-flash',
      });

      const result = await model.generateContent(prompt);
      return (
        result.response?.candidates?.[0]?.content?.parts?.[0]?.text ||
        'No response'
      );
    } catch (error) {
      this.logger.error(`Content generation failed: ${error.message}`);
      throw error;
    }
  }

  private generateVerdictSummary(submission: any): any {
    const verdictSummary = {};

    submission.learning_profile?.forEach((lp) => {
      const bloomsLevel = lp.blooms_level?.toUpperCase() || 'UNKNOWN';

      if (!verdictSummary[bloomsLevel]) {
        verdictSummary[bloomsLevel] = {
          correct: 0,
          wrong: 0,
          total: 0,
        };
      }

      lp.verdicts_summary?.forEach((verdict) => {
        const count = verdict.count || 1;
        verdictSummary[bloomsLevel].total += count;

        const verdictValue = verdict.verdict?.toLowerCase()?.trim();

        if (verdictValue === 'passed') {
          verdictSummary[bloomsLevel].correct += count;
        } else if (verdictValue === 'failed') {
          verdictSummary[bloomsLevel].wrong += count;
        } else {
          this.logger.warn(
            `Unexpected verdict value: '${verdict.verdict}' for bloom level: ${bloomsLevel}`,
          );
          verdictSummary[bloomsLevel].wrong += count;
        }
      });
    });

    return verdictSummary;
  }

  private calculateVerdictScore(verdictSummary: any): any {
    const bloomsLevels = [
      { id: 1, name: 'remember' },
      { id: 2, name: 'understand' },
      { id: 3, name: 'apply' },
      { id: 4, name: 'analyze' },
      { id: 5, name: 'evaluate' },
      { id: 6, name: 'create' },
    ];
    const bloomScores = {};
    let totalScore = 0;
    let activeLevels = 0;

    // Calculate percentage score for each Bloom's level
    bloomsLevels.forEach((bloomLevel) => {
      const levelKey = bloomLevel.name.toUpperCase();
      if (verdictSummary[levelKey] && verdictSummary[levelKey].total > 0) {
        const correct = verdictSummary[levelKey].correct || 0;
        const total = verdictSummary[levelKey].total || 0;
        const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;
        bloomScores[levelKey] = percentage;
        totalScore += percentage;
        activeLevels++;
      } else {
        bloomScores[levelKey] = 0;
      }
    });

    // Calculate overall mastery as average of active levels
    const overallMastery =
      activeLevels > 0 ? Math.round(totalScore / activeLevels) : 0;

    const result = {
      bloom_scores: bloomScores,
      overall_mastery: overallMastery,
    };

    return result;
  }

  private buildTopicAnalysisPrompt(student: any, submission: any): string {
    let text = `
        You are an experienced educational expert and school-level academic analyst.
        Your audience is **teachers and principals**, not data scientists.

        Your goal is to clearly explain:
        • What the student understands well in this specific topic
        • Where the student is struggling conceptually in this topic
        • What kind of academic support the student needs for this topic

        Use **simple, non-technical language**.
        ❌ Do NOT include numbers, counts, or statistics  
        ❌ Do NOT mention Bloom's levels explicitly in the final output  
        ✅ Focus on learning behavior, understanding, and gaps for this specific topic

        ---

        ### Student Context
        Student ID: ${student.user_id}
        Universal ID: ${student.universal_id}

        ---

        ### Topic Learning Evidence (for your internal analysis only)
        🔹 Topic Studied: ${submission.deep_topic_name}
        `;

    submission.learning_profile?.forEach((lp) => {
      text += `\n  Bloom Level Observed: ${lp.blooms_level.toUpperCase()}\n`;

      lp.verdicts_summary?.forEach((verdict) => {
        const labelSummary = Object.entries(verdict.labels || {})
          .map(([label]) => label)
          .join(', ');

        text += `    - Outcome: ${verdict.verdict}\n`;
        text += `      Concepts involved: ${labelSummary || 'N/A'}\n`;
      });
    });

    text += `
        ---

        ### FINAL TASK (VERY IMPORTANT)

        Based on the above learning evidence for the topic "${submission.deep_topic_name}", generate **ONLY the following output**:

        🔹 **A clear 2-line academic summary** that:
        - Can be easily understood by teachers and school principals
        - Describes the student's current level of understanding for this specific topic
        - Highlights key conceptual difficulties in this topic (in words, not labels)
        - Indicates what type of support or teaching approach is needed for this topic

        ### Output Rules
        ✔ Exactly **2 short but meaningful lines**
        ✔ No bullet points
        ✔ No headings
        ✔ No numbers
        ✔ Use professional, empathetic school language
        ✔ Focus specifically on this topic: "${submission.deep_topic_name}"

        Think of this as a **teacher's academic observation note for this specific topic**, not an analytics report.
        `;

    return text;
  }

  private buildFallbackTopicSummary(
    submission: any,
    _verdictSummary: any,
    verdictScore: any,
  ): string {
    const topicName = submission.deep_topic_name || 'this topic';
    const mastery = verdictScore?.overall_mastery ?? 0;

    const strongConcepts = new Set<string>();
    const weakConcepts = new Set<string>();

    submission.learning_profile?.forEach((lp: any) => {
      lp.verdicts_summary?.forEach((verdict: any) => {
        const labels = Object.keys(verdict.labels || {});
        if (verdict.verdict?.toLowerCase()?.trim() === 'passed') {
          labels.forEach((l) => strongConcepts.add(l));
        } else {
          labels.forEach((l) => weakConcepts.add(l));
        }
      });
    });

    const strongList = Array.from(strongConcepts).slice(0, 3).join(', ');
    const weakList = Array.from(weakConcepts).slice(0, 3).join(', ');

    if (mastery >= 75) {
      return `The student demonstrates strong understanding of ${topicName}${strongList ? `, particularly in ${strongList}` : ''}.\nContinued practice with varied application problems will help reinforce mastery${weakList ? ` and address minor gaps in ${weakList}` : ''}.`;
    }
    if (mastery >= 40) {
      return `The student shows partial understanding of ${topicName}${strongList ? ` with strengths in ${strongList}` : ''}, while needing support in ${weakList || 'core concepts'}.\nGuided revision and step-by-step practice are recommended to build confidence.`;
    }
    return `The student is currently struggling with foundational concepts in ${topicName}${weakList ? `, especially around ${weakList}` : ''}.\nFocused conceptual review and teacher-guided practice are recommended before attempting further assessments.`;
  }

  private preventInLocalMode(): void {
    if (this.isLocalServer) {
      this.logger.error(
        '❌ GeminiService: Cannot run in LOCAL mode. LLM calls are cloud-only.',
      );
      throw new BadRequestException(
        'LLM services are not available in local mode',
      );
    }
  }
}
