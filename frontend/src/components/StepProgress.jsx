export default function StepProgress({ status }) {
  const steps = [
    "Registration",
    "Agreement",
    "NOC Activated",
    "Visiting Team",
    "Workspace Setup",
  ];

  const currentStep = steps.indexOf(status);

  return (
    <div className="w-full mt-8 px-2">

      {/* Progress Line */}
      <div className="flex items-center w-full">

        {steps.map((step, index) => (
          <div key={step} className="flex flex-1 items-center">

            {/* Step Circle */}
            <div
              className={`w-7 h-7 shrink-0 rounded-full flex items-center justify-center
                ${
                  index <= currentStep
                    ? "bg-yellow-400"
                    : "bg-gray-300"
                }`}
            >
              {index <= currentStep && (
                <span className="text-white text-xs font-bold">
                  ✓
                </span>
              )}
            </div>

            {/* Connecting Line */}
            {index !== steps.length - 1 && (
              <div
                className={`h-1 flex-1
                  ${
                    index < currentStep
                      ? "bg-yellow-400"
                      : "bg-gray-300"
                  }`}
              />
            )}

          </div>
        ))}

      </div>

      {/* Step Names */}
      <div className="flex justify-between gap-1 mt-3">

        {steps.map((step, index) => (
          <p
            key={step}
            className={`flex-1 text-center text-xs
              ${
                index <= currentStep
                  ? "font-semibold text-yellow-600"
                  : "text-gray-500"
              }`}
          >
            {step}
          </p>
        ))}

      </div>

    </div>
  );
}