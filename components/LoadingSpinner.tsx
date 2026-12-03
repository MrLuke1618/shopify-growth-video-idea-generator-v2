import React from 'react';

interface LoadingSpinnerProps {
  message: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ message }) => {
  return (
    <div className="flex flex-col justify-center items-center py-10 bg-panel border border-panel-border rounded-xl mt-5">
      <div className="w-10 h-10 border-4 border-t-amber-signal border-panel-border rounded-full animate-spin" />
      <p className="text-cyan-signal font-semibold text-sm mt-3 animate-pulse">{message}</p>
    </div>
  );
};

export default LoadingSpinner;
