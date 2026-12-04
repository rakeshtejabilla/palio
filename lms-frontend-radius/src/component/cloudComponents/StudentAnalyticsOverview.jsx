import React from 'react';
import {
    Box,
    Paper,
    Typography,
    Grid2 as Grid,
    Card,
    CardContent,
    LinearProgress,
    Chip,
} from '@mui/material';
import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
} from 'recharts';

const COLORS = ['#4caf50', '#f44336', '#ff9800', '#2196f3', '#9c27b0', '#00bcd4'];

const StudentAnalyticsOverview = ({ studentData }) => {
    // Calculate overall statistics
    const calculateOverallStats = () => {
        if (!studentData.deep_topics_summary || studentData.deep_topics_summary.length === 0) {
            return { averageScore: 0, totalQuestions: 0, correctAnswers: 0, accuracy: 0 };
        }
        
        let totalScore = 0;
        let totalQuestions = 0;
        let correctAnswers = 0;
        let topicsCount = 0;

        studentData.deep_topics_summary.forEach(topic => {
            if (topic.verdict_score && topic.verdict_score.overall_mastery !== undefined) {
                totalScore += topic.verdict_score.overall_mastery;
                topicsCount++;
            }
            
            // Count questions from verdict_summary
            if (topic.verdict_summary) {
                Object.values(topic.verdict_summary).forEach(level => {
                    if (level.total) {
                        totalQuestions += level.total;
                        correctAnswers += level.correct || 0;
                    }
                });
            }
        });

        return {
            averageScore: topicsCount > 0 ? Math.round(totalScore / topicsCount) : 0,
            totalQuestions,
            correctAnswers,
            accuracy: totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0
        };
    };

    // Prepare data for mastery distribution chart
    const getMasteryDistribution = () => {
        // Check if deep_topics_summary exists and has data
        if (!studentData.deep_topics_summary || studentData.deep_topics_summary.length === 0) {
            return [];
        }
        
        const distribution = { excellent: 0, good: 0, average: 0, needsWork: 0 };
        
        studentData.deep_topics_summary.forEach(topic => {
            const score = topic.verdict_score?.overall_mastery || 0;
            if (score >= 90) distribution.excellent++;
            else if (score >= 70) distribution.good++;
            else if (score >= 50) distribution.average++;
            else distribution.needsWork++;
        });

        return [
            { name: 'Excellent (90-100%)', value: distribution.excellent, color: '#4caf50', shortName: 'Excellent' },
            { name: 'Good (70-89%)', value: distribution.good, color: '#8bc34a', shortName: 'Good' },
            { name: 'Average (50-69%)', value: distribution.average, color: '#ff9800', shortName: 'Average' },
            { name: 'Needs Work (0-49%)', value: distribution.needsWork, color: '#f44336', shortName: 'Needs Work' },
        ];
    };

    // Prepare Bloom's taxonomy data
    const getBloomsTaxonomyData = () => {
        if (!studentData.deep_topics_summary || studentData.deep_topics_summary.length === 0) {
            return [];
        }
        
        const bloomsData = {
            REMEMBER: { total: 0, correct: 0, score: 0, count: 0 },
            UNDERSTAND: { total: 0, correct: 0, score: 0, count: 0 },
            APPLY: { total: 0, correct: 0, score: 0, count: 0 },
            ANALYZE: { total: 0, correct: 0, score: 0, count: 0 },
            EVALUATE: { total: 0, correct: 0, score: 0, count: 0 },
            CREATE: { total: 0, correct: 0, score: 0, count: 0 }
        };

        studentData.deep_topics_summary.forEach(topic => {
            // Aggregate verdict_summary data
            if (topic.verdict_summary) {
                Object.keys(bloomsData).forEach(level => {
                    if (topic.verdict_summary[level]) {
                        bloomsData[level].total += topic.verdict_summary[level].total || 0;
                        bloomsData[level].correct += topic.verdict_summary[level].correct || 0;
                    }
                });
            }
            
            // Aggregate verdict_score data
            if (topic.verdict_score?.bloom_scores) {
                Object.keys(bloomsData).forEach(level => {
                    if (topic.verdict_score.bloom_scores[level] !== undefined) {
                        bloomsData[level].score += topic.verdict_score.bloom_scores[level];
                        bloomsData[level].count++;
                    }
                });
            }
        });

        return Object.keys(bloomsData).map(level => ({
            level,
            score: bloomsData[level].count > 0 ? Math.round(bloomsData[level].score / bloomsData[level].count) : 0,
            accuracy: bloomsData[level].total > 0 ? Math.round((bloomsData[level].correct / bloomsData[level].total) * 100) : 0,
            questions: bloomsData[level].total
        }));
    };

    const stats = calculateOverallStats();
    const masteryDistribution = getMasteryDistribution();
    const bloomsData = getBloomsTaxonomyData();

    return (
        <Box sx={{ mb: 4 }}>
            {/* Key Metrics Cards */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid xs={12} sm={6} md={3}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" color="text.secondary" gutterBottom>
                                Overall Mastery
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                <Typography variant="h3" component="div" color="primary">
                                    {stats.averageScore}%
                                </Typography>
                            </Box>
                            <LinearProgress 
                                variant="determinate" 
                                value={stats.averageScore} 
                                sx={{ height: 8, borderRadius: 4 }}
                            />
                        </CardContent>
                    </Card>
                </Grid>

                <Grid xs={12} sm={6} md={3}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" color="text.secondary" gutterBottom>
                                Total Deep Topics
                            </Typography>
                            <Typography variant="h3" component="div">
                                {studentData.total_deep_topics}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Topics analyzed
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid xs={12} sm={6} md={3}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" color="text.secondary" gutterBottom>
                                Questions Attempted
                            </Typography>
                            <Typography variant="h3" component="div">
                                {stats.totalQuestions}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Total questions
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid xs={12} sm={6} md={3}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" color="text.secondary" gutterBottom>
                                Accuracy Rate
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                <Typography variant="h3" component="div" color={stats.accuracy >= 70 ? 'success.main' : 'error.main'}>
                                    {stats.accuracy}%
                                </Typography>
                            </Box>
                            <Typography variant="body2" color="text.secondary">
                                {stats.correctAnswers}/{stats.totalQuestions} correct
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Charts Section */}
            <Grid container spacing={3}>
                {/* Mastery Distribution */}
                <Grid xs={12} md={6}>
                    <Paper sx={{ p: 3, height: 450 }}>
                        <Typography variant="h6" gutterBottom>
                            Mastery Level Distribution
                        </Typography>
                        {masteryDistribution.length > 0 ? (
                            <ResponsiveContainer width="100%" height="85%">
                                <PieChart>
                                    <Pie
                                        data={masteryDistribution.filter(item => item.value > 0)}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {masteryDistribution.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(value, name, props) => [value, props.payload.name]} />
                                    <Legend 
                                        verticalAlign="bottom" 
                                        height={36}
                                        iconType="rect"
                                        wrapperStyle={{ fontSize: '12px' }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <Box sx={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                justifyContent: 'center', 
                                height: '85%' 
                            }}>
                                <Typography variant="body1" color="text.secondary" align="center">
                                    No deep topics data available for mastery distribution analysis
                                </Typography>
                            </Box>
                        )}
                    </Paper>
                </Grid>

                {/* Bloom's Taxonomy Performance */}
                <Grid xs={12} md={6}>
                    <Paper sx={{ p: 3, height: 450 }}>
                        <Typography variant="h6" gutterBottom>
                            Bloom's Taxonomy Performance
                        </Typography>
                        {bloomsData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="85%">
                                <BarChart data={bloomsData} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis 
                                        dataKey="level" 
                                        angle={-45} 
                                        textAnchor="end" 
                                        height={80}
                                        interval={0}
                                        fontSize={12}
                                    />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Bar dataKey="score" fill="#2196f3" name="Average Score (%)" />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <Box sx={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                justifyContent: 'center', 
                                height: '85%' 
                            }}>
                                <Typography variant="body1" color="text.secondary" align="center">
                                    No deep topics data available for Bloom's taxonomy analysis
                                </Typography>
                            </Box>
                        )}
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

export default StudentAnalyticsOverview;