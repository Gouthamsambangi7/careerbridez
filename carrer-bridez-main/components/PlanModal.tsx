import React, { useCallback } from 'react';
import { PLANS } from '../constants';
import type { Plan } from '../types';

interface PlanModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ModalPricingCard: React.FC<{
  plan: Plan;
  onClose: () => void;
}> = ({ plan, onClose }) => {
  const handleGetStarted = useCallback(() => {
    alert(`Thank you for your interest in the ${plan.name} plan!\nOur team will contact you shortly with more details.`);
    onClose();
  }, [plan.name, onClose]);

  return (
    <div
      className={`p-6 rounded-xl flex flex-col h-full relative overflow-hidden transition-all duration-300 ${
        plan.isPopular
          ? 'bg-gradient-to-br from-brand-primary to-brand-primary/80 text-white shadow-xl scale-100'
          : 'bg-white text-brand-primary border-2 border-gray-200'
      }`}
    >
      {plan.isPopular && (
        <span className="absolute top-3 right-3 bg-yellow-400 text-brand-primary px-3 py-1 rounded-full text-xs font-bold">
          Most Popular
        </span>
      )}
      <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
      <div className="text-3xl font-bold mb-2">${plan.price}</div>
      <p className="text-sm mb-4">Per Month</p>
      <ul className="flex-grow mb-6 space-y-2">
        {plan.features.map((feature, idx) => (
          <li key={idx} className="flex items-start text-sm">
            <span className={`mr-2 font-bold ${plan.isPopular ? 'text-white' : 'text-brand-primary'}`}>✓</span>
            <span>{feature}</span>
          </li>
        ))}
      </ul>
      <button
        onClick={handleGetStarted}
        className={`w-full font-bold py-2 px-4 rounded-lg transition-all duration-300 text-sm ${
          plan.isPopular
            ? 'bg-white/20 text-white hover:bg-white/30'
            : 'bg-gray-200 text-brand-primary hover:bg-gray-300'
        }`}
      >
        Get Started
      </button>
    </div>
  );
};

const PlanModal: React.FC<PlanModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-lg flex justify-center items-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-brand-bg/80 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl p-8 w-full max-w-4xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-brand-primary">Select Your Plan</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-brand-primary transition-colors"
          >
            <svg
              className="w-8 h-8"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              ></path>
            </svg>
          </button>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {PLANS.map((plan) => (
            <ModalPricingCard
              key={plan.name}
              plan={plan}
              onClose={onClose}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default PlanModal;
