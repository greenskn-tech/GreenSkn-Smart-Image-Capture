import React from 'react';
import { OptimizationResult } from '../services/imageOptimization';
import { CheckCircle2, RefreshCw, FolderGit2, ArrowRight, Camera, FileCheck } from 'lucide-react';

interface UploadProgressModalProps {
  stageIndex: number;
  progressPct: number;
  stageMessage: string;
  isComplete: boolean;
  optResult: OptimizationResult;
  driveFileId: string;
  driveUrl: string;
  onCaptureNext: () => void;
  onBackToDashboard: () => void;
}

export const UploadProgressModal: React.FC<UploadProgressModalProps> = ({
  stageIndex,
  progressPct,
  stageMessage,
  isComplete,
  optResult,
  driveFileId,
  driveUrl,
  onCaptureNext,
  onBackToDashboard
}) => {
  const STAGES = [
    "Image Optimization (1600x1200 px, 85% JPEG)",
    "Standardized Filename Generation",
    "Google Drive API Binary Stream",
    "GreenSkn Metadata & Audit Synchronization"
  ];

  return (
    <div id="upload_progress_modal" className="fixed inset-0 z-50 bg-[#2D342E]/70 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white border border-[#E1E5DC] rounded-3xl max-w-lg w-full p-6 shadow-xl space-y-6">
        
        {!isComplete ? (
          /* Screen 7: Upload Progress View */
          <div className="space-y-5 text-center">
            <div className="w-16 h-16 rounded-full bg-[#F2F4EF] border-2 border-[#E1E5DC] flex items-center justify-center mx-auto shadow-xs">
              <RefreshCw className="w-8 h-8 text-[#4A5D4E] animate-spin" />
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#4A5D4E] bg-[#F2F4EF] px-3 py-1 rounded-full border border-[#E1E5DC]">
                Screen 7 • Upload Progress ({progressPct}%)
              </span>
              <h3 className="text-lg font-bold text-[#2D342E] mt-2">Uploading Image to Google Drive</h3>
              <p className="text-xs text-[#6B756D] mt-1">{stageMessage}</p>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1.5">
              <div className="w-full bg-[#F2F4EF] rounded-full h-3 overflow-hidden p-0.5 border border-[#E1E5DC]">
                <div
                  className="bg-[#4A5D4E] h-full rounded-full transition-all duration-300 shadow-xs"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono text-[#6B756D]">
                <span>0%</span>
                <span className="font-bold text-[#4A5D4E]">{progressPct}%</span>
                <span>100%</span>
              </div>
            </div>

            {/* Stages Checklist */}
            <div className="space-y-2 text-left bg-[#F9FAF7] p-4 rounded-2xl border border-[#E1E5DC]">
              {STAGES.map((stageName, idx) => {
                const isFinished = idx < stageIndex || (idx === stageIndex && progressPct === 100);
                const isCurrent = idx === stageIndex && progressPct < 100;

                return (
                  <div key={idx} className="flex items-center space-x-3 text-xs">
                    <div className="shrink-0">
                      {isFinished ? (
                        <CheckCircle2 className="w-4 h-4 text-[#4A5D4E]" />
                      ) : isCurrent ? (
                        <RefreshCw className="w-4 h-4 text-[#4A5D4E] animate-spin" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border border-[#E1E5DC]" />
                      )}
                    </div>
                    <span className={isFinished ? 'text-[#2D342E] font-semibold' : isCurrent ? 'text-[#4A5D4E] font-bold' : 'text-[#6B756D]'}>
                      {stageName}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* Screen 8: Upload Success View */
          <div className="space-y-5 text-center">
            <div className="w-16 h-16 rounded-full bg-[#F2F4EF] border-2 border-[#4A5D4E] flex items-center justify-center mx-auto shadow-xs">
              <CheckCircle2 className="w-10 h-10 text-[#4A5D4E]" />
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#4A5D4E] bg-[#F2F4EF] px-3 py-1 rounded-full border border-[#E1E5DC]">
                Screen 8 • Upload Successful
              </span>
              <h3 className="text-xl font-extrabold text-[#2D342E] mt-2">Image Uploaded Successfully!</h3>
              <p className="text-xs text-[#6B756D] mt-1">File compressed, standardized, and synchronized with Google Drive.</p>
            </div>

            {/* Success Summary Box */}
            <div className="bg-[#F9FAF7] p-4 rounded-2xl border border-[#E1E5DC] text-left space-y-2 text-xs">
              <div>
                <span className="text-[10px] text-[#6B756D] font-bold uppercase block">Filename</span>
                <p className="font-mono font-bold text-[#4A5D4E] truncate">{optResult.fileName}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E1E5DC]">
                <div>
                  <span className="text-[10px] text-[#6B756D] font-bold uppercase block">Google Drive Status</span>
                  <p className="text-[#4A5D4E] font-semibold flex items-center space-x-1">
                    <FolderGit2 className="w-3.5 h-3.5" />
                    <span>✓ Uploaded</span>
                  </p>
                </div>
                <div>
                  <span className="text-[10px] text-[#6B756D] font-bold uppercase block">GreenSkn Metadata</span>
                  <p className="text-[#4A5D4E] font-semibold flex items-center space-x-1">
                    <FileCheck className="w-3.5 h-3.5" />
                    <span>✓ Synchronized</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Success Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <button
                id="success_capture_next_btn"
                onClick={onCaptureNext}
                className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-[#4A5D4E] hover:bg-[#3d4d40] text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-2xl shadow-xs transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <Camera className="w-4 h-4" />
                <span>Capture Next Image</span>
              </button>

              <button
                id="success_back_dashboard_btn"
                onClick={onBackToDashboard}
                className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-[#F2F4EF] hover:bg-[#E1E5DC] text-[#4A5D4E] font-semibold text-xs sm:text-sm px-5 py-3 rounded-2xl border border-[#E1E5DC] transition-colors"
              >
                <span>Back to Smart Camera</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
