
import React, { useState } from 'react';
import { Inquiry, InquiryStatus } from '../types';
import { translations, Language } from '../translations';

interface BookingFlowProps {
  inquiry: Inquiry;
  lang: Language;
  onBook: (slot: string) => void;
  onStatusChange: (status: InquiryStatus) => void;
}

const BookingFlow: React.FC<BookingFlowProps> = ({ inquiry, lang, onBook, onStatusChange }) => {
  const t = translations[lang];
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [isPaying, setIsPaying] = useState(false);

  // Mock available slots (Simulating GET /api/v1/inquiries/{token}/slots)
  const slots = [
    '2024-12-30T12:00:00',
    '2024-12-30T15:30:00',
    '2024-12-31T11:00:00',
    '2025-01-02T10:00:00',
    '2025-01-03T14:00:00'
  ];

  const handleInitBooking = () => {
    // Simulating POST /api/v1/appointments/init-booking
    onStatusChange(InquiryStatus.PAYMENT_PENDING);
    setIsPaying(true);
  };

  const handlePaymentSuccess = () => {
    if (selectedSlot) {
      onBook(selectedSlot);
    }
  };

  if (isPaying) {
    return (
      <div className="max-w-md mx-auto py-20 animate-fade-in">
        <div className="bg-zinc-900 border border-zinc-800 rounded-[2.5rem] p-10 text-center space-y-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-emerald-500 to-indigo-500 animate-gradient-x"></div>
          <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto">
            <i className="fas fa-shield-halved text-emerald-500 text-3xl"></i>
          </div>
          <div>
            <h2 className="text-3xl font-black mb-2">{t.paymentTitle}</h2>
            <p className="text-zinc-500 text-sm">{t.paymentSubtitle}</p>
          </div>
          <div className="bg-zinc-950 p-6 rounded-3xl border border-zinc-800/50">
            <div className="flex justify-between items-center mb-4">
              <span className="text-zinc-600 text-xs font-bold uppercase tracking-widest">Deposit Amount</span>
              <span className="text-2xl font-black text-indigo-400">{inquiry.depositRequired} {inquiry.currency}</span>
            </div>
            <div className="text-[10px] text-zinc-600 italic">
              * Protected by InkFlow Escrow. Funds are released to the artist only after confirmation.
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => setIsPaying(false)}
              className="py-4 bg-zinc-800 hover:bg-zinc-700 rounded-2xl font-bold text-sm transition-all"
            >
              {t.back}
            </button>
            <button 
              onClick={handlePaymentSuccess}
              className="py-4 bg-emerald-600 hover:bg-emerald-500 rounded-2xl font-black text-sm transition-all shadow-lg shadow-emerald-500/20"
            >
              Pay Now
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-10 animate-fade-in space-y-8">
      {/* Master Message (Master's Note) */}
      {inquiry.masterComment && (
        <div className="bg-indigo-600/10 border border-indigo-500/20 p-8 rounded-[2rem] flex items-start gap-6 shadow-xl">
           <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-indigo-500/20">
             <i className="fas fa-quote-left text-white text-xl"></i>
           </div>
           <div>
             <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400 mb-2">{t.artistMessage}</h4>
             <p className="text-zinc-200 text-lg font-medium leading-relaxed">"{inquiry.masterComment}"</p>
           </div>
        </div>
      )}

      <div className="bg-zinc-900 border border-zinc-800 rounded-[2.5rem] p-10 space-y-10 shadow-2xl">
        <div className="text-center">
          <div className="inline-block px-4 py-1.5 bg-emerald-500/10 text-emerald-500 rounded-full text-[10px] font-black uppercase mb-4 tracking-[0.2em]">
            Step 2: Reserve Time
          </div>
          <h2 className="text-4xl font-black mb-3 tracking-tight">{t.chooseSlot}</h2>
          <p className="text-zinc-500 text-sm font-medium">{t.slotBufferNote}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {slots.map((slot) => {
            const date = new Date(slot);
            const isSelected = selectedSlot === slot;
            return (
              <button
                key={slot}
                onClick={() => setSelectedSlot(slot)}
                className={`p-6 rounded-[2rem] border transition-all text-left group relative overflow-hidden ${
                  isSelected 
                    ? 'bg-indigo-600 border-indigo-400 ring-4 ring-indigo-500/10 shadow-2xl' 
                    : 'bg-zinc-950 border-zinc-800/50 hover:border-zinc-700'
                }`}
              >
                {isSelected && <div className="absolute top-0 right-0 w-8 h-8 bg-white/20 rounded-bl-2xl flex items-center justify-center"><i className="fas fa-check text-xs text-white"></i></div>}
                <div className={`text-[10px] font-black uppercase mb-2 tracking-widest ${isSelected ? 'text-indigo-200' : 'text-zinc-600'}`}>
                  {date.toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                </div>
                <div className="text-2xl font-black uppercase tracking-tight">
                  {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </button>
            );
          })}
        </div>

        <div className="bg-zinc-950/50 p-8 rounded-[2rem] border border-zinc-800/30 flex flex-col sm:flex-row justify-between items-center gap-6">
          <div className="text-center sm:text-left">
            <div className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mb-1">{t.requiredDeposit}</div>
            <div className="text-4xl font-black text-emerald-400">{inquiry.depositRequired} {inquiry.currency}</div>
          </div>
          <button
            disabled={!selectedSlot}
            onClick={handleInitBooking}
            className={`w-full sm:w-auto px-12 py-5 rounded-2xl font-black transition-all text-lg shadow-2xl ${
              selectedSlot 
                ? 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-500/20 transform hover:-translate-y-1' 
                : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
            }`}
          >
            {t.payDeposit}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookingFlow;
