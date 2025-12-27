
import React from 'react';
import { translations, Language } from '../translations';

interface LoginScreenProps {
  lang: Language;
  onLogin: () => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ lang, onLogin }) => {
  const t = translations[lang];

  return (
    <div className="max-w-md mx-auto py-20 animate-fade-in">
      <div className="bg-surface border border-zinc-800 rounded-[2.5rem] p-10 text-center space-y-8 shadow-2xl">
        <div className="w-20 h-20 bg-gradient-to-tr from-purple via-pink-500 to-orange-400 rounded-3xl flex items-center justify-center mx-auto shadow-lg rotate-3">
          <i className="fab fa-instagram text-white text-4xl"></i>
        </div>
        <div>
          <h2 className="text-3xl font-black mb-2 tracking-tight">{t.artistLogin}</h2>
          <p className="text-zinc-500 text-sm font-medium">{t.loginSubtitle}</p>
        </div>
        
        <button 
          onClick={onLogin}
          className="w-full py-5 bg-gradient-to-r from-purple via-pink-600 to-orange-500 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-purple/20 hover:scale-[1.02] transition-all flex items-center justify-center gap-3"
        >
          <i className="fab fa-instagram text-lg"></i>
          {t.loginWithInstagram}
        </button>

        <div className="pt-6 flex justify-center gap-4 grayscale opacity-50">
           <i className="fab fa-apple text-xl"></i>
           <i className="fab fa-google text-xl"></i>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
