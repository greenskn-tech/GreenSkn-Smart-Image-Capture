import React from 'react';
import { Camera, FolderGit2, Images, Sparkles, FileText, ClipboardList } from 'lucide-react';

export type ActiveTab = 
  | 'smart_camera' 
  | 'drive_explorer' 
  | 'prd_docs' 
  | 'audit_logs';

interface SidebarNavProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  pendingCount?: number;
}

export const SidebarNav: React.FC<SidebarNavProps> = ({
  activeTab,
  onTabChange,
  pendingCount = 0
}) => {
  const navItems = [
    { id: 'smart_camera', label: 'Smart Camera', icon: Camera, highlight: true },
    { id: 'drive_explorer', label: 'Google Drive', icon: FolderGit2 },
    { id: 'prd_docs', label: 'PRD / SDD Specs', icon: FileText },
    { id: 'audit_logs', label: 'Audit Trail', icon: ClipboardList }
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <aside id="desktop_sidebar_nav" className="hidden md:flex flex-col w-64 bg-white border-r border-[#E1E5DC] shrink-0 p-4 min-h-[calc(100vh-4rem)]">
        <div className="space-y-1.5">
          <p className="px-3 text-[10px] font-bold text-[#8FA88B] uppercase tracking-widest mb-3">
            Navigation Menu
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav_item_${item.id}`}
                onClick={() => onTabChange(item.id as ActiveTab)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all ${
                  isActive
                    ? 'bg-[#4A5D4E] text-white shadow-xs font-semibold'
                    : item.highlight
                    ? 'bg-[#F2F4EF] border border-[#E1E5DC] text-[#4A5D4E] font-semibold hover:bg-[#E1E5DC]/60'
                    : 'text-[#2D342E] hover:bg-[#F2F4EF] hover:text-[#4A5D4E]'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : item.highlight ? 'text-[#4A5D4E]' : 'text-[#8FA88B]'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="bg-[#4A5D4E] text-white font-bold text-[10px] px-2 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom PWA Info Widget */}
        <div className="mt-auto pt-6 border-t border-[#E1E5DC]">
          <div className="bg-[#F2F4EF] rounded-2xl p-3.5 border border-[#E1E5DC] text-xs">
            <p className="font-bold text-[#2D342E] mb-1">Image Standard Active</p>
            <p className="text-[11px] text-[#6B756D] leading-relaxed">
              Res: <strong className="text-[#4A5D4E]">1600 × 1200 px</strong><br />
              Format: <strong>JPEG (85% Q)</strong><br />
              Est Size: <strong>400–700 KB</strong>
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Tab Navigation */}
      <nav id="mobile_bottom_nav" className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-[#E1E5DC] z-40 px-2 py-1.5 flex items-center justify-around">
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`mobile_nav_${item.id}`}
              onClick={() => onTabChange(item.id as ActiveTab)}
              className={`flex flex-col items-center justify-center p-1.5 rounded-xl text-[10px] font-medium transition-all ${
                isActive
                  ? 'text-[#4A5D4E] font-bold'
                  : item.highlight
                  ? 'text-[#4A5D4E] font-semibold'
                  : 'text-[#6B756D] hover:text-[#2D342E]'
              }`}
            >
              <div className={`p-1.5 rounded-lg ${isActive ? 'bg-[#F2F4EF]' : ''}`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className="truncate max-w-[64px]">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
