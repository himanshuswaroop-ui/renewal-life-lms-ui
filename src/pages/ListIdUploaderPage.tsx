// List ID Uploader Page Component

import React, { useState, useRef } from 'react';
import { Button, Alert, CircularProgress, Typography, Box } from '@mui/material';
import { CloudUpload, ArrowBack } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useUploader } from '../hooks/useUploader';
import { fetchLocalStorage } from '../utils';
import '../css/components/uploader.css';
import '../css/pages/list-id-uploader.css';

const ListIdUploaderPage: React.FC = () => {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [dragActive, setDragActive] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const navigate = useNavigate();
    
    const { uploadListId, loading, error, uploadSuccess, uploadMessage, clearError, clearSuccess } = useUploader();
    
    const loggedInUserData = fetchLocalStorage("user", {});
    const empCode = loggedInUserData?.empCode;

    const handleFileSelect = (file: File) => {
        // Validate file type (assuming CSV/Excel files)
        const allowedTypes = [
            'text/csv',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        ];
        
        if (!allowedTypes.includes(file.type) && !file.name.match(/\.(csv|xlsx|xls)$/i)) {
            alert('Please select a valid CSV or Excel file');
            return;
        }
        
        setSelectedFile(file);
        clearError();
        clearSuccess();
    };

    const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            handleFileSelect(file);
        }
    };

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        
        const file = e.dataTransfer.files?.[0];
        if (file) {
            handleFileSelect(file);
        }
    };

    const handleUpload = async () => {
        if (!selectedFile || !empCode) {
            alert('Please select a file and ensure you are logged in');
            return;
        }

        try {
            await uploadListId(selectedFile, empCode);
            // Reset selected file after successful upload
            setSelectedFile(null);
            // Clear the file input
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        } catch (err) {
            console.error('Upload failed:', err);
        }
    };

    const handleBack = () => {
        navigate('/partner-listing');
    };

    const openFileDialog = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className="list-id-uploader-page">
            <div className="list-id-uploader-content">
                {/* Header */}
                <div className="list-id-uploader-header">
                    <Button
                        variant="outlined"
                        startIcon={<ArrowBack />}
                        onClick={handleBack}
                        sx={{ minWidth: 'auto' }}
                    >
                        Back
                    </Button>
                    <h1 className="list-id-uploader-title">
                        List ID Uploader
                    </h1>
                </div>

                {/* Main Content */}
                <div className="list-id-uploader-main-content">
                {/* Instructions */}
                <div className="list-id-uploader-instructions">
                    <h6>Upload List ID File</h6>
                    <p>Please select a CSV or Excel file containing the list IDs you want to upload.</p>
                    <p>Supported formats: CSV (.csv), Excel (.xlsx, .xls)</p>
                </div>

                {/* File Upload Area */}
                <div
                    className={`upload-area ${dragActive ? 'drag-active' : ''}`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    onClick={openFileDialog}
                    style={{
                        border: '2px dashed #ccc',
                        borderRadius: '12px',
                        padding: '60px 20px',
                        textAlign: 'center',
                        cursor: 'pointer',
                        backgroundColor: dragActive ? '#f5f5f5' : '#fafafa',
                        borderColor: dragActive ? '#1976d2' : '#ccc',
                        transition: 'all 0.3s ease',
                        marginBottom: '24px'
                    }}
                >
                    <CloudUpload sx={{ fontSize: '64px', color: '#666', marginBottom: '20px' }} />
                    <Typography variant="h6" sx={{ marginBottom: '8px', color: '#333' }}>
                        {selectedFile ? selectedFile.name : 'Click to select file or drag and drop'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Supported formats: CSV, Excel (.xlsx, .xls)
                    </Typography>
                </div>

                <input
                    ref={fileInputRef}
                    type="file"
                    onChange={handleFileInputChange}
                    accept=".csv,.xlsx,.xls"
                    style={{ display: 'none' }}
                />

                {/* Error Display */}
                {error && (
                    <Alert severity="error" sx={{ marginBottom: '16px' }}>
                        {error}
                    </Alert>
                )}

                {/* Success Display */}
                {uploadSuccess && uploadMessage && (
                    <Alert severity="success" sx={{ marginBottom: '16px' }}>
                        {uploadMessage}
                    </Alert>
                )}

                {/* Action Buttons */}
                <Box sx={{ display: 'flex', gap: '16px', justifyContent: 'flex-end' }}>
                    <Button
                        variant="outlined"
                        onClick={handleBack}
                        disabled={loading}
                        sx={{ minWidth: '120px' }}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="contained"
                        onClick={handleUpload}
                        disabled={!selectedFile || loading}
                        startIcon={loading ? <CircularProgress size={20} /> : <CloudUpload />}
                        sx={{ minWidth: '120px' }}
                    >
                        {loading ? 'Uploading...' : 'Upload'}
                    </Button>
                </Box>
                </div>
            </div>
        </div>
    );
};

export default ListIdUploaderPage;
