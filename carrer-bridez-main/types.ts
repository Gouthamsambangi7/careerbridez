import type React from 'react';

export interface Plan {
  name: string;
  price: string;
  priceDetail: string;
  features: string[];
  isPopular?: boolean;
}

export interface Review {
  quote: string;
  name: string;
  location: string;
  role: string;
  company: string;
  image: string;
  rating: number;
}

export interface WorkflowStep {
  number: number;
  icon: string;
  title: string;
  description: string;
  benefit: string;
  color: string;
}

export interface BlogPost {
  id: number;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  image: string;
}
