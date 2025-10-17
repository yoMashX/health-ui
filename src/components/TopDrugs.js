import React, { useState, useEffect, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useAuth } from '../context/AuthContext';
import ApiService from '../services/api';
import LoadingSpinner from './LoadingSpinner';
import ErrorState from './ErrorState';
import EmptyState from './EmptyState';
import './TopDrugs.css';

const TopDrugs = ({ onBack }) => {
  const { user, getAuthHeaders, isPatient, isPhysician, isAdmin } = useAuth();
  const [drugsData, setDrugsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState({
    from: '2024-01-01',
    to: '2024-12-31',
    limit: 10
  });

  const fetchTopDrugs = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const authHeaders = getAuthHeaders();
      const data = await ApiService.getTopDrugs(authHeaders, dateRange);
      setDrugsData(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders, dateRange]);

  useEffect(() => {
    fetchTopDrugs();
  }, [fetchTopDrugs]);

  const handleDateChange = (field, value) => {
    setDateRange(prev => ({ ...prev, [field]: value }));
  };

  const getTitle = () => {
    if (isAdmin()) return 'Top Drugs - All Patients';
    if (isPhysician()) return `Top Drugs - Your Patients (Dr. ${user.name.split(' ')[1]})`;
    if (isPatient()) return `Your Prescribed Drugs (${user.name})`;
    return 'Top Drugs Report';
  };

  const formatChartData = (data) => {
    return data.map(drug => ({
      name: drug.drug_name.length > 12 ? drug.drug_name.substring(0, 12) + '...' : drug.drug_name,
      fullName: drug.drug_name,
      quantity: drug.total_quantity,
      prescriptions: drug.prescription_count,
      generic: drug.generic_name
    }));
  };

  const getEmptyStateMessage = () => {
    if (isPatient()) {
      return "You don't have any prescriptions in the selected date range. Try adjusting the date filters or contact your physician.";
    }
    if (isPhysician()) {
      return "No prescriptions found for your patients in the selected date range. Try adjusting the filters or check if you have patients assigned.";
    }
    return "No prescription data found for the selected date range. Try adjusting the date filters or check system data.";
  };

  if (loading) {
    return (
      <div className="top-drugs-container">
        <div className="top-drugs-header">
          <button 
            onClick={onBack} 
            className="back-button"
            aria-label="Go back to dashboard"
          >
            ← Back to Dashboard
          </button>
          <h1>{getTitle()}</h1>
        </div>
        <div role="status" aria-live="polite">
          <LoadingSpinner message="Loading top drugs data..." />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="top-drugs-container">
        <div className="top-drugs-header">
          <button onClick={onBack} className="back-button">← Back to Dashboard</button>
          <h1>{getTitle()}</h1>
        </div>
        <ErrorState 
          title="Failed to load data"
          message={`Unable to fetch top drugs data: ${error}`}
          onRetry={fetchTopDrugs}
          retryLabel="Try Again"
        />
      </div>
    );
  }

  const chartData = formatChartData(drugsData);

  return (
    <div className="top-drugs-container">
      <div className="top-drugs-header">
        <button onClick={onBack} className="back-button">← Back to Dashboard</button>
        <h1>{getTitle()}</h1>
      </div>

      <div className="filters" role="group" aria-label="Filter controls for top drugs report">
        <div className="filter-group">
          <label htmlFor="from-date">From:</label>
          <input
            type="date"
            id="from-date"
            value={dateRange.from}
            onChange={(e) => handleDateChange('from', e.target.value)}
            aria-describedby="date-help"
          />
        </div>
        
        <div className="filter-group">
          <label htmlFor="to-date">To:</label>
          <input
            type="date"
            id="to-date"
            value={dateRange.to}
            onChange={(e) => handleDateChange('to', e.target.value)}
            aria-describedby="date-help"
          />
        </div>
        
        <div className="filter-group">
          <label htmlFor="limit">Limit:</label>
          <select
            id="limit"
            value={dateRange.limit}
            onChange={(e) => handleDateChange('limit', parseInt(e.target.value))}
            aria-label="Number of top drugs to display"
          >
            <option value={5}>Top 5</option>
            <option value={10}>Top 10</option>
            <option value={15}>Top 15</option>
            <option value={20}>Top 20</option>
          </select>
        </div>
        <div id="date-help" className="sr-only">
          Select date range to filter prescription data
        </div>
      </div>

      {drugsData.length === 0 ? (
        <EmptyState
          title="No prescription data found"
          message={getEmptyStateMessage()}
          icon="💊"
          actionButton={
            <button 
              onClick={() => setDateRange({ from: '2024-01-01', to: '2024-12-31', limit: 10 })}
              className="back-button"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <>
          <div className="chart-section">
            <h2>Usage by Total Quantity</h2>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  angle={-45}
                  textAnchor="end"
                  height={100}
                  interval={0}
                />
                <YAxis />
                <Tooltip 
                  formatter={(value, name) => [value, name === 'quantity' ? 'Total Quantity' : 'Prescriptions']}
                  labelFormatter={(label) => {
                    const item = chartData.find(d => d.name === label);
                    return item ? item.fullName : label;
                  }}
                />
                <Legend />
                <Bar dataKey="quantity" fill="#2c5aa0" name="Total Quantity" />
                <Bar dataKey="prescriptions" fill="#82ca9d" name="Prescriptions" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="table-section">
            <h2 id="table-title">Detailed Breakdown</h2>
            <div className="table-container">
              <table 
                className="drugs-table" 
                role="table"
                aria-labelledby="table-title"
                aria-describedby="table-description"
              >
                <caption id="table-description" className="sr-only">
                  Table showing top prescribed drugs with quantities, prescription counts, and averages
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Rank</th>
                    <th scope="col">Drug Name</th>
                    <th scope="col">Generic Name</th>
                    <th scope="col">Total Quantity</th>
                    <th scope="col">Prescriptions</th>
                    <th scope="col">Avg per Prescription</th>
                  </tr>
                </thead>
                <tbody>
                  {drugsData.map((drug, index) => (
                    <tr key={drug.drug_id}>
                      <th scope="row">{index + 1}</th>
                      <td className="drug-name">{drug.drug_name}</td>
                      <td className="generic-name">{drug.generic_name || 'N/A'}</td>
                      <td className="quantity">{drug.total_quantity.toLocaleString()}</td>
                      <td className="prescriptions">{drug.prescription_count}</td>
                      <td className="average">
                        {(drug.total_quantity / drug.prescription_count).toFixed(1)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default TopDrugs;