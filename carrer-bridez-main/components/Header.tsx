import React, { useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabaseClient';

interface HeaderProps {
  session: Session | null;
}

const Header: React.FC<HeaderProps> = ({ session }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navLinks = [
    { href: '#/consultation', label: 'Book Free Consultation' },
    { href: '#about', label: 'About' },
    { href: '#pricing', label: 'Pricing' },
    { href: '#contact', label: 'Contact' },
  ];

  const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    // If it's a page link, change hash
    if (href.startsWith('#/')) {
      window.location.hash = href;
      setIsMenuOpen(false);
      return;
    }
    // If we're not on the homepage, go there first
    if (window.location.hash) {
      window.location.hash = '';
      // The scroll needs to happen after the page re-renders
      setTimeout(() => {
        const element = document.querySelector(href);
        if (element) (element as HTMLElement).scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      const element = document.querySelector(href);
      if (element) (element as HTMLElement).scrollIntoView({ behavior: 'smooth' });
    }

    setIsMenuOpen(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.hash = '';
  };

  return (
    <header className="bg-brand-bg/80 backdrop-blur-xl sticky top-0 z-50 border-b border-black/5">
      <div className="container mx-auto px-6 py-4 flex justify-between items-center max-w-7xl">
        <a href="#" onClick={(e) => handleScroll(e as any, '#')} className="text-2xl font-bold text-brand-primary tracking-tight">
          Career Bridez
        </a>
        <nav className="hidden md:flex space-x-8 items-center">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleScroll(e, link.href)}
              className="text-brand-secondary hover:text-brand-accent transition-colors duration-300 font-medium"
            >
              {link.label}
            </a>
          ))}
          {session ? (
            <>
              <a href="#/dashboard" onClick={(e) => handleScroll(e, '#/dashboard')} className="text-brand-secondary hover:text-brand-accent transition-colors duration-300 font-medium">Dashboard</a>
              <a href="#/profile" onClick={(e) => handleScroll(e, '#/profile')} className="text-brand-secondary hover:text-brand-accent transition-colors duration-300 font-medium">Profile</a>
              <button className="bg-brand-accent text-white font-medium py-2 px-4 rounded-full text-sm hover:bg-brand-accent-light transition-colors" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <a href="#/login" onClick={(e) => handleScroll(e, '#/login')} className="bg-brand-accent text-white font-medium py-2 px-4 rounded-full text-sm hover:bg-brand-accent-light transition-colors">Login</a>
          )}
        </nav>
        <button className="md:hidden text-brand-primary" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d={isMenuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'} strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          </svg>
        </button>
      </div>
      {isMenuOpen && (
        <div className="md:hidden bg-brand-bg pb-4 border-t border-black/5">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleScroll(e, link.href)}
              className="block py-2 px-6 text-center text-brand-secondary hover:bg-black/5 font-medium"
            >
              {link.label}
            </a>
          ))}
          {session ? (
            <>
              <a href="#/dashboard" onClick={(e) => handleScroll(e, '#/dashboard')} className="block py-2 px-6 text-center text-brand-secondary hover:bg-black/5 font-medium">Dashboard</a>
              <a href="#/profile" onClick={(e) => handleScroll(e, '#/profile')} className="block py-2 px-6 text-center text-brand-secondary hover:bg-black/5 font-medium">Profile</a>
              <button className="w-full mt-2 text-brand-secondary font-medium" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <a href="#/login" onClick={(e) => handleScroll(e, '#/login')} className="block py-2 px-6 text-center text-brand-secondary hover:bg-black/5 font-medium">Login</a>
          )}
        </div>
      )}
    </header>
  );
};

export default Header;
