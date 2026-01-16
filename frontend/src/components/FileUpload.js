import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import './FileUpload.css';

const FileUpload = ({ label, accept, file, onFileSelect, icon }) => {
  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      onFileSelect(acceptedFiles[0]);
    }
  }, [onFileSelect]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: accept === 'application/pdf' 
      ? { 'application/pdf': ['.pdf'] }
      : { 'text/plain': ['.txt', '.text'] },
    multiple: false
  });

  const handleRemove = (e) => {
    e.stopPropagation();
    onFileSelect(null);
  };

  return (
    <div className="file-upload-wrapper">
      <label className="file-upload-label">{icon} {label}</label>
      <div
        {...getRootProps()}
        className={`file-upload-zone ${isDragActive ? 'active' : ''} ${file ? 'has-file' : ''}`}
      >
        <input {...getInputProps()} />
        {file ? (
          <div className="file-info">
            <div className="file-icon">📎</div>
            <div className="file-details">
              <div className="file-name">{file.name}</div>
              <div className="file-size">
                {(file.size / 1024).toFixed(2)} KB
              </div>
            </div>
            <button
              className="remove-button"
              onClick={handleRemove}
              aria-label="Remove file"
            >
              ✕
            </button>
          </div>
        ) : (
          <div className="dropzone-content">
            <div className="dropzone-icon">📤</div>
            <p className="dropzone-text">
              {isDragActive
                ? 'Drop the file here...'
                : 'Drag & drop a file here, or click to select'}
            </p>
            <p className="dropzone-hint">
              {accept === 'application/pdf' ? 'PDF files only' : 'Text files (.txt)'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FileUpload;
