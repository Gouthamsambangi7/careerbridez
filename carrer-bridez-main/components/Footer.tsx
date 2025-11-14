import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-100 border-t border-brand-border py-8">
      <div className="container mx-auto px-6 text-center text-brand-secondary max-w-7xl">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-sm">
            © {new Date().getFullYear()} Career Bridez. All Rights Reserved.
          </p>
          <div className="flex items-center space-x-4">
            <span className="text-sm font-semibold">Payments accepted:</span>
            <div className="flex space-x-3 items-center">
              <StripeIcon />
              <VisaIcon />
              <MastercardIcon />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

// SVG Icons for payment methods for better quality

const StripeIcon = () => (
  <svg
    className="h-5 w-auto"
    role="img"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
    title="Stripe"
  >
    <path
      fill="#6772E5"
      d="M22.091 10.457c-1.393-2.502-3.953-5.22-6.574-5.22-2.96 0-4.24 1.455-5.32 3.128-1.782 2.727-4.145 7.418-4.145 7.418h4.581s1.393-2.564 2.844-4.8c1.33-2.091 3.58-1.127 2.476 1.164-.91 1.84-2.843 4.636-2.843 4.636h4.58c0-.001 2.12-3.418 3.514-5.927s1.393-2.909-1.636-2.909c-1.36 0-2.284.727-2.96 1.81-1.091 1.811-2.418 4.091-2.418 4.091h2.96s.945-1.636 2.018-3.364c1.244-2.036 3.153-.872 1.66 1.581C19.2 14.88 17.8 17.28 17.8 17.28h4.495s3.109-5.309 3.942-6.823c.833-1.513-1.1-2.964-4.146-2.964Z"
    />
  </svg>
);

const VisaIcon = () => (
  <svg
    className="h-8 w-auto"
    role="img"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
    title="Visa"
  >
    <path
      fill="#1A1F71"
      d="M12.126 12.003L9.608 3.2H6.552l3.75 16.8h3.116l5.832-16.8h-3.003l-2.422 8.803zm8.016-.217c-.126-.54-.606-.88-1.16-.96-.54-.09-1.26-.06-2.12.21l-.21.06.3 1.65c.66-.21 1.35-.3 1.77-.06.51.27.66.75.78 1.29l.54 2.37c.09.42.15.75.27 1.02.15.3.42.45.75.45.45 0 .72-.12.93-.36.21-.24.3-.57.42-.96.12-.36.33-1.2.33-1.2l.66-2.97zm-17.58 6.426h1.56c.78 0 1.26-.21 1.5-.72l3.39-15.3h-3.03l-2.01 11.16c-.11.66-.28 1.02-.93 1.02H2.562l-1.08-5.07h-1.5z"
    />
  </svg>
);

const MastercardIcon = () => (
  <svg
    className="h-6 w-auto"
    role="img"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
    title="Mastercard"
  >
    <circle cx="8.6" cy="12" r="6.22" fill="#EA001B" />
    <circle cx="15.4" cy="12" r="6.22" fill="#F79E1B" />
    <path
      fill="#FF5F00"
      d="M12 8.78a6.22 6.22 0 0 1 3.4 5.44 6.22 6.22 0 0 1-6.8 0A6.22 6.22 0 0 1 12 8.78Z"
    />
  </svg>
);

export default Footer;
