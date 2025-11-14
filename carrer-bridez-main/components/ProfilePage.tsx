import React, { useState, useEffect, useCallback } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabaseClient';

interface ProfilePageProps {
  session: Session;
}

interface ResumeInfo {
  url: string;
  name: string;
  size: number;
  uploaded_at: string;
}

// --- SVG Icons ---

const UploadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>;
const DownloadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>;
const FileIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-brand-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;
const CheckCircleIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;

// --- Helper Functions ---

const formatBytes = (bytes: number, decimals = 2) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

// --- Timeline Component ---

type TimelineStatus = 'completed' | 'in-progress' | 'pending';

interface TimelineStepProps {
  title: string;
  description: string;
  status: TimelineStatus;
  isLast?: boolean;
}

const TimelineStep: React.FC<TimelineStepProps> = ({ title, description, status, isLast }) => {
  const getStatusStyles = () => {
    switch (status) {
      case 'completed': return { iconBg: 'bg-green-500', text: 'text-green-500', ring: 'ring-green-500' };
      case 'in-progress': return { iconBg: 'bg-brand-accent', text: 'text-brand-accent', ring: 'ring-brand-accent' };
      case 'pending': return { iconBg: 'bg-gray-300', text: 'text-gray-400', ring: 'ring-gray-300' };
      default: return { iconBg: 'bg-gray-300', text: 'text-gray-400', ring: 'ring-gray-300' };
    }
  };
  const styles = getStatusStyles();

  return (
    <div className="flex items-start">
      <div className="flex flex-col items-center mr-6">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${styles.iconBg} ring-4 ring-opacity-30 ${styles.ring}`}>
          {status === 'completed' && <CheckCircleIcon className="w-8 h-8 text-white" />}
        </div>
        {!isLast && <div className="w-px h-20 bg-gray-300 mt-2"></div>}
      </div>
      <div>
        <h3 className={`font-bold text-lg ${status === 'pending' ? 'text-brand-secondary' : 'text-brand-primary'}`}>{title}</h3>
        <p className="text-brand-secondary mt-1">{description}</p>
      </div>
    </div>
  );
};


// --- Main Profile Page Component ---

const ProfilePage: React.FC<ProfilePageProps> = ({ session }) => {
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [resumeInfo, setResumeInfo] = useState<ResumeInfo | null>(null);
  const [uploadMessage, setUploadMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [isRemoveConfirmOpen, setIsRemoveConfirmOpen] = useState(false);

  const getProfile = useCallback(async () => {
    try {
      setLoading(true);
      const { user } = session;

      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select(`resume_url, resume_filename`)
        .eq('id', user.id)
        .single();
      
      if (profileError && profileError.code !== 'PGRST116') throw profileError;
      
      if (profileData?.resume_url && profileData?.resume_filename) {
          const { data: fileList, error: listError } = await supabase.storage.from('resumes').list(user.id);
          if (listError) throw listError;
          
          const resumeFile = fileList.find(file => file.name === profileData.resume_filename);

          if (resumeFile) {
            setResumeInfo({
              url: profileData.resume_url,
              name: resumeFile.name,
              size: resumeFile.metadata.size,
              uploaded_at: resumeFile.created_at,
            });
          }
      } else {
        setResumeInfo(null);
      }
    } catch (error: any) {
        console.warn(error);
        setUploadMessage({ type: 'error', text: 'Failed to load your profile.' });
    } finally {
        setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    getProfile();
  }, [getProfile]);
  
  async function uploadResume(event: React.ChangeEvent<HTMLInputElement>) {
    setUploadMessage(null);
    try {
      if (!event.target.files || event.target.files.length === 0) {
        throw new Error('You must select a file to upload.');
      }
      
      const file = event.target.files[0];
      const MAX_FILE_SIZE = 5 * 1024 * 1024;
      const ALLOWED_FILE_TYPES = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      
      if (file.size > MAX_FILE_SIZE) throw new Error('File size must be less than 5MB.');
      if (!ALLOWED_FILE_TYPES.includes(file.type)) throw new Error('Invalid file type. Please upload a PDF, DOC, or DOCX file.');
      
      setUploading(true);
      const { user } = session;

      // Ensure only one resume exists by removing old ones first
      const { data: files, error: listError } = await supabase.storage.from('resumes').list(user.id);
      if (listError) throw listError;
      if (files && files.length > 0) {
          const filesToRemove = files.map(f => `${user.id}/${f.name}`);
          await supabase.storage.from('resumes').remove(filesToRemove);
      }

      const filePath = `${user.id}/${file.name}`;
      const { error: uploadError } = await supabase.storage.from('resumes').upload(filePath, file, { upsert: true });
      if (uploadError) throw uploadError;
      
      const { data: publicUrlData } = supabase.storage.from('resumes').getPublicUrl(filePath);

      const updates = { id: user.id, resume_url: publicUrlData.publicUrl, resume_filename: file.name, updated_at: new Date() };
      const { error: dbError } = await supabase.from('profiles').upsert(updates);
      if (dbError) throw dbError;
      
      await getProfile(); // Refresh profile to get all metadata
      setUploadMessage({ type: 'success', text: 'Resume uploaded successfully!'});

    } catch (error: any) {
      setUploadMessage({ type: 'error', text: error.message });
    } finally {
      setUploading(false);
      event.target.value = ''; // Reset file input
    }
  }
  
  async function handleRemoveResume() {
    if (!resumeInfo) return;
    try {
        const { user } = session;
        const filePath = `${user.id}/${resumeInfo.name}`;
        
        const { error: removeError } = await supabase.storage.from('resumes').remove([filePath]);
        if(removeError) throw removeError;
        
        const updates = { id: user.id, resume_url: null, resume_filename: null };
        const { error: dbError } = await supabase.from('profiles').upsert(updates);
        if (dbError) throw dbError;
        
        setResumeInfo(null);
        setUploadMessage({ type: 'success', text: 'Resume removed successfully.' });
    } catch (error: any) {
        setUploadMessage({ type: 'error', text: error.message });
    } finally {
        setIsRemoveConfirmOpen(false);
    }
  }

  if (loading) {
    return (
        <div className="py-20 bg-brand-surface flex justify-center items-center min-h-[50vh]">
            <p className="text-brand-secondary animate-pulse">Loading Your Profile...</p>
        </div>
    );
  }

  return (
    <div className="py-12 md:py-20 bg-brand-bg">
      <div className="container mx-auto px-6 max-w-3xl space-y-12">
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-brand-border text-center">
          <h1 className="text-3xl font-bold text-brand-primary mb-2">Welcome, {session.user.email}!</h1>
          <p className="text-brand-secondary mb-8 max-w-lg mx-auto">This is your personal hub. Upload your resume, and our expert team will start applying to top jobs on your behalf.</p>
          
          <div className="bg-brand-bg p-6 rounded-xl border border-brand-border text-left">
            <h2 className="text-xl font-bold text-brand-primary mb-1">Your Resume</h2>
            <p className="text-brand-secondary mb-6 text-sm">Max file size: 5MB (PDF, DOC, DOCX).</p>

            {resumeInfo ? (
                <div className="bg-white p-4 rounded-lg border border-brand-border flex items-center justify-between space-x-4 mb-6">
                    <div className="flex items-center space-x-4 flex-grow min-w-0">
                      <FileIcon />
                      <div className="min-w-0">
                        <p className="font-bold text-brand-primary truncate" title={resumeInfo.name}>{resumeInfo.name}</p>
                        <p className="text-sm text-brand-secondary">
                          {formatBytes(resumeInfo.size)} &middot; Uploaded: {new Date(resumeInfo.uploaded_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center flex-shrink-0">
                       <a href={resumeInfo.url} target="_blank" rel="noopener noreferrer" className="p-2 text-brand-secondary hover:text-brand-accent transition-colors" title="Download Resume"><DownloadIcon /></a>
                       <button onClick={() => setIsRemoveConfirmOpen(true)} className="p-2 text-brand-secondary hover:text-red-500 transition-colors" title="Remove Resume"><TrashIcon /></button>
                    </div>
                </div>
            ) : (
                <div className="mb-6 p-6 border-2 border-dashed border-gray-300 rounded-lg text-center">
                    <p className="text-sm text-brand-secondary">No resume on file.</p>
                </div>
            )}
            
            <div>
              <label htmlFor="resume-upload" className={`w-full cursor-pointer bg-brand-accent p-3 rounded-full border border-brand-border flex items-center justify-center text-white transition-colors font-bold ${uploading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-brand-accent-light'}`}>
                <UploadIcon />
                <span className="ml-2 truncate max-w-xs">{uploading ? 'Uploading...' : (resumeInfo ? 'Upload New Resume' : 'Upload Resume')}</span>
              </label>
              <input id="resume-upload" type="file" className="hidden" accept=".pdf,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={uploadResume} disabled={uploading} />
               {uploadMessage && (
                <p className={`text-sm text-center mt-4 ${uploadMessage.type === 'error' ? 'text-red-500' : 'text-green-500'}`}>
                    {uploadMessage.text}
                </p>
               )}
            </div>
          </div>
        </div>

        {/* What's Next Timeline */}
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-brand-border">
            <h2 className="text-2xl font-bold text-brand-primary mb-6 text-center">What Happens Next?</h2>
            <div className="max-w-md mx-auto">
                <TimelineStep 
                    title="Resume Uploaded"
                    description="You've completed the first step. Well done!"
                    status={resumeInfo ? 'completed' : 'pending'}
                />
                <TimelineStep 
                    title="Profile Review"
                    description="Our team is reviewing your profile and resume (typically within 24-48 hours)."
                    status={resumeInfo ? 'in-progress' : 'pending'}
                />
                 <TimelineStep 
                    title="Job Matching Begins"
                    description="We'll start identifying the best opportunities tailored for you."
                    status={'pending'}
                />
                 <TimelineStep 
                    title="Applications Sent"
                    description="You'll be notified as we apply to roles on your behalf. Good luck!"
                    status={'pending'}
                    isLast
                />
            </div>
        </div>

      </div>

        {/* Remove Confirmation Modal */}
        {isRemoveConfirmOpen && (
             <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
                <div className="bg-white p-8 rounded-2xl shadow-xl max-w-sm w-full">
                    <h3 className="text-xl font-bold text-brand-primary">Are you sure?</h3>
                    <p className="text-brand-secondary my-4">This will permanently delete your resume from our system. This action cannot be undone.</p>
                    <div className="flex justify-end space-x-4">
                        <button onClick={() => setIsRemoveConfirmOpen(false)} className="px-4 py-2 rounded-full font-medium text-brand-secondary bg-gray-100 hover:bg-gray-200 transition-colors">Cancel</button>
                        <button onClick={handleRemoveResume} className="px-4 py-2 rounded-full font-medium text-white bg-red-500 hover:bg-red-600 transition-colors">Yes, Remove</button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default ProfilePage;
