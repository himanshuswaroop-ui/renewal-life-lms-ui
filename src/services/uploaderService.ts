// Uploader Service Layer

import { API_URLS } from "../constants/appConfig";
import { postFormData } from "../utils/api";
// Types for Uploader API
export interface ListIdUploadResponse {
    statusCode: number;
    data: {
        status: boolean;
        message: string;
        data: {
            filename: string;
            uploaded_by: string;
            file_size: number;
            total_records: number;
            processed_records: number;
            failed_records: number;
            processed_at: string;
        };
    };
}

class UploaderService {
    private baseUrl = import.meta.env.VITE_RN_HEALTH_LMS_API_URL;

    /**
     * Upload List ID file
     */
    async uploadListId(file: File, empCode: string): Promise<ListIdUploadResponse['data']['data']> {
        try {
            const uploadApiUrl = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.UPLOAD_LIST_ID;
            
            // Create FormData for file upload
            const formData = new FormData();
            formData.append('file', file);
            formData.append('employee_code', empCode);

            // Use postFormData function for proper FormData handling
            const response = await postFormData<ListIdUploadResponse>(uploadApiUrl, formData);
            
            // Validate response structure
            if (!response) {
                throw new Error('No response received from server');
            }
            
            if (!response.data) {
                throw new Error('Invalid response format from server');
            }
            
            if (!response.data.data) {
                throw new Error('Upload data not found in response');
            }
            
            // Check if upload was successful
            if (!response.data.status) {
                throw new Error(response.data.message || 'Upload failed');
            }
            
            return response.data.data;
        } catch (error) {
            console.error('Error uploading list ID:', error);
            throw error;
        }
    }
}

export default new UploaderService();
