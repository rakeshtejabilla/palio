import { Logger } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { alignCurriculumIds, newRow, saveRow, setSequences } from './curriculum-id-alignment';
import { BaseSyncStrategy, PullResult, PushResult } from './base-sync-strategy';
import { Class as LocalClass } from '../../../database/entities/local/class.entity';
import { Subject as LocalSubject } from '../../../database/entities/local/subject.entity';
import { Topic as LocalTopic } from '../../../database/entities/local/topic.entity';
import { SubTopic as LocalSubTopic } from '../../../database/entities/local/sub-topic.entity';
import { DeepTopic as LocalDeepTopic } from '../../../database/entities/local/deep-topic.entity';
import { PracticeQuestion as LocalPracticeQuestion } from '../../../database/entities/local/practice-question.entity';

export class CurriculumPullStrategy extends BaseSyncStrategy {
  private readonly logger = new Logger(CurriculumPullStrategy.name);

  getEntityName(): string {
    return 'CURRICULUM';
  }

  async pushToCloud(): Promise<PushResult> {
    throw new Error('Push operation not supported in CurriculumPullStrategy');
  }

  async pullFromCloud(): Promise<PullResult> {
    const result: PullResult = {
      totalRecords: 0,
      processedRecords: 0,
      failedRecords: 0,
      errors: [],
    };

    try {
      this.logger.log(
        `Starting curriculum pull (via API) from cloud for school: ${this.context.schoolId}`,
      );

      const localClassRepo =
        this.context.localDataSource.getRepository(LocalClass);
      const localSubjectRepo =
        this.context.localDataSource.getRepository(LocalSubject);
      const localTopicRepo =
        this.context.localDataSource.getRepository(LocalTopic);
      const localSubTopicRepo =
        this.context.localDataSource.getRepository(LocalSubTopic);
      const localDeepTopicRepo =
        this.context.localDataSource.getRepository(LocalDeepTopic);
      const localQuestionRepo =
        this.context.localDataSource.getRepository(LocalPracticeQuestion);

      const activeSyncedSubjectIds = new Set<number>();
      const activeSyncedClassIds = new Set<number>();

      const apiRes = await this.context.cloudApiService.pullCurriculum();

      // Use the cloud's numbers (older school databases may have their own)
      const renumbered = await alignCurriculumIds(
        this.context.localDataSource,
        this.context.schoolId,
        apiRes,
        this.logger,
      );
      if (renumbered) {
        this.logger.warn(`Renumbered ${renumbered} curriculum rows to the cloud numbers`);
      }

      // 1. Sync allocated classes (including standalone classes without subjects yet)
      for (const cc of apiRes.classes ?? []) {
        try {
          let localClass = await localClassRepo.findOne({
            where: { id: cc.id },
          });
          if (!localClass) {
            localClass = newRow(localClassRepo, {
              id: cc.id,
              name: cc.name,
              school: { id: this.context.schoolId } as any,
            });
          } else {
            localClass.name = cc.name;
            localClass.school = { id: this.context.schoolId } as any;
          }
          const savedClass = await saveRow(localClassRepo, localClass);
          activeSyncedClassIds.add(savedClass.id);
        } catch (clsErr) {
          this.logger.warn(
            `Failed syncing allocated class ${cc.id}: ${clsErr.message}`,
          );
        }
      }

      // 2. Sync allocated subjects and their hierarchy
      for (const cs of apiRes.subjects ?? []) {
        try {
          let savedLocalClass: LocalClass | null = null;
          if (cs.class) {
            let localClass = await localClassRepo.findOne({
              where: { id: cs.class.id },
            });
            if (!localClass) {
              localClass = newRow(localClassRepo, {
                id: cs.class.id,
                name: cs.class.name,
                school: { id: this.context.schoolId } as any,
              });
            } else {
              localClass.name = cs.class.name;
              localClass.school = { id: this.context.schoolId } as any;
            }
            savedLocalClass = await saveRow(localClassRepo, localClass);
            activeSyncedClassIds.add(savedLocalClass.id);
            result.totalRecords++;
            result.processedRecords++;
          }

          const targetClassId = savedLocalClass ? savedLocalClass.id : cs.class_id;

          let localSub = await localSubjectRepo.findOne({
            where: { id: cs.id },
          });
          if (!localSub) {
            localSub = newRow(localSubjectRepo, {
              id: cs.id,
              name: cs.name,
              class_id: targetClassId,
              pdf_url: cs.pdf_url ?? null,
            });
          } else {
            localSub.name = cs.name;
            localSub.class_id = targetClassId;
            localSub.pdf_url = cs.pdf_url ?? null;
          }
          const savedLocalSub = await saveRow(localSubjectRepo, localSub);
          // Same as simulations: keep a copy so students can read it offline
          await this.ensureLocalSimulationFile(cs.pdf_url);
          activeSyncedSubjectIds.add(savedLocalSub.id);
          result.totalRecords++;
          result.processedRecords++;

          for (const ct of cs.topics || []) {
            let localTop = await localTopicRepo.findOne({
              where: { id: ct.id },
            });
            if (!localTop) {
              localTop = newRow(localTopicRepo, {
                id: ct.id,
                name: ct.name,
                subject_id: savedLocalSub.id,
              });
            } else {
              localTop.name = ct.name;
              localTop.subject_id = savedLocalSub.id;
            }
            const savedLocalTop = await saveRow(localTopicRepo, localTop);
            result.totalRecords++;
            result.processedRecords++;

            for (const cst of ct.subTopics || []) {
              let localSubTop = await localSubTopicRepo.findOne({
                where: { id: cst.id },
              });
              if (!localSubTop) {
                localSubTop = newRow(localSubTopicRepo, {
                  id: cst.id,
                  name: cst.name,
                  topic_id: savedLocalTop.id,
                });
              } else {
                localSubTop.name = cst.name;
                localSubTop.topic_id = savedLocalTop.id;
              }
              const savedLocalSubTop = await saveRow(localSubTopicRepo, localSubTop);
              result.totalRecords++;
              result.processedRecords++;

              for (const cdt of cst.deepTopics || []) {
                let localDeepTop = await localDeepTopicRepo.findOne({
                  where: { id: cdt.id },
                });
                if (!localDeepTop) {
                  localDeepTop = newRow(localDeepTopicRepo, {
                    id: cdt.id,
                    name: cdt.name,
                    sub_topic_id: savedLocalSubTop.id,
                    simulation_url: cdt.simulation_url,
                  });
                } else {
                  localDeepTop.name = cdt.name;
                  localDeepTop.sub_topic_id = savedLocalSubTop.id;
                  localDeepTop.simulation_url = cdt.simulation_url;
                }
                const savedLocalDeepTop =
                  await saveRow(localDeepTopicRepo, localDeepTop);
                await this.ensureLocalSimulationFile(cdt.simulation_url);
                result.totalRecords++;
                result.processedRecords++;

                for (const cq of cdt.practiceQuestions || []) {
                  let localQ = await localQuestionRepo.findOne({
                    where: { id: cq.id },
                  });
                  if (!localQ) {
                    localQ = newRow(localQuestionRepo, {
                      id: cq.id,
                      deep_topic_id: savedLocalDeepTop.id,
                      blooms_id: cq.blooms_id,
                      difficulty_level: cq.difficulty_level,
                      question: cq.question,
                      options: cq.options,
                      answer: cq.answer,
                      solution: cq.solution,
                      label1: cq.label1,
                      label2: cq.label2,
                    });
                  } else {
                    localQ.question = cq.question;
                    localQ.options = cq.options;
                    localQ.answer = cq.answer;
                    localQ.solution = cq.solution;
                    localQ.difficulty_level = cq.difficulty_level;
                    localQ.blooms_id = cq.blooms_id;
                  }
                  await saveRow(localQuestionRepo, localQ);
                  result.totalRecords++;
                  result.processedRecords++;
                }
              }
            }
          }
        } catch (subError) {
          this.logger.error(
            `Error syncing subject ${cs.name}: ${subError.message}`,
          );
          result.failedRecords++;
          result.errors.push(subError.message);
        }
      }

      // 3. Prune unassigned subjects and classes for this school
      const localClassesForSchool = await localClassRepo.find({
        where: { school: { id: this.context.schoolId } },
        relations: ['subjects'],
      });

      for (const lc of localClassesForSchool) {
        for (const ls of lc.subjects || []) {
          if (!activeSyncedSubjectIds.has(ls.id)) {
            this.logger.log(
              `Removing unassigned subject: ${ls.name} (id: ${ls.id}) from school ${this.context.schoolId}`,
            );
            try {
              await this.context.localDataSource.query(
                `DELETE FROM user_class_enrollment WHERE subject_id = $1`,
                [ls.id],
              );
              await localSubjectRepo.delete(ls.id);
            } catch (delSubErr) {
              this.logger.error(
                `Error deleting unassigned subject ${ls.name}: ${delSubErr.message}`,
              );
            }
          }
        }

        if (!activeSyncedClassIds.has(lc.id)) {
          this.logger.log(
            `Removing unassigned class: ${lc.name} (id: ${lc.id}) from school ${this.context.schoolId}`,
          );
          try {
            await this.context.localDataSource.query(
              `DELETE FROM user_class_enrollment WHERE class_id = $1`,
              [lc.id],
            );
            await localClassRepo.delete(lc.id);
          } catch (delClsErr) {
            this.logger.error(
              `Error deleting unassigned class ${lc.name}: ${delClsErr.message}`,
            );
          }
        }
      }

      await setSequences(this.context.localDataSource);

      this.logger.log(
        `Curriculum pull completed: ${result.processedRecords} records processed`,
      );
      return result;
    } catch (error) {
      this.logger.error(`Curriculum pull failed: ${error.message}`, error.stack);
      result.failedRecords = result.totalRecords;
      result.errors.push(error.message);
      return result;
    }
  }

  /**
   * Download missing simulation / video asset from Cloud server into local UPLOADS_DIRECTORY
   * so offline students on a new/restored local machine can still play simulations.
   */
  private async ensureLocalSimulationFile(simulationUrl?: string): Promise<void> {
    if (!simulationUrl || !simulationUrl.startsWith('/uploads/')) return;

    const cloudServerUrl = process.env.CLOUD_SERVER_URL;
    if (!cloudServerUrl) return;

    const uploadsBaseDir =
      process.env.UPLOADS_DIRECTORY || path.join(__dirname, '../../../../uploads');
    const relativePath = simulationUrl.replace(/^\/uploads\//, '');
    const normalizedRel = path.normalize(relativePath).replace(/^(\.\.[/\\])+/, '');
    const localFilePath = path.join(uploadsBaseDir, normalizedRel);

    if (fs.existsSync(localFilePath) && fs.statSync(localFilePath).size > 0) {
      return; // Already present locally
    }

    const cloudOrigin = cloudServerUrl
      .replace(/\/graphql\/?$/, '')
      .replace(/\/+$/, '')
      .replace('://localhost:', '://127.0.0.1:')
      .replace('://localhost/', '://127.0.0.1/');
    const downloadUrl = `${cloudOrigin}${simulationUrl}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);
    try {
      const res = await fetch(downloadUrl, { signal: controller.signal });
      clearTimeout(timeoutId);
      if (!res.ok) {
        this.logger.warn(
          `Simulation download returned HTTP ${res.status} for ${downloadUrl}`,
        );
        return;
      }
      const buffer = Buffer.from(await res.arrayBuffer());
      fs.mkdirSync(path.dirname(localFilePath), { recursive: true });
      fs.writeFileSync(localFilePath, buffer);
      this.logger.log(`Downloaded simulation asset locally: ${localFilePath}`);
    } catch (err) {
      clearTimeout(timeoutId);
      this.logger.warn(
        `Failed downloading simulation asset ${downloadUrl}: ${err.message}`,
      );
    }
  }
}
