import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
    Box,
    Container,
    Typography,
    Paper,
    Grid2 as Grid,
    CircularProgress,
    Alert,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { IconButton } from '@mui/material';
import { getCurrentUser } from '../../utils/getCurrentUser';
import { getLocalStudentAnalysisAPI } from '../../service/services/localUserApi';
import StudentAnalyticsOverview from '../../component/cloudComponents/StudentAnalyticsOverview';
import HeaderComponent from '../../component/header/HeaderComponent';
import DeepTopicAnalytics from '../../component/cloudComponents/DeepTopicAnalytics';

const LocalStudentAnalyticsPage = () => {
    const { id } = useParams()
    const navigate = useNavigate();
    const [studentData, setStudentData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Get current user info once
    const currentUser = getCurrentUser();
    const userRole = currentUser.role;

    useEffect(() => {
        fetchStudentAnalysis();
    }, [id]);

    const fetchStudentAnalysis = async () => {
        try {
            setLoading(true);
            const response = await getLocalStudentAnalysisAPI(id);
            if (response.data?.localStudentAnalysis) {
                setStudentData(response.data.localStudentAnalysis);
            } else {
                setError('No student analysis data found');
            }
        } catch (err) {
            setError('Failed to fetch student analysis');
            console.error('Error fetching student analysis:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleBack = () => {
        // Navigate back based on user role
        if (userRole === 'teacher') {
            navigate('/teacher/analytics');
        } else {
            // Default to admin path for admin/superAdmin roles
            navigate('/admin/analytics');
        }
    };

    if (loading) {
        return (
            <Container maxWidth="lg" sx={{ py: 4 }}>
                <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                    <CircularProgress size={60} />
                </Box>
            </Container>
        );
    }

    if (error) {
        return (
            <Container maxWidth="lg" sx={{ py: 4 }}>
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            </Container>
        );
    }

    if (!studentData) {
        return (
            <Container maxWidth="lg" sx={{ py: 4 }}>
                <Alert severity="warning">
                    No student data available
                </Alert>
            </Container>
        );
    }

    return (
        <>
            <Container maxWidth="lg" sx={{ pt: 4, pb: 8 }}>
                {/* Header */}
                <Box sx={{ mb: 3 }}>
                    {/* Back button - only show for admin/teacher roles */}
                    {userRole !== 'student' && (
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                            <IconButton onClick={handleBack} sx={{ mr: 1 }}>
                                <ArrowBackIcon />
                            </IconButton>
                            <Typography
                                variant="body1"
                                onClick={handleBack}
                                sx={{ cursor: 'pointer', color: 'primary.main', '&:hover': { textDecoration: 'underline' } }}
                            >
                                Back
                            </Typography>
                        </Box>
                    )}

                    <Paper
                        elevation={2}
                        sx={{
                            p: 3,
                            background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
                            border: '1px solid #e3f2fd'
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                            <Typography variant="h4" component="h1" sx={{ fontWeight: 600, color: '#1976d2' }}>
                                {studentData.first_name} {studentData.last_name}
                            </Typography>
                        </Box>

                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                            <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', color: '#424242' }}>
                                📧 {studentData.email}
                            </Typography>
                            {studentData.school_name && (
                                <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', color: '#424242' }}>
                                    🏫 {studentData.school_name}
                                </Typography>
                            )}
                        </Box>

                        <Typography variant="body2" color="text.secondary" sx={{ mt: 2, fontStyle: 'italic' }}>
                            Learning Analytics Dashboard
                        </Typography>
                    </Paper>
                </Box>

                {/* Overview Section */}
                {/* <StudentAnalyticsOverview studentData={studentData} /> */}

                {/* Deep Topics Analysis */}
                <DeepTopicAnalytics deepTopics={studentData.deep_topics_summary} />
            </Container>
        </>
    );
}

export default LocalStudentAnalyticsPage;