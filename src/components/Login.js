import React, { useState } from 'react';
import './Login.css';

const Login = ({ onLogin }) => {
  const [selectedRole, setSelectedRole] = useState('');
  const [userId, setUserId] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');

    if (!selectedRole) {
      setError('Please select a role');
      return;
    }

    if (selectedRole !== 'admin' && !userId) {
      setError('Please enter a User ID');
      return;
    }

    const userIdValue = selectedRole === 'admin' ? null : parseInt(userId);
    
    if (selectedRole !== 'admin' && (isNaN(userIdValue) || userIdValue <= 0)) {
      setError('Please enter a valid User ID (positive number)');
      return;
    }

    onLogin({
      role: selectedRole,
      userId: userIdValue,
      name: getDisplayName(selectedRole, userIdValue)
    });
  };

  const getDisplayName = (role, userId) => {
    if (role === 'admin') return 'System Administrator';
    if (role === 'physician') return `Dr. Physician ${userId}`;
    if (role === 'patient') return `Patient ${userId}`;
    return 'User';
  };

  const roleOptions = [
    { value: 'admin', label: 'Administrator', description: 'Full system access' },
    { value: 'physician', label: 'Physician', description: 'Manage prescriptions and patients' },
    { value: 'patient', label: 'Patient', description: 'View personal prescriptions' }
  ];

  return (
    <div className="login-container">
      <div className="login-form">
        <div className="login-header">
          <h1>Healthcare System</h1>
          <p>Please select your role to continue</p>
        </div>

        <form onSubmit={handleLogin}>
          <div className="role-selection">
            {roleOptions.map((option) => (
              <div key={option.value} className="role-option">
                <label className={`role-card ${selectedRole === option.value ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="role"
                    value={option.value}
                    checked={selectedRole === option.value}
                    onChange={(e) => setSelectedRole(e.target.value)}
                  />
                  <div className="role-content">
                    <h3>{option.label}</h3>
                    <p>{option.description}</p>
                  </div>
                </label>
              </div>
            ))}
          </div>

          {selectedRole && selectedRole !== 'admin' && (
            <div className="user-id-input">
              <label htmlFor="userId">
                {selectedRole === 'physician' ? 'Physician ID' : 'Patient ID'}
              </label>
              <input
                type="number"
                id="userId"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder={`Enter your ${selectedRole} ID`}
                min="1"
              />
            </div>
          )}

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="login-button" disabled={!selectedRole}>
            Login as {selectedRole || 'User'}
          </button>
        </form>

        <div className="demo-info">
          <h4>Demo Information:</h4>
          <p><strong>Test IDs:</strong></p>
          <ul>
            <li>Physicians: 1-5</li>
            <li>Patients: 1-8</li>
            <li>Admin: No ID needed</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Login;