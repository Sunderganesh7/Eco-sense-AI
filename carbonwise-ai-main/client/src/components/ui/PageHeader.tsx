import { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  description: string;
  rightContent?: ReactNode;
}

export function PageHeader({ title, description, rightContent }: PageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-[#D8E8DF]">
      <div>
        <h1 className="text-2xl font-bold text-[#124734] tracking-tight mb-1">
          {title}
        </h1>
        <p className="text-sm text-[#52645A] font-medium">
          {description}
        </p>
      </div>
      
      {rightContent && (
        <div className="flex items-center gap-3">
          {rightContent}
        </div>
      )}
    </div>
  );
}
