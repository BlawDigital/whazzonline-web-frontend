import React from 'react';

interface ProgressBarProps {
  currentStep?: number;
  totalSteps?: number;
}

export default function ProgressBar({ currentStep = 3, totalSteps = 5 }: ProgressBarProps) {
  return (
    <div className="flex flex-row items-center gap-2 w-full max-w-4xl mx-auto">
      {Array.from({ length: totalSteps }).map((_, index) => (
        <div
          key={index}
          className={`h-1 rounded-full flex-1 ${
            index < currentStep ? 'bg-green-500' : 'bg-gray-200'
          }`}
        />
      ))}
    </div>
  );
}