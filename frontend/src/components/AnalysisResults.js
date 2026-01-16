import React from 'react';
import './AnalysisResults.css';

const AnalysisResults = ({ results, onReset }) => {
  const { relevance_score, missing_keywords, suggestions } = results;

  // Extract numeric score
  const getScore = () => {
    if (!relevance_score) return null;
    const match = relevance_score.toString().match(/(\d+)/);
    return match ? parseInt(match[1]) : null;
  };

  const score = getScore();
  const scorePercentage = score ? (score / 10) * 100 : 0;

  // Determine score color
  const getScoreColor = () => {
    if (!score) return '#666';
    if (score >= 8) return '#10b981'; // green
    if (score >= 6) return '#f59e0b'; // amber
    return '#ef4444'; // red
  };

  return (
    <div className="results-container">
      <div className="results-header">
        <h2 className="results-title">
          <span className="results-icon">🧠</span>
          Analysis Results
        </h2>
        <button className="reset-button" onClick={onReset}>
          ↻ Analyze Another
        </button>
      </div>

      <div className="results-content">
        {/* Relevance Score */}
        <div className="score-card">
          <h3 className="card-title">📊 Relevance Score</h3>
          <div className="score-display">
            <div className="score-circle" style={{ '--percentage': scorePercentage, '--color': getScoreColor() }}>
              <div className="score-value">
                {score !== null ? `${score}/10` : relevance_score || 'N/A'}
              </div>
            </div>
            <div className="score-label">
              {score >= 8 && 'Excellent match! 🎉'}
              {score >= 6 && score < 8 && 'Good match, but can improve ✨'}
              {score < 6 && score !== null && 'Needs significant improvement 📈'}
            </div>
          </div>
        </div>

        {/* Missing Keywords */}
        {missing_keywords && missing_keywords.length > 0 ? (
          <div className="keywords-card">
            <h3 className="card-title">🛠 Missing Keywords</h3>
            <p className="card-description">
              These keywords from the job description are missing in your resume:
            </p>
            <div className="keywords-list">
              {missing_keywords.map((keyword, index) => (
                <span key={index} className="keyword-tag">
                  {keyword}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className="keywords-card success">
            <h3 className="card-title">✅ Missing Keywords</h3>
            <p className="card-description">
              Great! No missing keywords found. Your resume includes relevant terms from the job description.
            </p>
          </div>
        )}

        {/* Suggestions */}
        {suggestions && suggestions.length > 0 ? (
          <div className="suggestions-card">
            <h3 className="card-title">💡 Suggestions to Improve</h3>
            <p className="card-description">
              Here are actionable recommendations to enhance your resume:
            </p>
            <ul className="suggestions-list">
              {suggestions.map((suggestion, index) => (
                <li key={index} className="suggestion-item">
                  <span className="suggestion-bullet">→</span>
                  <span className="suggestion-text">{suggestion}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="suggestions-card success">
            <h3 className="card-title">✅ Suggestions</h3>
            <p className="card-description">
              Excellent! Your resume is well-tailored to the job description. No major improvements needed.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalysisResults;
