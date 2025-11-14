import React, { useEffect, useRef, useState } from 'react';
import { WORKFLOW_STEPS } from '../constants';

// Add this CSS in your global styles or index.css
const animationStyles = `
  @keyframes fadeInUp {
    from {
      opacity: 0;
      transform: translateY(30px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes slideInLeft {
    from {
      opacity: 0;
      transform: translateX(-20px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  @keyframes slideInRight {
    from {
      opacity: 0;
      transform: translateX(20px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  @keyframes pulse {
    0%, 100% {
      transform: scale(1);
    }
    50% {
      transform: scale(1.05);
    }
  }

  @keyframes scaleIn {
    from {
      opacity: 0;
      transform: scale(0.8);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }

  .workflow-step {
    animation: fadeInUp 0.6s ease-out forwards;
    opacity: 0;
  }

  .workflow-step:nth-child(1) { animation-delay: 0s; }
  .workflow-step:nth-child(2) { animation-delay: 0.1s; }
  .workflow-step:nth-child(3) { animation-delay: 0.2s; }
  .workflow-step:nth-child(4) { animation-delay: 0.3s; }
  .workflow-step:nth-child(5) { animation-delay: 0.4s; }

  .workflow-icon {
    animation: scaleIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
    opacity: 0;
  }

  .workflow-step:nth-child(1) .workflow-icon { animation-delay: 0.2s; }
  .workflow-step:nth-child(2) .workflow-icon { animation-delay: 0.3s; }
  .workflow-step:nth-child(3) .workflow-icon { animation-delay: 0.4s; }
  .workflow-step:nth-child(4) .workflow-icon { animation-delay: 0.5s; }
  .workflow-step:nth-child(5) .workflow-icon { animation-delay: 0.6s; }

  .workflow-step:hover .workflow-icon {
    animation: pulse 0.6s ease-in-out infinite;
  }

  .workflow-step:hover {
    transform: translateY(-8px);
    transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .workflow-title {
    animation: fadeInUp 0.6s ease-out forwards;
    opacity: 0;
  }

  .workflow-step:nth-child(1) .workflow-title { animation-delay: 0.3s; }
  .workflow-step:nth-child(2) .workflow-title { animation-delay: 0.4s; }
  .workflow-step:nth-child(3) .workflow-title { animation-delay: 0.5s; }
  .workflow-step:nth-child(4) .workflow-title { animation-delay: 0.6s; }
  .workflow-step:nth-child(5) .workflow-title { animation-delay: 0.7s; }

  .workflow-description {
    animation: fadeInUp 0.6s ease-out forwards;
    opacity: 0;
  }

  .workflow-step:nth-child(1) .workflow-description { animation-delay: 0.4s; }
  .workflow-step:nth-child(2) .workflow-description { animation-delay: 0.5s; }
  .workflow-step:nth-child(3) .workflow-description { animation-delay: 0.6s; }
  .workflow-step:nth-child(4) .workflow-description { animation-delay: 0.7s; }
  .workflow-step:nth-child(5) .workflow-description { animation-delay: 0.8s; }

  .workflow-heading {
    animation: fadeInUp 0.8s ease-out forwards;
    opacity: 0;
    animation-delay: 0s;
  }

  .workflow-subheading {
    animation: fadeInUp 0.8s ease-out forwards;
    opacity: 0;
    animation-delay: 0.1s;
  }

  .workflow-arrow {
    animation: slideInRight 0.6s ease-out forwards;
    opacity: 0;
  }

  .workflow-step:nth-child(1) ~ .workflow-step:nth-child(1) .workflow-arrow { animation-delay: 0.5s; }
  .workflow-step:nth-child(2) ~ .workflow-step:nth-child(2) .workflow-arrow { animation-delay: 0.6s; }
  .workflow-step:nth-child(3) ~ .workflow-step:nth-child(3) .workflow-arrow { animation-delay: 0.7s; }
  .workflow-step:nth-child(4) ~ .workflow-step:nth-child(4) .workflow-arrow { animation-delay: 0.8s; }
`;

const WorkflowSection: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Inject animation styles
    const styleElement = document.createElement('style');
    styleElement.textContent = animationStyles;
    document.head.appendChild(styleElement);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: '0px 0px -100px 0px',
      }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      if (sectionRef.current) {
        observer.unobserve(sectionRef.current);
      }
      document.head.removeChild(styleElement);
    };
  }, []);

  return (
    <section
      id="workflow"
      ref={sectionRef}
      className="py-24 bg-white relative overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header with animations */}
        <div className="text-center mb-16">
          <h2 className="workflow-heading text-4xl md:text-5xl font-bold text-gray-900 mb-4 leading-tight">
            How It Works
          </h2>
          <p className="workflow-subheading text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Our streamlined process to guide your career transformation
          </p>
        </div>

        {/* Workflow steps with staggered animations */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 md:gap-6 lg:gap-8 relative">
          {WORKFLOW_STEPS.map((step, index) => (
            <div
              key={index}
              className="workflow-step flex flex-col items-center group relative transition-all duration-300 ease-out hover:shadow-xl rounded-lg p-4 md:p-3 lg:p-4"
            >
              {/* Icon circle with animation */}
              <div
                className={`workflow-icon w-16 h-16 md:w-14 lg:w-16 rounded-full flex items-center justify-center mb-6 transition-all duration-500 flex-shrink-0 ${
                  isVisible
                    ? 'bg-gradient-to-r from-brand-accent to-brand-accent-light text-white shadow-lg'
                    : 'bg-gray-200 text-gray-500'
                } group-hover:shadow-2xl group-hover:scale-110`}
              >
                <span className="text-2xl md:text-xl lg:text-2xl font-bold text-center">
                  {step.icon}
                </span>
              </div>

              {/* Title with animation */}
              <h3 className="workflow-title text-lg md:text-base lg:text-lg font-semibold text-gray-900 mb-3 text-center leading-snug">
                {step.title}
              </h3>

              {/* Description with animation */}
              <p className="workflow-description text-gray-600 text-center text-sm leading-relaxed">
                {step.description}
              </p>

              {/* Arrow connector for desktop only */}
              {index < WORKFLOW_STEPS.length - 1 && (
                <div className="workflow-arrow hidden md:flex absolute -right-4 lg:-right-5 top-8 translate-x-1/2 z-10">
                  <svg
                    className="w-8 h-8 text-gray-300 group-hover:text-brand-accent transition-colors duration-300"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-b from-brand-accent to-transparent rounded-full blur-3xl opacity-5 -z-10"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-t from-brand-accent to-transparent rounded-full blur-3xl opacity-5 -z-10"></div>
    </section>
  );
};

export default WorkflowSection;
