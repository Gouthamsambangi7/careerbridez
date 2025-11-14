import React, { useState } from 'react';

export type PaymentMethod = 'credit-debit' | 'razorpay' | 'stripe';

interface PaymentModePageProps {
  planName?: string;
  planPrice?: number;
  billingData?: {
    name: string;
    contactNumber: string;
    address: string;
  };
  onPaymentMethodSelect: (method: PaymentMethod) => void;
}

const PaymentModePage: React.FC<PaymentModePageProps> = ({
  planName = 'Premium',
  planPrice = 999,
  billingData,
  onPaymentMethodSelect,
}) => {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);

  const handleSelectMethod = (method: PaymentMethod) => {
    setSelectedMethod(method);
  };

  const handleProceed = () => {
    if (selectedMethod) {
      onPaymentMethodSelect(selectedMethod);
    }
  };

  const paymentOptions = [
    {
      id: 'credit-debit' as const,
      title: 'Credit/Debit Card',
      description: 'Pay using Visa, Mastercard, or other major credit/debit cards',
      icon: '💳',
      subText: 'Supports Stripe & Razorpay',
    },
    {
      id: 'razorpay' as const,
      title: 'Razorpay',
      description: 'Fast & secure payments with Razorpay',
      icon: '🎯',
      subText: 'Multiple payment options',
    },
    {
      id: 'stripe' as const,
      title: 'Stripe',
      description: 'Global payment processing with Stripe',
      icon: '🌐',
      subText: 'International support',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">Select Payment Method</h1>
          <p className="text-gray-300 text-lg">
            Plan: <span className="font-semibold text-blue-400">{planName}</span> | Price:{' '}
            <span className="font-semibold text-green-400">₹{planPrice}</span>
          </p>
        </div>

        {/* Order Summary */}
        {billingData && (
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 mb-8">
            <h3 className="text-white font-semibold mb-4">Order Summary</h3>
            <div className="space-y-2 text-gray-300">
              <p>
                <span className="font-medium">Name:</span> {billingData.name}
              </p>
              <p>
                <span className="font-medium">Contact:</span> {billingData.contactNumber}
              </p>
              <p>
                <span className="font-medium">Address:</span> {billingData.address}
              </p>
            </div>
          </div>
        )}

        {/* Payment Options Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {paymentOptions.map((option) => (
            <div
              key={option.id}
              onClick={() => handleSelectMethod(option.id)}
              className={`p-6 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                selectedMethod === option.id
                  ? 'border-blue-500 bg-slate-700/50'
                  : 'border-slate-600 bg-slate-800 hover:border-slate-500'
              }`}
            >
              <div className="text-4xl mb-4">{option.icon}</div>
              <h3 className="text-white font-semibold text-lg mb-2">{option.title}</h3>
              <p className="text-gray-300 text-sm mb-3">{option.description}</p>
              <p className="text-gray-400 text-xs">{option.subText}</p>
              {selectedMethod === option.id && (
                <div className="mt-4 flex items-center text-blue-400">
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span className="font-semibold">Selected</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Additional Info */}
        <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-4 mb-8">
          <p className="text-blue-200 text-sm">
            <span className="font-semibold">📋 Note:</span> If you select Credit/Debit Card,
            you'll be able to choose between Stripe or Razorpay on the next page for processing.
          </p>
        </div>

        {/* Buttons */}
        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="flex-1 px-6 py-3 border-2 border-gray-500 text-gray-200 font-semibold rounded-lg hover:border-gray-400 hover:text-white transition duration-200"
          >
            Back
          </button>
          <button
            onClick={handleProceed}
            disabled={!selectedMethod}
            className={`flex-1 px-6 py-3 font-semibold rounded-lg transition duration-200 shadow-lg ${
              selectedMethod
                ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700'
                : 'bg-gray-600 text-gray-300 cursor-not-allowed'
            }`}
          >
            Continue to Payment
          </button>
        </div>

        {/* Security Badge */}
        <div className="mt-8 flex justify-center items-center space-x-2 text-gray-400">
          <svg
            className="w-5 h-5"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
              clipRule="evenodd"
            />
          </svg>
          <span className="text-sm">Your payment is secure & encrypted</span>
        </div>
      </div>
    </div>
  );
};

export default PaymentModePage;
