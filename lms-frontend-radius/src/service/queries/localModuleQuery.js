// ## Mutation: Submit Answers

export const submitAnswersQuery = (userId) => {
  return `
        mutation {
          submitAnswers(submitAnswersInput: {
            userId: ${userId},
            answers: [
              { questionId: 101, answer: "A" },
              { questionId: 102, answer: "C" }
            ]
          }) {
            correctCount
            totalCount
            details {
              questionId
              isCorrect
            }
          }
        }
    `;
};
