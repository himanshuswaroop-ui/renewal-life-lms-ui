// Custom Hook for Uploader Management

import { useState, useCallback, useEffect } from 'react';
import uploaderService from '../services/uploaderService';

// Helper function to parse API errors and return user-friendly messages
const getErrorMessage = (error: any): string => {
    if (!error) return 'Upload failed. Please try again.';
    
    // If it's a string error message
    if (typeof error === 'string') {
        return error;
    }
    
    // If it's an Error object
    if (error instanceof Error) {
        const message = error.message;
        
        // Parse HTTP error responses
        if (message.includes('HTTP 400:')) {
            try {
                const errorText = message.replace('HTTP 400: ', '');
                const errorData = JSON.parse(errorText);
                
                // Handle specific API error structures
                if (errorData.error && Array.isArray(errorData.error.message)) {
                    const errorMessages = errorData.error.message;
                    if (errorMessages.includes('Employee Id is required') || 
                        errorMessages.includes('Employee Id must be a string')) {
                        return 'Employee information is missing. Please ensure you are logged in properly.';
                    }
                    return errorMessages.join(', ');
                }
                
                if (errorData.message) {
                    return errorData.message;
                }
            } catch (parseError) {
                // If parsing fails, return a generic message
                return 'Invalid request. Please check your file and try again.';
            }
        }
        
        // Handle other HTTP status codes
        if (message.includes('HTTP 401:')) {
            return 'Session expired. Please log in again.';
        }
        
        if (message.includes('HTTP 403:')) {
            return 'You do not have permission to upload files.';
        }
        
        if (message.includes('HTTP 500:')) {
            return 'Server error. Please try again later.';
        }
        
        // Return the original message if it's already user-friendly
        return message;
    }
    
    // Fallback for unknown error types
    return 'Upload failed. Please try again.';
};

interface UseUploaderReturn {
    // State
    loading: boolean;
    error: string | null;
    uploadSuccess: boolean;
    uploadMessage: string | null;
    
    // Actions
    uploadListId: (file: File, empCode: string) => Promise<void>;
    clearError: () => void;
    clearSuccess: () => void;
}

export const useUploader = (): UseUploaderReturn => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [uploadSuccess, setUploadSuccess] = useState(false);
    const [uploadMessage, setUploadMessage] = useState<string | null>(null);

    const uploadListId = useCallback(async (file: File, empCode: string): Promise<void> => {
        try {
            setLoading(true);
            setError(null);
            setUploadSuccess(false);
            setUploadMessage(null);

            await uploaderService.uploadListId(file, empCode);
            
            setUploadSuccess(true);
            setUploadMessage('List IDs uploaded successfully');
        } catch (err) {
            const errorMessage = getErrorMessage(err);
            setError(errorMessage);
            setUploadSuccess(false);
        } finally {
            setLoading(false);
        }
    }, []);

    const clearError = useCallback(() => {
        setError(null);
    }, []);

    const clearSuccess = useCallback(() => {
        setUploadSuccess(false);
        setUploadMessage(null);
    }, []);

    // Auto-remove success notification after 3 seconds
    useEffect(() => {
        if (uploadSuccess && uploadMessage) {
            const timer = setTimeout(() => {
                clearSuccess();
            }, 3000);

            return () => clearTimeout(timer);
        }
    }, [uploadSuccess, uploadMessage, clearSuccess]);

    // Auto-remove error notification after 5 seconds
    useEffect(() => {
        if (error) {
            const timer = setTimeout(() => {
                clearError();
            }, 5000);

            return () => clearTimeout(timer);
        }
    }, [error, clearError]);

    return {
        // State
        loading,
        error,
        uploadSuccess,
        uploadMessage,
        
        // Actions
        uploadListId,
        clearError,
        clearSuccess,
    };
};
