import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { CloudClass } from '../../database/entities/cloud/class.entity';
import { CloudSubject } from '../../database/entities/cloud/subject.entity';
import { CloudTopic } from '../../database/entities/cloud/topic.entity';
import { CloudSubTopic } from '../../database/entities/cloud/sub-topic.entity';
import { CloudDeepTopic } from '../../database/entities/cloud/deep-topic.entity';
import { CloudPracticeQuestion } from '../../database/entities/cloud/practice-question.entity';
import { CloudBloomsTaxonomy } from '../../database/entities/cloud/blooms-taxonomy.entity';
import { CloudSchoolSubjectAllocation } from '../../database/entities/cloud/school-subject-allocation.entity';
import { CloudSchoolClassAllocation } from '../../database/entities/cloud/school-class-allocation.entity';
import { School } from '../../database/entities/cloud/school.entity';
import {
  CreateCloudClassInput,
  CreateCloudSubjectInput,
  CreateCloudTopicInput,
  CreateCloudSubTopicInput,
  CreateCloudDeepTopicInput,
  CreateCloudPracticeQuestionInput,
  BulkCreateCloudPracticeQuestionsInput,
  AllocateSubjectsToSchoolInput,
} from './dto/curriculum.inputs';
import {
  SchoolAllocatedCurriculumResponse,
  SchoolCurriculumClass,
} from './dto/school-curriculum.dto';

@Injectable()
export class CloudCurriculumService {
  private readonly logger = new Logger(CloudCurriculumService.name);

  constructor(
    @InjectRepository(CloudClass, 'cloud')
    private classRepo: Repository<CloudClass>,
    @InjectRepository(CloudSubject, 'cloud')
    private subjectRepo: Repository<CloudSubject>,
    @InjectRepository(CloudTopic, 'cloud')
    private topicRepo: Repository<CloudTopic>,
    @InjectRepository(CloudSubTopic, 'cloud')
    private subTopicRepo: Repository<CloudSubTopic>,
    @InjectRepository(CloudDeepTopic, 'cloud')
    private deepTopicRepo: Repository<CloudDeepTopic>,
    @InjectRepository(CloudPracticeQuestion, 'cloud')
    private questionRepo: Repository<CloudPracticeQuestion>,
    @InjectRepository(CloudBloomsTaxonomy, 'cloud')
    private bloomsRepo: Repository<CloudBloomsTaxonomy>,
    @InjectRepository(CloudSchoolSubjectAllocation, 'cloud')
    private allocationRepo: Repository<CloudSchoolSubjectAllocation>,
    @InjectRepository(CloudSchoolClassAllocation, 'cloud')
    private classAllocationRepo: Repository<CloudSchoolClassAllocation>,
    @InjectRepository(School, 'cloud')
    private schoolRepo: Repository<School>,
  ) {}

  // ----------------- Classes -----------------
  async findAllClasses(): Promise<CloudClass[]> {
    return this.classRepo.find({
      order: { id: 'ASC' },
      relations: ['subjects'],
    });
  }

  async createClass(input: CreateCloudClassInput): Promise<CloudClass> {
    const newClass = this.classRepo.create({ name: input.name });
    return this.classRepo.save(newClass);
  }

  // ----------------- Subjects -----------------
  async findAllSubjects(classId?: number): Promise<CloudSubject[]> {
    const where: any = {};
    if (classId) where.class_id = classId;
    return this.subjectRepo.find({
      where,
      order: { id: 'ASC' },
      relations: ['class', 'topics'],
    });
  }

  async createSubject(input: CreateCloudSubjectInput): Promise<CloudSubject> {
    const parentClass = await this.classRepo.findOneBy({ id: input.class_id });
    if (!parentClass) throw new NotFoundException(`Class with ID ${input.class_id} not found`);

    const newSubject = this.subjectRepo.create({
      name: input.name,
      class_id: input.class_id,
    });
    return this.subjectRepo.save(newSubject);
  }

  // ----------------- Topics -----------------
  async findAllTopics(subjectId?: number): Promise<CloudTopic[]> {
    const where: any = {};
    if (subjectId) where.subject_id = subjectId;
    return this.topicRepo.find({
      where,
      order: { id: 'ASC' },
      relations: ['subject', 'subTopics'],
    });
  }

  async createTopic(input: CreateCloudTopicInput): Promise<CloudTopic> {
    const parentSubject = await this.subjectRepo.findOneBy({ id: input.subject_id });
    if (!parentSubject) throw new NotFoundException(`Subject with ID ${input.subject_id} not found`);

    const newTopic = this.topicRepo.create({
      name: input.name,
      subject_id: input.subject_id,
    });
    return this.topicRepo.save(newTopic);
  }

  // ----------------- SubTopics -----------------
  async findAllSubTopics(topicId?: number): Promise<CloudSubTopic[]> {
    const where: any = {};
    if (topicId) where.topic_id = topicId;
    return this.subTopicRepo.find({
      where,
      order: { id: 'ASC' },
      relations: ['topic', 'deepTopics'],
    });
  }

  async createSubTopic(input: CreateCloudSubTopicInput): Promise<CloudSubTopic> {
    const parentTopic = await this.topicRepo.findOneBy({ id: input.topic_id });
    if (!parentTopic) throw new NotFoundException(`Topic with ID ${input.topic_id} not found`);

    const newSubTopic = this.subTopicRepo.create({
      name: input.name,
      topic_id: input.topic_id,
    });
    return this.subTopicRepo.save(newSubTopic);
  }

  // ----------------- Deep Topics -----------------
  async findAllDeepTopics(subTopicId?: number): Promise<CloudDeepTopic[]> {
    const where: any = {};
    if (subTopicId) where.sub_topic_id = subTopicId;
    return this.deepTopicRepo.find({
      where,
      order: { id: 'ASC' },
      relations: ['subTopic'],
    });
  }

  async createDeepTopic(input: CreateCloudDeepTopicInput): Promise<CloudDeepTopic> {
    const parentSubTopic = await this.subTopicRepo.findOneBy({ id: input.sub_topic_id });
    if (!parentSubTopic) throw new NotFoundException(`SubTopic with ID ${input.sub_topic_id} not found`);

    const newDeepTopic = this.deepTopicRepo.create({
      name: input.name,
      sub_topic_id: input.sub_topic_id,
      simulation_url: input.simulation_url || null,
    });
    return this.deepTopicRepo.save(newDeepTopic);
  }

  async findDeepTopicById(deepTopicId: number): Promise<CloudDeepTopic> {
    const deepTopic = await this.deepTopicRepo.findOneBy({ id: deepTopicId });
    if (!deepTopic) throw new NotFoundException(`DeepTopic with ID ${deepTopicId} not found`);
    return deepTopic;
  }

  async updateDeepTopicSimulation(deepTopicId: number, simulationUrl: string | null): Promise<CloudDeepTopic> {
    const deepTopic = await this.deepTopicRepo.findOneBy({ id: deepTopicId });
    if (!deepTopic) throw new NotFoundException(`DeepTopic with ID ${deepTopicId} not found`);

    deepTopic.simulation_url = simulationUrl || null;
    return this.deepTopicRepo.save(deepTopic);
  }

  async findSubjectById(subjectId: number): Promise<CloudSubject | null> {
    return this.subjectRepo.findOneBy({ id: subjectId });
  }

  async updateSubjectPdf(subjectId: number, pdfUrl: string | null): Promise<CloudSubject> {
    const subject = await this.subjectRepo.findOneBy({ id: subjectId });
    if (!subject) throw new NotFoundException(`Subject with ID ${subjectId} not found`);
    subject.pdf_url = pdfUrl || null;
    return this.subjectRepo.save(subject);
  }

  /**
   * Everything about one subject, for "View Details" and "Export Curriculum":
   * its class, topics > sub-topics > deep topics, questions and the schools
   * it is allocated to. Deleted rows are left out (soft delete).
   */
  async getSubjectOverview(subjectId: number) {
    const subject = await this.subjectRepo.findOne({
      where: { id: subjectId },
      relations: ['class'],
    });
    if (!subject) throw new NotFoundException(`Subject with ID ${subjectId} not found`);

    const topics = await this.topicRepo.find({
      where: { subject_id: subjectId },
      order: { id: 'ASC' },
    });
    const topicIds = topics.map((t) => t.id);
    const subTopics = topicIds.length
      ? await this.subTopicRepo.find({ where: { topic_id: In(topicIds) }, order: { id: 'ASC' } })
      : [];
    const subTopicIds = subTopics.map((s) => s.id);
    const deepTopics = subTopicIds.length
      ? await this.deepTopicRepo.find({ where: { sub_topic_id: In(subTopicIds) }, order: { id: 'ASC' } })
      : [];
    const deepTopicIds = deepTopics.map((d) => d.id);
    const questions = deepTopicIds.length
      ? await this.questionRepo.find({
          where: { deep_topic_id: In(deepTopicIds) },
          order: { deep_topic_id: 'ASC', id: 'ASC' },
        })
      : [];
    const blooms = await this.bloomsRepo.find();

    const allocations = await this.allocationRepo.find({
      where: { subject_id: subjectId, is_active: true },
      relations: ['school'],
    });
    const schools = allocations
      .map((a) => a.school)
      .filter((s) => s && !s.deleted_at)
      .map((s) => ({ id: s.id, name: s.name, school_code: s.school_code ?? null }))
      .sort((a, b) => a.name.localeCompare(b.name));

    return { subject, topics, subTopics, deepTopics, questions, blooms, schools };
  }

  // ----------------- Practice Questions -----------------
  async findAllPracticeQuestions(deepTopicId?: number): Promise<CloudPracticeQuestion[]> {
    const where: any = {};
    if (deepTopicId) where.deep_topic_id = deepTopicId;
    return this.questionRepo.find({
      where,
      order: { id: 'ASC' },
      relations: ['deepTopic', 'bloomsTaxonomy'],
    });
  }

  async createPracticeQuestion(input: CreateCloudPracticeQuestionInput): Promise<CloudPracticeQuestion> {
    const deepTopic = await this.deepTopicRepo.findOneBy({ id: input.deep_topic_id });
    if (!deepTopic) throw new NotFoundException(`DeepTopic with ID ${input.deep_topic_id} not found`);

    const question = this.questionRepo.create({
      deep_topic_id: input.deep_topic_id,
      blooms_id: input.blooms_id,
      difficulty_level: input.difficulty_level || 'Medium',
      question: input.question,
      options: input.options || null,
      answer: input.answer || null,
      solution: input.solution || null,
      label1: input.label1 || null,
      label2: input.label2 || null,
      label3: input.label3 || null,
      label4: input.label4 || null,
    });
    return this.questionRepo.save(question);
  }

  async bulkCreatePracticeQuestions(input: BulkCreateCloudPracticeQuestionsInput): Promise<CloudPracticeQuestion[]> {
    if (!input.questions || input.questions.length === 0) {
      throw new BadRequestException('Questions list cannot be empty');
    }

    const createdEntities = input.questions.map((q) =>
      this.questionRepo.create({
        deep_topic_id: q.deep_topic_id,
        blooms_id: q.blooms_id,
        difficulty_level: q.difficulty_level || 'Medium',
        question: q.question,
        options: q.options || null,
        answer: q.answer || null,
        solution: q.solution || null,
        label1: q.label1 || null,
        label2: q.label2 || null,
        label3: q.label3 || null,
        label4: q.label4 || null,
      }),
    );

    return this.questionRepo.save(createdEntities);
  }

  // ----------------- Blooms Taxonomy -----------------
  async findAllBlooms(): Promise<CloudBloomsTaxonomy[]> {
    return this.bloomsRepo.find({ order: { id: 'ASC' } });
  }

  // ----------------- Multi-Tenant School Allocations -----------------
  async allocateSubjectsToSchool(input: AllocateSubjectsToSchoolInput): Promise<CloudSchoolSubjectAllocation[]> {
    const school = await this.schoolRepo.findOneBy({ id: input.school_id });
    if (!school) throw new NotFoundException(`School with ID ${input.school_id} not found`);

    const results: CloudSchoolSubjectAllocation[] = [];
    for (const subjectId of input.subject_ids) {
      const subject = await this.subjectRepo.findOneBy({ id: subjectId });
      if (!subject) continue;

      let allocation = await this.allocationRepo.findOne({
        where: { school_id: input.school_id, subject_id: subjectId },
      });

      if (!allocation) {
        allocation = this.allocationRepo.create({
          school_id: input.school_id,
          subject_id: subjectId,
          is_active: true,
        });
      } else {
        allocation.is_active = true;
      }
      results.push(await this.allocationRepo.save(allocation));
    }
    return results;
  }

  async removeSubjectFromSchool(schoolId: string, subjectId: number): Promise<boolean> {
    const allocation = await this.allocationRepo.findOne({
      where: { school_id: schoolId, subject_id: subjectId },
    });
    if (allocation) {
      await this.allocationRepo.remove(allocation);
    }
    return true;
  }

  async getSchoolAllocatedSubjects(schoolId: string): Promise<CloudSubject[]> {
    const allocations = await this.allocationRepo.find({
      where: { school_id: schoolId, is_active: true },
      relations: ['subject', 'subject.class', 'subject.topics'],
    });
    return allocations.map((a) => a.subject).filter(Boolean);
  }

  async getAllSchoolAllocations(): Promise<CloudSchoolSubjectAllocation[]> {
    return this.allocationRepo.find({
      relations: ['school', 'subject', 'subject.class'],
      order: { allocated_at: 'DESC' },
    });
  }

  // ----------------- Multi-Tenant School Class Allocations -----------------
  async allocateClassesToSchool(schoolId: string, classIds: number[]): Promise<CloudSchoolClassAllocation[]> {
    const school = await this.schoolRepo.findOneBy({ id: schoolId });
    if (!school) throw new NotFoundException(`School with ID ${schoolId} not found`);

    const results: CloudSchoolClassAllocation[] = [];
    for (const classId of classIds) {
      const cls = await this.classRepo.findOneBy({ id: classId });
      if (!cls) continue;

      let allocation = await this.classAllocationRepo.findOne({
        where: { school_id: schoolId, class_id: classId },
      });

      if (!allocation) {
        allocation = this.classAllocationRepo.create({
          school_id: schoolId,
          class_id: classId,
          is_active: true,
        });
      } else {
        allocation.is_active = true;
      }
      results.push(await this.classAllocationRepo.save(allocation));
    }
    return results;
  }

  async removeClassFromSchool(schoolId: string, classId: number): Promise<boolean> {
    const allocation = await this.classAllocationRepo.findOne({
      where: { school_id: schoolId, class_id: classId },
    });
    if (allocation) {
      await this.classAllocationRepo.remove(allocation);
    }
    return true;
  }

  async getSchoolAllocatedClasses(schoolId: string): Promise<CloudClass[]> {
    const allocations = await this.classAllocationRepo.find({
      where: { school_id: schoolId, is_active: true },
      relations: ['class'],
    });
    return allocations.map((a) => a.class).filter(Boolean);
  }

  async getAllSchoolClassAllocations(): Promise<CloudSchoolClassAllocation[]> {
    return this.classAllocationRepo.find({
      relations: ['school', 'class'],
      order: { allocated_at: 'DESC' },
    });
  }

  // ----------------- Full School Curriculum for Sync Engine -----------------
  async getSchoolAllocatedCurriculum(schoolId: string): Promise<SchoolAllocatedCurriculumResponse> {
    const school = await this.schoolRepo.findOneBy({ id: schoolId });
    if (!school) throw new NotFoundException(`School with ID ${schoolId} not found`);

    // 1. Fetch Class Allocations
    const classAllocations = await this.classAllocationRepo.find({
      where: { school_id: schoolId, is_active: true },
      relations: ['class'],
    });

    const classMap = new Map<number, SchoolCurriculumClass>();
    for (const ca of classAllocations) {
      if (ca.class) {
        classMap.set(ca.class.id, {
          id: ca.class.id,
          name: ca.class.name,
          subjects: [],
        });
      }
    }

    // 2. Fetch Subject Allocations
    const allocations = await this.allocationRepo.find({
      where: { school_id: schoolId, is_active: true },
    });
    const allocatedSubjectIds = allocations.map((a) => a.subject_id);

    let totalQuestions = 0;
    let subjects: CloudSubject[] = [];

    if (allocatedSubjectIds.length > 0) {
      subjects = await this.subjectRepo.find({
        where: { id: In(allocatedSubjectIds) },
        relations: [
          'class',
          'topics',
          'topics.subTopics',
          'topics.subTopics.deepTopics',
          'topics.subTopics.deepTopics.practiceQuestions',
        ],
        order: { id: 'ASC' },
      });

      for (const sub of subjects) {
        const cls = sub.class;
        if (!cls) continue;

        if (!classMap.has(cls.id)) {
          classMap.set(cls.id, {
            id: cls.id,
            name: cls.name,
            subjects: [],
          });
        }

        const transformedTopics = (sub.topics || []).map((t) => ({
          id: t.id,
          subject_id: t.subject_id,
          name: t.name,
          subTopics: (t.subTopics || []).map((st) => ({
            id: st.id,
            topic_id: st.topic_id,
            name: st.name,
            deepTopics: (st.deepTopics || []).map((dt) => {
              const questions = (dt.practiceQuestions || []).map((q) => {
                totalQuestions++;
                return {
                  id: q.id,
                  deep_topic_id: q.deep_topic_id,
                  blooms_id: q.blooms_id,
                  difficulty_level: q.difficulty_level,
                  question: q.question,
                  options: q.options,
                  answer: q.answer,
                  solution: q.solution,
                  label1: q.label1,
                  label2: q.label2,
                };
              });
              return {
                id: dt.id,
                sub_topic_id: dt.sub_topic_id,
                name: dt.name,
                simulation_url: dt.simulation_url,
                practiceQuestions: questions,
              };
            }),
          })),
        }));

        classMap.get(cls.id)!.subjects!.push({
          id: sub.id,
          class_id: sub.class_id,
          name: sub.name,
          topics: transformedTopics,
        });
      }
    }

    return {
      school_id: schoolId,
      school_name: school.name,
      classes: Array.from(classMap.values()),
      total_subjects: subjects.length,
      total_questions: totalQuestions,
    };
  }

  async updateClass(id: number, name: string): Promise<CloudClass> {
    const cls = await this.classRepo.findOneBy({ id });
    if (!cls) throw new NotFoundException('Class not found');
    cls.name = name;
    return this.classRepo.save(cls);
  }

  async updateSubject(id: number, name: string): Promise<CloudSubject> {
    const sub = await this.subjectRepo.findOneBy({ id });
    if (!sub) throw new NotFoundException('Subject not found');
    sub.name = name;
    return this.subjectRepo.save(sub);
  }

  async updateTopic(id: number, name: string): Promise<CloudTopic> {
    const top = await this.topicRepo.findOneBy({ id });
    if (!top) throw new NotFoundException('Topic not found');
    top.name = name;
    return this.topicRepo.save(top);
  }

  async updateSubTopic(id: number, name: string): Promise<CloudSubTopic> {
    const st = await this.subTopicRepo.findOneBy({ id });
    if (!st) throw new NotFoundException('Subtopic not found');
    st.name = name;
    return this.subTopicRepo.save(st);
  }

  async updateDeepTopic(id: number, name: string): Promise<CloudDeepTopic> {
    const dt = await this.deepTopicRepo.findOneBy({ id });
    if (!dt) throw new NotFoundException('DeepTopic not found');
    dt.name = name;
    return this.deepTopicRepo.save(dt);
  }

  async deleteClass(id: number): Promise<boolean> {
    const res = await this.classRepo.delete(id);
    return (res.affected ?? 0) > 0;
  }

  async deleteSubject(id: number): Promise<boolean> {
    const res = await this.subjectRepo.delete(id);
    return (res.affected ?? 0) > 0;
  }

  async deleteTopic(id: number): Promise<boolean> {
    const res = await this.topicRepo.delete(id);
    return (res.affected ?? 0) > 0;
  }

  async deleteSubTopic(id: number): Promise<boolean> {
    const res = await this.subTopicRepo.delete(id);
    return (res.affected ?? 0) > 0;
  }

  async deleteDeepTopic(id: number): Promise<boolean> {
    const res = await this.deepTopicRepo.delete(id);
    return (res.affected ?? 0) > 0;
  }

  async deletePracticeQuestions(ids: number[]): Promise<number> {
    if (!ids.length) return 0;
    const res = await this.questionRepo.delete({ id: In(ids) });
    return res.affected ?? 0;
  }

  async deletePracticeQuestion(id: number): Promise<boolean> {
    const res = await this.questionRepo.delete(id);
    return (res.affected ?? 0) > 0;
  }
}
