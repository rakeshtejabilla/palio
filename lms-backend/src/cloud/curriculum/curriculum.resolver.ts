import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { Optional, UseGuards } from '@nestjs/common';
import { CloudCurriculumService } from './curriculum.service';
import { CloudClass } from '../../database/entities/cloud/class.entity';
import { CloudSubject } from '../../database/entities/cloud/subject.entity';
import { CloudTopic } from '../../database/entities/cloud/topic.entity';
import { CloudSubTopic } from '../../database/entities/cloud/sub-topic.entity';
import { CloudDeepTopic } from '../../database/entities/cloud/deep-topic.entity';
import { CloudPracticeQuestion } from '../../database/entities/cloud/practice-question.entity';
import { CloudBloomsTaxonomy } from '../../database/entities/cloud/blooms-taxonomy.entity';
import { CloudSchoolSubjectAllocation } from '../../database/entities/cloud/school-subject-allocation.entity';
import { CloudSchoolClassAllocation } from '../../database/entities/cloud/school-class-allocation.entity';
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
import { SchoolAllocatedCurriculumResponse } from './dto/school-curriculum.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { CloudResolver } from '../../common/decorators/resolver-type.decorator';

@CloudResolver()
@Resolver()
export class CloudCurriculumResolver {
  constructor(@Optional() private readonly curriculumService?: CloudCurriculumService) {}

  // ----------------- Classes -----------------
  @Query(() => [CloudClass], { name: 'cloudClasses' })
  async getClasses(): Promise<CloudClass[]> {
    return this.curriculumService.findAllClasses();
  }

  @Mutation(() => CloudClass, { name: 'createCloudClass' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async createClass(
    @Args('input') input: CreateCloudClassInput,
  ): Promise<CloudClass> {
    return this.curriculumService.createClass(input);
  }

  // ----------------- Subjects -----------------
  @Query(() => [CloudSubject], { name: 'cloudSubjects' })
  async getSubjects(
    @Args('classId', { type: () => Int, nullable: true }) classId?: number,
  ): Promise<CloudSubject[]> {
    return this.curriculumService.findAllSubjects(classId);
  }

  @Mutation(() => CloudSubject, { name: 'createCloudSubject' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async createSubject(
    @Args('input') input: CreateCloudSubjectInput,
  ): Promise<CloudSubject> {
    return this.curriculumService.createSubject(input);
  }

  // ----------------- Topics -----------------
  @Query(() => [CloudTopic], { name: 'cloudTopics' })
  async getTopics(
    @Args('subjectId', { type: () => Int, nullable: true }) subjectId?: number,
  ): Promise<CloudTopic[]> {
    return this.curriculumService.findAllTopics(subjectId);
  }

  @Mutation(() => CloudTopic, { name: 'createCloudTopic' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async createTopic(
    @Args('input') input: CreateCloudTopicInput,
  ): Promise<CloudTopic> {
    return this.curriculumService.createTopic(input);
  }

  // ----------------- SubTopics -----------------
  @Query(() => [CloudSubTopic], { name: 'cloudSubTopics' })
  async getSubTopics(
    @Args('topicId', { type: () => Int, nullable: true }) topicId?: number,
  ): Promise<CloudSubTopic[]> {
    return this.curriculumService.findAllSubTopics(topicId);
  }

  @Mutation(() => CloudSubTopic, { name: 'createCloudSubTopic' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async createSubTopic(
    @Args('input') input: CreateCloudSubTopicInput,
  ): Promise<CloudSubTopic> {
    return this.curriculumService.createSubTopic(input);
  }

  // ----------------- Deep Topics -----------------
  @Query(() => [CloudDeepTopic], { name: 'cloudDeepTopics' })
  async getDeepTopics(
    @Args('subTopicId', { type: () => Int, nullable: true }) subTopicId?: number,
  ): Promise<CloudDeepTopic[]> {
    return this.curriculumService.findAllDeepTopics(subTopicId);
  }

  @Mutation(() => CloudDeepTopic, { name: 'createCloudDeepTopic' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async createDeepTopic(
    @Args('input') input: CreateCloudDeepTopicInput,
  ): Promise<CloudDeepTopic> {
    return this.curriculumService.createDeepTopic(input);
  }

  @Mutation(() => CloudDeepTopic, { name: 'updateCloudDeepTopicSimulation' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async updateDeepTopicSimulation(
    @Args('deepTopicId', { type: () => Int }) deepTopicId: number,
    @Args('simulationUrl') simulationUrl: string,
  ): Promise<CloudDeepTopic> {
    return this.curriculumService.updateDeepTopicSimulation(
      deepTopicId,
      simulationUrl,
    );
  }

  // ----------------- Practice Questions -----------------
  @Query(() => [CloudPracticeQuestion], { name: 'cloudPracticeQuestions' })
  async getPracticeQuestions(
    @Args('deepTopicId', { type: () => Int, nullable: true })
    deepTopicId?: number,
  ): Promise<CloudPracticeQuestion[]> {
    return this.curriculumService.findAllPracticeQuestions(deepTopicId);
  }

  @Mutation(() => CloudPracticeQuestion, {
    name: 'createCloudPracticeQuestion',
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async createPracticeQuestion(
    @Args('input') input: CreateCloudPracticeQuestionInput,
  ): Promise<CloudPracticeQuestion> {
    return this.curriculumService.createPracticeQuestion(input);
  }

  @Mutation(() => [CloudPracticeQuestion], {
    name: 'bulkCreateCloudPracticeQuestions',
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async bulkCreatePracticeQuestions(
    @Args('input') input: BulkCreateCloudPracticeQuestionsInput,
  ): Promise<CloudPracticeQuestion[]> {
    return this.curriculumService.bulkCreatePracticeQuestions(input);
  }

  // ----------------- Blooms Taxonomy -----------------
  @Query(() => [CloudBloomsTaxonomy], { name: 'cloudBloomsTaxonomy' })
  async getBloomsTaxonomy(): Promise<CloudBloomsTaxonomy[]> {
    return this.curriculumService.findAllBlooms();
  }

  // ----------------- School Allocations -----------------
  @Mutation(() => [CloudSchoolSubjectAllocation], {
    name: 'allocateSubjectsToSchool',
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async allocateSubjectsToSchool(
    @Args('input') input: AllocateSubjectsToSchoolInput,
  ): Promise<CloudSchoolSubjectAllocation[]> {
    return this.curriculumService.allocateSubjectsToSchool(input);
  }

  @Mutation(() => Boolean, { name: 'removeSubjectFromSchool' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async removeSubjectFromSchool(
    @Args('schoolId') schoolId: string,
    @Args('subjectId', { type: () => Int }) subjectId: number,
  ): Promise<boolean> {
    return this.curriculumService.removeSubjectFromSchool(schoolId, subjectId);
  }

  @Query(() => [CloudSubject], { name: 'schoolAllocatedSubjects' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin', 'admin')
  async getSchoolAllocatedSubjects(
    @Args('schoolId') schoolId: string,
  ): Promise<CloudSubject[]> {
    return this.curriculumService.getSchoolAllocatedSubjects(schoolId);
  }

  @Query(() => [CloudSchoolSubjectAllocation], { name: 'allSchoolAllocations' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async getAllSchoolAllocations(): Promise<CloudSchoolSubjectAllocation[]> {
    return this.curriculumService.getAllSchoolAllocations();
  }

  // ----------------- Multi-Tenant School Class Allocations -----------------
  @Mutation(() => [CloudSchoolClassAllocation], { name: 'allocateClassesToSchool' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async allocateClassesToSchool(
    @Args('schoolId') schoolId: string,
    @Args('classIds', { type: () => [Int] }) classIds: number[],
  ): Promise<CloudSchoolClassAllocation[]> {
    return this.curriculumService.allocateClassesToSchool(schoolId, classIds);
  }

  @Mutation(() => Boolean, { name: 'removeClassFromSchool' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async removeClassFromSchool(
    @Args('schoolId') schoolId: string,
    @Args('classId', { type: () => Int }) classId: number,
  ): Promise<boolean> {
    return this.curriculumService.removeClassFromSchool(schoolId, classId);
  }

  @Query(() => [CloudClass], { name: 'schoolAllocatedClasses' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin', 'admin')
  async getSchoolAllocatedClasses(
    @Args('schoolId') schoolId: string,
  ): Promise<CloudClass[]> {
    return this.curriculumService.getSchoolAllocatedClasses(schoolId);
  }

  @Query(() => [CloudSchoolClassAllocation], { name: 'allSchoolClassAllocations' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async getAllSchoolClassAllocations(): Promise<CloudSchoolClassAllocation[]> {
    return this.curriculumService.getAllSchoolClassAllocations();
  }

  // ----------------- Sync Curriculum Query -----------------
  @Query(() => SchoolAllocatedCurriculumResponse, {
    name: 'schoolAllocatedCurriculum',
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin', 'admin')
  async getSchoolAllocatedCurriculum(
    @Args('schoolId') schoolId: string,
  ): Promise<SchoolAllocatedCurriculumResponse> {
    return this.curriculumService.getSchoolAllocatedCurriculum(schoolId);
  }

  // ----------------- Update Mutations -----------------
  @Mutation(() => CloudClass, { name: 'updateCloudClass' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async updateClass(
    @Args('id', { type: () => Int }) id: number,
    @Args('name') name: string,
  ): Promise<CloudClass> {
    return this.curriculumService.updateClass(id, name);
  }

  @Mutation(() => CloudSubject, { name: 'updateCloudSubject' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async updateSubject(
    @Args('id', { type: () => Int }) id: number,
    @Args('name') name: string,
  ): Promise<CloudSubject> {
    return this.curriculumService.updateSubject(id, name);
  }

  @Mutation(() => CloudTopic, { name: 'updateCloudTopic' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async updateTopic(
    @Args('id', { type: () => Int }) id: number,
    @Args('name') name: string,
  ): Promise<CloudTopic> {
    return this.curriculumService.updateTopic(id, name);
  }

  @Mutation(() => CloudSubTopic, { name: 'updateCloudSubTopic' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async updateSubTopic(
    @Args('id', { type: () => Int }) id: number,
    @Args('name') name: string,
  ): Promise<CloudSubTopic> {
    return this.curriculumService.updateSubTopic(id, name);
  }

  @Mutation(() => CloudDeepTopic, { name: 'updateCloudDeepTopic' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async updateDeepTopic(
    @Args('id', { type: () => Int }) id: number,
    @Args('name') name: string,
  ): Promise<CloudDeepTopic> {
    return this.curriculumService.updateDeepTopic(id, name);
  }

  // ----------------- Delete Mutations -----------------
  @Mutation(() => Boolean, { name: 'deleteCloudClass' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async deleteClass(
    @Args('id', { type: () => Int }) id: number,
  ): Promise<boolean> {
    return this.curriculumService.deleteClass(id);
  }

  @Mutation(() => Boolean, { name: 'deleteCloudSubject' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async deleteSubject(
    @Args('id', { type: () => Int }) id: number,
  ): Promise<boolean> {
    return this.curriculumService.deleteSubject(id);
  }

  @Mutation(() => Boolean, { name: 'deleteCloudTopic' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async deleteTopic(
    @Args('id', { type: () => Int }) id: number,
  ): Promise<boolean> {
    return this.curriculumService.deleteTopic(id);
  }

  @Mutation(() => Boolean, { name: 'deleteCloudSubTopic' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async deleteSubTopic(
    @Args('id', { type: () => Int }) id: number,
  ): Promise<boolean> {
    return this.curriculumService.deleteSubTopic(id);
  }

  @Mutation(() => Boolean, { name: 'deleteCloudDeepTopic' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async deleteDeepTopic(
    @Args('id', { type: () => Int }) id: number,
  ): Promise<boolean> {
    return this.curriculumService.deleteDeepTopic(id);
  }

  /** Returns how many questions were deleted */
  @Mutation(() => Int, { name: 'deleteCloudPracticeQuestions' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async deletePracticeQuestions(
    @Args('ids', { type: () => [Int] }) ids: number[],
  ): Promise<number> {
    return this.curriculumService.deletePracticeQuestions(ids);
  }

  @Mutation(() => Boolean, { name: 'deleteCloudPracticeQuestion' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async deletePracticeQuestion(
    @Args('id', { type: () => Int }) id: number,
  ): Promise<boolean> {
    return this.curriculumService.deletePracticeQuestion(id);
  }
}
