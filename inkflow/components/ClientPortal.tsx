
import React, { useState } from 'react';
import { BodyPart, Inquiry, InquiryStatus } from '../types';
import { getBudgetOptions } from '../constants';
import { translations, Language } from '../translations';

interface ClientPortalProps {
  onInquirySubmit: (inquiry: Inquiry) => void;
  lang: Language;
}

const BodyPartIcons: Record<BodyPart, string> = {
  [BodyPart.HEAD]: 'fa-user-astronaut',
  [BodyPart.CHEST]: 'fa-heart',
  [BodyPart.BACK]: 'fa-child',
  [BodyPart.ARMS]: 'fa-hand-fist',
  [BodyPart.LEGS]: 'fa-shoe-prints',
  [BodyPart.OTHER]: 'fa-ellipsis-h'
};

const ClientPortal: React.FC<ClientPortalProps> = ({ onInquirySubmit, lang }) => {
  const [step, setStep] = useState(1);
  const t = translations[lang];
  const budgetOptions = getBudgetOptions(lang);

  const [formData, setFormData] = useState({
    name: '',
    contact: '', // New field for contact info
    description: '',
    budget: budgetOptions[0],
    sizeCm: 10,
    bodyPart: BodyPart.ARMS,
    photos: [] as string[]
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newInquiry: Inquiry = {
      id: Math.random().toString(36).substr(2, 9),
      clientName: formData.name,
      clientContact: formData.contact, // Map contact
      description: formData.description,
      budget: formData.budget,
      sizeCm: formData.sizeCm,
      bodyPart: formData.bodyPart,
      photos: formData.photos.length > 0 ? formData.photos : ['https://picsum.photos/seed/placeholder/400/400'],
      status: InquiryStatus.PENDING,
      createdAt: new Date().toISOString()
    };
    onInquirySubmit(newInquiry);
  };

  const addDummyPhoto = () => {
    setFormData(prev => ({
      ...prev,
      photos: [...prev.photos, `https://picsum.photos/seed/${Math.random()}/400/400`]
    }));
  };

  return (
    <div className="max-w-2xl mx-auto py-6 sm:py-8 animate-fade-in">
      <div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black mb-1 tracking-tight">{t.newInquiry}</h2>
          <p className="text-zinc-500 text-sm font-medium">{lang === 'ru' ? 'Расскажи о своей идее' : 'Tell us about your next tattoo idea'}</p>
        </div>
        <div className="flex items-center gap-1 font-mono text-xs">
          <span className={step >= 1 ? 'text-purple font-black' : 'text-zinc-700'}>01</span>
          <div className={`w-8 h-[2px] transition-colors ${step > 1 ? 'bg-purple' : 'bg-zinc-800'}`}></div>
          <span className={step >= 2 ? 'text-purple font-black' : 'text-zinc-700'}>02</span>
          <div className={`w-8 h-[2px] transition-colors ${step > 2 ? 'bg-purple' : 'bg-zinc-800'}`}></div>
          <span className={step >= 3 ? 'text-purple font-black' : 'text-zinc-700'}>03</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-surface border border-zinc-800 p-6 sm:p-10 rounded-[2.5rem] space-y-8 shadow-[0_30px_100px_rgba(0,0,0,0.5)]">
        {step === 1 && (
          <div className="space-y-6 animate-slide-up">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-[10px] font-black text-zinc-500 uppercase mb-3 tracking-widest">{t.clientName}</label>
                <input required type="text" placeholder="..." className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-5 text-zinc-100 text-base focus:outline-none focus:border-purple transition-all shadow-inner" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div>
                <label className="block text-[10px] font-black text-zinc-500 uppercase mb-3 tracking-widest">{t.clientContact}</label>
                <div className="relative">
                  <input required type="text" placeholder={t.contactPlaceholder} className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-5 pl-12 text-zinc-100 text-base focus:outline-none focus:border-purple transition-all shadow-inner" value={formData.contact} onChange={e => setFormData({...formData, contact: e.target.value})} />
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 flex gap-1 text-zinc-600">
                    {formData.contact.startsWith('@') ? <i className="fab fa-telegram"></i> : <i className="fab fa-whatsapp"></i>}
                  </div>
                </div>
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-black text-zinc-500 uppercase mb-3 tracking-widest">{t.description}</label>
              <textarea required rows={5} placeholder={t.descriptionPlaceholder} className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-5 text-zinc-100 text-base focus:outline-none focus:border-purple transition-all shadow-inner leading-relaxed" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
            </div>
            <button type="button" onClick={() => setStep(2)} className="w-full py-5 bg-purple text-zinc-950 rounded-2xl font-black text-lg shadow-xl shadow-purple/10 hover:scale-[1.02] transition-all flex items-center justify-center gap-3">
              {t.continue} <i className="fas fa-arrow-right text-xs"></i>
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-8 animate-slide-up">
             <div>
                <label className="block text-[10px] font-black text-zinc-500 uppercase mb-4 tracking-widest">{t.bodyPart}</label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                  {Object.values(BodyPart).map(bp => (
                    <button
                      key={bp}
                      type="button"
                      onClick={() => setFormData({...formData, bodyPart: bp})}
                      className={`flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all ${
                        formData.bodyPart === bp 
                          ? 'bg-purple/10 border-purple text-purple' 
                          : 'bg-zinc-950 border-zinc-900 text-zinc-600 hover:border-zinc-700'
                      }`}
                    >
                      <i className={`fas ${BodyPartIcons[bp]} text-xl`}></i>
                      <span className="text-[8px] font-black uppercase tracking-tighter">{bp}</span>
                    </button>
                  ))}
                </div>
             </div>
             
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
               <div>
                <label className="block text-[10px] font-black text-zinc-500 uppercase mb-3 tracking-widest">{t.sizeCm}</label>
                <div className="flex items-center gap-4">
                   <input type="range" min="1" max="50" className="flex-1 accent-purple" value={formData.sizeCm} onChange={e => setFormData({...formData, sizeCm: parseInt(e.target.value)})} />
                   <span className="w-16 text-center py-2 bg-zinc-900 rounded-xl font-black text-purple">{formData.sizeCm} CM</span>
                </div>
               </div>
               <div>
                <label className="block text-[10px] font-black text-zinc-500 uppercase mb-3 tracking-widest">{t.budgetRange}</label>
                <select className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-4 text-zinc-100 text-sm focus:outline-none focus:border-purple" value={formData.budget} onChange={e => setFormData({...formData, budget: e.target.value})}>
                  {budgetOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
               </div>
             </div>

             <div className="flex gap-4">
              <button type="button" onClick={() => setStep(1)} className="flex-1 py-5 bg-zinc-900 border border-zinc-800 rounded-2xl font-black uppercase tracking-widest text-xs text-zinc-500 hover:text-white transition-all">{t.back}</button>
              <button type="button" onClick={() => setStep(3)} className="flex-[2] py-5 bg-purple text-zinc-950 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-purple/10 hover:scale-[1.02] transition-all">{t.next}</button>
             </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-slide-up">
            <div className="flex justify-between items-end">
              <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest">{t.references}</label>
              <span className="text-[10px] font-bold text-zinc-700">{formData.photos.length}/6</span>
            </div>
            
            <div className="grid grid-cols-3 gap-3">
              {formData.photos.map((p, i) => (
                <div key={i} className="relative group aspect-square">
                  <img src={p} className="w-full h-full object-cover rounded-2xl border border-zinc-800 shadow-xl" alt="Ref" />
                  <button type="button" onClick={() => setFormData({...formData, photos: formData.photos.filter((_, idx) => idx !== i)})} className="absolute -top-2 -right-2 bg-red-600 w-6 h-6 rounded-full flex items-center justify-center text-[10px] shadow-2xl hover:scale-110 transition-transform">
                    <i className="fas fa-times"></i>
                  </button>
                </div>
              ))}
              {formData.photos.length < 6 && (
                <button type="button" onClick={addDummyPhoto} className="w-full aspect-square border-2 border-dashed border-zinc-800 rounded-2xl flex flex-col items-center justify-center text-zinc-700 hover:text-purple hover:border-purple/50 hover:bg-purple/5 transition-all gap-2">
                  <i className="fas fa-plus text-lg"></i>
                  <span className="text-[8px] font-black uppercase tracking-widest">Add Ref</span>
                </button>
              )}
            </div>
            
            <div className="p-6 bg-purple/5 border border-purple/10 rounded-[1.5rem] flex gap-4 items-start shadow-inner">
               <div className="w-8 h-8 rounded-xl bg-purple/20 flex items-center justify-center flex-shrink-0">
                <i className="fas fa-lightbulb text-purple text-xs"></i>
               </div>
               <p className="text-[10px] text-zinc-400 leading-relaxed font-medium uppercase tracking-wider">
                 {t.proTip}
               </p>
            </div>

            <div className="flex gap-4 pt-4">
              <button type="button" onClick={() => setStep(2)} className="flex-1 py-5 bg-zinc-900 border border-zinc-800 rounded-2xl font-black uppercase tracking-widest text-xs text-zinc-500">{t.back}</button>
              <button type="submit" className="flex-[2] py-5 bg-purple text-zinc-950 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-purple/10 flex items-center justify-center gap-3 hover:scale-[1.02] transition-all">
                {t.submit} <i className="fas fa-paper-plane text-xs"></i>
              </button>
             </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default ClientPortal;
