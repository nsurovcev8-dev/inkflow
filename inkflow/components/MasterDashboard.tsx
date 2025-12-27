
import React, { useState, useRef, useEffect } from 'react';
import { Inquiry, InquiryStatus } from '../types';
import { translations, Language } from '../translations';
import { getDeclineTemplates } from '../constants';
import { analyzeTattooDescription } from '../services/geminiService';

interface MasterDashboardProps {
  inquiries: Inquiry[];
  setInquiries: React.Dispatch<React.SetStateAction<Inquiry[]>>;
  lang: Language;
  profile: {
    nickname: string;
    currency: string;
    city: string;
    telegramLinked: boolean;
    bio: string;
    avatar: string;
    portfolio: string[];
  };
  onProfileUpdate: (profile: any) => void;
  onLinkTelegram: () => void;
}

const MasterDashboard: React.FC<MasterDashboardProps> = ({ inquiries, setInquiries, lang, profile, onProfileUpdate, onLinkTelegram }) => {
  const [viewState, setViewState] = useState<'hub' | 'list' | 'profile'>('hub');
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const [showApproveSheet, setShowApproveSheet] = useState(false);
  const [showDeclineSheet, setShowDeclineSheet] = useState(false);
  const [isAccepting, setIsAccepting] = useState(true);
  const [showCopied, setShowCopied] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  
  const [editProfile, setEditProfile] = useState({ ...profile });
  
  const [approveForm, setApproveForm] = useState({
    price: 0,
    duration: 120,
    deposit: 0,
    comment: ''
  });

  const t = translations[lang] || translations.en;
  const declineTemplates = getDeclineTemplates(lang);

  const pendingInquiries = inquiries.filter(i => i.status === InquiryStatus.PENDING);
  const bookedInquiries = inquiries.filter(i => i.status === InquiryStatus.BOOKED);
  
  const nextSession = bookedInquiries[0] || null;

  const pendingDepositsBalance = inquiries
    .filter(i => i.status === InquiryStatus.BOOKED || i.status === InquiryStatus.PAYMENT_PENDING)
    .reduce((sum, i) => sum + (i.depositRequired || 0), 0);

  // AI Insight Trigger when an inquiry is selected
  useEffect(() => {
    const fetchAIInsights = async () => {
      if (selectedInquiry && !selectedInquiry.aiInsights && selectedInquiry.status === InquiryStatus.PENDING) {
        setIsAnalyzing(true);
        const insights = await analyzeTattooDescription(selectedInquiry.description, lang);
        if (insights) {
          setInquiries(prev => prev.map(inq => 
            inq.id === selectedInquiry.id ? { ...inq, aiInsights: insights } : inq
          ));
          setSelectedInquiry(prev => prev ? { ...prev, aiInsights: insights } : null);
        }
        setIsAnalyzing(false);
      }
    };
    fetchAIInsights();
  }, [selectedInquiry?.id]);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditProfile(prev => ({ ...prev, avatar: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const newFiles: string[] = [];
      let processed = 0;
      Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          newFiles.push(reader.result as string);
          processed++;
          if (processed === files.length) {
            onProfileUpdate({
              ...profile,
              portfolio: [...profile.portfolio, ...newFiles]
            });
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleInstagramImport = () => {
    setIsImporting(true);
    setTimeout(() => {
      const mockImages = [
        'https://images.unsplash.com/photo-1590208465401-4413ff5bf5a1?q=80&w=600',
        'https://images.unsplash.com/photo-1560707303-4e980ce876ad?q=80&w=600',
        'https://images.unsplash.com/photo-1611501275019-9b5cda994e8d?q=80&w=600'
      ];
      onProfileUpdate({
        ...profile,
        portfolio: [...profile.portfolio, ...mockImages]
      });
      setIsImporting(false);
    }, 1500);
  };

  const handleDecline = (reason: string) => {
    if (!selectedInquiry) return;
    setInquiries(prev => prev.map(inq => {
      if (inq.id === selectedInquiry.id) {
        return { ...inq, status: InquiryStatus.DECLINED, declineReason: reason };
      }
      return inq;
    }));
    setSelectedInquiry(null);
    setShowDeclineSheet(false);
  };

  const handleApproveSubmit = () => {
    if (!selectedInquiry) return;
    setInquiries(prev => prev.map(inq => {
      if (inq.id === selectedInquiry.id) {
        return { 
          ...inq, 
          status: InquiryStatus.APPROVED,
          quotedPrice: approveForm.price,
          durationMinutes: approveForm.duration,
          depositRequired: approveForm.deposit,
          masterComment: approveForm.comment,
          currency: profile.currency
        };
      }
      return inq;
    }));
    setSelectedInquiry(null);
    setShowApproveSheet(false);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(`inkflow.io/${profile.nickname.toLowerCase().replace(' ', '-')}`);
    setShowCopied(true);
    setTimeout(() => setShowCopied(false), 2000);
  };

  const handleQuickChat = (contact: string) => {
    if (!contact) return;
    let url = '';
    if (contact.startsWith('@')) {
      url = `https://t.me/${contact.substring(1)}`;
    } else if (contact.startsWith('+') || /^\d+$/.test(contact)) {
      url = `https://wa.me/${contact.replace(/\D/g, '')}`;
    } else {
      url = `mailto:${contact}`; // Fallback to mail or search
    }
    window.open(url, '_blank');
  };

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
    return <img src={src} className={`${className} object-cover block`} alt="Profile" />;
  };

  const HubView = () => (
    <div className="space-y-8 sm:space-y-10 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="flex items-center gap-4">
           <div 
            onClick={() => setViewState('profile')}
            className="w-16 h-16 sm:w-18 sm:h-18 rounded-[1.8rem] overflow-hidden border border-zinc-800 cursor-pointer hover:border-purple transition-all relative group bg-zinc-900 shadow-2xl"
           >
              <AvatarMedia src={profile.avatar} className="w-full h-full" />
           </div>
           <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-none mb-1">{t.welcomeBack}, {profile.nickname}!</h1>
            <p className="text-zinc-500 text-xs sm:text-sm font-medium">{profile.city} • Dashboard</p>
           </div>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button 
            onClick={() => setViewState('profile')}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-2xl text-[9px] sm:text-[10px] font-black uppercase tracking-widest bg-zinc-800 hover:bg-zinc-700 transition-all flex items-center justify-center gap-2"
          >
            <i className="fas fa-cog"></i>
            {t.editProfile}
          </button>
          <button 
            onClick={handleCopyLink}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-2xl text-[9px] sm:text-[10px] font-black uppercase tracking-widest bg-purple text-zinc-950 transition-all flex items-center justify-center gap-2 shadow-lg shadow-purple/10"
          >
            <i className={`fas ${showCopied ? 'fa-check' : 'fa-link'}`}></i>
            {showCopied ? (lang === 'ru' ? 'Копировано' : 'Copied') : t.copyLink}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-surface border border-zinc-800/50 rounded-[2.5rem] p-6 sm:p-8 flex flex-col md:flex-row gap-6 sm:gap-8 shadow-2xl relative overflow-hidden group">
          <div className="w-full md:w-1/3 aspect-square rounded-2xl overflow-hidden border border-zinc-800 flex-shrink-0 bg-zinc-950">
             <img src={nextSession?.photos[0] || 'https://images.unsplash.com/photo-1590208465401-4413ff5bf5a1?q=80&w=400'} className="w-full h-full object-cover grayscale opacity-50" alt="Sketch" />
          </div>
          <div className="flex-1 flex flex-col justify-between space-y-4">
            <div>
              <div className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] text-purple mb-1">{t.nextSession}</div>
              <h2 className="text-2xl sm:text-4xl font-black mb-1 leading-tight">{nextSession?.clientName || (lang === 'ru' ? 'Нет записей' : 'No sessions today')}</h2>
              {nextSession && <p className="text-zinc-500 text-xs sm:text-sm font-bold">12:00 PM — 15:00 PM (3 hours)</p>}
            </div>
            <div className="flex gap-2 pt-2">
              <button className="flex-1 py-4 bg-zinc-950 border border-zinc-800 rounded-2xl font-bold text-[10px] hover:bg-zinc-900 transition-all flex items-center justify-center gap-2 uppercase tracking-widest">
                <i className="far fa-map"></i> {t.route}
              </button>
              <button 
                onClick={() => nextSession && handleQuickChat(nextSession.clientContact)}
                className="flex-1 py-4 bg-purple text-zinc-950 rounded-2xl font-black text-[10px] transition-all flex items-center justify-center gap-2 uppercase tracking-widest shadow-lg"
              >
                <i className="far fa-comment"></i> {t.chat}
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-4 sm:gap-6">
          <div className="bg-surface border border-zinc-800/50 rounded-[2.5rem] p-5 sm:p-6 flex flex-col justify-between hover:border-zinc-700 transition-all shadow-xl">
             <div className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-zinc-600 mb-2">{lang === 'ru' ? 'Депозиты' : 'Deposits'}</div>
             <div className="text-xl sm:text-3xl md:text-4xl font-black text-mint">
               {pendingDepositsBalance.toLocaleString()} <span className="text-xs uppercase">{profile.currency}</span>
             </div>
          </div>
          <div className="bg-surface border border-zinc-800/50 rounded-[2.5rem] p-5 sm:p-6 flex flex-col justify-between hover:border-zinc-700 transition-all shadow-xl">
             <div className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-zinc-600 mb-2">{t.freeSlots}</div>
             <div className="text-xl sm:text-3xl md:text-4xl font-black text-white">4</div>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="text-lg sm:text-xl font-black tracking-tight">{t.requireAttention}</h3>
          <button onClick={() => setViewState('list')} className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-purple hover:underline">
            {lang === 'ru' ? 'Все заявки' : 'View All'}
          </button>
        </div>
        <div className="flex gap-4 sm:gap-6 overflow-x-auto pb-6 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
          {pendingInquiries.length > 0 ? pendingInquiries.map(inq => (
            <div 
              key={inq.id}
              onClick={() => setSelectedInquiry(inq)}
              className="min-w-[240px] sm:min-w-[280px] bg-surface border border-zinc-800/50 rounded-[2.5rem] p-4 sm:p-5 cursor-pointer hover:border-purple/50 transition-all transform shadow-xl flex flex-col gap-4"
            >
              <div className="h-32 sm:h-40 w-full rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-950 relative group">
                <img src={inq.photos[0]} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all" alt="Ref" />
                <div className="absolute top-3 right-3 px-2 py-1 bg-black/60 backdrop-blur-md rounded-lg text-[8px] font-black text-white uppercase tracking-widest">
                  {inq.bodyPart}
                </div>
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <h4 className="font-black text-base sm:text-lg mb-0.5">{inq.clientName}</h4>
                  <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest">{inq.budget}</p>
                </div>
                <div className="w-8 h-8 rounded-2xl bg-purple/10 flex items-center justify-center">
                  <i className="fas fa-bolt text-purple text-[9px]"></i>
                </div>
              </div>
            </div>
          )) : (
            <div className="w-full py-12 text-center bg-surface border border-zinc-900 border-dashed rounded-[2.5rem]">
               <p className="text-zinc-600 font-bold uppercase tracking-widest text-[10px]">{lang === 'ru' ? 'Новых заявок пока нет' : 'No new inquiries'}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative">
      {viewState === 'hub' && <HubView />}
      
      {viewState === 'list' && (
        <div className="animate-fade-in pb-12">
          <div className="flex items-center gap-4 mb-8">
            <button onClick={() => setViewState('hub')} className="w-10 h-10 bg-surface-accent rounded-2xl flex items-center justify-center border border-zinc-800">
              <i className="fas fa-chevron-left text-xs"></i>
            </button>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">{t.inquiries}</h1>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {inquiries.map(inq => (
              <div key={inq.id} onClick={() => setSelectedInquiry(inq)} className="bg-surface border border-zinc-800 rounded-[2.5rem] p-5 sm:p-6 cursor-pointer transition-all hover:border-purple/30 shadow-xl group">
                <div className="flex justify-between items-start mb-4">
                  <h4 className="font-black text-sm sm:text-base group-hover:text-purple transition-colors">{inq.clientName}</h4>
                  <span className={`text-[8px] px-2 py-0.5 rounded-2xl font-black uppercase ${
                    inq.status === InquiryStatus.PENDING ? 'bg-yellow-500/10 text-yellow-500' :
                    inq.status === InquiryStatus.APPROVED ? 'bg-purple/10 text-purple' :
                    inq.status === InquiryStatus.BOOKED ? 'bg-emerald-500/10 text-emerald-500' :
                    'bg-zinc-800 text-zinc-500'
                  }`}>
                    {t[inq.status as keyof typeof t] || inq.status}
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-zinc-500 line-clamp-2 font-medium">{inq.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedInquiry && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6 animate-fade-in">
          <div className="absolute inset-0 bg-black/95 backdrop-blur-xl" onClick={() => {
            if (!showApproveSheet && !showDeclineSheet) setSelectedInquiry(null);
          }}></div>
          
          <div className="relative w-full max-w-5xl bg-surface sm:rounded-[3.5rem] overflow-hidden shadow-2xl border-t sm:border border-zinc-800 flex flex-col h-[95vh] sm:h-auto max-h-[95vh] sm:max-h-[90vh]">
            
            {showApproveSheet && (
              <div className="absolute inset-0 z-[110] bg-surface flex flex-col animate-slide-up">
                 <div className="p-6 sm:p-10 border-b border-zinc-900 flex justify-between items-center bg-zinc-950/30">
                    <h2 className="text-2xl sm:text-3xl font-black">{t.approveModalTitle}</h2>
                    <button onClick={() => setShowApproveSheet(false)} className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center text-zinc-500 hover:text-white transition-all">
                      <i className="fas fa-times"></i>
                    </button>
                 </div>
                 <div className="flex-1 overflow-y-auto p-6 sm:p-10 space-y-8 scrollbar-hide">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                       <div>
                         <label className="block text-[10px] font-black text-zinc-600 uppercase mb-3 tracking-widest">{t.quotedPrice} ({profile.currency})</label>
                         <input 
                            type="number" 
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-5 text-xl font-bold focus:border-purple focus:outline-none transition-all shadow-inner"
                            value={approveForm.price}
                            onChange={e => setApproveForm({...approveForm, price: parseInt(e.target.value)})}
                         />
                       </div>
                       <div>
                         <label className="block text-[10px] font-black text-zinc-600 uppercase mb-3 tracking-widest">{t.requiredDeposit} ({profile.currency})</label>
                         <input 
                            type="number" 
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-5 text-xl font-bold focus:border-purple focus:outline-none transition-all shadow-inner"
                            value={approveForm.deposit}
                            onChange={e => setApproveForm({...approveForm, deposit: parseInt(e.target.value)})}
                         />
                       </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-zinc-600 uppercase mb-3 tracking-widest">{t.estDuration}</label>
                      <input 
                        type="number" 
                        step="30"
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-5 text-xl font-bold focus:border-purple focus:outline-none transition-all shadow-inner"
                        value={approveForm.duration}
                        onChange={e => setApproveForm({...approveForm, duration: parseInt(e.target.value)})}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-zinc-600 uppercase mb-3 tracking-widest">{t.masterComment}</label>
                      <textarea 
                        rows={5}
                        placeholder={t.masterCommentPlaceholder}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-5 text-sm font-medium focus:border-purple focus:outline-none transition-all shadow-inner leading-relaxed"
                        value={approveForm.comment}
                        onChange={e => setApproveForm({...approveForm, comment: e.target.value})}
                      />
                    </div>
                 </div>
                 <div className="p-6 sm:p-10 border-t border-zinc-900 bg-zinc-950/50 flex gap-4">
                    <button onClick={() => setShowApproveSheet(false)} className="flex-1 py-5 bg-zinc-900 rounded-2xl font-bold uppercase tracking-widest text-xs">{t.cancel}</button>
                    <button onClick={handleApproveSubmit} className="flex-[2] py-5 bg-purple text-zinc-950 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-purple/10">{t.confirmSend}</button>
                 </div>
              </div>
            )}

            {showDeclineSheet && (
              <div className="absolute inset-0 z-[110] bg-surface flex flex-col animate-slide-up">
                 <div className="p-6 sm:p-10 border-b border-zinc-900 flex justify-between items-center bg-zinc-950/30">
                    <h2 className="text-2xl sm:text-3xl font-black">{t.decline}</h2>
                    <button onClick={() => setShowDeclineSheet(false)} className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center text-zinc-500 hover:text-white transition-all">
                      <i className="fas fa-times"></i>
                    </button>
                 </div>
                 <div className="flex-1 overflow-y-auto p-6 sm:p-10 space-y-4 scrollbar-hide">
                    <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.3em] mb-6">{lang === 'ru' ? 'Выберите причину отказа' : 'Choose rejection reason'}</p>
                    {declineTemplates.map((tpl, i) => (
                      <button 
                        key={i} 
                        onClick={() => handleDecline(tpl)}
                        className="w-full text-left p-6 bg-zinc-950 border border-zinc-900 rounded-2xl hover:border-red-500/50 hover:bg-red-500/5 transition-all group"
                      >
                        <span className="font-bold text-zinc-400 group-hover:text-white transition-colors leading-relaxed">{tpl}</span>
                      </button>
                    ))}
                 </div>
                 <div className="p-6 sm:p-10">
                    <button onClick={() => setShowDeclineSheet(false)} className="w-full py-5 bg-zinc-900 rounded-2xl font-bold uppercase tracking-widest text-xs">{t.cancel}</button>
                 </div>
              </div>
            )}

            <div className="flex flex-col md:flex-row h-full overflow-hidden">
              <div className="md:w-[45%] bg-black flex flex-col min-h-[350px] sm:min-h-0 relative">
                <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
                  {selectedInquiry.photos.map((url, i) => (
                    <img key={i} src={url} className="w-full rounded-[2.5rem] border border-zinc-900 shadow-2xl transition-transform hover:scale-[1.02]" alt="Ref" />
                  ))}
                </div>
              </div>
              <div className="md:w-[55%] p-6 sm:p-12 flex flex-col h-full overflow-y-auto scrollbar-hide">
                <div className="flex justify-between items-start mb-8 sm:mb-12">
                   <div>
                    <h2 className="text-2xl sm:text-5xl font-black tracking-tight mb-2 leading-none">{selectedInquiry.clientName}</h2>
                    <div className="flex items-center gap-3">
                       <span className="text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-full text-zinc-500">{new Date(selectedInquiry.createdAt).toLocaleDateString()}</span>
                       <span className="text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 bg-purple/10 border border-purple/20 rounded-full text-purple">{selectedInquiry.bodyPart}</span>
                       <button 
                        onClick={() => handleQuickChat(selectedInquiry.clientContact)}
                        className="text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-500 hover:bg-emerald-500/20 transition-all"
                       >
                         <i className="fas fa-external-link-alt mr-1"></i> {selectedInquiry.clientContact}
                       </button>
                    </div>
                   </div>
                   <button onClick={() => setSelectedInquiry(null)} className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-zinc-900 flex items-center justify-center border border-zinc-800 hover:border-zinc-500 transition-all shadow-xl">
                     <i className="fas fa-times text-zinc-500 text-sm"></i>
                   </button>
                </div>

                <div className="space-y-8 flex-1">
                   {/* AI INSIGHTS BLOCK */}
                   <div className={`p-6 sm:p-8 rounded-[2.5rem] border transition-all ${isAnalyzing ? 'bg-zinc-900/50 border-zinc-800 animate-pulse' : 'bg-purple/5 border-purple/20 shadow-[0_10px_40px_rgba(187,134,252,0.05)]'}`}>
                      <div className="flex items-center gap-3 mb-4">
                         <div className="w-8 h-8 bg-purple text-zinc-950 rounded-xl flex items-center justify-center">
                            <i className="fas fa-robot text-xs"></i>
                         </div>
                         <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-purple">AI Insights</h3>
                      </div>
                      
                      {isAnalyzing ? (
                        <p className="text-zinc-600 text-xs font-bold uppercase tracking-widest">Analyzing idea complexity...</p>
                      ) : selectedInquiry.aiInsights ? (
                        <div className="space-y-4">
                           <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-1">
                                 <div className="text-[8px] font-black text-zinc-500 uppercase tracking-widest">Suggested Style</div>
                                 <div className="text-sm font-black text-white">{selectedInquiry.aiInsights.style}</div>
                              </div>
                              <div className="space-y-1">
                                 <div className="text-[8px] font-black text-zinc-500 uppercase tracking-widest">Complexity</div>
                                 <div className="text-sm font-black text-white">{selectedInquiry.aiInsights.complexity}</div>
                              </div>
                           </div>
                           <p className="text-xs text-zinc-400 font-medium leading-relaxed italic border-l-2 border-purple/30 pl-4">
                             "{selectedInquiry.aiInsights.suggestion}"
                           </p>
                        </div>
                      ) : (
                        <p className="text-zinc-600 text-[10px] font-bold uppercase tracking-widest italic">AI not available for this entry</p>
                      )}
                   </div>

                   <div className="bg-zinc-950 p-6 sm:p-10 rounded-[3rem] border border-zinc-900 shadow-inner">
                      <div className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600 mb-4">{t.description}</div>
                      <p className="text-zinc-400 text-base sm:text-lg leading-relaxed font-medium">{selectedInquiry.description}</p>
                   </div>

                   <div className="grid grid-cols-2 gap-4 sm:gap-6">
                      <div className="p-6 sm:p-8 bg-zinc-950 rounded-[2.5rem] border border-zinc-900 shadow-xl">
                        <div className="text-[10px] font-black uppercase tracking-widest text-zinc-600 mb-2">{t.sizeCm}</div>
                        <div className="font-black text-xl sm:text-2xl text-white">{selectedInquiry.sizeCm} <span className="text-[10px] text-zinc-600 tracking-[0.2em]">CM</span></div>
                      </div>
                      <div className="p-6 sm:p-8 bg-zinc-950 rounded-[2.5rem] border border-zinc-900 shadow-xl">
                        <div className="text-[10px] font-black uppercase tracking-widest text-zinc-600 mb-2">{t.budgetRange}</div>
                        <div className="font-black text-xl sm:text-2xl text-white leading-tight">{selectedInquiry.budget}</div>
                      </div>
                   </div>
                </div>
                
                {selectedInquiry.status === InquiryStatus.PENDING && (
                  <div className="mt-12 flex gap-4 sticky bottom-0 bg-surface pt-8 pb-4 border-t border-zinc-900/50">
                    <button 
                      onClick={() => setShowDeclineSheet(true)} 
                      className="flex-1 py-6 bg-zinc-900 border border-zinc-800 rounded-2xl text-red-500 font-black text-[11px] uppercase tracking-[0.2em] hover:bg-red-500/10 transition-all"
                    >
                      {t.decline}
                    </button>
                    <button 
                      onClick={() => setShowApproveSheet(true)} 
                      className="flex-[2] py-6 bg-purple text-zinc-950 rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] shadow-xl shadow-purple/10 hover:invert transition-all flex items-center justify-center gap-3"
                    >
                      {t.approve} <i className="fas fa-check-circle"></i>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {viewState === 'profile' && (
        <div className="max-w-4xl mx-auto space-y-8 sm:space-y-12 animate-fade-in pb-12">
          <div className="flex items-center gap-4 mb-4 sm:mb-8">
            <button onClick={() => setViewState('hub')} className="w-12 h-12 bg-surface rounded-2xl flex items-center justify-center border border-zinc-800">
              <i className="fas fa-arrow-left text-zinc-500"></i>
            </button>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight">{t.editProfile}</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 sm:gap-12">
            <div className="md:col-span-5 space-y-8">
               <div className="relative group max-w-[300px] mx-auto md:max-w-none">
                  <div className="aspect-[4/5] rounded-[3rem] overflow-hidden border-2 border-zinc-800 bg-zinc-950 shadow-2xl relative">
                     <AvatarMedia src={editProfile.avatar} className="w-full h-full" />
                  </div>
                  <button 
                    onClick={() => avatarInputRef.current?.click()}
                    className="absolute bottom-8 right-8 w-14 h-14 bg-purple rounded-2xl flex items-center justify-center text-zinc-950 shadow-2xl z-10 hover:scale-110 transition-transform"
                  >
                    <i className="fas fa-camera text-xl"></i>
                  </button>
                  <input type="file" ref={avatarInputRef} className="hidden" accept="image/*,video/*" onChange={handleAvatarUpload} />
               </div>
               
               <div className="p-8 bg-surface border border-zinc-800 rounded-[3rem] space-y-6 shadow-2xl">
                 <div className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em]">{t.inquiries}</div>
                 <div className="flex items-center justify-between">
                   <span className="font-black text-sm text-zinc-300">{lang === 'ru' ? 'Прием заказов' : 'Accepting Work'}</span>
                   <div onClick={() => setIsAccepting(!isAccepting)} className={`w-14 h-7 rounded-full p-1 cursor-pointer transition-all ${isAccepting ? 'bg-mint' : 'bg-zinc-700'}`}>
                     <div className={`w-5 h-5 bg-white rounded-full transition-all shadow-md ${isAccepting ? 'translate-x-7' : 'translate-x-0'}`}></div>
                   </div>
                 </div>
               </div>
            </div>

            <div className="md:col-span-7 space-y-8">
               <div className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-black text-zinc-600 uppercase mb-3 tracking-widest">{t.nickname}</label>
                    <input 
                      type="text" 
                      className="w-full bg-zinc-950 border border-zinc-900 rounded-2xl p-5 text-xl font-bold focus:border-purple focus:outline-none transition-all shadow-inner"
                      value={editProfile.nickname}
                      onChange={e => setEditProfile({...editProfile, nickname: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-zinc-600 uppercase mb-3 tracking-widest">{t.editBio}</label>
                    <textarea 
                      rows={5}
                      className="w-full bg-zinc-950 border border-zinc-900 rounded-2xl p-5 text-base font-medium focus:border-purple focus:outline-none transition-all leading-relaxed shadow-inner"
                      value={editProfile.bio}
                      onChange={e => setEditProfile({...editProfile, bio: e.target.value})}
                    />
                  </div>
               </div>

               <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <h3 className="text-xl font-black">{t.managePortfolio}</h3>
                    <div className="flex gap-3 w-full sm:w-auto">
                      <button 
                        disabled={isImporting}
                        onClick={handleInstagramImport}
                        className="flex-1 sm:flex-none px-5 py-3.5 bg-zinc-900 border border-zinc-800 text-purple rounded-2xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-zinc-800 shadow-lg"
                      >
                        <i className="fab fa-instagram"></i>
                        {isImporting ? '...' : (lang === 'ru' ? 'Импорт' : 'Import')}
                      </button>
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="flex-1 sm:flex-none px-5 py-3.5 bg-white text-black rounded-2xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:invert transition-all shadow-lg"
                      >
                        <i className="fas fa-plus"></i>
                        {lang === 'ru' ? 'Загрузить' : 'Upload'}
                      </button>
                      <input type="file" ref={fileInputRef} multiple className="hidden" accept="image/*" onChange={handleFileUpload} />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {profile.portfolio.map((img, i) => (
                      <div key={i} className="aspect-square relative group overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 shadow-lg">
                        <img src={img} className="w-full h-full object-cover transition-all duration-500 group-hover:scale-110 group-hover:grayscale-0" alt="Work" />
                        <button 
                          onClick={() => onProfileUpdate({...profile, portfolio: profile.portfolio.filter((_, idx) => idx !== i)})}
                          className="absolute top-2 right-2 w-7 h-7 bg-red-600 rounded-full flex items-center justify-center shadow-2xl opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <i className="fas fa-times text-[10px] text-white"></i>
                        </button>
                      </div>
                    ))}
                  </div>
               </div>

               <button 
                onClick={() => {
                  onProfileUpdate(editProfile);
                  setViewState('hub');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="w-full py-6 bg-purple text-zinc-950 rounded-2xl font-black text-sm uppercase tracking-[0.2em] shadow-2xl shadow-purple/20 hover:scale-[1.01] transition-all"
               >
                 {t.saveChanges}
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MasterDashboard;
