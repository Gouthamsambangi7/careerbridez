import React, { useState, useEffect, useCallback } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, getUserApplications, updateApplicationStatus, deleteApplication } from '../lib/supabaseClient';

interface Application {
  id: string;
  user_name: string;
  job_title: string;
  resume_url: string;
  application_status: string;
  created_at: string;
}

const APPLICATION_STATUSES = ['Pending', 'Under Review', 'Accepted', 'Rejected'];

// --- SVG Icons ---
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;
const ExternalLinkIcon = () => <svg xmlns="http://www.w.org/2000/svg" className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>;


const JobDashboard: React.FC<{ session: Session }> = ({ session }) => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getUserApplications(session.user.email!);
      if (data) {
        setApplications(data as Application[]);
      }
    } catch (err: any) {
      setError('Failed to load applications.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [session.user.email]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleStatusChange = async (applicationId: string, newStatus: string) => {
    try {
        await updateApplicationStatus(applicationId, newStatus);
        setMessage(`Application status updated to "${newStatus}".`);
        fetchApplications(); // Refresh list
    } catch (err) {
        setError('Failed to update status.');
    }
  };

  const handleDelete = async (applicationId: string) => {
    if (window.confirm('Are you sure you want to delete this application?')) {
        try {
            await deleteApplication(applicationId);
            setMessage('Application deleted successfully.');
            fetchApplications(); // Refresh list
        } catch (err) {
            setError('Failed to delete application.');
        }
    }
  };
  
  const getStatusBadgeColor = (status: string) => {
      switch (status.toLowerCase()) {
          case 'pending': return 'bg-gray-100 text-gray-800';
          case 'under review': return 'bg-yellow-100 text-yellow-800';
          case 'accepted': return 'bg-green-100 text-green-800';
          case 'rejected': return 'bg-red-100 text-red-800';
          default: return 'bg-gray-100 text-gray-800';
      }
  };

  return (
    <div className="py-12 bg-brand-bg min-h-screen">
      <div className="container mx-auto px-6 max-w-7xl">
        <h1 className="text-3xl font-bold text-brand-primary mb-2">Job Application Dashboard</h1>
        <p className="text-brand-secondary mb-8">Manage all job applications in one place.</p>
        
        {message && <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-6" role="alert">{message}</div>}
        {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-6" role="alert">{error}</div>}

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-brand-border">
          {loading ? (
             <p className="text-brand-secondary text-center py-10">Loading applications...</p>
          ) : applications.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-brand-border">
                    <th className="py-3 px-4 text-sm font-semibold text-brand-secondary">Applicant Name</th>
                    <th className="py-3 px-4 text-sm font-semibold text-brand-secondary">Job Title</th>
                    <th className="py-3 px-4 text-sm font-semibold text-brand-secondary">Resume</th>
                    <th className="py-3 px-4 text-sm font-semibold text-brand-secondary">Status</th>
                    <th className="py-3 px-4 text-sm font-semibold text-brand-secondary text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app) => (
                    <tr key={app.id} className="border-b border-brand-border last:border-b-0 hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium text-brand-primary">{app.user_name}</td>
                      <td className="py-3 px-4 text-brand-secondary">{app.job_title}</td>
                      <td className="py-3 px-4">
                        <a href={app.resume_url} target="_blank" rel="noopener noreferrer" className="text-brand-accent hover:underline inline-flex items-center text-sm">
                          View Resume <ExternalLinkIcon />
                        </a>
                      </td>
                      <td className="py-3 px-4">
                         <select
                            value={app.application_status}
                            onChange={(e) => handleStatusChange(app.id, e.target.value)}
                            className={`px-2 py-1 text-xs font-medium rounded-full border-transparent focus:border-brand-accent focus:ring-0 ${getStatusBadgeColor(app.application_status)}`}
                          >
                           {APPLICATION_STATUSES.map(status => (
                             <option key={status} value={status}>{status}</option>
                           ))}
                         </select>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button 
                          onClick={() => handleDelete(app.id)} 
                          className="p-2 text-brand-secondary hover:text-red-500 transition-colors"
                          aria-label="Delete application"
                        >
                            <TrashIcon />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-brand-secondary text-center py-10">No applications found for your account.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobDashboard;
