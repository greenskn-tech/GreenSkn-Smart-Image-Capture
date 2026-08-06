import React, { useState, useEffect } from 'react';
import { FruitProject, Trial, Formulation } from '../types';
import { optimizeCapturedImage, OptimizationResult } from '../services/imageOptimization';
import { RefreshCw, Upload, HardDrive, CheckCircle2, FileText, ArrowRight, ShieldCheck, Zap, X } from 'lucide-react';

interface ImageReviewModalProps {
  rawImageBase64: string;
  project: FruitProject;
  trial: Trial;
  formulation: Formulation;
  observationDay: number;
  sequenceNo: number;
  onConfirmUpload: (optimizedData: OptimizationResult) => void;
  onRetake: () => void;
  onClose?: () => void;
}

export const ImageReviewModal: React.FC<ImageReviewModalProps> = ({
  rawImageBase64,
  project,
  trial,
  formulation,
  observationDay,
  sequenceNo,
  onConfirmUpload,
  onRetake,
  onClose
}) => {
  const [isOptimizing, setIsOptimizing] = useState(true);
  const [optResult, setOptResult] = useState<OptimizationResult | null>(null);
  const [activeTab, setActiveTab] = useState<'optimized' | 'comparison'>('optimized');

  useEffect(() => {
    async function runOptimization() {
      setIsOptimizing(true);
      try {
        const result = await optimizeCapturedImage(
          rawImageBase64,
          project.fruitType,
          trial.code,
          formulation.code,
          sequenceNo
        );
        setOptResult(result);
      } catch (err) {
        console.error("Optimization failed:", err);
      } finally {
        setIsOptimizing(false);
      }
    }

    runOptimization();
  }, [rawImageBase64, project, trial, formulation, sequenceNo]);

  return (
    <div id="image_review_modal" className="fixed inset-0 z-50 bg-[#2D342E]/70 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-[#E1E5DC] rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col p-6 shadow-xl my-auto overflow-hidden">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#E1E5DC] pb-4 shrink-0">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#4A5D4E] bg-[#F2F4EF] px-3 py-1 rounded-full border border-[#E1E5DC]">
              Specimen Review &amp; Optimization
            </span>
            <h3 className="text-lg font-bold text-[#2D342E] mt-1">
              Review Specimen Photograph
            </h3>
          </div>

          <div className="flex items-center space-x-2">
            <div className="hidden sm:flex items-center space-x-1 bg-[#F9FAF7] p-1 rounded-xl border border-[#E1E5DC]">
              <button
                onClick={() => setActiveTab('optimized')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'optimized' ? 'bg-[#4A5D4E] text-white' : 'text-[#6B756D] hover:text-[#2D342E]'
                }`}
              >
                Optimized View
              </button>
              <button
                onClick={() => setActiveTab('comparison')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'comparison' ? 'bg-[#4A5D4E] text-white' : 'text-[#6B756D] hover:text-[#2D342E]'
                }`}
              >
                Size Comparison
              </button>
            </div>

            {/* Close Button */}
            <button
              id="close_review_modal_btn"
              onClick={onClose || onRetake}
              className="p-2 rounded-xl bg-[#F2F4EF] hover:bg-[#E1E5DC] text-[#4A5D4E] transition-colors"
              title="Close review screen"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Modal Content Body */}
        <div className="overflow-y-auto space-y-4 pr-1 flex-1 mt-4">
          {/* Loading Spinner during Canvas Compression */}
          {isOptimizing ? (
            <div className="p-12 text-center space-y-3">
              <RefreshCw className="w-8 h-8 text-[#4A5D4E] animate-spin mx-auto" />
              <p className="text-sm font-semibold text-[#2D342E]">Executing Optimization Engine...</p>
              <p className="text-xs text-[#6B756D]">Resizing to 1600x1200 px (4:3) • Applying JPEG 85% compression</p>
            </div>
          ) : (
            optResult && (
              <>
                {/* Image Display */}
                <div className="relative aspect-[4/3] bg-[#1A1C19] rounded-2xl overflow-hidden border border-[#E1E5DC]">
                  <img
                    src={optResult.fullBase64}
                    alt={optResult.fileName}
                    className="w-full h-full object-cover"
                  />

                  <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md text-[11px] font-mono font-bold text-white px-3 py-1 rounded-full border border-white/20 flex items-center space-x-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-white" />
                    <span>1600 × 1200 px (JPEG 85%)</span>
                  </div>

                  <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-md text-[11px] font-mono text-white px-3 py-1 rounded-full border border-white/20">
                    Size: <strong className="text-emerald-300">{optResult.optimizedSizeKb} KB</strong> ({optResult.compressionRatioPct}% smaller)
                  </div>
                </div>

                {/* Size & Storage Reduction Metrics Card */}
                <div className="bg-[#F9FAF7] border border-[#E1E5DC] rounded-2xl p-4 space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center">
                    <div className="p-2.5 rounded-xl bg-white border border-[#E1E5DC]">
                      <span className="text-[10px] text-[#6B756D] uppercase font-bold block">Original Size</span>
                      <span className="text-sm font-bold text-[#2D342E] font-mono">{(optResult.originalSizeKb / 1024).toFixed(2)} MB</span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#F2F4EF] border border-[#E1E5DC]">
                      <span className="text-[10px] text-[#4A5D4E] uppercase font-bold block">Optimized Size</span>
                      <span className="text-sm font-bold text-[#4A5D4E] font-mono">{optResult.optimizedSizeKb} KB</span>
                    </div>

                    <div className="col-span-2 sm:col-span-1 p-2.5 rounded-xl bg-[#F2F4EF] border border-[#E1E5DC]">
                      <span className="text-[10px] text-[#4A5D4E] uppercase font-bold block">Storage Saved</span>
                      <span className="text-sm font-bold text-[#4A5D4E] font-mono">~{optResult.compressionRatioPct}%</span>
                    </div>
                  </div>

                  {/* Generated Standard Filename */}
                  <div className="pt-2 border-t border-[#E1E5DC] space-y-1">
                    <p className="text-[11px] text-[#6B756D] font-bold uppercase tracking-wider">
                      Standardized Filename (Auto Generated)
                    </p>
                    <p className="text-xs font-mono font-bold text-[#4A5D4E] bg-white p-2.5 rounded-xl border border-[#E1E5DC] truncate">
                      {optResult.fileName}
                    </p>
                  </div>

                  {/* Target Google Drive Destination Folder */}
                  <div className="space-y-1">
                    <p className="text-[11px] text-[#6B756D] font-bold uppercase tracking-wider">
                      Target Google Drive Folder Path
                    </p>
                    <p className="text-xs font-mono text-[#2D342E] bg-white p-2.5 rounded-xl border border-[#E1E5DC]">
                      GreenSkn / {project.fruitType} / {trial.code} / Formulation_{formulation.code}
                    </p>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="flex items-center justify-between pt-2">
                  <button
                    id="review_modal_retake_btn"
                    onClick={onRetake}
                    className="flex items-center space-x-1.5 text-xs font-semibold text-[#4A5D4E] hover:text-[#2D342E] bg-[#F2F4EF] hover:bg-[#E1E5DC] px-4 py-2.5 rounded-2xl border border-[#E1E5DC] transition-colors"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Retake Photo</span>
                  </button>

                  <button
                    id="review_modal_confirm_upload_btn"
                    onClick={() => onConfirmUpload(optResult)}
                    className="flex items-center space-x-2 bg-[#4A5D4E] hover:bg-[#3d4d40] text-white font-bold text-xs sm:text-sm px-6 py-2.5 rounded-2xl shadow-xs transition-all hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Confirm &amp; Upload to Drive</span>
                  </button>
                </div>
              </>
            )
          )}
        </div>

      </div>
    </div>
  );
};
