interface ProgressBarProps {
  currentStep: number;
}

export default function ProgressBar({ currentStep }: ProgressBarProps) {
  const steps = ["Upload", "Tree", "Address", "Schedule", "Payment"];

  return (
    <div className="mb-12">
      <div className="flex justify-between items-center">
        {steps.map((step, index) => {
          const active = index + 1 <= currentStep;

          return (
            <div key={step} className="flex flex-col items-center flex-1">
              <div
                className={`h-12 w-12 rounded-full flex items-center justify-center font-bold transition-all
                  ${
                    active
                      ? "bg-green-600 text-white"
                      : "bg-gray-200 text-gray-500"
                  }`}
              >
                {index + 1}
              </div>

              <p className="mt-3 text-sm font-medium">{step}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
