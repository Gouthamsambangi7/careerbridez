import React from 'react';
import { BLOG_POSTS } from '../constants';

const BlogSection: React.FC = () => {
  return (
    <section id="blog" className="py-20 bg-brand-bg">
      <div className="container mx-auto px-6 text-center max-w-7xl">
        <h2 className="text-3xl md:text-4xl font-bold mb-4 text-brand-primary tracking-tight">
          From Our Blog
        </h2>
        <p className="text-lg text-brand-secondary mb-12">
          Insights and advice to guide your career journey.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {BLOG_POSTS.map((post, index) => (
            <a href="#" key={index} className="group block bg-brand-surface border border-brand-border rounded-2xl overflow-hidden transform hover:-translate-y-2 transition-transform duration-300">
              <img src={post.imageUrl} alt={post.title} className="w-full h-48 object-cover" />
              <div className="p-6 text-left">
                <h3 className="font-bold text-xl text-brand-primary mb-2 group-hover:text-brand-accent transition-colors duration-300">{post.title}</h3>
                <p className="text-brand-secondary">{post.excerpt}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BlogSection;