import {
  getAllBatchesApi,
  getAllAcademicYearsApi,
} from "../service/services/palioManagementApi.js";

// Global singleton to prevent duplicate API calls across all components
class LocalDataSingleton {
  constructor() {
    this.data = null;
    this.loading = false;
    this.promise = null;
    this.loadingStartTime = null;
  }

  async getData() {
    // If data exists and is fresh (less than 5 minutes old), return it
    if (
      this.data &&
      this.loadingStartTime &&
      Date.now() - this.loadingStartTime < 300000
    ) {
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
      const [batchesResponse] = await Promise.all([getAllBatchesApi()]);

      const batchesData = batchesResponse?.data?.getBatches || [];

      let academicYearsData = [];

      if (batchesData.length > 0) {
        const batchIds = batchesData.map((batch) => batch.id);
        const academicYearsResponse = await getAllAcademicYearsApi(batchIds);
        if (academicYearsResponse?.data?.getAllAcademicYears) {
          academicYearsData = [
            ...new Set(
              academicYearsResponse.data.getAllAcademicYears.map(
                (item) => item.academic_year,
              ),
            ),
          ].map((year) => ({ academic_year: year }));
        }
      }

      return {
        batches: batchesData,
        academicYears: academicYearsData,
      };
    } catch (error) {
      console.error("Error loading dropdown data:", error);
      return {
        batches: [],
        academicYears: [],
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

export const localDataSingleton = new LocalDataSingleton();
