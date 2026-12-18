import { Navigate, useRoutes } from "react-router-dom";
// import Login from "../Pages/authPages/Login";
import CourcesPage from "../Pages/userPage/courcesPage/CourcesPage";
import CourseDetailComponent from "../Pages/userPage/CourseDetailPage/CourseDetailComponent";
// import HomePage from "../Pages/home/HomePage";
import CoursePage from "../Pages/coursesPage/CoursePage";
import CourseDetailspage from "../Pages/courseDetailsPage/CourseDetailspage";
import CourseLearningPage from "../Pages/courseLearning/CourseLearningPage";
import AdminDashBoardPage from "../Pages/dashBoardPage/AdminDashBoardPage";
import StudentDashBoardPage from "../Pages/dashBoardPage/StudentDashBoardPage";
import CourseMgntPage from "../Pages/dashBoardPage/CourseMgntPage";
import SignUpLoginPage from "../Pages/authPages/SignUpLoginPage";
import NotFoundPage from "../Pages/NotFoundPage";
// import Quiz_MultipleChoice from "../Pages/quizPage/Quiz_MultipleChoice";
import CourseViewPage from "../Pages/coursesPage/CourseViewPage";
import EmptyCartPage from "../Pages/cartPages/EmptyCartPage";
import CartPageCourses from "../Pages/cartPages/CartPageCourses";
import CartPageSuccess from "../Pages/cartPages/CartPageSuccess";

import QuizContainer from "../Pages/quizPage/QuizContainer";
import Quiz_User_Screen from "../Pages/quizPage/Quiz_User_Screen";
import ResetPassword from "../Pages/forgetPasswordPages/ResetPassword";
import EmailVerificationSucess from "../Pages/forgetPasswordPages/EmailVerificationSucess";
import UserDetailsPage from "../component/UserDetails/UserDetailsPage";
import AssignmentManagement from "../component/dashBoard/AssignmentManagement";
import StudentsEnrolledManagement from "../component/dashBoard/StudentsEnrolledManagement";
import RegistrationSuccessPage from "../Pages/RegistrationSuccessPage";
import RadiusQuizPage from "../Pages/radiusPracticeModulePages/RadiusQuizPage";
import PalioManagement from "../Pages/palio/PalioManagement";
import PalioTopics from "../Pages/palio/PalioTopics";
import PalioSubTopicsManagement from "../Pages/palio/PalioSubTopicsManagement";
import PalioDeepSubTopicsManagement from "../Pages/palio/PalioDeepSubTopicsManagement";
import PalioStudentsManagement from "../Pages/palio/PalioStudentsManagement";
import PalioStdSubTopicsMgnmt from "../Pages/palio/PalioStdSubTopicsMgmnt";
import TeacherDashBoardPage from "../Pages/dashBoardPage/TeacherDashBoardPage";
import PalioTeacherMgmnt from "../Pages/palio/PalioTeacherMgmnt";
import PalioTeacherSubTopicsMgnmt from "../Pages/palio/PalioTeacherSubTopicsMgnmt";
import PalioTeacherDeepSubTopicsManagement from "../Pages/palio/PalioTeacherDeepSubTopicsMgmnt";
import PalioStdDeepSubTopicsManagement from "../Pages/palio/PalioStdDeepSubTopicsMgmnt";
// import PalioStdViewPageMgmnt from "../Pages/palio/PalioStdViewPageMgnmt";
import SimulationViewer from "../Pages/radiusSimulationModulesPage/SimulationViewerPage";
import PalioStudentDashBoard from "../component/dashBoard/PalioStudentDashBoard";
import VideoPlayer from "../Pages/radiusSimulationModulesPage/VideoPlayer";
import HeatMapAnalytics from "../component/analytics/HeatMapAnalytics";
import SimulationDashboard from "../component/simulationVideoComponent/SimulationDashboard";
import VideoDashboard from "../component/simulationVideoComponent/VideoDashboard";
import CloudLoginPage from "../Pages/cloudPages/CloudLoginPage";
import CloudDashboardWrapper from "../component/cloudComponents/CloudDashboardWrapper";
import CloudStudentAnalytics from "../Pages/cloudPages/CloudStudentAnalytics";
import { getCurrentUser } from "../utils/getCurrentUser";
// Dashboard components for nested routing
import PalioDashBoard from "../component/dashBoard/PalioDashBoard";
import DashBoardUserMgmnt from "../component/dashBoard/DashBoardUserMgmnt";
import DashBoardAdminReportMgmnt from "../component/dashBoard/DashBoardAdminReportMgmnt";
import BatchesViewPage from "../Pages/batches/BatchesViewPage";
import PalioTeacherDashBoard from "../component/dashBoard/PalioTeacherDashBoard";
import DashBoardPalioUserMgmnt from "../component/dashBoard/DashBoardPalioUserMgmt";
import StudentAnalytics from "../component/analytics/StudentAnalytics";
import LearningPage from "../Pages/radiusSimulationModulesPage/LearningPage";
import LocalStudentAnalytics from "../Pages/localAnalytics/LocalStudentAnalyticsPage";

const RequireAuth = ({ children }) => {
  const token = window.localStorage.getItem("token");

  const currentUser = getCurrentUser();

  const role = currentUser.role;
  if (!token) {
    return <Navigate to="/login" replace />;
  } else if (token && (role === "admin" || role === "superAdmin")) {
    return children;
  } else {
    return <NotFoundPage />;
  }
};

const TeacherRequireAuth = ({ children }) => {
  const token = window.localStorage.getItem("token");
  // const role = window.localStorage.getItem("role");
  const currentUser = getCurrentUser();

  const role = currentUser.role;
  if (!token) {
    return <Navigate to="/login" replace />;
  } else if (token && role === "teacher") {
    return children;
  } else {
    return <NotFoundPage />;
  }
};

const CloudSuperAdminRequireAuth = ({ children }) => {
  const token = window.localStorage.getItem("token");
  const userDetails = getCurrentUser();
  if (!token) {
    return <Navigate to="/cloud/login" replace />;
  } else if (token && userDetails.role === "superadmin") {
    return children;
  } else {
    return <NotFoundPage />;
  }
};

const CloudAdminRequireAuth = ({ children }) => {
  const token = window.localStorage.getItem("token");
  const userDetails = getCurrentUser();
  if (!token) {
    return <Navigate to="/cloud/login" replace />;
  } else if (token && userDetails.role === "admin") {
    return children;
  } else {
    return <NotFoundPage />;
  }
};

const CloudAdminOrSuperAdminRequireAuth = ({ children }) => {
  const token = window.localStorage.getItem("token");
  const userDetails = getCurrentUser();
  if (!token) {
    return <Navigate to="/cloud/login" replace />;
  } else if (token && (userDetails.role === "admin" || userDetails.role === "superadmin")) {
    return children;
  } else {
    return <NotFoundPage />;
  }
};

const StudentRequireAuth = ({ children }) => {
  const token = window.localStorage.getItem("token");
  // const role = window.localStorage.getItem("role");
  const currentUser = getCurrentUser();

  const role = currentUser.role;
  if (!token) {
    return <Navigate to="/login" replace />;
  } else if (token && role === "student") {
    return children;
  } else {
    return <NotFoundPage />;
  }
};

function Routes() {
  return useRoutes([
    {
      path: "/cloud",
      children: [
        {
          path: "login",
          element: <CloudLoginPage />,
        },
        {
          path: "dashboard",
          element: (
            <CloudAdminOrSuperAdminRequireAuth>
              <CloudDashboardWrapper />
            </CloudAdminOrSuperAdminRequireAuth>
          ),
        },
        {
          path: "analytics",
          element: (
            <CloudSuperAdminRequireAuth>
              <CloudDashboardWrapper />
            </CloudSuperAdminRequireAuth>
          ),
        },
        {
          path: "analytics/user/:id",
          element: (
            <CloudSuperAdminRequireAuth>
              <CloudStudentAnalytics />
            </CloudSuperAdminRequireAuth>
          ),
        },
      ],
    },
    { path: "/", element: <Navigate to="/login" replace /> },
    {
      path: "/login",
      element: <SignUpLoginPage />,
    },
    {
      path: "/signup",
      element: <SignUpLoginPage />,
    },
    {
      path: "/registration-success",
      element: <RegistrationSuccessPage />,
    },
    {
      path: "/verify",
      element: <EmailVerificationSucess />,
    },
    { path: "/courses", element: <CoursePage /> },
    { path: "/courses/:id", element: <CourseDetailspage /> },
    { path: "/courses/:id/learning", element: <CourseLearningPage /> },
    { path: "/user/allcourses", element: <CourcesPage /> },
    { path: "/user/course", element: <CourseDetailComponent /> },
    { path: "/reset", element: <ResetPassword /> },
    { path: "/RadiusQuizPage/:id", element: <RadiusQuizPage /> },
    {
      path: "/RadiusQuizPage/subTopicId/:subTopicId/deepTopicId/:deepTopicId",
      element: <RadiusQuizPage />,
    },

    { path: "/SimulationViewer/:id", element: <SimulationViewer /> },
    { path: "/VideoPlayer", element: <VideoPlayer /> },
    { path: "/HeatMapAnalytics", element: <HeatMapAnalytics /> },
    {
      path: "/simulation-dashboard/:subjectName/:subjectId/:topicId",
      element: (
        <RequireAuth>
          <SimulationDashboard />
        </RequireAuth>
      ),
    },
    {
      path: "/video-dashboard/:subjectName/:subjectId/:topicId",
      element: (
        <RequireAuth>
          <VideoDashboard />
        </RequireAuth>
      ),
    },
    {
      path: "/admin",
      element: (
        <RequireAuth>
          <AdminDashBoardPage />
        </RequireAuth>
      ),
      children: [
        {
          index: true,
          element: <Navigate to="palio_management" replace />
        },
        {
          path: "palio_management",
          element: <PalioDashBoard />
        },
        {
          path: "user_management",
          element: <DashBoardUserMgmnt />
        },
        {
          path: "analytics",
          element: <DashBoardAdminReportMgmnt />
        },
        {
          path: "batches",
          element: <BatchesViewPage />
        },
        {
          path: "analytics/user/:id",
          element: <LocalStudentAnalytics />
        }
      ]
    },
    {
      path: "/dashboard",
      element: <Navigate to="/admin" replace />
    },

    {
      path: "/teacher",
      element: (
        <TeacherRequireAuth>
          <TeacherDashBoardPage />
        </TeacherRequireAuth>
      ),
      children: [
        {
          index: true,
          element: <Navigate to="palio_management" replace />
        },
        {
          path: "palio_management",
          element: <PalioTeacherDashBoard />
        },
        {
          path: "student_management",
          element: <DashBoardPalioUserMgmnt />
        },
        {
          path: "analytics",
          element: <DashBoardAdminReportMgmnt />
        },
        {
          path: "analytics/user/:id",
          element: <LocalStudentAnalytics />
        }
      ]
    },
    {
      path: "/teacher/dashboard",
      element: <Navigate to="/teacher" replace />
    },
    {
      path: "/student",
      element: (
        <StudentRequireAuth>
          <StudentDashBoardPage />
        </StudentRequireAuth>
      ),
      children: [
        {
          index: true,
          element: <Navigate to="subjects" replace />
        },
        {
          path: "subjects",
          element: <PalioStudentDashBoard />
        },
        {
          path: "analytics/user/:id",
          element: <LocalStudentAnalytics />
        },
        {
          path: "radiusLearning",
          element: <LearningPage />,
        },
      ],
    },
    {
      path: "/student/dashboard",
      element: <Navigate to="/student" replace />
    },
    {
      path: "/student/dashboard/radiusLearning",
      element: (
        <StudentRequireAuth>
          <StudentDashBoardPage />
        </StudentRequireAuth>
      ),
      children: [
        {
          index: true,
          element: <LearningPage />,
        },
      ],
    },
    {
      path: "/RadiusQuizPage/subTopicId/:subTopicId/deepTopicId/:deepTopicId",
      element: (
        <StudentRequireAuth>
          <RadiusQuizPage />
        </StudentRequireAuth>
      ),
    },
    // {
    //   path:"/DashBoard/PalioStudentDashBoard",
    //   element:(
    //     <
    //   )
    // },
    {
      path: "/dashboard/create/course",
      element: (
        <RequireAuth>
          <CourseMgntPage />
        </RequireAuth>
      ),
    },
    {
      path: "/dashboard/edit/course/:id",
      element: (
        <RequireAuth>
          <CourseMgntPage />
        </RequireAuth>
      ),
    },
    {
      // path: "/quizPage/course/:courseId/subTopic/:subTopicId",
      // path: "/quizPage/topicId/:topicId/quizId/:quizId/courseId/:courseId",
      path: "/quizPage/quizId/:quizId/courseId/:courseId",
      element: (
        <StudentRequireAuth>
          <Quiz_User_Screen />
        </StudentRequireAuth>
      ),
    },
    {
      path: "/createQuiz/:courseId",
      element: (
        <RequireAuth>
          <QuizContainer />
        </RequireAuth>
      ),
    },
    {
      path: "*",
      element: <NotFoundPage />,
    },
    {
      path: "/palio-topics-page/:cls/:subject",
      element: (
        <RequireAuth>
          <PalioManagement />
        </RequireAuth>
      ),
    },
    {
      path: "/palio-teacher-topics-page/:cls/:subject",
      element: (
        <TeacherRequireAuth>
          <PalioTeacherMgmnt />
        </TeacherRequireAuth>
      ),
    },
    {
      path: "/palio-student-topics-page/:cls/:subject",
      element: (
        <StudentRequireAuth>
          <PalioStudentsManagement />
        </StudentRequireAuth>
      ),
    },
    {
      path: "/palio-subtopics-page/:cls/:subject/:topic",
      element: (
        <RequireAuth>
          <PalioSubTopicsManagement />
        </RequireAuth>
      ),
    },
    {
      path: "/palio-teacher-subtopics-page/:cls/:subject/:topic",
      element: (
        <TeacherRequireAuth>
          <PalioTeacherSubTopicsMgnmt />
        </TeacherRequireAuth>
      ),
    },
    {
      path: "/palio-student-subtopics-page/:cls/:subject/:topic",
      element: (
        <StudentRequireAuth>
          <PalioStdSubTopicsMgnmt />
        </StudentRequireAuth>
      ),
    },
    {
      path: "/palio-deepsubtopics-page/:cls/:subject/:topic/:subtopic",
      element: (
        <RequireAuth>
          <PalioDeepSubTopicsManagement />
        </RequireAuth>
      ),
    },
    {
      path: "/palio-teacher-deepsubtopics-page/:cls/:subject/:topic/:subtopic",
      element: (
        <TeacherRequireAuth>
          <PalioTeacherDeepSubTopicsManagement />
        </TeacherRequireAuth>
      ),
    },
    {
      path: "/palio-student-deepsubtopics-page/:cls/:subject/:topic/:subtopic",
      element: (
        <StudentRequireAuth>
          <PalioStdDeepSubTopicsManagement />
        </StudentRequireAuth>
      ),
    },
    // {
    //   path: "/palio-student-view-page/:topic",
    //   element: (
    //     <StudentRequireAuth>
    //       <PalioStdViewPageMgmnt />
    //     </StudentRequireAuth>
    //   ),
    // },
    {
      path: "/palio-topics",
      element: (
        <RequireAuth>
          <PalioTopics />
        </RequireAuth>
      ),
    },
    {
      path: "/course-view-page/:id",
      element: (
        <StudentRequireAuth>
          <CourseViewPage />
        </StudentRequireAuth>
      ),
    },
    {
      path: "/admin-course-view-page/:id",
      element: (
        <RequireAuth>
          <CourseViewPage />
        </RequireAuth>
      ),
    },
    {
      path: "/admin-course-view-page/:id",
      element: (
        <RequireAuth>
          <CourseViewPage />
        </RequireAuth>
      ),
    },

    {
      path: "/empty-cart",
      element: (
        <StudentRequireAuth>
          <EmptyCartPage />
        </StudentRequireAuth>
      ),
    },
    {
      path: "/cart",
      element: (
        <StudentRequireAuth>
          <CartPageCourses />
        </StudentRequireAuth>
      ),
    },
    {
      path: "/cart-page-success",
      element: (
        <StudentRequireAuth>
          <CartPageSuccess />
        </StudentRequireAuth>
      ),
    },
    {
      path: "/student/user-details",
      element: (
        <StudentRequireAuth>
          <UserDetailsPage />
        </StudentRequireAuth>
      ),
    },
    {
      path: "/admin/user-details",
      element: (
        <RequireAuth>
          <UserDetailsPage />
        </RequireAuth>
      ),
    },
    {
      path: "/teacher/user-details",
      element: (
        <TeacherRequireAuth>
          <UserDetailsPage />
        </TeacherRequireAuth>
      ),
    },
    {
      path: "/course/:courseId/topic/:topicId/assignment-management/:assignmentId",
      element: (
        <RequireAuth>
          <AssignmentManagement />
        </RequireAuth>
      ),
    },
    {
      path: "/course/:courseId/students-enrolled",
      element: (
        <RequireAuth>
          <StudentsEnrolledManagement />
        </RequireAuth>
      ),
    },
    {
      path: "/edit/quizContainer/:courseId/:quizId",
      element: (
        <RequireAuth>
          <QuizContainer />
        </RequireAuth>
      ),
    },
  ]);
}

export default Routes;
