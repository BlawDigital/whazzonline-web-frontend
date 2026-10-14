import { useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';

interface LowStockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function LowStockModal({
  isOpen,
  onClose,
  onConfirm,
}: LowStockModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
      {/* Modal Drawer */}
      <div className="relative h-125.75 w-142.25 rounded-[20px] bg-white p-6">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-2.5 top-1.5 flex h-8.75 w-115.5 items-center justify-end gap-2.5 rounded p-2.5"
        >
          <X className="h-3.75 w-3.75 text-[#0A0A0A]" />
        </button>

        {/* Content Container */}
        <div className="flex h-94.5 w-115.5 flex-col items-center gap-15">
          
          {/* Warning Icon */}
          <div className="flex h-29.5 w-29.5 items-center justify-center rounded-full bg-[#E9A40F]">
            <AlertTriangle className="h-16.25 w-16.25 text-white" strokeWidth={1.5} />
          </div>

          {/* Text Content */}
          <div className="flex w-115.5 flex-col items-center gap-4">
            <h2 className="w-48.75 text-center font-poppins text-3xl font-medium leading-none tracking-[-1px] text-[#1C1C1C]">
              Low Stock Alert
            </h2>
            <p className="w-115.5 text-center text-base leading-6 text-[#545454CC]">
              Only 2 left in stock. Running an offer on this product may sell it out quickly. Make sure you can fulfil all orders.
            </p>
          </div>

          {/* Confirm Button */}
          <button
            onClick={onConfirm}
            className="w-115.5 rounded-full bg-[#27AE60] py-3.5 px-7 text-center text-base font-normal text-white transition hover:bg-[#219653]"
          >
            Ok
          </button>

        </div>
      </div>
    </div>
  );
}