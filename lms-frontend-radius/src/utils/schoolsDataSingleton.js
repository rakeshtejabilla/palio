import { getAllSchoolsAPI } from '../service/services/cloud/schoolService';
import { getAllBatchesAPI, getAllAcademicYearsAPI } from '../service/services/cloud/cloudBatchApi';

// Global singleton to prevent duplicate API calls across all components
class SchoolsDataSingleton {
    constructor() {
        this.data = null;
        this.loading = false;
        this.promise = null;
        this.loadingStartTime = null;
    }

    async getData() {
        // If data exists and is fresh (less than 5 minutes old), return it
        if (this.data && this.loadingStartTime && (Date.now() - this.loadingStartTime < 300000)) {
            return this.data;
        }

        // If already loading, return the existing promise
        if (this.loading && this.promise) {
            return this.promise;
        }

        // Start loading
        this.loading = true;
        this.loadingStartTime = Date.now();
        
        this.promise = this._loadData();
        
        try {
            this.data = await this.promise;
            return this.data;
        } catch (error) {
            this.data = null;
            throw error;
        } finally {
            this.loading = false;
        }
    }

    async _loadData() {
        try {
            const [schoolsResponse, batchesResponse] = await Promise.all([
                getAllSchoolsAPI(),
                getAllBatchesAPI()
            ]);

            const schoolsData = schoolsResponse?.data?.getSchools || [];
            const batchesData = batchesResponse?.data?.getAllBatches || [];
            
            let academicYearsData = [];

            if (batchesData.length > 0) {
                const batchIds = batchesData.map(batch => batch.id);
                const academicYearsResponse = await getAllAcademicYearsAPI(batchIds);
                const cloudYears =
                    academicYearsResponse?.data?.getCloudAcademicYears ||
                    academicYearsResponse?.data?.getAllAcademicYears;
                if (cloudYears) {
                    academicYearsData = [...new Set(cloudYears.map(item => item.academic_year))]
                        .map(year => ({ academic_year: year }));
                }
            }

            return {
                schools: schoolsData,
                batches: batchesData,
                academicYears: academicYearsData
            };
        } catch (error) {
            console.error('Error loading dropdown data:', error);
            return {
                schools: [],
                batches: [],
                academicYears: []
            };
        }
    }

    reset() {
        this.data = null;
        this.loading = false;
        this.promise = null;
        this.loadingStartTime = null;
    }

    // Method to refresh data (useful after creating new schools)
    async refresh() {
        this.reset();
        return this.getData();
    }
}

export const schoolsDataSingleton = new SchoolsDataSingleton();