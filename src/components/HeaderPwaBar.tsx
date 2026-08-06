import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { MOCK_USERS } from '../data/mockData';
import { Shield, Smartphone, HardDrive, Wifi, WifiOff, Download, UserCheck } from 'lucide-react';

interface HeaderPwaBarProps {
  currentUser: UserProfile;
  onSelectUser: (user: UserProfile) => void;
  totalStorageSavedMb: number;
}

export const HeaderPwaBar: React.FC<HeaderPwaBarProps> = ({
  currentUser,
  onSelectUser,
  totalStorageSavedMb
}) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isInstalledPwa, setIsInstalledPwa] = useState(false);
  const [showPwaInstallBanner, setShowPwaInstallBanner] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Check if running in standalone PWA mode
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalledPwa(true);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleInstallClick = () => {
    alert("GreenSkn PWA: To install on your mobile device, tap 'Share' or 'Browser Options' and select 'Add to Home Screen'.");
  };

  return (
    <header id="header_pwa_bar" className="bg-white/90 backdrop-blur-md border-b border-[#E1E5DC] text-[#2D342E] sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo & PWA Tag */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-[#4A5D4E] flex items-center justify-center shadow-xs border border-[#8FA88B]/30">
            <span className="text-xl font-black text-white tracking-tighter">GS</span>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-base font-bold text-[#2D342E] tracking-tight">GreenSkn <span className="text-[#8FA88B] font-normal">SmartCapture</span></h1>
              <span className="bg-[#F2F4EF] text-[#4A5D4E] text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-[#E1E5DC] uppercase tracking-wide">
                PWA v1.0
              </span>
            </div>
            <p className="text-xs text-[#6B756D] hidden sm:block">Smart Image Capture &amp; Upload Engine</p>
          </div>
        </div>

        {/* Center Indicators: PWA Status & Storage KPI */}
        <div className="hidden md:flex items-center space-x-4 text-xs font-medium">
          {/* Online/Offline Status */}
          <div id="pwa_online_status_badge" className={`flex items-center space-x-1.5 px-3 py-1 rounded-full border ${
            isOnline 
              ? 'bg-[#F2F4EF] border-[#E1E5DC] text-[#4A5D4E]' 
              : 'bg-amber-50 border-amber-200 text-amber-800'
          }`}>
            {isOnline ? <Wifi className="w-3.5 h-3.5 text-[#4A5D4E] animate-pulse" /> : <WifiOff className="w-3.5 h-3.5 text-amber-600" />}
            <span className="font-semibold">{isOnline ? 'PWA Sync Active' : 'Offline Queue Ready'}</span>
          </div>

          {/* Storage Savings Metric Badge */}
          <div id="pwa_storage_metric_badge" className="flex items-center space-x-1.5 px-3.5 py-1 rounded-full bg-[#F2F4EF] border border-[#E1E5DC] text-[#2D342E]">
            <HardDrive className="w-3.5 h-3.5 text-[#4A5D4E]" />
            <span>Drive Saved: <strong className="text-[#4A5D4E] font-bold">{totalStorageSavedMb.toFixed(1)} MB</strong> (~90%)</span>
          </div>
        </div>

        {/* Right Actions: Persona Switcher & Install App */}
        <div className="flex items-center space-x-3">
          
          {/* PWA Install Button */}
          {!isInstalledPwa && (
            <button
              id="pwa_install_btn"
              onClick={handleInstallClick}
              className="hidden sm:flex items-center space-x-1.5 text-xs font-semibold bg-[#4A5D4E] hover:bg-[#3d4d40] text-white px-3.5 py-1.5 rounded-xl transition-all shadow-xs"
              title="Install GreenSkn PWA on home screen"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Install PWA</span>
            </button>
          )}

          {/* Persona Switcher Dropdown */}
          <div className="relative">
            <button
              id="persona_dropdown_trigger"
              onClick={() => setShowUserDropdown(!showUserDropdown)}
              className="flex items-center space-x-2 bg-[#F2F4EF] hover:bg-[#E1E5DC]/60 px-2.5 py-1.5 rounded-xl border border-[#E1E5DC] text-left transition-all"
            >
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-7 h-7 rounded-full object-cover border-2 border-white shadow-xs"
              />
              <div className="hidden lg:block text-xs">
                <p className="font-semibold text-[#2D342E] leading-tight">{currentUser.name}</p>
                <p className="text-[10px] text-[#8FA88B] capitalize font-mono font-bold">
                  {currentUser.role.replace('_', ' ')}
                </p>
              </div>
            </button>

            {/* Dropdown Menu */}
            {showUserDropdown && (
              <div
                id="persona_dropdown_menu"
                className="absolute right-0 mt-2 w-64 bg-white border border-[#E1E5DC] rounded-2xl shadow-xl py-2 z-50 divide-y divide-[#E1E5DC]"
              >
                <div className="px-4 py-2.5">
                  <p className="text-[10px] text-[#8FA88B] uppercase font-bold tracking-wider">Switch Persona</p>
                </div>
                <div className="py-1">
                  {MOCK_USERS.map((usr) => (
                    <button
                      key={usr.id}
                      id={`select_persona_${usr.id}`}
                      onClick={() => {
                        onSelectUser(usr);
                        setShowUserDropdown(false);
                      }}
                      className={`w-full text-left px-4 py-2 flex items-center space-x-3 hover:bg-[#F2F4EF] transition-colors ${
                        usr.id === currentUser.id ? 'bg-[#F2F4EF] border-l-4 border-[#4A5D4E]' : ''
                      }`}
                    >
                      <img src={usr.avatar} alt={usr.name} className="w-8 h-8 rounded-full object-cover border border-[#E1E5DC]" />
                      <div>
                        <p className="text-xs font-semibold text-[#2D342E]">{usr.name}</p>
                        <p className="text-[10px] text-[#6B756D] capitalize">{usr.role.replace('_', ' ')}</p>
                      </div>
                      {usr.id === currentUser.id && (
                        <UserCheck className="w-4 h-4 text-[#4A5D4E] ml-auto" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>

      </div>
    </header>
  );
};
