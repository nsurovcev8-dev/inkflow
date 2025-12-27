
import React, { useState } from 'react';
import { translations, Language } from '../translations';
import { getHealingMilestones } from '../constants';

interface HealingDashboardProps {
  lang: Language;
  sessionDate: string;
}

const HealingDashboard: React.FC<HealingDashboardProps> = ({ lang, sessionDate }) => {
  const t = translations[lang];
  const milestones = getHealingMilestones(lang);
  const today = new Date();
  const start = new Date(sessionDate);
  const [showShareModal, setShowShareModal] = useState(false);
  
  // Calculate current day of healing
  const diffDays = Math.ceil((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

  return (
    <div className="max-w-2xl mx-auto py-10 animate-fade-in">
      <div className="mb-10 flex items-end justify-between">
        <div>
          <h2 className="text-5xl font-black mb-1 tracking-tight">{t.healingTracker}</h2>
          <p className="text-zinc-500 font-bold uppercase tracking-widest text-xs">{t.dayCount} {Math.max(1, diffDays)}</p>
        </div>
        <button 
          onClick={() => setShowShareModal(true)}
          className="w-14 h-14 bg-purple rounded-[1.5rem] flex items-center justify-center shadow-lg shadow-purple/20 hover:scale-110 transition-all"
        >
           <i className="fas fa-share-nodes text-zinc-950 text-xl"></i>
        </button>
      </div>

      <div className="space-y-4">
        {milestones.map((m, i) => {
          const isDone = diffDays >= m.day;
          const isCurrent = diffDays === m.day;
          
          return (
            <div 
              key={i} 
              className={`p-8 rounded-[2rem] border transition-all ${
                isDone ? 'bg-surface border-mint/30 shadow-xl' : 'bg-surface/50 border-zinc-800'
              } ${isCurrent ? 'ring-2 ring-purple/50' : ''}`}
            >
              <div className="flex items-start gap-6">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-black ${
                  isDone ? 'bg-mint/10 text-mint' : 'bg-zinc-900 text-zinc-600'
                }`}>
                  {m.day}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <h3 className={`text-xl font-black ${isDone ? 'text-white' : 'text-zinc-500'}`}>{m.task}</h3>
                    {isDone ? (
                      <i className="fas fa-check-circle text-mint"></i>
                    ) : (
                      <i className="far fa-circle text-zinc-800"></i>
                    )}
                  </div>
                  <p className="text-zinc-500 leading-relaxed font-medium">{m.description}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <button className="w-full mt-10 p-8 bg-surface border-2 border-dashed border-zinc-800 rounded-[2.5rem] text-zinc-500 font-black hover:border-purple/50 hover:text-purple transition-all flex items-center justify-center gap-4 uppercase tracking-widest text-sm">
        <i className="fas fa-camera text-xl"></i>
        {t.uploadFresh}
      </button>

      {/* Sharing Modal (Viral Loop) */}
      {showShareModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 animate-fade-in">
          <div className="absolute inset-0 bg-black/90 backdrop-blur-xl" onClick={() => setShowShareModal(false)}></div>
          <div className="relative w-full max-w-sm bg-zinc-950 rounded-[3rem] p-4 border border-zinc-800 shadow-2xl overflow-hidden">
            {/* The "Story" Card */}
            <div className="aspect-[9/16] bg-gradient-to-b from-zinc-900 to-black rounded-[2.5rem] p-8 flex flex-col justify-between border border-zinc-800 relative overflow-hidden">
              <div className="absolute inset-0 opacity-10 pointer-events-none">
                 <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--primary-purple)_0%,_transparent_70%)]"></div>
              </div>
              
              <div className="flex justify-between items-start relative z-10">
                <div className="w-12 h-12 bg-purple rounded-xl flex items-center justify-center text-zinc-950 font-black">IF</div>
                <div className="text-right">
                  <div className="text-[10px] font-black uppercase tracking-widest text-purple">Healing Progress</div>
                  <div className="text-2xl font-black">{t.dayCount} {Math.max(1, diffDays)}</div>
                </div>
              </div>

              <div className="relative z-10 text-center">
                <div className="w-48 h-48 mx-auto rounded-full border-4 border-purple/30 p-2 mb-6">
                   <img src="https://picsum.photos/seed/tattoo_heal/400/400" className="w-full h-full object-cover rounded-full grayscale" alt="My Tattoo" />
                </div>
                <h3 className="text-3xl font-black mb-2">Feeling fresh! ✨</h3>
                <p className="text-zinc-500 text-sm font-medium">Tattoo by Alex Ink</p>
              </div>

              <div className="relative z-10 bg-surface/50 backdrop-blur-md p-6 rounded-3xl border border-zinc-800 text-center">
                 <div className="text-[8px] font-black uppercase tracking-[0.3em] text-zinc-600 mb-2">Book your next session</div>
                 <div className="text-xs font-bold text-white mb-4">inkflow.io/alex-ink</div>
                 <div className="w-20 h-20 bg-white p-2 rounded-xl mx-auto">
                    <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://inkflow.io" alt="QR" />
                 </div>
              </div>
            </div>

            <div className="mt-6 flex gap-3 px-4 pb-4">
               <button className="flex-1 py-4 bg-purple text-zinc-950 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl">
                 <i className="fab fa-instagram mr-2"></i> Story
               </button>
               <button onClick={() => setShowShareModal(false)} className="w-14 h-14 bg-zinc-900 rounded-2xl flex items-center justify-center text-zinc-500">
                 <i className="fas fa-download"></i>
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HealingDashboard;
