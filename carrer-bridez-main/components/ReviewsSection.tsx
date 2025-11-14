import React, { useEffect, useRef, useState } from 'react';
import { REVIEWS } from '../constants';

const QuoteIcon = () => (
    <svg
        className="w-10 h-10 text-brand-accent/20 mb-4"
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
        fill="currentColor"
        viewBox="0 0 18 14"
    >
        <path d="M6 0H2a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h4v1a3 3 0 0 1-3 3H2a1 1 0 0 0 0 2h1a5.006 5.006 0 0 0 5-5V2a2 2 0 0 0-2-2Zm10 0h-4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h4v1a3 3 0 0 1-3 3h-1a1 1 0 0 0 0 2h1a5.006 5.006 0 0 0 5-5V2a2 2 0 0 0-2-2Z" />
    </svg>
);

const StarRating = ({ rating }: { rating: number }) => {
    return (
        <div className="flex gap-1 mb-3">
            {[...Array(5)].map((_, i) => (
                <span key={i} className={`text-lg ${i < rating ? 'text-yellow-400' : 'text-gray-300'}`}>
                    ★
                </span>
            ))}
        </div>
    );
};

const ReviewsSection: React.FC = () => {
    const sectionRef = useRef<HTMLDivElement>(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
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
        };
    }, []);

    return (
        <section ref={sectionRef} className="py-16 px-4 md:px-8 lg:px-16 bg-gradient-to-b from-white to-gray-50">
            <div className="max-w-7xl mx-auto">
                <h2 className="text-3xl md:text-4xl font-bold text-center mb-4 text-gray-900">
                    Success Stories
                </h2>
                <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
                    Hear from our satisfied clients who have transformed their careers with Career Bridez
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {REVIEWS.map((review, index) => (
                        <div
                            key={index}
                            className={`bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition-all duration-300 ${isVisible ? 'animate-fade-in' : 'opacity-0'
                                }`}
                        >
                            <QuoteIcon />
                            <StarRating rating={review.rating} />
                            <p className="text-gray-700 italic mb-6 line-clamp-4">
                                "{review.quote}"
                            </p>
                            <div className="flex items-center gap-4 border-t pt-6">

                                <div>
                                    <h3 className="font-semibold text-gray-900">{review.name}</h3>
                                    <p className="text-sm text-gray-600">{review.role}</p>
                                    <p className="text-xs text-brand-accent font-medium">{review.company}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default ReviewsSection;
