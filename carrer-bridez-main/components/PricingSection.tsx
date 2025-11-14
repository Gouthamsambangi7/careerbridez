import React from 'react';
import { PLANS } from '../constants';
import type { Plan } from '../types';
import type { Session } from '@supabase/supabase-js';

interface PricingSectionProps {
  onSelectPlan: (planName: string, planPrice: number) => void;
  session: Session | null;
}

const PricingCard: React.FC<{
  plan: Plan;
  onSelectPlan: (planName: string, planPrice: number) => void;
  session: Session | null;
}> = ({ plan, onSelectPlan, session }) => {
  const handleSelectClick = () => {
    if (!session) {
      alert('Please log in first to choose a plan');
      return;
    }
    onSelectPlan(plan.name, plan.price);
  };

  return (
    <div
      className={`p-8 rounded-2xl flex flex-col h-full relative overflow-hidden transition-transform duration-300 hover:-translate-y-2 ${
        plan.isPopular
          ? 'bg-gradient-to-br from-brand-primary to-brand-primary/80 text-white shadow-2xl scale-105'
          : 'bg-white text-brand-primary border-2 border-gray-200 hover:border-brand-primary'
      }`}
    >
      {plan.isPopular && (
        <span className="absolute top-4 right-4 bg-yellow-400 text-brand-primary px-4 py-1 rounded-full text-sm font-bold">
          Most Popular
        </span>
      )}
      <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
      <div className="text-4xl font-bold mb-2">${plan.price}</div>
      <p className="text-sm mb-6">Per Month</p>
      <ul className="flex-grow mb-8 space-y-3">
        {plan.features.map((feature, idx) => (
          <li key={idx} className="flex items-start">
            <span
              className={`mr-3 text-lg font-bold ${
                plan.isPopular ? 'text-white' : 'text-brand-primary'
              }`}
            >
              ✓
            </span>
            <span className="text-sm">{feature}</span>
          </li>
        ))}
      </ul>
<button
  onClick={handleSelectClick}
  className={`w-full py-3 px-6 rounded-lg font-semibold transition-all duration-300 ${
    session
      ? plan.isPopular
        ? 'bg-white text-brand-primary hover:bg-gray-100'
        : 'bg-brand-primary text-white hover:bg-brand-primary/90'
      : 'bg-gray-300 text-gray-500 hover:bg-gray-400'
  }`}
>
  {session ? 'Choose Plan' : 'Log in to Choose'}
</button>

      {!session && (
        <p className="text-xs mt-3 text-center text-gray-500">
          Sign in required to proceed with payment
        </p>
      )}
    </div>
  );
};

const PricingSection: React.FC<PricingSectionProps> = ({ onSelectPlan, session }) => {
  return (
    <section className="py-16 px-4 md:px-8 bg-gray-50" id="pricing">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-brand-primary mb-4">
            Simple, Transparent Pricing
          </h2>
          <p className="text-lg text-gray-600">
            Choose the perfect plan for your career growth. Upgrade anytime.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 items-center">
          {PLANS.map((plan) => (
            <PricingCard
              key={plan.name}
              plan={plan}
              onSelectPlan={onSelectPlan}
              session={session}
            />
          ))}
        </div>

        <div className="mt-12 text-center">
          <p className="text-gray-600 mb-4">
            All plans include: Email support, Course access, Career resources
          </p>
          {!session && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-2xl mx-auto">
              <p className="text-blue-900">
                <strong>Ready to get started?</strong> Sign in to unlock premium features and choose your plan.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default PricingSection;

