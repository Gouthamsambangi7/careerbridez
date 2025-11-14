import React from 'react';

interface HeroSectionProps {
  onGetStarted: () => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({
  onGetStarted
}) => {
  return (
    <section className="relative overflow-hidden bg-brand-bg">
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 w-[800px] h-[800px] bg-brand-accent aurora-blur transform -translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute top-1/2 left-1/2 w-[600px] h-[600px] bg-brand-gradient-purple aurora-blur transform -translate-x-1/2 -translate-y-1/2 animation-delay-[-5s]"></div>
      </div>
      <div className="relative container mx-auto px-6 py-32 md:py-48 text-center max-w-4xl z-10">
        <div className="animate-float">
          <h1 className="text-4xl md:text-6xl font-extrabold text-brand-primary leading-tight mb-4 tracking-tighter">
            We Find It, We apply for you
          </h1>
          <p className="text-lg md:text-xl text-brand-secondary mb-8 max-w-2xl mx-auto">
            Your Success Story Starts Here
          </p>
          <button
            onClick={onGetStarted}
            className="bg-gradient-to-r from-brand-accent to-brand-accent-light text-white font-bold py-3 px-8 rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 ease-in-out"
          >
            Get Started
          </button>
        </div>
      </div>
    </section>
  )
};

export default HeroSection;
