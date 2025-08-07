
import React from 'react';

interface SectionProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

const Section: React.FC<SectionProps> = ({ title, children, className }) => {
  return (
    <section className={`mb-10 ${className}`}>
      <h2 className="text-xl font-bold text-gray-800 mb-5 border-b border-gray-200 pb-3">{title}</h2>
      <div className="space-y-5">
        {children}
      </div>
    </section>
  );
};

export default Section;