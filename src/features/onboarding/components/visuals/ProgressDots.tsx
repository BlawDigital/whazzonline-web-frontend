interface ProgressDotsProps {
    currentStep: number;
}

export default function ProgressDots({
    currentStep,
}: ProgressDotsProps) {
    return (
        <div className="flex items-center justify-end gap-1.5">
            {[1, 2, 3, 4].map((step) => {
                const isActive = step === currentStep;

                return (
                    <div
                        key={step}
                        className={`h-2 rounded-full transition-all ${
                            isActive
                                ? "w-5 bg-[#27AE60]"
                                : "w-2 bg-gray-200"
                        }`}
                    />
                );
            })}
        </div>
    );
}