import React, { useState, useEffect } from 'react';
import type { PaymentMethod } from './PaymentModePage';

interface PaymentProcessingPageProps {
  method: PaymentMethod; // 'credit-debit' | 'razorpay' | 'stripe'
  planName?: string;
  planPrice?: number; // Price in cents for Stripe
  currency?: 'USD' | 'GBP'; // Currency support
  onBack: () => void;
  onDonePlaceholder: () => void; // temporary callback until integration
}

const PaymentProcessingPage: React.FC<PaymentProcessingPageProps> = ({
  method,
  planName = 'Premium',
  planPrice = 9999, // $99.99 USD or £99.99 GBP in cents
  currency = 'USD',
  onBack,
  onDonePlaceholder,
}) => {
  const [subMethod, setSubMethod] = useState<'stripe' | 'razorpay' | null>(
    method === 'credit-debit' ? null : (method as 'stripe' | 'razorpay')
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);

  const isCreditFlow = method === 'credit-debit';
  const proceedDisabled = isCreditFlow && !subMethod;

  // Function to create payment intent
  const createPaymentIntent = async () => {
    if (!planPrice || !planName || !subMethod) {
      setError('Missing payment information');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Call the backend API to create a payment intent
      const response = await fetch('/api/payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          planId: planName.toLowerCase().replace(/\s+/g, '-'),
          planName,
          amount: planPrice, // Amount in cents
          currency, // USD or GBP
          email: 'user@example.com', // TODO: Get from user context/session
          metadata: {
            planName,
            paymentMethod: subMethod,
          },
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create payment intent');
      }

      const data = await response.json();

      if (data.success && data.clientSecret) {
        setClientSecret(data.clientSecret);
        // TODO: Initialize Stripe Elements/Checkout with clientSecret
        // For now, we'll show a success message
        console.log('Payment Intent created:', data.clientSecret);
      } else {
        setError(data.error || 'Failed to create payment intent');
      }
    } catch (err: any) {
      setError(err.message || 'Payment initialization failed');
      console.error('Payment Intent Error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Handle payment success (called after Stripe payment completion)
  const handlePaymentSuccess = () => {
    // Redirect to Career Bridez homepage on success
    const homeUrl = process.env.NEXT_PUBLIC_CARRER_BRIDEZ_HOME_URL || '/';
    window.location.href = homeUrl;
  };

  // Handle payment failure
  const handlePaymentFailure = () => {
    setError('Payment failed. Please try again.');
    // Optionally redirect to error page or stay on current page
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Payment</h1>
          <p className="text-gray-300">
            Plan: <span className="text-blue-400 font-semibold">{planName}</span> •
            <span className="text-green-400 font-semibold">
              {currency === 'GBP' ? '£' : '$'}{(planPrice / 100).toFixed(2)}
            </span>
            <span className="text-gray-500 ml-2">({currency})</span>
          </p>
        </div>

        {/* Currency Selector */}
        {subMethod === 'stripe' && (
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 mb-6">
            <h3 className="text-white font-semibold mb-4">Select Currency</h3>
            <div className="flex gap-4">
              <button
                onClick={() => {
                  // Update currency and recalculate price
                }}
                className={`flex-1 px-4 py-2 rounded-lg font-semibold transition ${
                  currency === 'USD'
                    ? 'bg-blue-500 text-white'
                    : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                }`}
              >
                USD (US Dollar)
              </button>
              <button
                onClick={() => {
                  // Update currency and recalculate price
                }}
                className={`flex-1 px-4 py-2 rounded-lg font-semibold transition ${
                  currency === 'GBP'
                    ? 'bg-blue-500 text-white'
                    : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                }`}
              >
                GBP (British Pound)
              </button>
            </div>
          </div>
        )}

        {/* Payment Method Selection */}
        {isCreditFlow && (
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 mb-6">
            <h3 className="text-white font-semibold mb-4">Select Payment Provider</h3>
            <div className="flex gap-4">
              <button
                onClick={() => setSubMethod('stripe')}
                className={`flex-1 px-4 py-3 rounded-lg font-semibold transition ${
                  subMethod === 'stripe'
                    ? 'bg-blue-500 text-white'
                    : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                }`}
              >
                💳 Stripe
              </button>
              <button
                onClick={() => setSubMethod('razorpay')}
                className={`flex-1 px-4 py-3 rounded-lg font-semibold transition ${
                  subMethod === 'razorpay'
                    ? 'bg-blue-500 text-white'
                    : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                }`}
              >
                💰 Razorpay
              </button>
            </div>
          </div>
        )}

        {/* Stripe Payment Info */}
        {subMethod === 'stripe' && (
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 mb-6">
            <h3 className="text-white font-semibold mb-2">Stripe Payment</h3>
            <p className="text-gray-300 mb-4">
              You will be redirected to Stripe Checkout to complete your payment securely.
            </p>

            {error && (
              <div className="bg-red-900/30 border border-red-700 rounded-md p-4 mb-4 text-red-200">
                <p className="font-semibold">⚠️ Error</p>
                <p>{error}</p>
              </div>
            )}

            {clientSecret && (
              <div className="bg-green-900/30 border border-green-700 rounded-md p-4 mb-4 text-green-200">
                <p className="font-semibold">✓ Payment Intent Created</p>
                <p className="text-sm mt-1">Client Secret: {clientSecret.substring(0, 30)}...</p>
                <p className="text-sm mt-2">
                  TODO: Stripe Elements/Checkout would be initialized here. On success, you will be redirected to our
                  Career Bridez homepage.
                </p>
              </div>
            )}

            <div className="rounded-md bg-slate-900 border border-slate-700 p-4 text-gray-400 text-sm mb-6">
              <p className="font-semibold text-gray-200 mb-2">Payment Details:</p>
              <ul className="space-y-1 text-xs">
                <li>• Plan: <span className="text-gray-200">{planName}</span></li>
                <li>• Amount: <span className="text-gray-200">{currency === 'GBP' ? '£' : '$'}{(planPrice / 100).toFixed(2)} {currency}</span></li>
                <li>• Method: <span className="text-gray-200">Stripe</span></li>
                <li className="pt-2 border-t border-slate-700 mt-2">
                  Status: <span className="text-blue-400">{clientSecret ? 'Ready' : 'Preparing...'}</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* Razorpay Payment Info */}
        {subMethod === 'razorpay' && (
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 mb-6">
            <h3 className="text-white font-semibold mb-2">Razorpay Payment</h3>
            <p className="text-gray-300 mb-4">
              You will be redirected to Razorpay to complete your payment securely.
            </p>
            <div className="rounded-md bg-slate-900 border border-slate-700 p-4 text-gray-400 text-sm">
              • Razorpay integration coming soon. Please select Stripe for now.
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-4 mt-8">
          <button
            type="button"
            onClick={onBack}
            className="flex-1 px-6 py-3 border-2 border-gray-500 text-gray-200 font-semibold rounded-lg hover:border-gray-400 hover:text-white transition duration-200"
          >
            Back
          </button>
          <button
            onClick={() => {
              if (subMethod === 'stripe') {
                createPaymentIntent();
              } else if (subMethod === 'razorpay') {
                setError('Razorpay integration coming soon');
              } else {
                setError('Please select a payment method');
              }
            }}
            disabled={proceedDisabled || loading}
            className={`flex-1 px-6 py-3 font-semibold rounded-lg transition duration-200 shadow-lg ${
              proceedDisabled || loading
                ? 'bg-gray-600 text-gray-300 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700'
            }`}
          >
            {loading ? 'Processing...' : 'Proceed to Payment'}
          </button>
        </div>

        <div className="mt-6 text-center text-gray-400 text-xs">
          By proceeding, you agree to our Terms & Privacy Policy.
        </div>
      </div>
    </div>
  );
};

export default PaymentProcessingPage;
