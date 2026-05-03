import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ChevronRight, ChevronLeft, CheckCircle2, UserPlus, FileText, Search, Vote } from 'lucide-react';

const steps = [
  {
    id: 1,
    title: "Check Enrollment",
    description: "Verify if you are already in the electoral roll.",
    icon: <Search className="text-blue-500" />,
    content: "Visit the National Voter's Service Portal (NVSP) and search for your name. If it's there, note down your EPIC number."
  },
  {
    id: 2,
    title: "Registration",
    description: "Register as a new voter if not already enrolled.",
    icon: <UserPlus className="text-saffron" />,
    content: "If you're not registered, fill out Form 6 on NVSP or the Voter Helpline App. You'll need proof of age and residence."
  },
  {
    id: 3,
    title: "Verify Details",
    description: "Check for any errors in your voter ID.",
    icon: <FileText className="text-purple-500" />,
    content: "Ensure your name, address, and photo are correct. Use Form 8 for any corrections."
  },
  {
    id: 4,
    title: "Know Your Booth",
    description: "Locate your assigned polling station.",
    icon: <CheckCircle2 className="text-green" />,
    content: "Find your polling booth using your EPIC number or by searching with your details on the NVSP portal."
  },
  {
    id: 5,
    title: "Go Vote!",
    description: "Cast your vote on the election day.",
    icon: <Vote className="text-red-500" />,
    content: "Carry your Voter ID or any other approved photo ID to the booth and cast your valuable vote!"
  }
];

const ElectionGuide = () => {
  const { t } = useTranslation();
  const [currentStep, setCurrentStep] = useState(0);

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold mb-4">{t('nav.guide')}</h1>
        <p className="text-gray-600">Follow these simple steps to ensure you are ready for the upcoming elections.</p>
      </div>

      {/* Stepper Header */}
      <div className="flex justify-between mb-12 relative">
        <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 -translate-y-1/2 z-0"></div>
        <div 
          className="absolute top-1/2 left-0 h-1 bg-saffron -translate-y-1/2 z-0 transition-all duration-500" 
          style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
        ></div>
        
        {steps.map((step, index) => (
          <div 
            key={step.id} 
            className={`relative z-10 flex flex-col items-center transition-all duration-300 ${index <= currentStep ? 'scale-110' : 'scale-100'}`}
          >
            <div 
              className={`w-10 h-10 rounded-full flex items-center justify-center border-4 ${
                index < currentStep ? 'bg-saffron border-saffron text-white' : 
                index === currentStep ? 'bg-white border-saffron text-saffron' : 
                'bg-white border-gray-200 text-gray-400'
              }`}
            >
              {index < currentStep ? <CheckCircle2 size={20} /> : index + 1}
            </div>
            <span className={`text-xs mt-2 font-medium hidden sm:block ${index <= currentStep ? 'text-gray-900' : 'text-gray-400'}`}>
              {step.title}
            </span>
          </div>
        ))}
      </div>

      {/* Step Content */}
      <div className="glass-card p-8 min-h-[300px] flex flex-col items-center text-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="w-full"
          >
            <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
              {React.cloneElement(steps[currentStep].icon, { size: 32 })}
            </div>
            <h2 className="text-2xl font-bold mb-2">{steps[currentStep].title}</h2>
            <p className="text-saffron font-medium mb-6">{steps[currentStep].description}</p>
            <div className="bg-slate-50 p-6 rounded-xl text-gray-700 leading-relaxed max-w-lg mx-auto">
              {steps[currentStep].content}
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="flex justify-between w-full mt-10">
          <button
            onClick={prevStep}
            disabled={currentStep === 0}
            className={`flex items-center gap-2 px-6 py-2 rounded-lg font-medium transition-colors ${
              currentStep === 0 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <ChevronLeft size={20} /> {t('common.back')}
          </button>
          
          <button
            onClick={nextStep}
            className="btn-primary flex items-center gap-2"
          >
            {currentStep === steps.length - 1 ? t('common.finish') : t('common.next')} 
            {currentStep !== steps.length - 1 && <ChevronRight size={20} />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ElectionGuide;
