import { useState } from 'react';
import { X, AlertCircle } from 'lucide-react';

interface OutOfStockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRestock: () => void;
  onContinue: () => void;
}

export default function OutOfStockModal({
  isOpen,
  onClose,
  onRestock,
  onContinue,
}: OutOfStockModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
      {/* Modal Drawer */}
      <div className="relative h-125.75 w-142.25 rounded-[20px] bg-white">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-2.5 top-1.5 flex h-8.75 w-115.5 items-center justify-end gap-2.5 rounded p-2.5"
        >
          <X className="h-3.75 w-3.75 text-[#0A0A0A]" />
        </button>

        {/* Content Container */}
        <div className="flex h-102.75 w-115.5 flex-col items-center gap-15 px-6 py-15">
          
          {/* Error Icon */}
          <div className="flex h-29.5 w-29.5 items-center justify-center rounded-full bg-[#E90F0F]">
            <AlertCircle className="h-16.25 w-16.25 text-white" strokeWidth={1.5} />
          </div>

          {/* Text Content */}
          <div className="flex w-115.5 flex-col items-center gap-4">
            <h2 className="w-48.75 text-center font-poppins text-3xl font-medium leading-none tracking-[-1px] text-[#1C1C1C]">
              Out of Stock
            </h2>
            <p className="w-115.5 text-center text-base leading-6 text-[#545454CC]">
              Out of stock — cannot be added to this offer.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex h-28 w-97.45 flex-col items-center gap-10">
            {/* Restock Button */}
            <button
              onClick={onRestock}
              className="h-13.75 w-87 rounded-full bg-[#27AE60] px-7 py-3.5 text-center text-base font-normal text-white transition hover:bg-[#219653]"
            >
              Restock this product
            </button>

            {/* Continue Without Button */}
            <button
              onClick={onContinue}
              className="w-97.45 border-b border-[#EAEAEA] pb-1.25 text-center text-base font-normal text-[#1C1C1C] transition hover:text-[#27AE60]"
            >
              Continue without this product
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}