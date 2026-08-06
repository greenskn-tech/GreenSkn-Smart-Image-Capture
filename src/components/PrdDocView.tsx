import React, { useState } from 'react';
import { FileText, Download, Copy, Check, ExternalLink, ShieldCheck, Zap, HardDrive } from 'lucide-react';

interface PrdDocViewProps {
  markdownContent: string;
}

export const PrdDocView: React.FC<PrdDocViewProps> = ({ markdownContent }) => {
  const [copied, setCopied] = useState(false);

  const handleCopyMarkdown = () => {
    navigator.clipboard.writeText(markdownContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadMarkdown = () => {
    const blob = new Blob([markdownContent], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'GreenSkn_Smart_Image_Capture_SDD_PRD.md');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div id="prd_doc_view_container" className="space-y-6 pb-20 md:pb-8">
      
      {/* Top Header */}
      <div className="bg-white border border-[#E1E5DC] rounded-3xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#4A5D4E] bg-[#F2F4EF] px-3 py-1 rounded-full border border-[#E1E5DC]">
            System Architecture &amp; SDD / PRD
          </span>
          <h2 className="text-xl font-bold text-[#2D342E] mt-2 flex items-center space-x-2">
            <FileText className="w-5 h-5 text-[#4A5D4E]" />
            <span>GreenSkn Solution Design Document</span>
          </h2>
          <p className="text-xs text-[#6B756D] mt-1 leading-relaxed">
            Complete technical specification, ROI calculations, workflow diagrams, and functional requirements.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2 shrink-0">
          <button
            id="copy_prd_md_btn"
            onClick={handleCopyMarkdown}
            className="flex items-center space-x-1.5 bg-[#F2F4EF] hover:bg-[#E1E5DC] text-[#4A5D4E] font-semibold text-xs px-4 py-2.5 rounded-xl border border-[#E1E5DC] transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-[#4A5D4E]" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied Markdown' : 'Copy MD'}</span>
          </button>

          <button
            id="download_prd_md_btn"
            onClick={handleDownloadMarkdown}
            className="flex items-center space-x-1.5 bg-[#4A5D4E] hover:bg-[#3d4d40] text-white font-bold text-xs px-4.5 py-2.5 rounded-xl shadow-xs transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Download className="w-4 h-4" />
            <span>Download .MD File</span>
          </button>
        </div>
      </div>

      {/* High-Level Spec Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E1E5DC] rounded-2xl p-4.5 flex items-center space-x-3.5 shadow-xs">
          <div className="p-2.5 rounded-xl bg-[#F2F4EF] text-[#4A5D4E]">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-[#6B756D] uppercase font-bold">Image Quality Spec</p>
            <p className="text-sm font-bold text-[#2D342E] font-mono">1600 × 1200 px (4:3)</p>
            <p className="text-[10px] text-[#4A5D4E] font-semibold">JPEG 80–85% • 400–700 KB</p>
          </div>
        </div>

        <div className="bg-white border border-[#E1E5DC] rounded-2xl p-4.5 flex items-center space-x-3.5 shadow-xs">
          <div className="p-2.5 rounded-xl bg-[#F2F4EF] text-[#4A5D4E]">
            <HardDrive className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-[#6B756D] uppercase font-bold">Storage &amp; Speed Savings</p>
            <p className="text-sm font-bold text-[#4A5D4E] font-mono">~90% Storage Reduction</p>
            <p className="text-[10px] text-[#6B756D]">Upload ≤12s (80% time saved)</p>
          </div>
        </div>

        <div className="bg-white border border-[#E1E5DC] rounded-2xl p-4.5 flex items-center space-x-3.5 shadow-xs">
          <div className="p-2.5 rounded-xl bg-[#F2F4EF] text-[#4A5D4E]">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-[#6B756D] uppercase font-bold">Standard Filename Format</p>
            <p className="text-xs font-bold text-[#2D342E] font-mono truncate">Fruit_Trial_Form_YYYYMMDD_001.jpg</p>
            <p className="text-[10px] text-[#4A5D4E] font-semibold">0% manual renaming</p>
          </div>
        </div>
      </div>

      {/* Formatted Markdown Content Viewer */}
      <div className="bg-white border border-[#E1E5DC] rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-[#E1E5DC] pb-3">
          <span className="text-xs font-mono font-bold text-[#6B756D]">
            /GREEN_SKN_SDD_PRD.md
          </span>
          <span className="text-xs font-bold text-[#4A5D4E] bg-[#F2F4EF] px-3 py-0.5 rounded-full border border-[#E1E5DC]">
            Version 1.0 (Stakeholder Draft)
          </span>
        </div>

        <pre className="bg-[#F9FAF7] p-5 rounded-2xl border border-[#E1E5DC] font-mono text-xs text-[#2D342E] leading-relaxed overflow-x-auto whitespace-pre-wrap max-h-[600px] overflow-y-auto">
          {markdownContent}
        </pre>
      </div>

    </div>
  );
};
