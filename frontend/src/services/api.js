import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export const analyzeResume = async (resumeFile, jdFile) => {
  const formData = new FormData();
  formData.append('resume', resumeFile);
  formData.append('jobDescription', jdFile);

  try {
    const response = await axios.post(`${API_BASE_URL}/api/analyze`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 120000, // 2 minutes timeout for AI processing
    });

    if (response.data.success) {
      return response.data.data;
    } else {
      throw new Error(response.data.error || 'Analysis failed');
    }
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.message || error.response.data.error || 'Server error');
    } else if (error.request) {
      throw new Error('Unable to connect to server. Please make sure the backend is running.');
    } else {
      throw new Error(error.message || 'An unexpected error occurred');
    }
  }
};
