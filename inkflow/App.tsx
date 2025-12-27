
import React, { useState } from 'react';
import MasterDashboard from './components/MasterDashboard';
import ClientPortal from './components/ClientPortal';
import BookingFlow from './components/BookingFlow';
import HealingDashboard from './components/HealingDashboard';
import LoginScreen from './components/LoginScreen';
import OnboardingFlow from './components/OnboardingFlow';
import { Inquiry, InquiryStatus } from './types';
import { MOCK_INQUIRIES } from './constants';
import { translations, Language } from './translations';

const App: React.FC = () => {
  const [view, setView] = useState<'master' | 'client' | 'landing' | 'booking' | 'healing'>('landing');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isSetupComplete, setIsSetupComplete] = useState(false);
  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const [artistProfile, setArtistProfile] = useState({
    nickname: 'ALEX INK',
    currency: 'USD',
    city: 'Berlin',
    telegramLinked: false,
    bio: 'Specializing in Fine Line & Traditional styles. Turning your stories into permanent art with precision and vision.',
    // Changed to a reliable high-quality image as default
    avatar: 'https://images.unsplash.com/photo-1598371839696-5c5bb00bdc28?q=80&w=800',
    portfolio: [
      'https://images.unsplash.com/photo-1550537687-c91072c4792d?q=80&w=600',
      'https://images.unsplash.com/photo-1590208465401-4413ff5bf5a1?q=80&w=600',
      'https://images.unsplash.com/photo-1611501275019-9b5cda994e8d?q=80&w=600',
      'https://images.unsplash.com/photo-1598371839696-5c5bb00bdc28?q=80&w=600',
      'https://images.unsplash.com/photo-1560707303-4e980ce876ad?q=80&w=600',
      'https://images.unsplash.com/photo-1542332213-31f87348057f?q=80&w=600'
    ]
  });
  
  const [inquiries, setInquiries] = useState<Inquiry[]>(MOCK_INQUIRIES);
  const [lang, setLang] = useState<Language>('en');
  const [activeInquiryId, setActiveInquiryId] = useState<string | null>(null);

  const t = translations[lang] || translations.en;
  const languages: Language[] = ['en', 'ru', 'vi', 'zh', 'ko'];

  const handleBooking = (slot: string) => {
    setInquiries(prev => prev.map(inq => {
      if (inq.id === activeInquiryId) {
        return { ...inq, status: InquiryStatus.BOOKED, selectedSlot: slot };
      }
      return inq;
    }));
    setView('healing');
  };

  const handleStatusChange = (status: InquiryStatus) => {
    setInquiries(prev => prev.map(inq => {
      if (inq.id === activeInquiryId) {
        return { ...inq, status };
      }
      return inq;
    }));
  };

  const activeInquiry = inquiries.find(i => i.id === activeInquiryId);

  // Simplified and more robust media detection
  const isVideo = (url: any) => {
    if (!url || typeof url !== 'string') return false;
    const lower = url.toLowerCase();
    return lower.includes('.mp4') || lower.includes('video') || lower.startsWith('data:video');
  };

  const AvatarMedia = ({ src, className }: { src: string, className?: string }) => {
    if (!src) return <div className={`${className} bg-zinc-900`} />;

    if (isVideo(src)) {
      return (
        <video 
          src={src} 
          className={`${className} object-cover block`} 
          autoPlay 
          muted 
          loop 
          playsInline 
        />
      );
    }
    return (
      <img 
        src={src} 
        className={`${className} object-cover block`} 
        alt="Artist Avatar"
        loading="eager"
      />
    );
  };

  const MasterContainer = () => {
    if (!isLoggedIn) {
      return <LoginScreen lang={lang} onLogin={() => setIsLoggedIn(true)} />;
    }
    if (!isSetupComplete) {
      return <OnboardingFlow lang={lang} onComplete={(data) => {
        setArtistProfile({ ...artistProfile, ...data });
        setIsSetupComplete(true);
      }} />;
    }
    return (
      <MasterDashboard 
        inquiries={inquiries} 
        setInquiries={setInquiries} 
        lang={lang}
        profile={artistProfile}
        onProfileUpdate={setArtistProfile}
        onLinkTelegram={() => setArtistProfile(p => ({ ...p, telegramLinked: true }))}
      />
    );
  };

  return (
    <div className="min-h-screen bg-deep text-[#f4f4f5] flex flex-col selection:bg-purple/30">
      <nav className="p-4 sm:p-6 sticky top-0 z-[100] bg-deep/50 backdrop-blur-md border-b border-zinc-900/50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div 
            className="flex items-center gap-2 cursor-pointer group"
            onClick={() => setView('landing')}
          >
            <div className="text-xl sm:text-2xl font-black tracking-tighter flex items-center">
              <span className="bg-purple text-zinc-950 px-1.5 py-0.5 mr-1 rounded-sm">INK</span>FLOW
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="relative">
              <button 
                onClick={() => setShowLangDropdown(!showLangDropdown)}
                className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-2xl bg-surface border border-zinc-800 text-[9px] sm:text-[10px] font-black uppercase hover:border-zinc-500 transition-all"
              >
                {lang}
              </button>
              
              {showLangDropdown && (
                <div className="absolute top-12 right-0 bg-surface border border-zinc-800 rounded-2xl p-2 shadow-2xl min-w-[80px] flex flex-col gap-1 z-[200]">
                  {languages.map((l) => (
                    <button 
                      key={l}
                      onClick={() => {
                        setLang(l);
                        setShowLangDropdown(false);
                      }}
                      className={`w-full py-2 px-3 rounded-xl text-[10px] font-black uppercase text-left transition-all ${lang === l ? 'bg-purple text-zinc-950' : 'text-zinc-500 hover:bg-zinc-800 hover:text-white'}`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button 
              onClick={() => setView('master')}
              className="bg-white text-black px-4 sm:px-6 py-2 sm:py-2.5 rounded-2xl text-[9px] sm:text-[10px] font-black tracking-widest uppercase hover:invert transition-all shadow-xl"
            >
              {isLoggedIn ? artistProfile.nickname : t.artistLogin}
            </button>
          </div>
        </div>
      </nav>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6">
        {view === 'landing' && (
          <div className="animate-fade-in space-y-12 sm:space-y-16 pb-24">
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-center pt-12 sm:pt-24">
              <div className="lg:col-span-6 space-y-6 sm:space-y-10 order-2 lg:order-1">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-mint/10 text-mint border border-mint/20 rounded-2xl text-[9px] sm:text-[10px] font-black tracking-[0.2em] uppercase">
                  <span className="w-1.5 h-1.5 bg-mint rounded-full animate-pulse"></span>
                  {t.statusOpen}
                </div>
                <h1 className="text-5xl sm:text-6xl md:text-8xl font-black leading-tight sm:leading-[0.85] tracking-tighter">
                  {artistProfile.nickname.split(' ').map((word, i) => (
                    <span key={i} className={i % 2 !== 0 ? 'text-zinc-800 block' : 'block'}>
                      {word}
                    </span>
                  ))}
                </h1>
                <p className="text-lg sm:text-xl md:text-2xl text-zinc-400 font-medium max-w-xl leading-snug">
                  {artistProfile.bio}
                </p>
                <div className="flex flex-col gap-3 sm:gap-4 pt-2 max-w-sm">
                  <button 
                    onClick={() => setView('client')}
                    className="group bg-purple text-zinc-950 px-6 sm:px-10 py-5 sm:py-7 rounded-2xl font-black text-lg sm:text-xl hover:scale-105 transition-all flex items-center justify-between gap-4 sm:gap-8 shadow-2xl shadow-purple/20"
                  >
                    <span>{t.getTattoo}</span>
                    <i className="fas fa-arrow-right group-hover:translate-x-2 transition-transform text-sm"></i>
                  </button>
                  <button className="bg-zinc-900 border border-zinc-800 px-6 sm:px-10 py-5 sm:py-7 rounded-2xl font-black text-lg sm:text-xl hover:bg-zinc-800 transition-all text-left flex items-center justify-between">
                    <span>{t.viewPortfolio}</span>
                    <i className="fas fa-images text-zinc-600 text-sm"></i>
                  </button>
                </div>
              </div>
              <div className="lg:col-span-6 order-1 lg:order-2 px-4 sm:px-0 flex justify-center lg:justify-end">
                <div className="aspect-[4/5] bg-zinc-900 rounded-[2.5rem] sm:rounded-[3rem] overflow-hidden border border-zinc-800 shadow-[0_0_120px_rgba(187,134,252,0.1)] transform lg:rotate-2 w-full max-w-sm lg:max-w-md transition-transform duration-1000 relative">
                   <AvatarMedia src={artistProfile.avatar} className="w-full h-full" />
                </div>
              </div>
            </section>

            <section className="pt-24 sm:pt-32 space-y-8 sm:space-y-12">
              <div className="flex justify-between items-end border-b border-zinc-900 pb-6 sm:pb-8">
                <div>
                  <h2 className="text-3xl sm:text-4xl font-black tracking-tighter">{t.portfolioTitle}</h2>
                  <p className="text-zinc-500 font-bold uppercase tracking-widest text-[9px] sm:text-xs mt-1 sm:mt-2">Volume 2024 Collection</p>
                </div>
                <div className="text-zinc-800 text-4xl sm:text-6xl font-black italic select-none hidden sm:block">#01</div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {artistProfile.portfolio.map((img, i) => (
                  <div 
                    key={i} 
                    className={`group relative overflow-hidden rounded-[2rem] border border-zinc-900 transition-all duration-700 hover:border-purple/50 ${
                      i === 0 || i === 4 ? 'sm:row-span-2' : ''
                    }`}
                  >
                    <img src={img} className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110 grayscale hover:grayscale-0" alt="Work" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all p-6 sm:p-8 flex flex-col justify-end">
                       <div className="text-[9px] sm:text-xs font-black tracking-widest text-purple uppercase mb-1">Session Work</div>
                       <div className="text-lg sm:text-xl font-bold">Studio Archive, {2024 - i}</div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {view === 'master' && <MasterContainer />}

        {view === 'client' && (
          <ClientPortal 
            lang={lang}
            onInquirySubmit={(newInquiry) => {
              setInquiries([newInquiry, ...inquiries]);
              setActiveInquiryId(newInquiry.id);
              setView('landing');
              
              setTimeout(() => {
                setInquiries(prev => prev.map(inq => 
                  inq.id === newInquiry.id ? { 
                    ...inq, 
                    status: InquiryStatus.APPROVED, 
                    quotedPrice: 15000,
                    currency: artistProfile.currency || 'USD',
                    durationMinutes: 180,
                    depositRequired: 3000,
                    masterComment: "This concept is sharp. I see it as a full back piece. Let's make it happen."
                  } : inq
                ));
              }, 4000);
            }} 
          />
        )}

        {view === 'booking' && activeInquiry && (
          <BookingFlow 
            inquiry={activeInquiry} 
            lang={lang} 
            onBook={handleBooking}
            onStatusChange={handleStatusChange}
          />
        )}

        {view === 'healing' && activeInquiry && (
          <HealingDashboard 
            lang={lang} 
            sessionDate={activeInquiry.selectedSlot || new Date().toISOString()} 
          />
        )}

        {view === 'landing' && inquiries.some(i => i.status === InquiryStatus.APPROVED) && (
          <div className="fixed bottom-6 left-4 right-4 md:bottom-12 md:right-6 md:left-auto md:w-96 bg-white text-black p-5 sm:p-6 rounded-[2.5rem] shadow-[0_20px_60px_rgba(0,0,0,0.4)] animate-slide-up z-[200]">
             <button 
              onClick={() => {
                const approved = inquiries.find(i => i.status === InquiryStatus.APPROVED);
                if(approved) {
                  setActiveInquiryId(approved.id);
                  setView('booking');
                }
              }}
              className="flex items-center gap-4 w-full text-left"
             >
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-black text-white rounded-2xl flex items-center justify-center flex-shrink-0">
                <i className="fas fa-bolt text-sm"></i>
              </div>
              <div className="flex-1">
                <div className="text-[8px] sm:text-[10px] font-black uppercase tracking-widest opacity-50 mb-0.5">Application Update</div>
                <div className="text-base sm:text-lg font-black leading-tight tracking-tight">Your idea was approved. Choose a slot.</div>
              </div>
              <i className="fas fa-chevron-right opacity-30 text-xs"></i>
             </button>
          </div>
        )}
      </main>

      <footer className="p-8 sm:p-12 border-t border-zinc-900/50 mt-12 sm:mt-24">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6 sm:gap-8">
          <div className="text-2xl sm:text-3xl font-black tracking-tighter opacity-20">INKFLOW</div>
          <div className="text-zinc-600 text-[8px] sm:text-[10px] font-bold uppercase tracking-[0.2em] flex flex-wrap justify-center gap-4 sm:gap-8">
            <span>© 2024 Artist Suite</span>
            <span>Support</span>
            <span>Terms</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
