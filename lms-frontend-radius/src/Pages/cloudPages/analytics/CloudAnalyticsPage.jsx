import { useState, useEffect, useRef, useCallback } from 'react';
import { Box } from '@mui/material';
import CloudStudentsTable from '../../../component/cloudComponents/CloudStudentsTable';
import { getStudentsAPI } from '../../../service/services/cloud/userService';
import { schoolsDataSingleton } from '../../../utils/schoolsDataSingleton';

const CloudAnalyticsPage = () => {
    const [studentsData, setStudentsData] = useState(null);
    const [schools, setSchools] = useState([]);
    const [batches, setBatches] = useState([]);
    const [academicYears, setAcademicYears] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [initialDataLoaded, setInitialDataLoaded] = useState(false);
    const [filters, setFilters] = useState({
        schoolIds: [],
        batchIds: [],
        academicYears: [],
        page: 1,
        limit: 20
    });
    
    const studentsLoadTimeout = useRef(null);

    // Load initial data once on mount
    useEffect(() => {
        const loadInitialData = async () => {
            try {
                const data = await schoolsDataSingleton.getData();
                
                setSchools(data.schools || []);
                setBatches(data.batches || []);
                setAcademicYears(data.academicYears || []);
                setInitialDataLoaded(true);
            } catch (error) {
                console.error('Error loading initial data:', error);
                setSchools([]);
                setBatches([]);
                setAcademicYears([]);
                setInitialDataLoaded(true);
            }
        };

        loadInitialData();
    }, []); // Empty dependency array - only run once on mount

    // Debounced student loading function
    const loadStudentsDebounced = useCallback((currentFilters) => {
        if (studentsLoadTimeout.current) {
            clearTimeout(studentsLoadTimeout.current);
        }

        studentsLoadTimeout.current = setTimeout(async () => {
            try {
                setIsLoading(true);
                const response = await getStudentsAPI(currentFilters);
                if (response?.data?.students) {
                    setStudentsData(response.data.students);
                }
            } catch (error) {
                console.error('Error loading students:', error);
            } finally {
                setIsLoading(false);
            }
        }, 100);
    }, []);

    // Load students when filters change
    useEffect(() => {
        loadStudentsDebounced(filters);
        
        return () => {
            if (studentsLoadTimeout.current) {
                clearTimeout(studentsLoadTimeout.current);
            }
        };
    }, [filters.schoolIds, filters.batchIds, filters.academicYears, filters.page, filters.limit, loadStudentsDebounced]);

    const handleFilterChange = (filterKey, value) => {
        setFilters(prev => ({
            ...prev,
            [filterKey]: value,
            page: 1 // Reset to first page when filter changes
        }));
    };

    const handlePageChange = (page) => {
        setFilters(prev => ({
            ...prev,
            page
        }));
    };

    const handleRowsPerPageChange = (limit) => {
        setFilters(prev => ({
            ...prev,
            limit,
            page: 1
        }));
    };

    return (
        <Box sx={{ p: 3 }}>
            <CloudStudentsTable
                studentsData={studentsData}
                isLoading={isLoading}
                pagination={studentsData?.meta}
                onPageChange={handlePageChange}
                onRowsPerPageChange={handleRowsPerPageChange}
                schools={schools}
                batches={batches}
                academicYears={academicYears}
                filters={filters}
                onFilterChange={handleFilterChange}
            />
        </Box>
    );
};

export default CloudAnalyticsPage;