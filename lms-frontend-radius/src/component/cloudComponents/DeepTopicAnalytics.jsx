import React, { useState } from 'react';
import {
    Box,
    Paper,
    Typography,
    Grid2 as Grid,
    Card,
    CardContent,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Chip,
    LinearProgress,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import {
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
    Radar,
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    Cell,
} from 'recharts';

const SCORE_COLORS = {
    excellent: '#4caf50',
    good: '#8bc34a',
    average: '#ff9800',
    poor: '#f44336'
};

const getScoreColor = (score) => {
    if (score >= 90) return SCORE_COLORS.excellent;
    if (score >= 70) return SCORE_COLORS.good;
    if (score >= 50) return SCORE_COLORS.average;
    return SCORE_COLORS.poor;
};

const getScoreLabel = (score) => {
    if (score >= 90) return 'Excellent';
    if (score >= 70) return 'Good';
    if (score >= 50) return 'Average';
    return 'Needs Work';
};

const DeepTopicAnalytics = ({ deepTopics }) => {
    // Early return if no topics available
    if (!deepTopics || deepTopics.length === 0) {
        return (
            <Box>
                <Typography variant="h5" gutterBottom>
                    Deep Topics Analysis
                </Typography>
                <Paper sx={{ p: 3, textAlign: 'center' }}>
                    <Typography variant="body1" color="text.secondary">
                        No deep topics data available for analysis.
                    </Typography>
                </Paper>
            </Box>
        );
    }

    const [selectedTopicId, setSelectedTopicId] = useState(deepTopics[0]?.id || '');

    const handleTopicChange = (event) => {
        setSelectedTopicId(event.target.value);
    };

    const prepareBloomsRadarData = (topic) => {
        if (!topic || !topic.verdict_score?.bloom_scores) return [];

        const bloomsLevels = [
            { key: 'REMEMBER', short: 'Remember' },
            { key: 'UNDERSTAND', short: 'Understand' },
            { key: 'APPLY', short: 'Apply' },
            { key: 'ANALYZE', short: 'Analyze' },
            { key: 'EVALUATE', short: 'Evaluate' },
            { key: 'CREATE', short: 'Create' }
        ];
        return bloomsLevels.map(({ key, short }) => ({
            level: short,
            score: topic.verdict_score.bloom_scores[key] || 0
        }));
    };

    const prepareVerdictSummaryData = (topic) => {
        if (!topic || !topic.verdict_summary) return [];

        return Object.keys(topic.verdict_summary).map(level => ({
            level,
            total: topic.verdict_summary[level].total || 0,
            correct: topic.verdict_summary[level].correct || 0,
            wrong: topic.verdict_summary[level].wrong || 0,
            accuracy: topic.verdict_summary[level].total > 0
                ? Math.round((topic.verdict_summary[level].correct / topic.verdict_summary[level].total) * 100)
                : 0
        }));
    };

    // Sort topics by overall mastery score (descending)
    const sortedTopics = [...deepTopics].sort((a, b) => {
        const scoreA = a.verdict_score?.overall_mastery || 0;
        const scoreB = b.verdict_score?.overall_mastery || 0;
        return scoreB - scoreA;
    });

    // Find selected topic
    const selectedTopic = deepTopics.find(topic => topic.id === selectedTopicId) || deepTopics[0];
    
    // If still no selected topic, return early
    if (!selectedTopic) {
        return (
            <Box>
                <Typography variant="h5" gutterBottom>
                    Deep Topics Analysis
                </Typography>
                <Paper sx={{ p: 3, textAlign: 'center' }}>
                    <Typography variant="body1" color="text.secondary">
                        No topic selected for analysis.
                    </Typography>
                </Paper>
            </Box>
        );
    }
    
    const selectedScore = selectedTopic.verdict_score?.overall_mastery || 0;
    const radarData = prepareBloomsRadarData(selectedTopic);
    const verdictData = prepareVerdictSummaryData(selectedTopic);

    return (
        <Box>
            {/* Header with Topic Selector */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5">
                    Deep Topics Analysis
                </Typography>
                <FormControl sx={{ minWidth: 300 }}>
                    <InputLabel>Select Topic to Analyze</InputLabel>
                    <Select
                        value={selectedTopicId}
                        label="Select Topic to Analyze"
                        onChange={handleTopicChange}
                    >
                        {sortedTopics.map((topic) => (
                            <MenuItem key={topic.id} value={topic.id}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                                    <Typography variant="body2" noWrap sx={{ maxWidth: 400 }}>
                                        {topic.deep_topic_name}
                                    </Typography>
                                    <Chip 
                                        label={`${topic.verdict_score?.overall_mastery || 0}%`}
                                        size="small"
                                        sx={{ 
                                            ml: 1,
                                            backgroundColor: getScoreColor(topic.verdict_score?.overall_mastery || 0),
                                            color: 'white',
                                            fontSize: '11px'
                                        }}
                                    />
                                </Box>
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
            </Box>

            {/* Selected Topic Overview */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid xs={12}>
                    <Card sx={{ 
                        border: 2,
                        borderColor: getScoreColor(selectedScore),
                        position: 'relative'
                    }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                                <Box sx={{ flex: 1, mr: 2 }}>
                                    <Typography variant="h6" gutterBottom>
                                        {selectedTopic?.deep_topic_name || 'Unknown Topic'}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Topic ID: {selectedTopic?.deep_topic_id || 'N/A'} | Last Updated: {selectedTopic?.updated_at ? new Date(selectedTopic.updated_at).toLocaleDateString() : 'N/A'}
                                    </Typography>
                                </Box>
                                <Box sx={{ textAlign: 'center' }}>
                                    <Typography variant="h4" color={getScoreColor(selectedScore)} gutterBottom>
                                        {selectedScore}%
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Mastery Score
                                    </Typography>
                                </Box>
                            </Box>
                            
                            <LinearProgress
                                variant="determinate"
                                value={selectedScore}
                                sx={{
                                    height: 8,
                                    borderRadius: 4,
                                    backgroundColor: 'action.hover',
                                    '& .MuiLinearProgress-bar': {
                                        backgroundColor: getScoreColor(selectedScore)
                                    }
                                }}
                            />
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                                <Typography variant="caption" color="text.secondary">
                                    {getScoreLabel(selectedScore)}
                                </Typography>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Detailed Analysis */}
            <Grid container spacing={3}>
                {/* Summary Text */}
                <Grid xs={12}>
                    <Paper sx={{ p: 3, bgcolor: 'background.default' }}>
                        <Typography variant="h6" gutterBottom>
                            Learning Summary
                        </Typography>
                        <Typography variant="body1" sx={{ lineHeight: 1.6 }}>
                            {selectedTopic?.summary || 'No learning summary available for this topic.'}
                        </Typography>
                    </Paper>
                </Grid>

                {/* Bloom's Taxonomy Radar Chart */}
                {radarData.length > 0 && (
                    <Grid xs={12} md={6}>
                        <Paper sx={{ p: 2, height: 400 }}>
                            <Typography variant="h6" gutterBottom>
                                Bloom's Taxonomy Scores
                            </Typography>
                            <ResponsiveContainer width="100%" height="85%">
                                <RadarChart data={radarData} margin={{ top: 20, right: 30, bottom: 20, left: 30 }}>
                                    <PolarGrid />
                                    <PolarAngleAxis dataKey="level" fontSize={12} />
                                    <PolarRadiusAxis domain={[0, 100]} fontSize={10} />
                                    <Radar
                                        name="Score"
                                        dataKey="score"
                                        stroke="#2196f3"
                                        fill="#2196f3"
                                        fillOpacity={0.3}
                                    />
                                    <Tooltip />
                                </RadarChart>
                            </ResponsiveContainer>
                        </Paper>
                    </Grid>
                )}

                {/* Question Analysis */}
                {verdictData.length > 0 && (
                    <Grid xs={12} md={6}>
                        <Paper sx={{ p: 2, height: 400 }}>
                            <Typography variant="h6" gutterBottom>
                                Question Performance by Level
                            </Typography>
                            <ResponsiveContainer width="100%" height="85%">
                                <BarChart data={verdictData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis 
                                        dataKey="level" 
                                        angle={-45} 
                                        textAnchor="end" 
                                        height={60}
                                        interval={0}
                                        fontSize={11}
                                    />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Bar dataKey="correct" stackId="a" fill="#4caf50" name="Correct" />
                                    <Bar dataKey="wrong" stackId="a" fill="#f44336" name="Wrong" />
                                </BarChart>
                            </ResponsiveContainer>
                        </Paper>
                    </Grid>
                )}

                {/* Detailed Statistics Table */}
                {verdictData.length > 0 && (
                    <Grid xs={12}>
                        <TableContainer component={Paper}>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Bloom's Level</TableCell>
                                        <TableCell align="center">Total Questions</TableCell>
                                        <TableCell align="center">Correct</TableCell>
                                        <TableCell align="center">Wrong</TableCell>
                                        <TableCell align="center">Accuracy</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {verdictData.map((row) => (
                                        <TableRow key={row.level}>
                                            <TableCell component="th" scope="row">
                                                {row.level}
                                            </TableCell>
                                            <TableCell align="center">{row.total}</TableCell>
                                            <TableCell align="center">
                                                <Typography color="success.main">
                                                    {row.correct}
                                                </Typography>
                                            </TableCell>
                                            <TableCell align="center">
                                                <Typography color="error.main">
                                                    {row.wrong}
                                                </Typography>
                                            </TableCell>
                                            <TableCell align="center">
                                                <Chip 
                                                    label={`${row.accuracy}%`}
                                                    size="small"
                                                    sx={{ 
                                                        backgroundColor: getScoreColor(row.accuracy),
                                                        color: 'white'
                                                    }}
                                                />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Grid>
                )}
            </Grid>
        </Box>
    );
};

export default DeepTopicAnalytics;