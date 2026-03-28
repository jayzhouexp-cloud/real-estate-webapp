import RebateCalculator from '@/components/RebateCalculator';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export default function HSTRebatePage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans">
      <Header />
      <main className="flex-grow flex items-center justify-center py-16 px-4">
        <div className="w-full">
          <RebateCalculator />
        </div>
      </main>
      <Footer />
    </div>
  );
}
