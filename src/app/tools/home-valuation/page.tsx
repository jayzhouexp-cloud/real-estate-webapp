'use client';

import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Landing } from '@/components/wizard/Landing';
import { LocationStep } from '@/components/wizard/LocationStep';
import { ContactStep } from '@/components/wizard/ContactStep';
import { SuccessStep } from '@/components/wizard/SuccessStep';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import type { AutomatedValuationReport } from '@/lib/valuationEngine';

type FormData = {
  intent: string;
  location: string;
  contact: {
    name: string;
    email: string;
    phone: string;
    wechat: string;
    preferredTime: string;
  };
};

export default function HomeValuationTool() {
  const [step, setStep] = useState(0);
  const [valuation, setValuation] = useState<AutomatedValuationReport | null>(null);
  const [data, setData] = useState<FormData>({
    intent: '',
    location: '',
    contact: {
      name: '',
      email: '',
      phone: '',
      wechat: '',
      preferredTime: 'wechat_email',
    },
  });

  const nextStep = () => setStep((prev) => prev + 1);
  const prevStep = () => setStep((prev) => prev - 1);

  const handleIntentSelect = (intent: string) => {
    setData((prev) => ({ ...prev, intent }));
    nextStep();
  };

  const handleLocationNext = (address: string) => {
    setData((prev) => ({ ...prev, location: address }));
    nextStep();
  };

  const handleContactSubmit = (
    contact: FormData['contact'],
    generatedValuation: AutomatedValuationReport | null
  ) => {
    setData((prev) => ({ ...prev, contact }));
    setValuation(generatedValuation);
    nextStep();
  };

  return (
    <div className="min-h-screen flex flex-col relative bg-gray-50">
      <Header />
      <div className="flex-grow flex flex-col items-center justify-center relative py-12 px-4">
        <div
          className="absolute inset-0 z-0 bg-cover bg-center bg-fixed"
          style={{
            backgroundImage:
              "linear-gradient(rgba(27, 89, 152, 0.60), rgba(27, 89, 152, 0.60)), url('/hero-bg.jpg')",
          }}
        />

        <div className="relative z-10 w-full max-w-4xl mx-auto">
          <AnimatePresence mode="wait">
            {step === 0 && (
              <div key="landing" className="w-full">
                <Landing onSelect={handleIntentSelect} />
              </div>
            )}
            {step === 1 && (
              <div key="location" className="w-full">
                <LocationStep
                  initialAddress={data.location}
                  onNext={handleLocationNext}
                  onBack={prevStep}
                />
              </div>
            )}
            {step === 2 && (
              <div key="contact" className="w-full">
                <ContactStep
                  intent={data.intent}
                  address={data.location}
                  onSubmit={handleContactSubmit}
                  onBack={prevStep}
                />
              </div>
            )}
            {step === 3 && (
              <div key="success" className="w-full">
                <SuccessStep
                  intent={data.intent}
                  address={data.location}
                  email={data.contact.email}
                  name={data.contact.name}
                  valuation={valuation}
                />
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <Footer />
    </div>
  );
}
