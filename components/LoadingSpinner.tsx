
import React from 'react';

export const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 border-4 border-blue-500 border-dashed rounded-full animate-spin border-t-transparent"></div>
        <p className="mt-4 text-slate-600 font-semibold">AI dolgozik, kis türelmet...</p>
    </div>
  );
};
