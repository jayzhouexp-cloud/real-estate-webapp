'use client';

import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Landing } from '@/components/wizard/Landing';
import { LocationStep } from '@/components/wizard/LocationStep';
import { ContactStep } from '@/components/wizard/ContactStep';
import { SuccessStep } from '@/components/wizard/SuccessStep';

type FormData = {
  intent: string;
  location: string;
  contact: { name: string; email: string; phone: string };
};

export default function HomeValuationTool() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<FormData>({
    intent: '',
    location: '',
    contact: { name: '', email: '', phone: '' },
  });

  const nextStep = () => setStep((prev) => prev + 1);
  const prevStep = () => setStep((prev) => prev - 1);

  const updateData = (key: keyof FormData, value: any) => {
    setData((prev) => ({ ...prev, [key]: value }));
    nextStep();
  };

  return (
    <div className="min-h-screen flex flex-col relative items-center justify-center bg-gray-50 py-12 px-4">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0 bg-cover bg-center bg-fixed" style={{
         backgroundImage: "linear-gradient(rgba(27, 89, 152, 0.60), rgba(27, 89, 152, 0.60)), url('/hero-bg.jpg')"
      }} />

      <div className="relative z-10 w-full max-w-4xl mx-auto">
        <AnimatePresence mode="wait">
        {step === 0 && (
          <div key="landing" className="w-full">
            <Landing onSelect={(intent) => updateData('intent', intent)} />
          </div>
        )}
        {step === 1 && (
          <div key="location" className="w-full">
            <LocationStep onNext={(loc) => updateData('location', loc)} onBack={prevStep} />
          </div>
        )}
        {step === 2 && (
          <div key="contact" className="w-full">
            <ContactStep 
              address={data.location}
              onSubmit={(contact) => updateData('contact', contact)} 
              onBack={prevStep} 
            />
          </div>
        )}
        {step === 3 && (
          <div key="success" className="w-full">
            <SuccessStep />
          </div>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}
