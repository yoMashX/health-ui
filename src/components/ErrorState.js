import React from 'react';
import './ErrorState.css';

const ErrorState = ({ 
  title = "Something went wrong", 
  message, 
  onRetry, 
  retryLabel = "Try Again",
  icon = "⚠️"
}) => {
  return (
    <div className="error-state">
      <div className="error-icon">{icon}</div>
      <h3 className="error-title">{title}</h3>
      <p className="error-message">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="error-retry-button">
          {retryLabel}
        </button>
      )}
    </div>
  );
};

export default ErrorState;