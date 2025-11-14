import React, { useState, useEffect } from 'react';
import { supabase, createJobApplication, createUserProfile } from '../lib/supabaseClient';

const GoogleIcon = () => (
    <svg className="w-5 h-5" viewBox="0 0 48 48">
        <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"></path>
        <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691z"></path>
        <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.223 0-9.657-3.356-11.303-7.918l-6.573 4.818C9.656 39.663 16.318 44 24 44z"></path>
        <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C39.901 35.636 44 29.836 44 24c0-1.341-.138-2.65-.389-3.917z"></path>
    </svg>
);

const AuthPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // State for application form
  const [userName, setUserName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgotPassword' | 'apply'>('login');
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash.includes('?plan=')) {
        try {
            const planName = new URLSearchParams(hash.split('?')[1]).get('plan');
            if(planName) setSelectedPlan(decodeURIComponent(planName));
        } catch (e) {
            console.error("Could not parse plan from URL", e);
        }
    }
  }, []);

 const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  setMessage('');
  setError('');
  setLoading(true);
  try {
    // Call your Edge Function POST /auth/login endpoint
    const response = await fetch(
      'https://zpwvwrvmamvllvseawql.supabase.co/functions/v1/auth',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'login',
          email,
          password,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Login failed');
    }

    // Store session tokens from Edge Function response
    if (data.session) {
      // Store access token in localStorage or sessionStorage
      localStorage.setItem('access_token', data.session.access_token);
      localStorage.setItem('refresh_token', data.session.refresh_token);
      
      // Set Supabase auth token
      await supabase.auth.setSession(data.session);
    }

    setMessage('Login successful!');
    // Redirect to profile after successful login
    window.location.hash = '#/profile';
  } catch (err: any) {
    setError(err.message || 'An error occurred during login');
  } finally {
    setLoading(false);
  }
};
 

  const handleOAuthLogin = async (provider: 'google') => {
    setLoading(true);
    setError('');
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (error) {
      setError(error.message);
      setLoading(false);
    }
    // On success, Supabase redirects.
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setMessage('');
    setError('');
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;

      if (data.user) {
        await createUserProfile(data.user, selectedPlan);
      }
      
      setMessage('Check your email for the confirmation link!');
      setAuthMode('login'); // Switch back to login after registration prompt
    } catch (err: any) {
      setError(err.error_description || err.message);
    } finally {
      setLoading(false);
    }
  };
  
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);
    try {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin,
        });
        if (error) throw error;
        setMessage('Check your email for the password reset link!');
    } catch (err: any) {
        setError(err.error_description || err.message);
    } finally {
        setLoading(false);
    }
  };

  const handleApplicationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeFile) {
      setError('Please select a resume file to upload.');
      return;
    }
    setMessage('');
    setError('');
    setLoading(true);
    try {
      // 1. Upload resume to Supabase Storage
      const filePath = `public/${Date.now()}-${resumeFile.name}`;
      const { error: uploadError } = await supabase.storage.from('resumes').upload(filePath, resumeFile);
      if (uploadError) throw uploadError;

      // 2. Get public URL of the uploaded file
      const { data: publicUrlData } = supabase.storage.from('resumes').getPublicUrl(filePath);
      const resume_url = publicUrlData.publicUrl;

      // 3. Create job application record
      const applicationData = {
        user_email: email,
        user_name: userName,
        resume_url,
        job_title: jobTitle,
        application_status: 'Pending',
      };
      const newApplication = await createJobApplication(applicationData);
      
      setMessage(`Application submitted successfully! Your application ID is ${newApplication.id}.`);
      resetFields();

    } catch (err: any) {
        setError(err.error_description || err.message);
    } finally {
        setLoading(false);
    }
  };


  const renderForm = () => {
    switch (authMode) {
      case 'apply':
        return (
          <form onSubmit={handleApplicationSubmit} className="space-y-4">
            <div>
              <label htmlFor="userName" className="block text-sm font-medium text-brand-secondary mb-1">Full Name</label>
              <input id="userName" type="text" value={userName} onChange={(e) => setUserName(e.target.value)} placeholder="Jane Doe" required className="w-full bg-brand-bg p-3 rounded-lg border border-brand-border focus:outline-none focus:ring-2 focus:ring-brand-accent" />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-brand-secondary mb-1">Email Address</label>
              <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required className="w-full bg-brand-bg p-3 rounded-lg border border-brand-border focus:outline-none focus:ring-2 focus:ring-brand-accent" />
            </div>
            <div>
              <label htmlFor="jobTitle" className="block text-sm font-medium text-brand-secondary mb-1">Job Title</label>
              <input id="jobTitle" type="text" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="e.g., Software Engineer" required className="w-full bg-brand-bg p-3 rounded-lg border border-brand-border focus:outline-none focus:ring-2 focus:ring-brand-accent" />
            </div>
            <div>
              <label htmlFor="resume" className="block text-sm font-medium text-brand-secondary mb-1">Resume</label>
              <input id="resume" type="file" onChange={(e) => setResumeFile(e.target.files ? e.target.files[0] : null)} required className="w-full text-sm text-brand-secondary file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-accent/10 file:text-brand-accent hover:file:bg-brand-accent/20"/>
            </div>
            <div>
              <button type="submit" className="w-full bg-brand-accent text-white font-bold py-3 px-6 rounded-full hover:bg-brand-accent-light transition-colors duration-300 disabled:opacity-50" disabled={loading}>
                {loading ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </form>
        );
      case 'register':
        return (
          <form onSubmit={handleRegister} className="space-y-4">
            {selectedPlan && (
                <div className="bg-brand-accent/10 text-brand-accent text-center p-3 rounded-lg text-sm font-medium">
                    Selected Plan: <strong>{selectedPlan}</strong>
                </div>
            )}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-brand-secondary mb-1">Email address</label>
              <input id="email" className="w-full bg-brand-bg p-3 rounded-lg border border-brand-border focus:outline-none focus:ring-2 focus:ring-brand-accent placeholder:text-gray-400" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-brand-secondary mb-1">Password</label>
              <input id="password" className="w-full bg-brand-bg p-3 rounded-lg border border-brand-border focus:outline-none focus:ring-2 focus:ring-brand-accent placeholder:text-gray-400" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
            </div>
             <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-brand-secondary mb-1">Confirm Password</label>
              <input id="confirmPassword" className="w-full bg-brand-bg p-3 rounded-lg border border-brand-border focus:outline-none focus:ring-2 focus:ring-brand-accent placeholder:text-gray-400" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="••••••••" required />
            </div>
            <div>
              <button type="submit" className="w-full bg-brand-accent text-white font-bold py-3 px-6 rounded-full hover:bg-brand-accent-light transition-colors duration-300 disabled:opacity-50" disabled={loading}>
                {loading ? 'Registering...' : 'Sign Up'}
              </button>
            </div>
          </form>
        );
      case 'forgotPassword':
        return (
          <form onSubmit={handleForgotPassword} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-brand-secondary mb-1">Email address</label>
              <input id="email" className="w-full bg-brand-bg p-3 rounded-lg border border-brand-border focus:outline-none focus:ring-2 focus:ring-brand-accent placeholder:text-gray-400" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
            </div>
            <div>
              <button type="submit" className="w-full bg-brand-accent text-white font-bold py-3 px-6 rounded-full hover:bg-brand-accent-light transition-colors duration-300 disabled:opacity-50" disabled={loading}>
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </div>
          </form>
        );
      case 'login':
      default:
        return (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-brand-secondary mb-1">Email address</label>
              <input id="email" className="w-full bg-brand-bg p-3 rounded-lg border border-brand-border focus:outline-none focus:ring-2 focus:ring-brand-accent placeholder:text-gray-400" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-brand-secondary mb-1">Password</label>
              <input id="password" className="w-full bg-brand-bg p-3 rounded-lg border border-brand-border focus:outline-none focus:ring-2 focus:ring-brand-accent placeholder:text-gray-400" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
            </div>
            <div>
              <button type="submit" className="w-full bg-brand-accent text-white font-bold py-3 px-6 rounded-full hover:bg-brand-accent-light transition-colors duration-300 disabled:opacity-50" disabled={loading}>
                {loading ? 'Signing In...' : 'Sign In'}
              </button>
            </div>
            <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-brand-border"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                    <span className="bg-white px-2 text-brand-secondary">Or continue with</span>
                </div>
            </div>
            <div>
                <button
                    type="button"
                    onClick={() => handleOAuthLogin('google')}
                    disabled={loading}
                    className="w-full flex justify-center items-center bg-white border border-brand-border text-brand-primary font-bold py-3 px-6 rounded-full hover:bg-brand-bg transition-colors duration-300 disabled:opacity-50"
                >
                    <GoogleIcon />
                    <span className="ml-2">Sign in with Google</span>
                </button>
            </div>
          </form>
        );
    }
  };
  
  const getTitle = () => {
    switch(authMode) {
      case 'apply': return 'Apply Now';
      case 'register': return 'Create Account';
      case 'forgotPassword': return 'Reset Password';
      case 'login':
      default: return 'Welcome Back';
    }
  }
  
  const getSubtitle = () => {
    switch(authMode) {
      case 'apply': return 'Submit your application to get started.';
      case 'register': return 'Join us to get started.';
      case 'forgotPassword': return 'Enter your email to receive a reset link.';
      case 'login':
      default: return 'Sign in to continue.';
    }
  }

  const resetFields = () => {
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      setUserName('');
      setJobTitle('');
      setResumeFile(null);
      setMessage('');
      setError('');
  }

  return (
    <div className="py-20 bg-brand-surface">
      <div className="container mx-auto px-6 max-w-md">
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-brand-border">
          <h1 className="text-2xl font-bold text-center text-brand-primary mb-2">{getTitle()}</h1>
          <p className="text-center text-brand-secondary mb-6">{getSubtitle()}</p>
          
          {renderForm()}
          
          {message && <p className="text-center text-green-500 mt-4">{message}</p>}
          {error && <p className="text-center text-red-500 mt-4">{error}</p>}
          
          <div className="text-center mt-6 text-sm">
            {authMode === 'login' && (
              <>
                <button onClick={() => { setAuthMode('forgotPassword'); resetFields(); }} className="text-brand-accent hover:underline">Forgot password?</button>
                <p className="text-brand-secondary mt-2">
                  Don't have an account?{' '}
                  <button onClick={() => { setAuthMode('register'); resetFields(); }} className="font-medium text-brand-accent hover:underline">Sign up</button>
                </p>
                <p className="text-brand-secondary mt-2">
                  Applying for a job?{' '}
                  <button onClick={() => { setAuthMode('apply'); resetFields(); }} className="font-medium text-brand-accent hover:underline">Apply here</button>
                </p>
              </>
            )}
            {authMode === 'register' && (
              <p className="text-brand-secondary">
                Already have an account?{' '}
                <button onClick={() => { setAuthMode('login'); resetFields(); }} className="font-medium text-brand-accent hover:underline">Sign in</button>
              </p>
            )}
            {authMode === 'forgotPassword' && (
              <p className="text-brand-secondary">
                Remember your password?{' '}
                <button onClick={() => { setAuthMode('login'); resetFields(); }} className="font-medium text-brand-accent hover:underline">Sign in</button>
              </p>
            )}
            {authMode === 'apply' && (
              <p className="text-brand-secondary">
                Already have an account?{' '}
                <button onClick={() => { setAuthMode('login'); resetFields(); }} className="font-medium text-brand-accent hover:underline">Sign in</button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
