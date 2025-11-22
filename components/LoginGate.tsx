import React, { useState, useEffect } from 'react';
import { LoginState, LoginService } from '../types';

interface LoginGateProps {
  onComplete: () => void;
}

// --- Simulated Browser Window Component ---
const BrowserWindow: React.FC<{ url: string; children: React.ReactNode; onClose: () => void }> = ({ url, children, onClose }) => (
  <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 md:p-6 animate-in fade-in duration-300">
    <div className="w-full h-full bg-white rounded-lg shadow-2xl overflow-hidden flex flex-col relative border border-gray-800 max-w-[1200px] mx-auto max-h-[900px]">
      {/* Browser Toolbar */}
      <div className="bg-[#2c2c2c] border-b border-[#1a1a1a] h-10 flex items-center px-4 gap-4 shrink-0 w-full">
        <div className="flex gap-2 group">
          <button 
            onClick={onClose}
            className="w-3 h-3 rounded-full bg-[#ff5f57] border border-[#e0443e] flex items-center justify-center hover:brightness-90"
          >
            <span className="opacity-0 group-hover:opacity-100 text-[8px] font-bold text-black/60">✕</span>
          </button>
          <div className="w-3 h-3 rounded-full bg-[#febc2e] border border-[#d89e24]"></div>
          <div className="w-3 h-3 rounded-full bg-[#28c840] border border-[#1aab29]"></div>
        </div>
        
        <div className="flex-1 flex justify-center max-w-3xl mx-auto">
          <div className="bg-[#1a1a1a] text-gray-400 rounded px-3 py-1 w-full flex items-center gap-2 text-xs border border-[#333] shadow-inner group focus-within:ring-1 focus-within:ring-blue-500 focus-within:bg-[#000]">
            <svg className="w-3 h-3 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            <span className="flex-1 truncate font-mono select-all cursor-text text-gray-300 group-focus-within:text-white">{url}</span>
            <div className="flex gap-2">
               <svg className="w-3 h-3 hover:text-white cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
            </div>
          </div>
        </div>
        <div className="w-14 flex justify-end gap-3 text-gray-400">
             <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg>
        </div>
      </div>

      {/* Website Content */}
      <div className="flex-1 overflow-y-auto relative scroll-smooth bg-white">
        {children}
      </div>
    </div>
  </div>
);

const LoginGate: React.FC<LoginGateProps> = ({ onComplete }) => {
  const [activeModal, setActiveModal] = useState<LoginService | null>(null);
  
  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [step, setStep] = useState(1); // 1: ID, 2: Password, 3: Consent/Auth, 4: Redirecting
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const handleOpenLogin = (service: LoginService) => {
    setActiveModal(service);
    setEmail('');
    setPassword('');
    setStep(1);
    setError('');
    setShowPassword(false);
    setIsVerifying(false);
  };

  const handleCloseModal = () => {
    if (isVerifying || step >= 3) return; // Lock during verification/consent
    setActiveModal(null);
  };

  const handleConsent = () => {
    setStep(4);
    setTimeout(() => {
      onComplete();
    }, 2500);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!activeModal) return;

    const id = email.trim();
    const pwd = password;
    
    // --- EXTREME VALIDATION REGEX ---
    const emailStrictRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const phoneRegex = /^(\+\d{1,2}\s?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}$/;
    const skypeRegex = /^[a-zA-Z][a-zA-Z0-9._-]{5,31}$/;
    const robloxUserRegex = /^(?![_])(?!.*__)[a-zA-Z0-9_]{3,20}(?<![_])$/;
    const githubUserRegex = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

    // --- GOOGLE LOGIC ---
    if (activeModal === 'google') {
      if (step === 1) {
        if (!id) { setError('Enter an email or phone number'); return; }
        const isEmail = emailStrictRegex.test(id);
        const isPhone = phoneRegex.test(id);
        
        if (!isEmail && !isPhone) { setError('Enter a valid email address or phone number'); return; }
        
        setIsVerifying(true);
        setTimeout(() => { setIsVerifying(false); setStep(2); }, 1500);
        return;
      } else {
        if (!pwd) { setError('Enter a password'); return; }
        if (pwd.length < 8) { setError('Wrong password. Try again or click Forgot password to reset it.'); return; }
      }
    }
    // --- MICROSOFT LOGIC ---
    else if (activeModal === 'microsoft') {
      if (step === 1) {
        if (!id) { setError('Enter a valid email address, phone number, or Skype name.'); return; }
        
        const isEmail = emailStrictRegex.test(id);
        const isPhone = phoneRegex.test(id);
        const isSkype = skypeRegex.test(id);

        if (!isEmail && !isPhone && !isSkype) {
           if (id.includes('@')) setError('Enter a valid email address.');
           else if (/^\d/.test(id)) setError('Enter a valid phone number (e.g. 555-555-5555).');
           else setError('Enter a valid Skype Name, phone number, or email address.');
           return;
        }
        setIsVerifying(true);
        setTimeout(() => { setIsVerifying(false); setStep(2); }, 1500);
        return;
      } else {
        if (!pwd) { setError('Please enter the password for your Microsoft account.'); return; }
        if (pwd.length < 8) { setError('Password is incorrect.'); return; }
      }
    }
    // --- ROBLOX LOGIC ---
    else if (activeModal === 'roblox') {
       if (!id) { setError('Please enter your username.'); return; }
       const isEmail = emailStrictRegex.test(id);
       const isPhone = phoneRegex.test(id);
       const isUser = robloxUserRegex.test(id);
       
       if (!isEmail && !isPhone && !isUser) {
         setError('Username, email, or phone not valid.'); return;
       }
       if (!pwd) { setError('Please enter your password.'); return; }
       if (pwd.length < 8) { setError('Incorrect username or password.'); return; }
    }
    // --- GITHUB LOGIC ---
    else if (activeModal === 'github') {
      if (!id) { setError('Username or email address is required.'); return; }
      if (!githubUserRegex.test(id) && !emailStrictRegex.test(id)) { setError('Username or email is invalid.'); return; }
      if (!pwd) { setError('Password is required.'); return; }
      if (pwd.length < 8) { setError('Incorrect username or password.'); return; }
    }

    // --- TRANSITION TO CONSENT PAGE (Simulated Website) ---
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      setStep(3); // Go to Consent/Authorization page
    }, 1500);
  };

  // URL Generators for fidelity
  const getUrl = () => {
    if (!activeModal) return 'about:blank';
    
    switch(activeModal) {
      case 'google': 
        if (step === 3) return 'https://google.com/authorize';
        return 'https://accounts.google.com/v3/signin/identifier?dsh=S-18394&flowName=GlifWebSignIn&flowEntry=ServiceLogin';
      case 'microsoft': 
        if (step === 3) return 'https://microsoft.com/authorize';
        return 'https://login.live.com/login.srf?wa=wsignin1.0&rpsnv=13&ct=1629900000&rver=7.0.6737.0';
      case 'roblox': 
        if (step === 3) return 'https://roblox.com/authorize';
        return 'https://www.roblox.com/login?returnUrl=%2Fhome';
      case 'github': 
        if (step === 3) return 'https://github.com/authorize';
        return 'https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Foauth%2Fauthorize';
      default: return 'about:blank';
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#050510] p-4 relative overflow-hidden font-sans">
      {/* Background decor */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
         <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-blue-900/10 rounded-full blur-[100px]"></div>
         <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-purple-900/10 rounded-full blur-[100px]"></div>
      </div>

      <div className="z-10 text-center mb-12 space-y-6">
        <div className="w-24 h-24 mx-auto relative animate-float">
          <div className="absolute inset-0 bg-blue-500 blur-xl opacity-50 rounded-full"></div>
          <div className="relative w-full h-full bg-white rounded-full flex items-center justify-center border-4 border-blue-400 shadow-2xl overflow-hidden">
            <div className="w-16 h-10 bg-blue-600 rounded-lg flex justify-center items-center gap-2 border-2 border-black shadow-inner">
               <div className="w-3 h-3 bg-cyan-300 rounded-full shadow-[0_0_5px_cyan]"></div>
               <div className="w-3 h-3 bg-cyan-300 rounded-full shadow-[0_0_5px_cyan]"></div>
            </div>
          </div>
        </div>
        <div>
          <h1 className="text-5xl font-tech text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-white to-purple-400 mb-2 tracking-tight">
            ASTRO QUEST
          </h1>
          <p className="text-blue-300/70 text-sm uppercase tracking-[0.2em]">Multiverse Connection Terminal</p>
        </div>
        <div className="bg-blue-900/20 backdrop-blur-md border border-blue-500/20 rounded-full px-6 py-2 inline-flex items-center gap-2">
           <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse"></span>
           <span className="text-blue-200 text-xs">Waiting for secure link... Connect 1 account to proceed</span>
        </div>
      </div>

      {/* Login Options Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-5xl z-10 px-4">
        
        {/* Google Card */}
        <button 
          onClick={() => handleOpenLogin('google')}
          className="group relative h-64 perspective-1000 focus:outline-none"
        >
          <div className="absolute inset-0 bg-white rounded-2xl transform transition-all duration-500 group-hover:scale-105 shadow-2xl border border-gray-200 group-hover:border-blue-400">
            <div className="h-full flex flex-col items-center justify-center p-6 space-y-6">
              <div className="w-16 h-16 bg-white rounded-full shadow-md flex items-center justify-center p-3 group-hover:rotate-12 transition-transform duration-500">
                 <svg viewBox="0 0 24 24" className="w-full h-full">
                   <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                   <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                   <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                   <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                 </svg>
              </div>
              <div className="text-center">
                <h3 className="text-gray-800 font-bold text-xl mb-1">Google</h3>
                <p className="text-gray-500 text-xs">Serververse Access</p>
              </div>
              <div className="px-4 py-2 bg-blue-50 text-blue-600 text-sm font-medium rounded-full opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-2 group-hover:translate-y-0">
                Connect
              </div>
            </div>
          </div>
        </button>

        {/* Microsoft Card */}
        <button 
          onClick={() => handleOpenLogin('microsoft')}
          className="group relative h-64 perspective-1000 focus:outline-none"
        >
          <div className="absolute inset-0 bg-[#2f2f2f] rounded-2xl transform transition-all duration-500 group-hover:scale-105 shadow-2xl border border-gray-700 group-hover:border-[#00a4ef]">
            <div className="h-full flex flex-col items-center justify-center p-6 space-y-6">
              <div className="w-16 h-16 bg-transparent flex items-center justify-center p-1 group-hover:-rotate-6 transition-transform duration-500">
                 <svg viewBox="0 0 23 23" className="w-full h-full">
                   <path fill="#f35325" d="M1 1h10v10H1z"/>
                   <path fill="#81bc06" d="M12 1h10v10H12z"/>
                   <path fill="#05a6f0" d="M1 12h10v10H1z"/>
                   <path fill="#ffba08" d="M12 12h10v10H12z"/>
                 </svg>
              </div>
              <div className="text-center">
                <h3 className="text-white font-bold text-xl mb-1">Microsoft</h3>
                <p className="text-gray-400 text-xs">Azure Kingdom Access</p>
              </div>
              <div className="px-4 py-2 bg-gray-700 text-white text-sm font-medium rounded-full opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-2 group-hover:translate-y-0">
                Sign In
              </div>
            </div>
          </div>
        </button>

        {/* Roblox Card */}
        <button 
          onClick={() => handleOpenLogin('roblox')}
          className="group relative h-64 perspective-1000 focus:outline-none"
        >
          <div className="absolute inset-0 bg-[#191b1d] rounded-2xl transform transition-all duration-500 group-hover:scale-105 shadow-2xl border border-gray-700 group-hover:border-white">
            <div className="h-full flex flex-col items-center justify-center p-6 space-y-6">
              <div className="w-16 h-16 bg-[#191b1d] rounded-xl border-2 border-gray-600 flex items-center justify-center p-3 group-hover:scale-110 transition-transform duration-500">
                 <svg viewBox="0 0 24 24" className="w-full h-full text-white fill-current">
                   <path d="M5.44 2.165L21.836 6.56 18.56 21.835 2.164 17.44 5.44 2.165zM9.99 10.546l-1.286 4.8 4.8 1.287 1.285-4.8-4.8-1.287z"/>
                 </svg>
              </div>
              <div className="text-center">
                <h3 className="text-white font-bold text-xl mb-1">Roblox</h3>
                <p className="text-gray-400 text-xs">Obby Plains Access</p>
              </div>
              <div className="px-4 py-2 bg-gray-800 text-white text-sm font-medium rounded-full opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-2 group-hover:translate-y-0">
                Log In
              </div>
            </div>
          </div>
        </button>

        {/* GitHub Card */}
        <button 
          onClick={() => handleOpenLogin('github')}
          className="group relative h-64 perspective-1000 focus:outline-none"
        >
          <div className="absolute inset-0 bg-[#0d1117] rounded-2xl transform transition-all duration-500 group-hover:scale-105 shadow-2xl border border-gray-700 group-hover:border-[#238636]">
            <div className="h-full flex flex-col items-center justify-center p-6 space-y-6">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center p-1 group-hover:rotate-[360deg] transition-transform duration-700">
                 <svg viewBox="0 0 98 96" className="w-10 h-10">
                   <path fillRule="evenodd" clipRule="evenodd" d="M48.854 0C21.839 0 0 22 0 49.217c0 21.756 13.993 40.172 33.405 46.69 2.427.49 3.316-1.059 3.316-2.362 0-1.141-.08-5.052-.08-9.127-13.59 2.934-16.42-5.867-16.42-5.867-2.184-5.704-5.42-7.17-5.42-7.17-4.448-3.015.324-3.015.324-3.015 4.934.326 7.523 5.052 7.523 5.052 4.367 7.496 11.404 5.378 14.235 4.074.404-3.178 1.699-5.378 3.074-6.6-10.839-1.141-22.243-5.378-22.243-24.283 0-5.378 1.94-9.778 5.014-13.2-.485-1.222-2.184-6.275.486-13.038 0 0 4.125-1.304 13.426 5.052a46.97 46.97 0 0 1 12.214-1.63c4.125 0 8.33.571 12.213 1.63 9.302-6.356 13.427-5.052 13.427-5.052 2.67 6.763.97 11.816.485 13.038 3.155 3.422 5.015 7.822 5.015 13.2 0 18.905-11.404 23.06-22.324 24.283 1.78 1.548 3.316 4.481 3.316 9.126 0 6.6-.08 11.897-.08 13.526 0 1.304.89 2.853 3.316 2.364 19.412-6.52 33.405-24.935 33.405-46.691C97.707 22 75.788 0 48.854 0z" fill="#24292f"/>
                 </svg>
              </div>
              <div className="text-center">
                <h3 className="text-white font-bold text-xl mb-1">GitHub</h3>
                <p className="text-gray-400 text-xs">Code Repository Access</p>
              </div>
              <div className="px-4 py-2 bg-[#238636] text-white text-sm font-medium rounded-full opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-2 group-hover:translate-y-0">
                Authorize
              </div>
            </div>
          </div>
        </button>
      </div>

      {/* --- MODALS --- */}
      {activeModal && (
        <BrowserWindow url={getUrl()} onClose={handleCloseModal}>
            
            {/* === GOOGLE MODAL === */}
            {activeModal === 'google' && (
                <div className="flex flex-col items-center justify-center min-h-[600px] bg-white font-sans text-gray-800">
                    {step === 4 ? (
                         <div className="flex flex-col items-center gap-4 animate-in fade-in duration-500">
                             <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                             <h2 className="text-xl font-medium">Connecting to Astro Quest...</h2>
                             <p className="text-sm text-gray-500">Redirecting securely</p>
                         </div>
                    ) : step === 3 ? (
                      // --- GOOGLE CONSENT SCREEN (The Actual Website) ---
                      <div className="w-full max-w-[450px] p-8">
                          <div className="flex justify-center items-center gap-6 mb-8">
                             <div className="w-12 h-12 bg-white rounded-full border shadow-sm flex items-center justify-center">
                                <svg viewBox="0 0 24 24" className="w-8 h-8"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                             </div>
                             <div className="text-gray-400 text-xl">⇄</div>
                             <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center shadow-md">
                                <span className="text-xl">🤖</span>
                             </div>
                          </div>
                          <h2 className="text-2xl font-medium text-center mb-2">Sign in to Astro Quest</h2>
                          <p className="text-center text-gray-600 text-sm mb-8">
                             Astro Quest wants access to your Google Account <span className="font-medium text-black">{email}</span>
                          </p>
                          
                          <div className="space-y-4 mb-8 border-t border-b border-gray-200 py-4">
                             <div className="flex gap-3 items-start">
                                <div className="mt-1 text-blue-600">✓</div>
                                <div>
                                   <p className="font-medium text-sm">Associate you with your personal info on Google</p>
                                   <p className="text-xs text-gray-500">See your personal info, including any personal info you've made publicly available.</p>
                                </div>
                             </div>
                             <div className="flex gap-3 items-start">
                                <div className="mt-1 text-blue-600">✓</div>
                                <div>
                                   <p className="font-medium text-sm">View your email address</p>
                                   <p className="text-xs text-gray-500">See your primary Google Account email address.</p>
                                </div>
                             </div>
                          </div>

                          <div className="flex justify-end gap-3">
                             <button className="px-6 py-2 text-blue-600 font-medium hover:bg-blue-50 rounded">Cancel</button>
                             <button onClick={handleConsent} className="px-6 py-2 bg-blue-600 text-white font-medium hover:bg-blue-700 rounded shadow">Allow</button>
                          </div>
                      </div>
                    ) : (
                    // --- GOOGLE LOGIN FORM ---
                    <div className="w-full max-w-[450px] p-10 border border-gray-300 rounded-xl">
                        <div className="flex justify-center mb-4">
                            <svg viewBox="0 0 24 24" className="w-12 h-12">
                                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                            </svg>
                        </div>
                        <h2 className="text-2xl font-medium text-center mb-2">{step === 1 ? 'Sign in' : `Welcome`}</h2>
                        {step === 1 ? (
                            <p className="text-base text-center mb-8 text-gray-600">Use your Google Account</p>
                        ) : (
                            <button 
                              onClick={() => setStep(1)}
                              className="flex items-center justify-center gap-2 w-full mb-8 px-2 py-1 rounded-full border border-gray-200 hover:bg-gray-50 text-sm font-medium"
                            >
                                <div className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center text-xs">A</div>
                                <span className="text-gray-700">{email}</span>
                                <svg className="w-4 h-4 text-gray-500" viewBox="0 0 24 24"><path fill="currentColor" d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"/></svg>
                            </button>
                        )}

                        <form onSubmit={handleLoginSubmit} className="space-y-6">
                            <div className="space-y-1">
                                <div className={`relative border rounded px-3 py-2 focus-within:border-blue-600 focus-within:ring-1 focus-within:ring-blue-600 ${error ? 'border-red-600 focus-within:border-red-600 focus-within:ring-red-600' : 'border-gray-300'}`}>
                                    <label className="block text-xs text-gray-600 absolute -top-2 left-2 bg-white px-1">
                                        {step === 1 ? 'Email or phone' : 'Enter your password'}
                                    </label>
                                    <input 
                                        type={step === 1 ? "text" : (showPassword ? "text" : "password")}
                                        value={step === 1 ? email : password}
                                        onChange={(e) => step === 1 ? setEmail(e.target.value) : setPassword(e.target.value)}
                                        className="w-full outline-none text-base py-1"
                                        autoFocus
                                    />
                                </div>
                                {error && (
                                    <div className="flex items-start gap-2 mt-1">
                                        <svg className="w-4 h-4 text-red-600 mt-0.5" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
                                        <p className="text-xs text-red-600">{error}</p>
                                    </div>
                                )}
                                {step === 2 && (
                                    <div className="flex items-center gap-2 mt-2">
                                        <input type="checkbox" id="showPwd" checked={showPassword} onChange={() => setShowPassword(!showPassword)} className="w-4 h-4" />
                                        <label htmlFor="showPwd" className="text-sm text-gray-600">Show password</label>
                                    </div>
                                )}
                            </div>

                            <div className="flex items-center justify-between pt-4">
                                {step === 1 ? (
                                    <a href="#" className="text-blue-600 font-medium text-sm hover:bg-blue-50 px-2 py-1 rounded">Create account</a>
                                ) : (
                                    <a href="#" className="text-blue-600 font-medium text-sm hover:bg-blue-50 px-2 py-1 rounded">Forgot password?</a>
                                )}
                                <button 
                                    type="submit"
                                    className="bg-[#1a73e8] text-white px-6 py-2 rounded font-medium hover:bg-[#1557b0] transition-colors disabled:opacity-50"
                                    disabled={isVerifying}
                                >
                                    {isVerifying ? '...' : 'Next'}
                                </button>
                            </div>
                        </form>
                    </div>
                    )}
                    <div className="mt-8 flex gap-8 text-xs text-gray-500">
                        <a href="#">Help</a>
                        <a href="#">Privacy</a>
                        <a href="#">Terms</a>
                    </div>
                </div>
            )}

            {/* === MICROSOFT MODAL === */}
            {activeModal === 'microsoft' && (
                 <div className="flex items-center justify-center min-h-[600px] font-[Segoe UI,sans-serif]" style={{background: 'radial-gradient(circle at 50% 50%, #f2f2f2 0%, #e6e6e6 100%)'}}>
                    {step === 4 ? (
                         <div className="flex flex-col items-center gap-4 animate-in fade-in duration-500">
                             <div className="relative w-12 h-12">
                                <div className="absolute w-2 h-2 bg-[#f35325] top-0 left-0 animate-ping"></div>
                                <div className="absolute w-2 h-2 bg-[#81bc06] top-0 right-0 animate-ping delay-75"></div>
                                <div className="absolute w-2 h-2 bg-[#05a6f0] bottom-0 left-0 animate-ping delay-150"></div>
                                <div className="absolute w-2 h-2 bg-[#ffba08] bottom-0 right-0 animate-ping delay-300"></div>
                             </div>
                             <h2 className="text-xl text-gray-700 font-light mt-4">Trying to sign you in...</h2>
                         </div>
                    ) : step === 3 ? (
                      // --- MICROSOFT CONSENT SCREEN ---
                      <div className="bg-white p-10 shadow-lg max-w-[440px] w-full">
                          <div className="mb-6">
                            <svg width="108" height="24" viewBox="0 0 108 24">
                               <path fill="#737373" d="M10.6 2.5v9h-9v-9h9zm2.4-2.5h-13v13h13v-13zm-2.4 15v9h-9v-9h9zm2.4-2.5h-13v13h13v-13zm13.5-12.5v9h-9v-9h9zm2.5-2.5h-13v13h13v-13zm-2.5 15v9h-9v-9h9zm2.5-2.5h-13v13h13v-13z"/>
                               <text x="30" y="18" fontFamily="Segoe UI" fontSize="18" fill="#737373" fontWeight="600">Microsoft</text>
                            </svg>
                          </div>
                          <h2 className="text-2xl font-semibold mb-2">Let this app access your info?</h2>
                          <div className="flex items-center gap-3 mb-6">
                             <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white">🤖</div>
                             <span className="text-sm font-medium text-gray-600">Astro Quest</span>
                          </div>
                          <p className="text-sm text-gray-600 mb-6">
                             This app needs you to authorize permissions to access your resources:
                          </p>
                          <ul className="text-sm text-gray-600 space-y-3 mb-8">
                             <li className="flex gap-2">
                                <span className="text-green-600">✓</span> View your basic profile
                             </li>
                             <li className="flex gap-2">
                                <span className="text-green-600">✓</span> Maintain access to data you have given it access to
                             </li>
                          </ul>
                          <div className="flex justify-between items-center">
                             <button className="text-sm text-gray-600 hover:underline">Cancel</button>
                             <div className="space-x-2">
                                <button className="px-8 py-1.5 border border-gray-400 bg-gray-100 hover:bg-gray-200 font-medium text-sm min-w-[80px]">No</button>
                                <button onClick={handleConsent} className="px-8 py-1.5 bg-[#0067b8] text-white hover:bg-[#005da6] font-medium text-sm min-w-[80px]">Yes</button>
                             </div>
                          </div>
                      </div>
                    ) : (
                    // --- MICROSOFT LOGIN FORM ---
                    <div className="bg-white p-10 shadow-lg max-w-[440px] w-full">
                        <div className="mb-4">
                            <svg width="108" height="24" viewBox="0 0 108 24">
                               <path fill="#737373" d="M10.6 2.5v9h-9v-9h9zm2.4-2.5h-13v13h13v-13zm-2.4 15v9h-9v-9h9zm2.4-2.5h-13v13h13v-13zm13.5-12.5v9h-9v-9h9zm2.5-2.5h-13v13h13v-13zm-2.5 15v9h-9v-9h9zm2.5-2.5h-13v13h13v-13z"/>
                               <text x="30" y="18" fontFamily="Segoe UI" fontSize="18" fill="#737373" fontWeight="600">Microsoft</text>
                            </svg>
                        </div>

                        {step === 2 && (
                             <div className="mb-4 flex items-center gap-2">
                                <button onClick={() => setStep(1)} className="text-gray-600 hover:bg-gray-100 p-1 rounded-full"><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M16 7H3.8l5.6-5.6L8 0 0 8l8 8 1.4-1.4L3.8 9H16V7z" fill="currentColor"/></svg></button>
                                <span className="text-gray-700">{email}</span>
                             </div>
                        )}

                        <h2 className="text-2xl font-semibold text-[#1b1b1b] mb-2">
                            {step === 1 ? 'Sign in' : 'Enter password'}
                        </h2>

                        {error && <div className="text-[#e81123] text-sm mb-4">{error}</div>}

                        <form onSubmit={handleLoginSubmit}>
                            {step === 1 ? (
                                <div className="mb-4">
                                    <input 
                                        type="text"
                                        placeholder="Email, phone, or Skype"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className={`w-full border-b border-gray-600 py-2 focus:border-[#0067b8] focus:outline-none placeholder-gray-600 ${error ? 'border-[#e81123]' : ''}`}
                                    />
                                    <div className="mt-4 text-sm">
                                        <span className="text-gray-600">No account? </span>
                                        <a href="#" className="text-[#0067b8] hover:underline">Create one!</a>
                                    </div>
                                </div>
                            ) : (
                                <div className="mb-4">
                                    <input 
                                        type="password"
                                        placeholder="Password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className={`w-full border-b border-gray-600 py-2 focus:border-[#0067b8] focus:outline-none placeholder-gray-600 ${error ? 'border-[#e81123]' : ''}`}
                                        autoFocus
                                    />
                                    <div className="mt-2 text-sm">
                                        <a href="#" className="text-[#0067b8] hover:underline">Forgot password?</a>
                                    </div>
                                </div>
                            )}

                            <div className="flex justify-end mt-8">
                                <button 
                                    type="submit"
                                    className="bg-[#0067b8] text-white px-8 py-2 min-w-[108px] font-semibold hover:bg-[#005da6] transition-colors disabled:opacity-50"
                                    disabled={isVerifying}
                                >
                                    {isVerifying ? '...' : (step === 1 ? 'Next' : 'Sign in')}
                                </button>
                            </div>
                        </form>
                    </div>
                    )}
                 </div>
            )}

             {/* === ROBLOX MODAL === */}
             {activeModal === 'roblox' && (
                 <div className="flex flex-col items-center min-h-full bg-[#191b1d] text-white font-sans pt-10">
                     {step === 4 ? (
                         <div className="flex flex-col items-center justify-center h-[400px] gap-6 animate-in fade-in duration-500">
                             <div className="w-16 h-16 border-t-4 border-white border-solid rounded-full animate-spin"></div>
                             <h2 className="text-xl font-bold text-white">Loading Experience...</h2>
                         </div>
                     ) : step === 3 ? (
                        // --- ROBLOX VERIFICATION (The Actual Website) ---
                        <div className="w-full max-w-[400px] p-6 bg-[#232527] rounded-lg border border-[#393b3d] text-center">
                             <h2 className="text-2xl font-bold mb-4">2-Step Verification</h2>
                             <p className="text-gray-300 text-sm mb-6">
                                This device is not recognized. To secure your account, please confirm you trust this browser.
                             </p>
                             <div className="bg-[#393b3d] p-4 rounded mb-6 flex items-center gap-4">
                                <div className="text-4xl">🛡️</div>
                                <div className="text-left">
                                   <p className="font-bold text-sm">Safe Login</p>
                                   <p className="text-xs text-gray-400">Location: Astro Serververse</p>
                                </div>
                             </div>
                             <button 
                                 onClick={handleConsent}
                                 className="w-full bg-white text-black font-bold py-3 rounded-lg hover:bg-gray-200 transition-colors"
                             >
                                 Trust This Device
                             </button>
                             <button className="mt-4 text-gray-400 text-sm hover:underline">Return to Login</button>
                        </div>
                     ) : (
                     // --- ROBLOX LOGIN FORM ---
                     <div className="w-full max-w-[380px] p-6 bg-[#232527] rounded-lg border border-[#393b3d]">
                         <h2 className="text-3xl font-bold mb-8 text-center">Login to Roblox</h2>
                         
                         <form onSubmit={handleLoginSubmit} className="space-y-4">
                             <div>
                                 <input 
                                     type="text"
                                     placeholder="Username/Email/Phone"
                                     value={email}
                                     onChange={(e) => setEmail(e.target.value)}
                                     className={`w-full bg-[#191b1d] border-2 ${error && !email ? 'border-red-500' : 'border-gray-600'} rounded-lg p-3 text-white placeholder-gray-500 focus:border-white focus:outline-none transition-colors`}
                                 />
                                 {error && !email && <p className="text-red-500 text-xs mt-1">This field is required</p>}
                             </div>
                             
                             <div>
                                 <input 
                                     type="password"
                                     placeholder="Password"
                                     value={password}
                                     onChange={(e) => setPassword(e.target.value)}
                                     className={`w-full bg-[#191b1d] border-2 ${error && !password ? 'border-red-500' : 'border-gray-600'} rounded-lg p-3 text-white placeholder-gray-500 focus:border-white focus:outline-none transition-colors`}
                                 />
                                 {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
                             </div>

                             <button 
                                 type="submit"
                                 className="w-full bg-white text-black font-bold py-3 rounded-lg hover:bg-gray-200 transition-colors mt-4"
                             >
                                 Log In
                             </button>
                         </form>

                         <div className="mt-6 text-center text-sm text-gray-400">
                             <a href="#" className="hover:underline">Forgot Password or Username?</a>
                         </div>
                         <div className="mt-8 text-center">
                             <p className="text-gray-400 text-sm mb-2">Don't have an account?</p>
                             <button className="w-full border border-white text-white font-bold py-2 rounded-lg hover:bg-white/10 transition-colors">
                                 Sign Up
                             </button>
                         </div>
                     </div>
                     )}
                 </div>
            )}

             {/* === GITHUB MODAL === */}
             {activeModal === 'github' && (
                 <div className="flex flex-col items-center min-h-full bg-[#0d1117] text-white font-sans py-10">
                     {step === 4 ? (
                         <div className="flex flex-col items-center justify-center h-[300px] gap-6 animate-in fade-in duration-500">
                             <svg viewBox="0 0 98 96" className="w-16 h-16 text-white animate-pulse">
                                <path fillRule="evenodd" clipRule="evenodd" d="M48.854 0C21.839 0 0 22 0 49.217c0 21.756 13.993 40.172 33.405 46.69 2.427.49 3.316-1.059 3.316-2.362 0-1.141-.08-5.052-.08-9.127-13.59 2.934-16.42-5.867-16.42-5.867-2.184-5.704-5.42-7.17-5.42-7.17-4.448-3.015.324-3.015.324-3.015 4.934.326 7.523 5.052 7.523 5.052 4.367 7.496 11.404 5.378 14.235 4.074.404-3.178 1.699-5.378 3.074-6.6-10.839-1.141-22.243-5.378-22.243-24.283 0-5.378 1.94-9.778 5.014-13.2-.485-1.222-2.184-6.275.486-13.038 0 0 4.125-1.304 13.426 5.052a46.97 46.97 0 0 1 12.214-1.63c4.125 0 8.33.571 12.213 1.63 9.302-6.356 13.427-5.052 13.427-5.052 2.67 6.763.97 11.816.485 13.038 3.155 3.422 5.015 7.822 5.015 13.2 0 18.905-11.404 23.06-22.324 24.283 1.78 1.548 3.316 4.481 3.316 9.126 0 6.6-.08 11.897-.08 13.526 0 1.304.89 2.853 3.316 2.364 19.412-6.52 33.405-24.935 33.405-46.691C97.707 22 75.788 0 48.854 0z" fill="currentColor"/>
                             </svg>
                             <h2 className="text-xl font-semibold text-white">Redirecting...</h2>
                             <div className="w-48 h-1 bg-gray-700 rounded-full overflow-hidden">
                                 <div className="h-full bg-[#238636] animate-[progress_1s_ease-in-out_infinite]"></div>
                             </div>
                         </div>
                     ) : step === 3 ? (
                        // --- GITHUB CONSENT SCREEN (The Actual Website) ---
                        <div className="w-full max-w-[400px] bg-[#0d1117] rounded-md border border-[#30363d] p-6 text-center">
                             <div className="flex justify-center items-center gap-4 mb-6">
                                <svg viewBox="0 0 98 96" className="w-10 h-10 fill-white"><path fillRule="evenodd" clipRule="evenodd" d="M48.854 0C21.839 0 0 22 0 49.217c0 21.756 13.993 40.172 33.405 46.69 2.427.49 3.316-1.059 3.316-2.362 0-1.141-.08-5.052-.08-9.127-13.59 2.934-16.42-5.867-16.42-5.867-2.184-5.704-5.42-7.17-5.42-7.17-4.448-3.015.324-3.015.324-3.015 4.934.326 7.523 5.052 7.523 5.052 4.367 7.496 11.404 5.378 14.235 4.074.404-3.178 1.699-5.378 3.074-6.6-10.839-1.141-22.243-5.378-22.243-24.283 0-5.378 1.94-9.778 5.014-13.2-.485-1.222-2.184-6.275.486-13.038 0 0 4.125-1.304 13.426 5.052a46.97 46.97 0 0 1 12.214-1.63c4.125 0 8.33.571 12.213 1.63 9.302-6.356 13.427-5.052 13.427-5.052 2.67 6.763.97 11.816.485 13.038 3.155 3.422 5.015 7.822 5.015 13.2 0 18.905-11.404 23.06-22.324 24.283 1.78 1.548 3.316 4.481 3.316 9.126 0 6.6-.08 11.897-.08 13.526 0 1.304.89 2.853 3.316 2.364 19.412-6.52 33.405-24.935 33.405-46.691C97.707 22 75.788 0 48.854 0z"/></svg>
                                <span className="text-gray-500">✕</span>
                                <div className="w-10 h-10 bg-blue-600 rounded-md flex items-center justify-center text-white font-bold">A</div>
                             </div>
                             <h3 className="text-lg font-bold mb-2">Authorize Astro Quest</h3>
                             <p className="text-gray-400 text-sm mb-6">
                                <strong className="text-white">Astro Quest</strong> by <span className="text-[#58a6ff]">gemini-labs</span><br/>
                                wants to access your <span className="text-white">{email}</span> account.
                             </p>
                             <div className="border border-[#30363d] rounded bg-[#161b22] text-left p-3 mb-6">
                                <div className="flex gap-3 mb-2">
                                    <svg className="w-5 h-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                    <div>
                                        <p className="text-sm font-bold">Public data only</p>
                                        <p className="text-xs text-gray-500">Limited access to public repositories.</p>
                                    </div>
                                </div>
                             </div>
                             <div className="flex justify-between gap-2">
                                <button className="w-full py-1.5 border border-[rgba(240,246,252,0.1)] rounded text-[#ff7b72] hover:bg-[rgba(255,123,114,0.1)] text-sm font-medium">Cancel</button>
                                <button onClick={handleConsent} className="w-full py-1.5 bg-[#238636] text-white rounded hover:bg-[#2ea043] border border-[rgba(240,246,252,0.1)] text-sm font-medium">Authorize</button>
                             </div>
                        </div>
                     ) : (
                     // --- GITHUB LOGIN FORM ---
                     <div className="w-full max-w-[310px] p-0">
                         <div className="flex justify-center mb-6">
                            <svg viewBox="0 0 98 96" className="w-12 h-12 text-white fill-current">
                               <path fillRule="evenodd" clipRule="evenodd" d="M48.854 0C21.839 0 0 22 0 49.217c0 21.756 13.993 40.172 33.405 46.69 2.427.49 3.316-1.059 3.316-2.362 0-1.141-.08-5.052-.08-9.127-13.59 2.934-16.42-5.867-16.42-5.867-2.184-5.704-5.42-7.17-5.42-7.17-4.448-3.015.324-3.015.324-3.015 4.934.326 7.523 5.052 7.523 5.052 4.367 7.496 11.404 5.378 14.235 4.074.404-3.178 1.699-5.378 3.074-6.6-10.839-1.141-22.243-5.378-22.243-24.283 0-5.378 1.94-9.778 5.014-13.2-.485-1.222-2.184-6.275.486-13.038 0 0 4.125-1.304 13.426 5.052a46.97 46.97 0 0 1 12.214-1.63c4.125 0 8.33.571 12.213 1.63 9.302-6.356 13.427-5.052 13.427-5.052 2.67 6.763.97 11.816.485 13.038 3.155 3.422 5.015 7.822 5.015 13.2 0 18.905-11.404 23.06-22.324 24.283 1.78 1.548 3.316 4.481 3.316 9.126 0 6.6-.08 11.897-.08 13.526 0 1.304.89 2.853 3.316 2.364 19.412-6.52 33.405-24.935 33.405-46.691C97.707 22 75.788 0 48.854 0z"/>
                            </svg>
                         </div>
                         <h2 className="text-2xl font-light text-white mb-4 text-center">Sign in to GitHub</h2>

                         <div className="bg-[#161b22] p-4 rounded-lg border border-[#30363d]">
                             <form onSubmit={handleLoginSubmit} className="space-y-4">
                                 <div className="space-y-1">
                                     <label className="block text-sm text-white">Username or email address</label>
                                     <input 
                                         type="text"
                                         value={email}
                                         onChange={(e) => setEmail(e.target.value)}
                                         className="w-full bg-[#0d1117] border border-[#30363d] rounded-md px-3 py-1.5 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-sm"
                                     />
                                 </div>
                                 
                                 <div className="space-y-1">
                                     <div className="flex justify-between">
                                        <label className="block text-sm text-white">Password</label>
                                        <a href="#" className="text-xs text-[#58a6ff] hover:underline">Forgot password?</a>
                                     </div>
                                     <input 
                                         type="password"
                                         value={password}
                                         onChange={(e) => setPassword(e.target.value)}
                                         className="w-full bg-[#0d1117] border border-[#30363d] rounded-md px-3 py-1.5 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-sm"
                                     />
                                 </div>

                                 {error && (
                                     <div className="bg-[rgba(248,81,73,0.1)] border border-[rgba(248,81,73,0.4)] rounded px-3 py-2 flex items-start gap-2">
                                         <span className="text-[#ff7b72] font-bold mt-0.5">✕</span>
                                         <p className="text-sm text-white">{error}</p>
                                     </div>
                                 )}

                                 <button 
                                     type="submit" 
                                     className="w-full bg-[#238636] text-white font-bold py-1.5 rounded-md hover:bg-[#2ea043] transition-colors text-sm mt-2"
                                 >
                                     Sign in
                                 </button>
                             </form>
                         </div>

                         <div className="mt-4 p-4 border border-[#30363d] rounded-lg text-center w-full">
                             <p className="text-sm text-gray-300">New to GitHub? <a href="#" className="text-[#58a6ff] hover:underline">Create an account</a>.</p>
                         </div>
                     </div>
                     )}
                 </div>
            )}

        </BrowserWindow>
      )}
    </div>
  );
};

export default LoginGate;