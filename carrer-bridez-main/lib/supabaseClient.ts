import { createClient, type User } from '@supabase/supabase-js';

// Supabase credentials are now managed directly in this file.
const supabaseUrl = 'https://cuurunpvaetcuowaktkh.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Indzcm1kdW10aWdqaXhreWh2cG5uIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE2Nzc3NzYsImV4cCI6MjA3NzI1Mzc3Nn0.I3_sib1SRyDr_bZREAjbksupqMQDDkQ3Izl1th-Y_vY';

if (!supabaseUrl || !supabaseAnonKey) {
  // This basic check can be useful for developers.
  alert("Supabase URL and Anon Key are not configured in supabaseClient.ts");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Creates a new user profile in the database after signup.
 * @param {User} user - The user object from Supabase Auth.
 * @param {string | null} plan - The selected pricing plan, if any.
 */
export const createUserProfile = async (user: User, plan: string | null) => {
  const { error } = await supabase.from('profiles').insert({
    id: user.id,
    email: user.email,
    plan: plan,
  });

  if (error) {
    // It's possible the profile already exists if a DB trigger is in place
    // or from a previous action. We can ignore duplicate key errors.
    if (error.code !== '23505') { // 23505 is unique_violation for PostgreSQL
      console.error('Error creating user profile:', error);
      throw error;
    }
  }
};


// --- Job Application Functions ---

/**
 * Interface for the data required to create a job application.
 */
export interface JobApplicationPayload {
  user_email: string;
  user_name: string;
  resume_url: string;
  job_title: string;
  application_status: string;
}

/**
 * Creates a new job application in the database.
 * @param {JobApplicationPayload} applicationData - The data for the application.
 * @returns {Promise<any>} The newly created application data.
 */
export const createJobApplication = async (applicationData: JobApplicationPayload) => {
  const { data, error } = await supabase
    .from('job_applications')
    .insert([applicationData])
    .select()
    .single(); // Use .single() to get a single object back

  if (error) {
    console.error('Error creating job application:', error);
    throw error;
  }
  return data;
};

/**
 * Retrieves all job applications for a given user by their email.
 * @param {string} userEmail - The email of the user.
 * @returns {Promise<any[]>} An array of job applications.
 */
export const getUserApplications = async (userEmail: string) => {
  const { data, error } = await supabase
    .from('job_applications')
    .select('*')
    .eq('user_email', userEmail)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error getting user applications:', error);
    throw error;
  }
  return data;
};

/**
 * Updates the status of a specific job application.
 * @param {string} applicationId - The ID of the application to update.
 * @param {string} status - The new status.
 * @returns {Promise<any>} The updated application data.
 */
export const updateApplicationStatus = async (applicationId: string, status: string) => {
  const { data, error } = await supabase
    .from('job_applications')
    .update({ application_status: status })
    .eq('id', applicationId)
    .select()
    .single();

  if (error) {
    console.error('Error updating application status:', error);
    throw error;
  }
  return data;
};

/**
 * Deletes a job application from the database.
 * @param {string} applicationId - The ID of the application to delete.
 * @returns {Promise<{ success: boolean }>} An object indicating success.
 */
export const deleteApplication = async (applicationId: string) => {
  const { error } = await supabase
    .from('job_applications')
    .delete()
    .eq('id', applicationId);

  if (error) {
    console.error('Error deleting application:', error);
    throw error;
  }
  return { success: true };
};
