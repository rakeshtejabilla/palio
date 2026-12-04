import * as React from "react";
import PropTypes from "prop-types";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { createTheme } from "@mui/material/styles";
import DescriptionIcon from "@mui/icons-material/Description";
import { AppProvider } from "@toolpad/core/AppProvider";
import { DashboardLayout } from "@toolpad/core/DashboardLayout";
// import MainVideo from "../../assets/Introduction to AI.mp4"
import imge from "../../assets/img1.png";
import { useParams } from "react-router-dom";
import { getCourseApi } from "../../service/services/moduleApi";

const demoTheme = createTheme({
  cssVariables: {
    colorSchemeSelector: "data-toolpad-color-scheme",
  },
  colorSchemes: { light: true, dark: true },
  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 600,
      lg: 1200,
      xl: 1536,
    },
  },
});

function DemoPageContent({ pathname }) {
  return (
    <Box
      sx={{
        py: 4,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        color: "black",
        padding: "20px",
      }}
    >
      {/* <Typography>
        <video width="90%" controls>
          <source src={MainVideo} type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      </Typography> */}
      <img src={imge} alt=""></img>
    </Box>
  );
}

DemoPageContent.propTypes = {
  pathname: PropTypes.string.isRequired,
};

function CourseLearningPage(props) {
  const { window } = props;
  const { id } = useParams();

  const [courseData, setCourseData] = React.useState();
  const [pathname, setPathname] = React.useState("/home");

  const router = React.useMemo(() => {
    return {
      pathname,
      searchParams: new URLSearchParams(),
      navigate: (path) => setPathname(String(path)),
    };
  }, [pathname]);

  // Remove this const when copying and pasting into your project.
  const demoWindow = window !== undefined ? window() : undefined;

  const getCourseData = async () => {
    try {
      setLoading(true);
      const { data } = await getCourseApi(id);
      if (data?.getCourse) {
        setCourseData(data.getCourse);
      }
    } catch (e) {
      throw (e);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    getCourseData();
  }, []);

  const navigation = courseData?.topic?.map((topic) => ({
    segment: topic.topic_id,
    title: topic.topic_title,
    icon: <DescriptionIcon />,
    children: topic.subTopic.map((subTopic) => ({
      segment: subTopic.sub_topic_id,
      title: subTopic.sub_topic_title,
      icon: <DescriptionIcon />,
    })),
  }));

  return (
    // preview-start
    <AppProvider
      navigation={navigation}
      router={router}
      theme={demoTheme}
      window={demoWindow}
      branding={{
        title: courseData?.course_title,
        logo: "",
      }}
    >
      <DashboardLayout>
        <DemoPageContent pathname={pathname} />
      </DashboardLayout>
    </AppProvider>
    // preview-end
  );
}

CourseLearningPage.propTypes = {
  /**
   * Injected by the documentation to work in an iframe.
   * Remove this when copying and pasting into your project.
   */
  window: PropTypes.func,
};

export default CourseLearningPage;
