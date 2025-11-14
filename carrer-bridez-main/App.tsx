import React, { useState, useEffect } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabaseClient';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import WorkflowSection from './components/WorkflowSection';
import AboutSection from './components/AboutSection';
import PricingSection from './components/PricingSection';
import ReviewsSection from './components/ReviewsSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import PlanModal from './components/PlanModal';
import ScrollToTopButton from './components/ScrollToTopButton';
import AuthPage from './components/AuthPage';
import ProfilePage from './components/ProfilePage';
import JobDashboard from './components/JobDashboard';
import ConsultationPage from './components/ConsultationPage';
// New payment flow pages
import BillingAddressPage from './components/BillingAddressPage';
import PaymentModePage, { type PaymentMethod } from './components/PaymentModePage';
import PaymentProcessingPage from './components/PaymentProcessingPage';

// Simple in-memory flow state to pass data between hash routes
interface SelectedPlan {
  name: string;
  price: number;
}
interface BillingData {
  name: string;
  contactNumber: string;
  address: string;
}

const App: React.FC = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [currentPage, setCurrentPage] = useState('home');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<SelectedPlan | null>(null);
  const [billingData, setBillingData] = useState<BillingData | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('stripe');

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setSession(session);

      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session);
      });

      return () => subscription?.unsubscribe();
    };

    checkSession();
  }, []);

    // Handle hash routing
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#/login') || hash.startsWith('#/auth')) {
        setCurrentPage('auth');
      } else if (hash.startsWith('#/profile')) {
        setCurrentPage('profile');
      } else if (hash.startsWith('#/jobs')) {
        setCurrentPage('jobs');
      } else if (hash.startsWith('#/consultation')) {
        setCurrentPage('consultation');
      } else if (hash === '#' || hash === '') {
        setCurrentPage('home');
      }
    };

    // Call it once on mount to handle initial hash
    handleHashChange();

    // Listen for hash changes
    window.addEventListener('hashchange', handleHashChange);

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setCurrentPage('home');
  };

  const handlePlanSelect = (planName: string, planPrice: number) => {
    if (!session) {
      setCurrentPage('auth');
      return;
    }
    setSelectedPlan({ name: planName, price: planPrice });
    setCurrentPage('billing');
  };

  const renderContent = () => {
    switch (currentPage) {
      case 'auth':
        return <AuthPage onSuccess={() => setCurrentPage('home')} />;
      case 'profile':
        return <ProfilePage session={session} onLogout={handleLogout} />;
      case 'billing':
        return (
          <BillingAddressPage
            onNext={(data) => {
              setBillingData(data);
              setCurrentPage('payment-mode');
            }}
          />
        );
      case 'payment-mode':
        return (
          <PaymentModePage
            selectedPlan={selectedPlan}
            onSelectMethod={(method) => {
              setPaymentMethod(method);
              setCurrentPage('payment-processing');
            }}
          />
        );
      case 'payment-processing':
        return (
          <PaymentProcessingPage
            selectedPlan={selectedPlan}
            billingData={billingData}
            paymentMethod={paymentMethod}
          />
        );
      case 'jobs':
        return <JobDashboard session={session} onLogout={handleLogout} />;
      case 'consultation':
        return <ConsultationPage session={session} />;
      default:
        return (
          <>
            <HeroSection onGetStarted={() => setCurrentPage('auth')} />
            <WorkflowSection />
            <AboutSection />
            <PricingSection onSelectPlan={handlePlanSelect} session={session} />
            <ReviewsSection />
            <ContactSection />
          </>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header session={session} />
      {renderContent()}
      <ScrollToTopButton />
      <Footer />
    </div>
  );
};

export default App;
