
import React, { useState } from 'react';
import { translations, Language } from '../translations';

interface OnboardingFlowProps {
  lang: Language;
  onComplete: (data: any) => void;
}

const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ lang, onComplete }) => {
  const [step, setStep] = useState(1);
  const t = translations[lang];
  const [data, setData] = useState({
    nickname: 'Alex Ink',
    currency: 'USD',
    city: 'Berlin'
  });

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
    else onComplete(data);
  };

  return (
    <div className="max-w-md mx-auto py-20 animate-fade-in">
      <div className="bg-surface border border-zinc-800 rounded-[2.5rem] p-10 space-y-10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 h-1 bg-purple transition-all duration-500" style={{ width: `${(step / 3) * 100}%` }}></div>
        
        <div className="text-center">
          <h2 className="text-3xl font-black tracking-tight mb-2">{t.onboardingTitle}</h2>
          <p className="text-zinc-500 text-xs font-black uppercase tracking-widest">Step {step} of 3</p>
        </div>

        {step === 1 && (
          <div className="space-y-6 animate-slide-up">
            <label className="block text-[10px] font-black text-zinc-600 uppercase tracking-widest">{t.onboardingStep1}</label>
            <input 
              autoFocus
              className="w-full bg-zinc-950 border border-zinc-900 rounded-2xl p-5 text-xl font-bold focus:outline-none focus:border-purple" 
              value={data.nickname}
              onChange={e => setData({...data, nickname: e.target.value})}
            />
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-slide-up">
            <label className="block text-[10px] font-black text-zinc-600 uppercase tracking-widest">{t.onboardingStep2}</label>
            <div className="grid grid-cols-3 gap-3">
              {['RUB', 'USD', 'EUR'].map(curr => (
                <button 
                  key={curr}
                  onClick={() => setData({...data, currency: curr})}
                  className={`py-4 rounded-xl border font-black ${data.currency === curr ? 'bg-purple text-zinc-950 border-purple' : 'bg-zinc-950 border-zinc-900 text-zinc-600'}`}
                >
                  {curr}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-slide-up">
            <label className="block text-[10px] font-black text-zinc-600 uppercase tracking-widest">{t.onboardingStep3}</label>
            <input 
              autoFocus
              className="w-full bg-zinc-950 border border-zinc-900 rounded-2xl p-5 text-xl font-bold focus:outline-none focus:border-purple" 
              value={data.city}
              onChange={e => setData({...data, city: e.target.value})}
            />
          </div>
        )}

        <button 
          onClick={handleNext}
          className="w-full py-5 bg-purple text-zinc-950 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-white transition-all shadow-xl shadow-purple/20"
        >
          {step === 3 ? t.finish : t.next}
        </button>
      </div>
    </div>
  );
};

export default OnboardingFlow;
