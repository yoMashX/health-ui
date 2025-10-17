import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import TopDrugs from './TopDrugs';
import './Dashboard.css';

const Dashboard = () => {
  const { user, logout, isAdmin, isPhysician, isPatient } = useAuth();
  const [currentView, setCurrentView] = useState('dashboard');

  if (currentView === 'top-drugs') {
    return <TopDrugs onBack={() => setCurrentView('dashboard')} />;
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Healthcare Management System</h1>
          <div className="user-info">
            <span className="user-name">{user.name}</span>
            <span className="user-role">({user.role})</span>
            <button onClick={logout} className="logout-button">
              Logout
            </button>
          </div>
        </div>
      </header>
      
      <main className="dashboard-main">
        <div className="dashboard">
          <h2>Dashboard</h2>
          <div className="dashboard-cards">
            <div className="card" onClick={() => setCurrentView('top-drugs')}>
              <h3>Top Drugs Report</h3>
              <p>View top drugs and usage statistics</p>
            </div>
            
            {(isAdmin() || isPhysician()) && (
              <div className="card">
                <h3>Patients</h3>
                <p>Patient management</p>
              </div>
            )}
            
            {isAdmin() && (
              <div className="card">
                <h3>Physicians</h3>
                <p>Physician information</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;