import React from 'react';
import type { Plan, Review, WorkflowStep, BlogPost } from './types';

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    id: 1,
    title: 'Profile Creation',
    description: 'Set up your professional profile with skills and experience',
    icon: '👤',
  },
  {
    id: 2,
    title: 'Job Matching',
    description: 'Get matched with relevant job opportunities',
    icon: '🎯',
  },
  {
    id: 3,
    title: 'Application Help',
    description: 'Receive assistance with your applications',
    icon: '📄',
  },
  {
    id: 4,
    title: 'Interview Prep',
    description: 'Prepare for interviews with our resources',
    icon: '🎥',
  },
  {
    id: 5,
    title: 'Career Success',
    description: 'Land your dream job and grow your career',
    icon: '🏆',
  },
];

export const PLANS: Plan[] = [
  {
    id: 1,
    name: 'Basic',
    price: '99', 
    description: 'Ideal for entry-level professionals launching their careers.',   features: [
      '10 Job applications submitted on our behalf',
      'Curated list of newly posted roles',
      'Standard job matching',
      'Email support',
      'Human assistant',    ],
  },
  {
    id: 2,
    name: 'Professional',
    price: '149',
    description: 'Perfect for mid-career professionals seeking growth and visibility.',    features: [
      '25+ job applications submitted daily on your behalf',
      'Applications prioritized for new and high-relevance job postings',
      'Dedicated job success team support (email + chat)',
     'Access to our exclusive interview prep vault',
     'Monthly strategy check-ins with our career experts',
      'Weekly progress reports',
     'Human assistant'
      
          ],
    popular: true,
  },
  {
    id: 3,
    name: 'Executive',    price: '199',
    description: 'Designed for professionals and executives ready to accelerate their job search.',
    features: [
      '40+ job applications submitted daily on your behalf',
      'Applications prioritized for new and high-relevance job postings',
      'Dedicated job success team support (email + chat)',
      'Access to our exclusive interview prep vault',
      'Resume and LinkedIn optimization', 
      'Monthly strategy check-ins with our career experts',
      'Custom cover letters', 
      'Weekly progress reports', 
     '1 on 1 career strategy session',
      'Human assistant',
      
          ],
        popular: true,
        },
        
];

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 1,
    title: 'Getting Started with Career Bridez',
    excerpt: 'Learn how to maximize your job search potential with our comprehensive platform.',
    category: 'Getting Started',
    date: '2024-01-15',
    image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500&h=300&fit=crop',
  },
  {
    id: 2,
    title: 'Mastering the Technical Interview',
    excerpt: 'Expert strategies to ace your technical interviews and impress potential employers.',
    category: 'Interview Prep',
    date: '2024-01-20',
    image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500&h=300&fit=crop',
  },
  {
    id: 3,
    title: 'Networking Strategies for Career Growth',
    excerpt: 'Discover how to build meaningful professional connections that accelerate your career.',
    category: 'Networking',
    date: '2024-01-25',
    image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500&h=300&fit=crop',
  },
];

export const REVIEWS: Review[] = [
  {
    id: 1,
    name: 'Sarah Johnson',
    position: 'Product Manager at Tech Co',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop',
    quote: 'Career Bridez completely transformed my job search. The personalized coaching and application management saved me hours every week.',
    rating: 5,
  },
  {
    id: 2,
    name: 'Michael Chen',
    position: 'Senior Developer at StartupX',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
    quote: 'The interview prep resources were invaluable. I felt confident going into every interview thanks to their comprehensive guidance.',
    rating: 5,
  },
  {
    id: 3,
    name: 'Emma Wilson',
    position: 'Marketing Director at DesignStudio',
    image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop',
    quote: 'Best investment I made in my career. The job matching algorithm is spot-on, and the support team is incredibly helpful.',
    rating: 5,
  },
  {
    id: 4,
    name: 'James Rodriguez',
    position: 'Data Analyst at Analytics Inc',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop',
    quote: 'Career Bridez helped me land my dream role within 3 months. The personalized approach really makes a difference.',
    rating: 5,
  },
  {
    id: 5,
    name: 'Priya Sharma',
    position: 'UX Designer at InnovateHub',
    image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop',
    quote: 'Career Bridez has been instrumental in my journey. The AI-driven job recommendations matched perfectly with my skills, and I secured a role within weeks.',
    rating: 3.5,
  },
  {
    id: 6,
    name: 'Rohan Jain',
    position: 'Full Stack Developer at TechVentures',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
    quote: 'Great platform with solid features. The resume builder is intuitive and the interview coaching helped me prepare effectively for multiple rounds.',
    rating: 3.8,
  },
  {
    id: 7,
    name: 'Neha Singh',
    position: 'Business Analyst at DataCorp',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop',
    quote: 'Career Bridez simplified my job search tremendously. The analytics dashboard helps track applications effectively, though the community features could use more engagement.',
    rating: 3.5,
  },
  {
    id: 8,
    name: 'Arjun Mehta',
    position: 'Product Manager at DigitalFirst',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop',
    quote: 'Solid platform for job seekers. The interview preparation materials are comprehensive, and the support team responds promptly to queries.',
    rating: 3.0,
  },
];
