import React from 'react';

const AboutSection: React.FC = () => {
  return (
    <section id="about" className="py-20 bg-brand-bg overflow-hidden">
      <div className="container mx-auto px-6 flex flex-col md:flex-row items-center gap-12 max-w-6xl">
        <div className="md:w-1/2 relative">
          <div className="absolute -top-10 -left-10 w-72 h-72 bg-brand-accent/20 rounded-full filter blur-3xl opacity-50"></div>
          <img
            src="https://images.unsplash.com/photo-1556761175-5973dc0f32e7?q=80&w=1932&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
            alt="Professional team collaborating"
            className="rounded-2xl shadow-2xl relative z-10"
          />
        </div>
        <div className="md:w-1/2 text-center md:text-left">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-brand-primary tracking-tight">
            About Career Bridez
          </h2>
          <p className="text-lg text-brand-secondary leading-relaxed">
            Welcome to Career Bridez your partner in building a brighter, faster career. We combine expert guidance with smart, personalized strategies to connect talented professionals with the opportunities they deserve. From polishing your profile to matching you with top employers, we handle every step of your career journey so you can focus on achieving your goals and standing out where it matters most. With Career Bridez, your dream job isn't far away it's just the next step forward.
          </p>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
