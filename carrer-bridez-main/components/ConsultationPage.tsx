import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

// Enhanced styles with better loading/error states
const inputClass =
  'w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100';
const labelClass =
  'block text-sm font-medium text-gray-700 mb-1';
const textareaClass =
  'w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none disabled:bg-gray-100';
const btnClass =
  'inline-flex items-center justify-center gap-2 rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all';

const ConsultationPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    message?: string;
  }>({});
  const [apiStatus, setApiStatus] = useState<'idle' | 'connecting' | 'connected' | 'error'>('idle');

  useEffect(() => {
    document.title = 'Book Free Consultation | Career Bridez';
  }, []);

  // Basic validation helpers with specific field errors
  const validateFields = () => {
    const errors: typeof fieldErrors = {};
    
    if (!name.trim()) {
      errors.name = 'Name is required';
    } else if (name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
    }
    
    if (!email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Please enter a valid email address';
    }
    
    if (!message.trim()) {
      errors.message = 'Message is required';
    } else if (message.trim().length < 10) {
      errors.message = 'Message must be at least 10 characters';
    }
    
    return errors;
  };

  const isValid = useMemo(() => {
    return Object.keys(validateFields()).length === 0;
  }, [name, email, message]);

  // Verify API connection
  const verifyAPIConnection = async () => {
    try {
      setApiStatus('connecting');
      // Test connection to Supabase
      const { data, error } = await supabase.auth.getSession();
      if (error) throw error;
      setApiStatus('connected');
      return true;
    } catch (err) {
      console.error('API Connection Error:', err);
      setApiStatus('error');
      return false;
    }
  };

  // Log submission attempt (for monitoring)
  const logSubmission = (status: 'attempt' | 'success' | 'error', details: any) => {
    const logEntry = {
      timestamp: new Date().toISOString(),
      status,
      userAgent: navigator.userAgent,
      ...details,
    };
    console.log('[Consultation Form Log]', logEntry);
    
    // If you integrate Sentry or LogRocket in the future:
    // Sentry.captureMessage(`Form ${status}`, { extra: logEntry });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setFieldErrors({});

    // Validate fields
    const errors = validateFields();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setError('Please correct the errors below');
      logSubmission('attempt', { type: 'validation_failed', errors });
      return;
    }

    setLoading(true);
    logSubmission('attempt', { name, email });

    try {
      // Verify API connection first
      const isConnected = await verifyAPIConnection();
      if (!isConnected) {
        throw new Error('Unable to connect to the server. Please check your internet connection.');
      }

      // Insert consultation request
      const { error: insertError, data } = await supabase
        .from('consultations')
        .insert([
          {
            name: name.trim(),
            email: email.trim(),
            message: message.trim(),
            created_at: new Date().toISOString(),
          },
        ])
        .select();

      if (insertError) throw insertError;

      // Success
      setSuccess(
        'Thank you! Your consultation request has been received. We will contact you shortly.'
      );
      logSubmission('success', { data });
      
      // Reset form
      setName('');
      setEmail('');
      setMessage('');
      
      // Clear success message after 5 seconds
      setTimeout(() => setSuccess(null), 5000);
    } catch (err: any) {
      const errorMessage = err?.message || 'An error occurred while submitting your request';
      setError(errorMessage);
      logSubmission('error', { error: errorMessage });
      console.error('Form submission error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-white px-4 py-12">
      <div className="mx-auto max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Book Your Free Consultation</h1>
          <p className="text-gray-600">Connect with our experts today</p>
        </div>

        {/* API Status Indicator */}
        <div className="px-4 py-2 rounded text-sm text-center">
          {apiStatus === 'connected' && (
            <div className="bg-green-50 text-green-700 border border-green-200 rounded px-3 py-2">
              ✓ Service is online
            </div>
          )}
          {apiStatus === 'error' && (
            <div className="bg-red-50 text-red-700 border border-red-200 rounded px-3 py-2">
              ⚠ Connection error - Please try again
            </div>
          )}
        </div>

        {/* Success Message */}
        {success && (
          <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded">
            <p className="text-green-700 font-medium">✓ Success!</p>
            <p className="text-green-600 text-sm">{success}</p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
            <p className="text-red-700 font-medium">✕ Error</p>
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded-lg shadow-md">
          {/* Name Field */}
          <div>
            <label htmlFor="name" className={labelClass}>
              Name <span className="text-red-500">*</span>
            </label>
            <input
              id="name"
              type="text"
              className={`${inputClass} ${
                fieldErrors.name ? 'border-red-500 focus:ring-red-500' : ''
              }`}
              placeholder="Your full name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (fieldErrors.name) setFieldErrors({ ...fieldErrors, name: undefined });
              }}
              disabled={loading}
              required
              aria-invalid={fieldErrors.name ? 'true' : 'false'}
              aria-describedby={fieldErrors.name ? 'name-error' : undefined}
            />
            {fieldErrors.name && (
              <p id="name-error" className="text-red-500 text-xs mt-1">
                {fieldErrors.name}
              </p>
            )}
          </div>

          {/* Email Field */}
          <div>
            <label htmlFor="email" className={labelClass}>
              Email <span className="text-red-500">*</span>
            </label>
            <input
              id="email"
              type="email"
              className={`${inputClass} ${
                fieldErrors.email ? 'border-red-500 focus:ring-red-500' : ''
              }`}
              placeholder="your@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors({ ...fieldErrors, email: undefined });
              }}
              disabled={loading}
              required
              aria-invalid={fieldErrors.email ? 'true' : 'false'}
              aria-describedby={fieldErrors.email ? 'email-error' : undefined}
            />
            {fieldErrors.email && (
              <p id="email-error" className="text-red-500 text-xs mt-1">
                {fieldErrors.email}
              </p>
            )}
          </div>

          {/* Message Field */}
          <div>
            <label htmlFor="message" className={labelClass}>
              Message <span className="text-red-500">*</span>
            </label>
            <textarea
              id="message"
              className={`${textareaClass} ${
                fieldErrors.message ? 'border-red-500 focus:ring-red-500' : ''
              }`}
              placeholder="Tell us about your consultation needs... (minimum 10 characters)"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (fieldErrors.message) setFieldErrors({ ...fieldErrors, message: undefined });
              }}
              disabled={loading}
              required
              rows={5}
              aria-invalid={fieldErrors.message ? 'true' : 'false'}
              aria-describedby={fieldErrors.message ? 'message-error' : undefined}
            />
            {fieldErrors.message && (
              <p id="message-error" className="text-red-500 text-xs mt-1">
                {fieldErrors.message}
              </p>
            )}
          </div>

          {/* Submit Button with Loading Spinner */}
          <div className="pt-2">
            <button
              type="submit"
              className={btnClass}
              disabled={loading || !isValid}
              aria-busy={loading}
            >
              {loading ? (
                <>
                  <svg
                    className="animate-spin h-5 w-5"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  <span>Submitting...</span>
                </>
              ) : (
                <span>Submit Consultation Request</span>
              )}
            </button>
          </div>
        </form>

        {/* Back Link */}
        <div className="mt-6 text-center">
          <a href="#/" className="text-indigo-600 hover:underline text-sm">
            ← Back to Home
          </a>
        </div>
      </div>
    </div>
  );
};

export default ConsultationPage;
