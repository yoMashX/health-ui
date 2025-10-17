const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

class ApiService {
  async makeRequest(endpoint, options = {}) {
    const url = `${API_URL}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  async getTopDrugs(authHeaders, params = {}) {
    const queryParams = new URLSearchParams();
    
    if (params.from) queryParams.append('from', params.from);
    if (params.to) queryParams.append('to', params.to);
    if (params.limit) queryParams.append('limit', params.limit.toString());

    const endpoint = `/analytics/top-drugs${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
    
    return this.makeRequest(endpoint, {
      method: 'GET',
      headers: authHeaders,
    });
  }

  async createPrescription(authHeaders, prescriptionData) {
    return this.makeRequest('/prescriptions', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify(prescriptionData),
    });
  }
}

export default new ApiService();