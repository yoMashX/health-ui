import React from 'react';
import './EmptyState.css';

const EmptyState = ({ 
  title = "No data found", 
  message, 
  icon = "📊",
  actionButton = null
}) => {
  return (
    <div className="empty-state">
      <div className="empty-icon">{icon}</div>
      <h3 className="empty-title">{title}</h3>
      <p className="empty-message">{message}</p>
      {actionButton && (
        <div className="empty-action">
          {actionButton}
        </div>
      )}
    </div>
  );
};

export default EmptyState;