import { Check, Ticket, CreditCard, QrCode } from "lucide-react";

function CheckoutSteps({ currentStep = 1 }) {
  const steps = [
    { number: 1, label: "Pilih Tiket", icon: Ticket },
    { number: 2, label: "Review & Bayar", icon: CreditCard },
    { number: 3, label: "E-Ticket Aktif", icon: QrCode },
  ];

  return (
    <div className="w-full py-2">
      <div className="mx-auto max-w-xl px-4">
        <div className="flex items-center justify-between relative">
          
          {/* Connecting line */}
          <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-1 bg-white/[0.08] -z-0 rounded-full" />
          <div
            className="absolute left-6 top-1/2 -translate-y-1/2 h-1 bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 transition-all duration-300 -z-0 rounded-full shadow-sm shadow-violet-500/30"
            style={{
              width: currentStep === 1 ? "0%" : currentStep === 2 ? "50%" : "calc(100% - 3rem)",
            }}
          />

          {steps.map((step) => {
            const isCompleted = step.number < currentStep;
            const isCurrent = step.number === currentStep;
            const Icon = step.icon;

            return (
              <div key={step.number} className="flex flex-col items-center gap-1.5 relative z-10">
                <div
                  className={`flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border font-bold text-xs transition-all duration-200 ${
                    isCompleted
                      ? "bg-gradient-to-tr from-violet-600 to-fuchsia-600 text-white border-transparent shadow-md shadow-violet-600/30"
                      : isCurrent
                      ? "bg-[#17151F] text-violet-300 border-violet-500 ring-4 ring-violet-500/20 shadow-md shadow-violet-950/40"
                      : "bg-[#111018] text-[#706B7C] border-white/[0.08]"
                  }`}
                >
                  {isCompleted ? (
                    <Check className="h-4 w-4 stroke-[2.5]" />
                  ) : (
                    <Icon className="h-4 w-4" />
                  )}
                </div>

                <span
                  className={`text-[11px] font-bold uppercase tracking-wider transition-colors ${
                    isCurrent
                      ? "text-[#F5F3FA]"
                      : isCompleted
                      ? "text-violet-300"
                      : "text-[#706B7C]"
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}

        </div>
      </div>
    </div>
  );
}

export default CheckoutSteps;
