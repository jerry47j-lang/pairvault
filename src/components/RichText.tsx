import React from 'react';

interface RichTextProps {
  text: string;
  className?: string;
}

/** Cleanly renders **bold** spans and line breaks without leaking raw markdown asterisks. */
export const RichText: React.FC<RichTextProps> = ({ text, className = '' }) => {
  const lines = text.split('\n');

  const renderInline = (line: string) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={idx} className="font-bold text-charcoal-900 dark:text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
  };

  return (
    <div className={`space-y-1.5 ${className}`}>
      {lines.map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-1" />;
        return (
          <p key={i} className="leading-relaxed">
            {renderInline(line)}
          </p>
        );
      })}
    </div>
  );
};
