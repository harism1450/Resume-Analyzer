import React, { useState } from 'react';
import './App.css';
import FileUpload from './components/FileUpload';
import AnalysisResults from './components/AnalysisResults';
import { analyzeResume } from './services/api';

function App() {
  const [resumeFile, setResumeFile] = useState(null);
  const [jdFile, setJdFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const handleAnalyze = async () => {
    if (!resumeFile || !jdFile) {
      setError('Please upload both resume and job description files');
      return;
    }

    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const data = await analyzeResume(resumeFile, jdFile);
      setResults(data);
    } catch (err) {
      setError(err.message || 'Failed to analyze resume. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResumeFile(null);
    setJdFile(null);
    setResults(null);
    setError(null);
  };

  return (
    <div className="App">
      <div className="container">
        <header className="header">
          <h1 className="title">
            <span className="icon">📄</span>
            Resume Analyzer
          </h1>
          <p className="subtitle">
            Scan. Analyze. Improve. Let AI help you land the job 🎯
          </p>
        </header>

        {!results ? (
          <div className="upload-section">
            <div className="upload-grid">
              <FileUpload
                label="Upload Your Resume"
                accept="application/pdf"
                file={resumeFile}
                onFileSelect={setResumeFile}
                icon="📄"
              />
              <FileUpload
                label="Upload Job Description"
                accept=".txt,.text"
                file={jdFile}
                onFileSelect={setJdFile}
                icon="📋"
              />
            </div>

            <button
              className="analyze-button"
              onClick={handleAnalyze}
              disabled={!resumeFile || !jdFile || loading}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Analyzing...
                </>
              ) : (
                <>
                  🚀 Analyze Resume
                </>
              )}
            </button>

            {error && (
              <div className="error-message">
                ⚠️ {error}
              </div>
            )}
          </div>
        ) : (
          <AnalysisResults
            results={results}
            onReset={handleReset}
          />
        )}
      </div>
    </div>
  );
}

export default App;
