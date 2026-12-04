// Classes DTOs
export { AssignClassesToUserInput } from '../classes/dto/assign-class-to-user.input';
export { AssignClassesToBatchInput } from '../classes/dto/assign-class-to-batch.input';
export {
  ClassResponse,
  ClassAssignmentFailure,
  AssignClassesToUserResponse,
  BatchUserAssignmentSuccess,
  BatchUserAssignmentFailure,
  AssignClassesToBatchResponse,
} from '../classes/dto/class-response.dto';

// Subjects DTOs
export { SubjectResponse } from '../subjects/dto/subject-response.dto';
export { GetSubjectsByClassIdArgs } from '../subjects/dto/get-subjects-by-class-id.args';

// User DTOs
export { CreateTeacherInput } from '../user/dto/create-teacher.input';
export { CreateTeacherResponse } from '../user/dto/create-teacher-response.dto';

// Topics DTOs
export { TopicResponse } from '../topics/dto/topic-response.dto';
export { GetTopicsBySubjectIdArgs } from '../topics/dto/get-topics-by-subject-id.args';

// SubTopics DTOs
export { SubTopicResponse } from '../sub-topics/dto/sub-topic-response.dto';
export { GetSubTopicsByTopicIdArgs } from '../sub-topics/dto/get-sub-topics-by-topic-id.args';

// DeepTopics DTOs
export { DeepTopicResponse } from '../deep-topics/dto/deep-topic-response.dto';
export { GetDeepTopicsBySubTopicIdArgs } from '../deep-topics/dto/get-deep-topics-by-sub-topic-id.args';
