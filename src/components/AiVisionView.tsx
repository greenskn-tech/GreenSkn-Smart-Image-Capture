import React, { useState } from 'react';
import { CapturedImage, AIAnalysisResult } from '../types';
import { Sparkles, RefreshCw, AlertTriangle, CheckCircle2, ShieldAlert, Cpu, Eye } from 'lucide-react';

interface AiVisionViewProps {
  images: CapturedImage[];
}

export const AiVisionView: React.FC<AiVisionViewProps> = ({ images }) => {
  const [selectedImage, setSelectedImage] = useState<CapturedImage>(images[0] || null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState<AIAnalysisResult | null>(images[0]?.aiAnalysis || null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const handleRunAiAnalysis = async (imageToAnalyze: CapturedImage) => {
    setIsAnalyzing(true);
    setAnalysisError(null);

    try {
      const response = await fetch('/api/ai/analyze-fruit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: imageToAnalyze.fullBase64 || imageToAnalyze.thumbnailBase64,
          fruitName: imageToAnalyze.fruitType,
          trialId: imageToAnalyze.trialCode,
          formulationId: imageToAnalyze.formulationCode,
          observationDay: imageToAnalyze.observationDay
        })
      });

      const data = await response.json();
      if (response.ok) {
        setAiResult(data);
      } else {
        setAnalysisError(data.error || 'AI Analysis Service failed.');
      }
    } catch (err: any) {
      console.error("AI Analysis fetch error:", err);
      setAnalysisError("Network connection error reaching AI vision service.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div id="ai_vision_view_container" className="space-y-6 pb-20 md:pb-8">
      
      {/* Header */}
      <div className="bg-white border border-[#E1E5DC] rounded-3xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#4A5D4E] bg-[#F2F4EF] px-3 py-1 rounded-full border border-[#E1E5DC]">
            PRD Section 45 • Gemini AI Vision Engine
          </span>
          <h2 className="text-xl font-bold text-[#2D342E] mt-2 flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-[#4A5D4E]" />
            <span>AI Fruit Observation Assistant</span>
          </h2>
          <p className="text-xs text-[#6B756D] mt-1 leading-relaxed">
            Automated freshness scoring, defect detection, color indexing, and shelf-life prediction powered by Gemini 3.6 Vision.
          </p>
        </div>

        {/* Specimen Picker Dropdown */}
        {images.length > 0 && (
          <select
            value={selectedImage?.id || ''}
            onChange={(e) => {
              const found = images.find((i) => i.id === e.target.value);
              if (found) {
                setSelectedImage(found);
                if (found.aiAnalysis) {
                  setAiResult(found.aiAnalysis);
                } else {
                  handleRunAiAnalysis(found);
                }
              }
            }}
            className="bg-[#F9FAF7] border border-[#E1E5DC] text-xs font-mono font-bold text-[#4A5D4E] rounded-xl px-3 py-2 outline-none focus:border-[#4A5D4E]"
          >
            {images.map((img) => (
              <option key={img.id} value={img.id}>
                {img.fileName} (Day {img.observationDay})
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Main Analysis Display Grid */}
      {selectedImage && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Left Column: Image Specimen Preview */}
          <div className="bg-white border border-[#E1E5DC] rounded-3xl p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-[#E1E5DC] pb-3">
              <span className="text-xs font-mono font-bold text-[#2D342E]">
                Specimen: {selectedImage.fileName}
              </span>
              <span className="text-xs font-bold text-[#4A5D4E] bg-[#F2F4EF] px-2.5 py-0.5 rounded-full border border-[#E1E5DC]">
                Day {selectedImage.observationDay}
              </span>
            </div>

            <div className="relative aspect-[4/3] bg-[#1A1C19] rounded-2xl overflow-hidden border border-[#E1E5DC]">
              <img
                src={selectedImage.fullBase64 || selectedImage.thumbnailBase64}
                alt={selectedImage.fileName}
                className="w-full h-full object-cover"
              />
            </div>

            <button
              id="run_ai_scan_btn"
              onClick={() => handleRunAiAnalysis(selectedImage)}
              disabled={isAnalyzing}
              className="w-full flex items-center justify-center space-x-2 bg-[#4A5D4E] hover:bg-[#3d4d40] text-white font-bold text-xs sm:text-sm py-3.5 px-4 rounded-2xl shadow-xs transition-all disabled:opacity-50"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Scanning Specimen with Gemini AI...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Re-Scan Image with Gemini Vision</span>
                </>
              )}
            </button>
          </div>

          {/* Right Column: AI Assessment Results */}
          <div className="bg-white border border-[#E1E5DC] rounded-3xl p-6 space-y-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-[#E1E5DC] pb-3">
              <h3 className="text-sm font-bold text-[#2D342E] flex items-center space-x-2">
                <Cpu className="w-4 h-4 text-[#4A5D4E]" />
                <span>AI Observation Diagnostics</span>
              </h3>
              {aiResult?.isSimulated && (
                <span className="text-[10px] text-[#4A5D4E] bg-[#F2F4EF] px-2.5 py-0.5 rounded-full border border-[#E1E5DC]">
                  Simulated Baseline Mode
                </span>
              )}
            </div>

            {isAnalyzing ? (
              <div className="p-12 text-center space-y-3">
                <RefreshCw className="w-8 h-8 text-[#4A5D4E] animate-spin mx-auto" />
                <p className="text-xs font-semibold text-[#2D342E]">Processing Multimodal Fruit Analysis...</p>
                <p className="text-[11px] text-[#6B756D]">Detecting surface browning, fungal spores, firmness &amp; gloss</p>
              </div>
            ) : aiResult ? (
              <div className="space-y-4">
                
                {/* Score Cards */}
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="bg-[#F9FAF7] p-3.5 rounded-2xl border border-[#E1E5DC]">
                    <span className="text-[10px] text-[#6B756D] uppercase font-bold block">Freshness Score</span>
                    <span className="text-2xl font-black text-[#4A5D4E]">{aiResult.freshnessScore} / 100</span>
                  </div>

                  <div className="bg-[#F9FAF7] p-3.5 rounded-2xl border border-[#E1E5DC]">
                    <span className="text-[10px] text-[#6B756D] uppercase font-bold block">Est. Remaining Shelf-Life</span>
                    <span className="text-2xl font-black text-[#2D342E]">+{aiResult.shelfLifeEstDays} Days</span>
                  </div>
                </div>

                {/* Firmness & Color Index */}
                <div className="bg-[#F9FAF7] p-4 rounded-2xl border border-[#E1E5DC] space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#6B756D]">Firmness Assessment:</span>
                    <strong className="text-[#2D342E] font-mono">{aiResult.firmnessEstimate}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6B756D]">Coloration Index:</span>
                    <strong className="text-[#2D342E] font-mono text-right max-w-[200px] truncate">{aiResult.colorIndex}</strong>
                  </div>
                </div>

                {/* Surface Defects Breakdown */}
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-[#4A5D4E] uppercase tracking-wider block">
                    Surface Defect Breakdown
                  </label>

                  <div className="space-y-2 bg-[#F9FAF7] p-3.5 rounded-2xl border border-[#E1E5DC]">
                    {aiResult.surfaceDefects?.map((defect, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs font-mono">
                        <span className="capitalize text-[#2D342E]">{defect.type}</span>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            defect.severity === 'None' ? 'bg-[#F2F4EF] text-[#4A5D4E] border border-[#E1E5DC]' : 'bg-amber-50 text-amber-800 border border-amber-200'
                          }`}>
                            {defect.severity}
                          </span>
                          <span className="text-[#6B756D]">({defect.coveragePct}%)</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Observation Report Summary */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#4A5D4E] uppercase tracking-wider block">
                    Scientific Observation Note
                  </label>
                  <p className="text-xs text-[#2D342E] bg-[#F9FAF7] p-4 rounded-2xl border border-[#E1E5DC] leading-relaxed font-sans">
                    "{aiResult.observationSummary}"
                  </p>
                </div>

              </div>
            ) : (
              <div className="p-8 text-center text-[#6B756D] text-xs">
                Tap 'Scan Image with Gemini Vision' to analyze specimen.
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
};
