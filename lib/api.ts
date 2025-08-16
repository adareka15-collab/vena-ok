import { supabase } from './supabase';

const API_BASE_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1`;

// Helper function to make API calls
const apiCall = async (endpoint: string, options: RequestInit = {}) => {
  const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(errorData.error || `HTTP ${response.status}`);
  }

  return response.json();
};

// Public Booking Form API
export const submitBookingForm = async (formData: any) => {
  return apiCall('public-booking', {
    method: 'POST',
    body: JSON.stringify(formData),
  });
};

// Public Lead Form API
export const submitLeadForm = async (formData: any) => {
  return apiCall('public-lead-form', {
    method: 'POST',
    body: JSON.stringify(formData),
  });
};

// Public Feedback Form API
export const submitFeedbackForm = async (formData: any) => {
  return apiCall('public-feedback', {
    method: 'POST',
    body: JSON.stringify(formData),
  });
};

// Suggestion Form API
export const submitSuggestionForm = async (formData: any) => {
  return apiCall('suggestion-form', {
    method: 'POST',
    body: JSON.stringify(formData),
  });
};

// Client Portal API
export const getClientPortalData = async (accessId: string) => {
  return apiCall(`client-portal?accessId=${accessId}`);
};

export const clientPortalAction = async (accessId: string, action: string, data: any) => {
  return apiCall(`client-portal?accessId=${accessId}`, {
    method: 'POST',
    body: JSON.stringify({ action, data }),
  });
};

// Freelancer Portal API
export const getFreelancerPortalData = async (accessId: string) => {
  return apiCall(`freelancer-portal?accessId=${accessId}`);
};

export const freelancerPortalAction = async (accessId: string, action: string, data: any) => {
  return apiCall(`freelancer-portal?accessId=${accessId}`, {
    method: 'POST',
    body: JSON.stringify({ action, data }),
  });
};

// Revision Form API
export const getRevisionData = async (projectId: string, freelancerId: string, revisionId: string) => {
  return apiCall(`revision-form?projectId=${projectId}&freelancerId=${freelancerId}&revisionId=${revisionId}`);
};

export const updateRevision = async (updateData: any) => {
  return apiCall('revision-form', {
    method: 'POST',
    body: JSON.stringify(updateData),
  });
};

// Database operations for authenticated users
export const dbOperations = {
  // Generic CRUD operations
  async create(table: string, data: any) {
    const { data: result, error } = await supabase
      .from(table)
      .insert(data)
      .select()
      .single();
    
    if (error) throw error;
    return result;
  },

  async read(table: string, filters?: any) {
    let query = supabase.from(table).select('*');
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        query = query.eq(key, value);
      });
    }
    
    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  async update(table: string, id: string, data: any) {
    const { data: result, error } = await supabase
      .from(table)
      .update(data)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return result;
  },

  async delete(table: string, id: string) {
    const { error } = await supabase
      .from(table)
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    return true;
  },

  // Specific operations
  async getPackagesAndAddOns() {
    const [packagesResult, addOnsResult] = await Promise.all([
      supabase.from('packages').select('*'),
      supabase.from('add_ons').select('*')
    ]);

    if (packagesResult.error) throw packagesResult.error;
    if (addOnsResult.error) throw addOnsResult.error;

    return {
      packages: packagesResult.data || [],
      addOns: addOnsResult.data || []
    };
  },

  async getPromoCode(code: string) {
    const { data, error } = await supabase
      .from('promo_codes')
      .select('*')
      .eq('code', code.toUpperCase())
      .eq('is_active', true)
      .single();

    if (error && error.code !== 'PGRST116') throw error; // PGRST116 is "not found"
    return data;
  }
};