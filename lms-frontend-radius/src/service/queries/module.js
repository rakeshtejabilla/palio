export const getAllCourse = () => {
  return `
    query{
        getAllCourse{
            course_id
            course_title
            course_description
            course_content{
                 title
                value
            }
            course_price
            course_discount_price
            course_image
            what_you_will_learn {
             id
             description
            }
            skill_level
            is_subscribed
            suggested_courses
            topic{
                topic_id
                topic_title
                topic_description
                subTopic{
                    sub_topic_id
                    sub_topic_title
                    sub_topic_description
                }
            }
        }
    }`;
};

export const getAllCourseWithPublishStatus = (is_published) => {
  return `
    query{
        getAllCourse (is_published: ${is_published}){
            course_id
            course_title
            course_description
            course_content{
                 title
                value
            }
            course_price
            course_discount_price
            course_image
            what_you_will_learn {
             id
             description
            }
            skill_level
            is_subscribed
            topic{
                topic_id
                topic_title
                topic_description
                subTopic{
                    sub_topic_id
                    sub_topic_title
                    sub_topic_description
                }
            }
        }
    }`;
};

export const getAllUnscribedCoursesCourse = (user_id) => {
  return `
      query{
          getAllCourse(user_id: "${user_id}", is_published:true){
              course_id
              course_title
              course_description
              course_content{
                   title
                  value
              }
              course_price
              course_discount_price
              course_image
              what_you_will_learn {
               id
               description
              }
              skill_level
              is_subscribed
              topic{
                  topic_id
                  topic_title
                  topic_description
                  subTopic{
                      sub_topic_id
                      sub_topic_title
                      sub_topic_description
                  }
              }
          }
      }`;
};

export const getAllCourseInfoQuery = () => {
  return `
    query{
        getAllCourse{
            course_id
            course_title
            course_description
            course_image
            is_published
            topic{
              subTopic{
                sub_topic_id
                sub_topic_title
                type
              }  
            }
        }
    }`;
};

export const getAllUnsubscribedCourseInfoQuery = () => {
  return `
      query{
          getSubscribedCourses{
              course_id
              course_title
              course_description
              course_image
          }
      }`;
};

export const getCourse = (courseId) => {
  return `
        query{
            getCourse(course_id:"${courseId}"){
                course_id
                course_title
                course_description
                course_content{
                        title
                        value
                    }
                course_price
                course_discount_price
                course_image
                what_you_will_learn{
                        id
                        description
                    }
                skill_level
                is_subscribed
                is_published
                topic{
                    topic_id
                    topic_title
                    topic_description 
                    subTopic{
                        sub_topic_id
                        sub_topic_title
                        sub_topic_description
                        sub_topic_file
                        sub_topic_file_type 
                    }
                    quiz{
                        quiz_id
                        quiz_title
                        quiz_description
                        quiz_weightage
                        question{
                            question_id
                            question
                            question_type
                            question_weightage
                            randomized_order
                            answer{
                              answer_id
                              answer
                              is_correct
                              hint
                              order
                            }
                        }
                    } 
                    assignment{
                    assignment_id
                    assignment_title
                    assignment_file
                    start_date
                    end_date
                    assignment_weightage
                    submission_type
                    topic_id
                    is_published
                  }    
                }
           }
        }
    `;
};

export const getCourseWithUserId = (courseId, user_id) => {
  return `
          query{
              getCourse(course_id:"${courseId}", user_id: "${user_id}"){
                course_id
                course_title
                time
                course_description
                course_content {
                  title
                  value
                }
                course_price
                course_discount_price
                course_image
                what_you_will_learn {
                  id
                  description
                }
                skill_level
                is_subscribed
                is_published
                suggested_courses
                topic {
                  topic_id
                  topic_title
                  topic_description
                  is_viewed
                  time
                  order
                  subTopic {
                    sub_topic_id
                    sub_topic_title
                    type
                    order
                    sub_topic_description
                    sub_topic_file
                    sub_topic_file_type
                    is_viewed
                    sub_topic_url
                    time
                  }
                  quiz {
                    quiz_id
                    quiz_title
                    quiz_description
                    quiz_weightage
                    immediate_result
                    back_step
                    time
                    is_viewed
                    question {
                      question_id
                      question
                      question_type
                      question_weightage
                      randomized_order
                      answer {
                        answer_id
                        answer
                        is_correct
                        hint
                        order
                      }
                    }
                  }
                  assignment{
                    assignment_id
                    assignment_title
                    assignment_file
                    start_date
                    end_date
                    assignment_weightage
                    submission_type
                    topic_id
                    is_published
                    is_viewed
                  }  
                }       
             }
          }
      `;
};

export const createCourseQuery = (payload) => {
  const courseContent = JSON.stringify(payload.course_content).replace(
    /"([^"]+)":/g,
    "$1:"
  );
  return `mutation {
                createCourse(courseInputData:{
                    course_title:"${payload.course_title}",
                    course_description:"${payload.course_description}",
                    course_content:${courseContent},
                    course_price:"${payload.course_price}",
                    course_discount_price:"${payload.course_discount_price}",
                    skill_level:${payload.skill_level},
                    what_you_will_learn: ${JSON.stringify(payload.what_you_will_learn)},
                    topic: [${payload.topic}],
                    is_published: ${payload.is_published}
                    suggested_courses:${JSON.stringify(payload.suggested_courses)}
                }){
                    course_id
                    course_title
                    course_price
                    is_published
                    course_content{
                        title
                        value
                    }
                    course_description
                    course_discount_price
                    is_subscribed
                    what_you_will_learn{
                        id
                        description
                    }
                    skill_level
                    topic {
                        topic_id
                        topic_title
                        topic_description
                        subTopic {
                            sub_topic_id
                            sub_topic_title
                            sub_topic_description
                        }
                    }
                    suggested_courses
                }
            }
    `;
};

export const updateCourseQuery = (courseId, payload) => {
  const courseContent = JSON.stringify(payload.course_content).replace(
    /"([^"]+)":/g,
    "$1:"
  );
  return `
    mutation {
                updateCourse(course_id: "${courseId}",updateCourseData:{
                    course_title:"${payload.course_title}",
                    course_description:"${payload.course_description}",
                    course_content:${courseContent},
                    course_price:"${payload.course_price}",
                    course_discount_price:"${payload.course_discount_price}",
                    skill_level:${payload.skill_level},
                    what_you_will_learn: ${JSON.stringify(payload.what_you_will_learn)},
                    topic: [${payload.topic}],
                    is_published: ${payload.is_published}
                    suggested_courses:${JSON.stringify(payload.suggested_courses)}
                }){
                    course_id
                    course_title
                    course_price
                    is_published
                    course_content{
                        title
                        value
                    }
                    course_description
                    course_discount_price
                    is_subscribed
                    what_you_will_learn{
                        id
                        description
                    }
                    skill_level
                    topic {
                        topic_id
                        topic_title
                        topic_description
                        subTopic {
                            sub_topic_id
                            sub_topic_title
                            sub_topic_description
                        }
                    }
                    suggested_courses
                }
            }
    `;
};

export const getCoursesQuery = (courseIds) => {
  return `
    query {
  getCourses(
    course_ids: ${courseIds}
  ) {
    course_id
    course_title
    course_price
    course_discount_price
    course_image
  }
}
    `;
};

export const createQuizQuery = (quizData) => {
  // Map questions array to GraphQL format
  const questions = quizData.question
    .map((q) => {
      // Map answers array for each question
      const answers = q.answer
        .map(
          (ans) => `{
      answer: "${ans.answer}"
      is_correct: ${ans.is_correct} 
      hint: "${q.hint || ""}"
      order: ${ans.order}
    }`
        )
        .join(",");

      return `{
      question: "${q.question}"
      question_type: ${q.question_type}
      question_weightage: ${q.question_weightage}
      answer: [${answers}]
      randomized_order: ${q.randomized_order}
    }`;
    })
    .join(",");

  return `
    mutation {
      createQuiz(
        quizInputData: {
          topic_id: "${quizData.topic_id}"
          quiz_title: "${quizData.quiz_title}"
          quiz_description: "${quizData.quiz_description}"
          immediate_result: ${quizData.immediate_result}
          back_step: ${quizData.back_step}
          quiz_weightage: ${quizData.quiz_weightage}
          question: [${questions}]
          time: ${quizData.time}
        }
      ) {
        quiz_id
        quiz_title 
        quiz_description
        quiz_weightage
        time
        question {
          question_id
          question
          question_type
          question_weightage
          randomized_order
          answer {
            answer_id
            answer
            is_correct
            hint
            order
          }
        }
      }
    }
  `;
};

export const updateQuizQuery = (quizId, quizData) => {
  // Map questions array to GraphQL format
  const questions = quizData.question
    .map((q) => {
      // Map answers array for each question
      const answers = q.answer
        .map(
          (ans) => `{
      answer: "${ans.answer}"
      is_correct: ${ans.is_correct} 
      hint: "${q.hint || ""}"
      order: ${ans.order}
    }`
        )
        .join(",");

      return `{
      question: "${q.question}"
      question_type: ${q.question_type}
      question_weightage: ${q.question_weightage}
      answer: [${answers}]
      randomized_order: ${q.randomized_order}
    }`;
    })
    .join(",");

  return `
    mutation {
      updateQuiz(
      quiz_id:"${quizId}"
        quizInputData: {
          topic_id: "${quizData.topic_id}"
          quiz_title: "${quizData.quiz_title}"
          quiz_description: "${quizData.quiz_description}"
          immediate_result: ${quizData.immediate_result}
          back_step: ${quizData.back_step}
          quiz_weightage: ${quizData.quiz_weightage}
          question: [${questions}]
          time: ${quizData.time}
        }
      ) {
        quiz_id
        quiz_title 
        quiz_description
        quiz_weightage
        time
        question {
          question_id
          question
          question_type
          question_weightage
          randomized_order
          answer {
            answer_id
            answer
            is_correct
            hint
            order
          }
        }
      }
    }
  `;
};

export const getQuizQuery = (quizId) => {
  return `
        query{
            getQuiz(quiz_id:"${quizId}"){
              quiz_id
              quiz_title
              quiz_description
              quiz_weightage
              immediate_result
              back_step
              is_viewed
              question {
                question_id
                question
                question_type
                question_weightage
                randomized_order
                answer {
                  answer_id
                  answer
                  is_correct
                  hint
                  order
                }
              }
           }
        }
    `;
};

export const quizAttemptQuery = (quizId) => {
  return `
    mutation{
      quizAttempt(quiz_id:"${quizId}"){
        quiz_attempt_id
      }
    }
  `;
};

export const updateQuizAttemptQuery = (quizAttemptId, payload) => {
  return `
    mutation{
    updateQuizattempt(
    quiz_attempt_id: "${quizAttemptId}"
    quizAttemptInput: {
        question_id: "${payload.questionId}"
        user_answers: ["${payload.userAnswers}"]
      }
  ){
    correct_answer_ids
    }
  }
  `;
};

export const getQuizScoreQuery = (quizAttemptId) => {
  return `
    query{
      getQuizAttemptScore(quiz_attempt_id: "${quizAttemptId}"){
        user_score
        quiz_score
      }
    }
  `;
};

export const getTotalQuizScoreQuery = () => {
  return `
    mutation SubmitQuizAttempt($quiz_attempt_id: String!, $quizAttemptInput: [QuestionAttemtptInputDto!]!) {
      submitQuizattempt(quiz_attempt_id: $quiz_attempt_id, quizAttemptInput: $quizAttemptInput) {
        user_score
        quiz_score
      }
    }
`;
};

export const getAssignmentStudentsListQuery = (assignmentId) => {
  return `
    query {
      getAssignmentStudentsList(
        assignment_id: "${assignmentId}"
      ) {
        assignment_submission_stage
        assignment_submission_file
        assignment_submission_date
        assignment_submission_url
        user_assignment_score
        users{
          user_id
          first_name
        }
      }
    }
  `;
};

export const getStudentsEnrolledQuery = (courseId) => {
  return `
    query {
      getStudentsEnrolled(course_id: "${courseId}") {
        course_id
        course_title
        users {
          user_id
        }
      }
    }
  `;
};

export const getAllStudentsEnrolledQuery = (courseId) => {
  return `
    query {
      getStudentsEnrolled(course_id: "${courseId}") {
        course_id
        course_title
        users {
          user_id
          first_name
          last_name
          email_id
          is_active
          phone_number
        }
      }
    }
  `;
};

export const deleteAssignmentQuery = (assignmentId) => {
  return `
    mutation {
      deleteAssignment(assignment_id:"${assignmentId}"){
        message
        status
      }
    }
  `;
};

export const deleteQuizQuery = (quizId) => {
  return `
    query {
      deleteQuiz(quiz_id:"${quizId}"){
        message
        status
      }
    }
  `;
};

export const getParticipantsPerCourseQuery = (courseIds) => {
  return `
    query {
      getParticipantsPerCourse(course_ids: ${courseIds}) {
          xAxis
          yAxis
      }
    }
  `;
};

export const getCourseEngagementDurationQuery = (courseIds) => {
  return `
  query {
    getCourseEngagementDuration(course_ids: ${courseIds}) {
      xAxis
      yAxis
      yAxisTotal
    }
  }
  `;
};

export const getCourseCompletionRateQuery = (courseIds) => {
  return `
  query {
      getCourseCompletionRate(course_ids: ${courseIds}) {
        xAxis
        yAxis
      }
    }
  `;
};

export const getActiveUsersWekklyQuery = (courseIds) => {
  return `
      query {
        getActiveUsers(duration: WEEKLY, course_ids:  ${courseIds}) {
          xAxis
          yAxis
      }
    }
  `;
};

export const getActiveUsersMonthlyQuery = (courseIds) => {
  return `
      query {
        getActiveUsers(duration: MONTHLY, course_ids:  ${courseIds}) {
          xAxis
          yAxis
      }
    }
  `;
};

export const getUserPracticeModuleQuery = (deep_topic_id) => {
  return `
 query {
  getPracticeQuestion(
    deep_topic_id: ${deep_topic_id}
  ) {
    practice_question_id
    deep_topic_id
    blooms_id
    difficulty_level
    question
    options
    answer
    created_at
    solution
  }
}`
};



export const UserPracticeModule = (payload) => {
  const inputDataString = payload.questions.map(question => `{
    deep_topic_id: ${question.deep_topic_id}
    time_taken: ${question.timeSpent}
    blooms_id: ${question.blooms_id || 1}
    practice_question_id: ${question.practice_question_id}
    options: ${JSON.stringify([JSON.stringify(question.options)])}
    answer: ${JSON.stringify(question.answer)}
    selected_answer: ${question.selectedAnswer ? JSON.stringify(question.selectedAnswer) : 'null'}
    solution: ${JSON.stringify(question.solution || "")}
  }`).join('\n');

  return `
  mutation {
    submitAnswers(
      verdict: ${payload.status}
      ${payload.leftEarly ? "leftEarly: true" : ""}
      inputData: [${inputDataString}]
    ) {
      message
      blooms_id
      redirect
    }
  }`;
};