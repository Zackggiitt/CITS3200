// API service for connecting to the backend

const API_BASE_URL = 'http://localhost:5001';

// Helper function to handle API responses
const handleResponse = async (response: Response) => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Network error' }));
    throw new Error(error.message || `HTTP error! status: ${response.status}`);
  }
  return response.json();
};

// Helper function to make API requests
const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);
    return await handleResponse(response);
  } catch (error) {
    console.error(`API request failed: ${endpoint}`, error);
    throw error;
  }
};

// Admin API endpoints
export const adminAPI = {
  // Dashboard
  getDashboard: () => apiRequest('/admin/api/dashboard'),
  
  // Schedule generation
  generateSchedule: (data: { clear_existing?: boolean }) => 
    apiRequest('/admin/api/schedule/generate', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  // Get current schedule
  getSchedule: () => apiRequest('/admin/api/schedule'),
  
  // Units
  createUnit: (data: { unit_code: string; unit_name: string }) => 
    apiRequest('/admin/api/units', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  // Modules
  getModules: () => apiRequest('/admin/api/modules'),
  createModule: (data: any) => 
    apiRequest('/admin/api/modules', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateModule: (id: number, data: any) => 
    apiRequest(`/admin/api/modules/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteModule: (id: number) => 
    apiRequest(`/admin/api/modules/${id}`, {
      method: 'DELETE',
    }),
  
  // Sessions
  getSessions: () => apiRequest('/admin/api/sessions'),
  createSession: (data: any) => 
    apiRequest('/admin/api/sessions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  // Facilitators
  getFacilitators: () => apiRequest('/admin/api/facilitators'),
  createFacilitator: (data: any) => 
    apiRequest('/admin/api/facilitators', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getFacilitator: (id: number) => apiRequest(`/admin/api/facilitators/${id}`),
  updateFacilitatorBasic: (id: number, data: any) => 
    apiRequest(`/admin/api/facilitators/${id}/basic`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  updateFacilitatorSkills: (id: number, data: any) => 
    apiRequest(`/admin/api/facilitators/${id}/skills`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  updateFacilitatorAvailability: (id: number, data: any) => 
    apiRequest(`/admin/api/facilitators/${id}/availability`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  
  // Swaps
  getSwaps: () => apiRequest('/admin/api/swaps'),
  approveSwap: (id: number) => 
    apiRequest(`/admin/api/swaps/${id}/approve`, {
      method: 'POST',
    }),
  rejectSwap: (id: number) => 
    apiRequest(`/admin/api/swaps/${id}/reject`, {
      method: 'POST',
    }),
};

// Facilitator API endpoints
export const facilitatorAPI = {
  // Dashboard
  getDashboard: () => apiRequest('/facilitator/api/dashboard'),
  
  // Schedule
  getSchedule: () => apiRequest('/facilitator/api/schedule'),
  
  // Availability
  getAvailability: () => apiRequest('/facilitator/api/availability'),
  updateAvailability: (data: { availability: any[] }) => 
    apiRequest('/facilitator/api/availability', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  
  // Skills
  getSkills: () => apiRequest('/facilitator/api/skills'),
  updateSkills: (data: { skills: any; preferences?: string }) => 
    apiRequest('/facilitator/api/skills', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  
  // Swaps
  getSwaps: () => apiRequest('/facilitator/api/swaps'),
  requestSwap: (data: { my_assignment_id: number; target_assignment_id: number; reason: string }) => 
    apiRequest('/facilitator/api/swaps/request', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// Authentication API (if needed)
export const authAPI = {
  login: (credentials: { email: string; password: string }) => 
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),
  
  register: (data: any) => 
    apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  logout: () => 
    apiRequest('/auth/logout', {
      method: 'POST',
    }),
};

// Export default API object
export default {
  admin: adminAPI,
  facilitator: facilitatorAPI,
  auth: authAPI,
};