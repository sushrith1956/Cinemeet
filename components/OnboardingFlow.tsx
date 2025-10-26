import React, { useState } from 'react';

interface OnboardingFlowProps {
  onFinishOnboarding: () => void;
}

const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ onFinishOnboarding }) => {
  const [step, setStep] = useState(1);

  const onboardingSteps = [
    {
      title: "Welcome to Filmmakers' Hub!",
      description: "Collaborate, create, and enhance your film projects with powerful AI tools.",
      image: "https://images.unsplash.com/photo-1516249504780-60b1dd3e3d93?q=80&w=2940&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    },
    {
      title: "Server-Based Collaboration",
      description: "Organize your projects into servers with dedicated channels for text, voice, and video. Share files and manage roles seamlessly.",
      image: "https://images.unsplash.com/photo-1620281223933-774b713c01c0?q=80&w=2940&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    },
    {
      title: "AI Film Studio Tools",
      description: "Unlock advanced AI features: aspect ratio conversion, scene enhancement, voice enhancement, auto-cropping, script analysis, and more!",
      image: "https://images.unsplash.com/photo-1628108139591-64d85834863c?q=80&w=2940&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    },
    {
      title: "Your Creative Dashboard",
      description: "Upload, edit, and preview clips. Integrate with Google Drive and YouTube. Real-time collaboration for efficient workflows.",
      image: "https://images.unsplash.com/photo-1616469829581-7be96a461b64?q=80&w=2940&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    },
  ];

  const currentStep = onboardingSteps[step - 1];

  const handleNext = () => {
    if (step < onboardingSteps.length) {
      setStep(step + 1);
    } else {
      onFinishOnboarding();
    }
  };

  return (
    <div className="relative w-full h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-black overflow-hidden p-4">
      <div className="relative z-10 bg-gray-800 bg-opacity-80 backdrop-blur-md rounded-xl shadow-3xl w-full max-w-3xl flex flex-col md:flex-row overflow-hidden transform transition-all duration-500 ease-in-out scale-95 md:scale-100">
        <div className="md:w-1/2 p-6 flex flex-col justify-center items-center text-center">
          <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400 mb-4 animate-fade-in drop-shadow-lg">
            {currentStep.title}
          </h2>
          <p className="text-gray-200 text-lg mb-8 leading-relaxed animate-slide-up">
            {currentStep.description}
          </p>
          <div className="flex space-x-2 mb-8">
            {onboardingSteps.map((_, index) => (
              <span
                key={index}
                className={`block h-2 w-2 rounded-full transition-all duration-300 ${
                  index + 1 === step ? 'bg-purple-500 w-6' : 'bg-gray-600'
                }`}
                aria-label={`Step ${index + 1}`}
              ></span>
            ))}
          </div>
          <button
            onClick={handleNext}
            className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-full shadow-lg hover:from-indigo-700 hover:to-purple-700 transition duration-300 ease-in-out transform hover:scale-105 active:scale-95 text-lg"
            aria-label={step < onboardingSteps.length ? "Next step" : "Finish onboarding"}
          >
            {step < onboardingSteps.length ? 'Next' : 'Get Started!'}
          </button>
        </div>
        <div className="md:w-1/2 relative min-h-[200px] md:min-h-full">
          <img
            src={currentStep.image}
            alt={currentStep.title}
            className="w-full h-full object-cover transition-opacity duration-700 ease-in-out rounded-r-xl"
            key={step} // Force re-render for image transition
            aria-hidden="true"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900 to-transparent opacity-50"></div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.6s ease-out forwards;
        }

        @keyframes slide-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-up {
          animation: slide-up 0.6s ease-out forwards 0.3s; /* Delay for description */
        }
      `}</style>
    </div>
  );
};

export default OnboardingFlow;
