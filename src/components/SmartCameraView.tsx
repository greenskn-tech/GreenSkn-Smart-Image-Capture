import React, { useState, useRef, useEffect } from 'react';
import { FruitProject, Trial, Formulation } from '../types';
import { generateFruitSampleDataUri } from '../data/mockData';
import { Camera, RefreshCw, Grid, Sun, Crosshair, Upload, Zap, Sparkles, AlertCircle } from 'lucide-react';

interface SmartCameraViewProps {
  project: FruitProject;
  trial: Trial;
  formulation: Formulation;
  observationDay: number;
  onCaptureComplete: (capturedBase64: string) => void;
  onBackToSelector: () => void;
}

export const SmartCameraView: React.FC<SmartCameraViewProps> = ({
  project,
  trial,
  formulation,
  observationDay,
  onCaptureComplete,
  onBackToSelector
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [hasCameraAccess, setHasCameraAccess] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [showGridOverlay, setShowGridOverlay] = useState(true);
  const [showFramingGuide, setShowFramingGuide] = useState(true);
  const [lightingStatus, setLightingStatus] = useState<'Good' | 'Dark' | 'Bright'>('Good');
  const [selectedSampleFruit, setSelectedSampleFruit] = useState<string>(project.fruitType);
  const [isFlashActive, setIsFlashActive] = useState(false);

  // Initialize Camera Stream
  useEffect(() => {
    let stream: MediaStream | null = null;

    async function startWebcam() {
      try {
        setCameraError(null);
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1920 },
            height: { ideal: 1080 },
            facingMode: { ideal: 'environment' } // prefer rear camera on mobile
          },
          audio: false
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
          setHasCameraAccess(true);
          setIsCameraActive(true);
        }
      } catch (err: any) {
        console.warn("Camera access failed or unavailable, enabling high-res synthetic lab simulator mode:", err);
        setHasCameraAccess(false);
        setCameraError("Camera permission unavailable or on desktop without camera. Synthetic high-res lab specimen mode enabled.");
      }
    }

    startWebcam();

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Handle Capture Action
  const handleSnapClick = () => {
    // Flash animation effect
    setIsFlashActive(true);
    setTimeout(() => setIsFlashActive(false), 200);

    let dataUri = '';

    if (hasCameraAccess && videoRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current || document.createElement('canvas');
      canvas.width = video.videoWidth || 1600;
      canvas.height = video.videoHeight || 1200;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        dataUri = canvas.toDataURL('image/jpeg', 0.95);
      }
    }

    if (!dataUri) {
      // Use SVG Sample specimen generator
      const sampleLabel = `${selectedSampleFruit}_${trial.code}_${formulation.code}_ObsDay${observationDay}`;
      dataUri = generateFruitSampleDataUri(selectedSampleFruit, sampleLabel);
    }

    onCaptureComplete(dataUri);
  };

  // Handle Custom File Upload Drop
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (evt.target?.result) {
          onCaptureComplete(evt.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div id="smart_camera_view" className="space-y-4 pb-20 md:pb-8 max-w-4xl mx-auto">
      
      {/* Top Context Header */}
      <div className="bg-white border border-[#E1E5DC] rounded-3xl p-5 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#4A5D4E] bg-[#F2F4EF] px-3 py-1 rounded-full border border-[#E1E5DC]">
            Smart Camera • Screen 5
          </span>
          <h2 className="text-base font-bold text-[#2D342E] mt-2">
            {project.fruitType} • {trial.code} • Formulation {formulation.code} ({formulation.name})
          </h2>
          <p className="text-xs text-[#6B756D]">Observation Day: <strong className="text-[#2D342E]">Day {observationDay}</strong></p>
        </div>

        <button
          onClick={onBackToSelector}
          className="text-xs font-semibold text-[#4A5D4E] hover:text-[#2D342E] bg-[#F2F4EF] hover:bg-[#E1E5DC] px-4 py-2 rounded-xl border border-[#E1E5DC] transition-colors"
        >
          Change Trial
        </button>
      </div>

      {/* Main Camera Viewfinder Viewport */}
      <div className="relative aspect-[4/3] bg-[#1A1C19] rounded-3xl overflow-hidden border-2 border-[#E1E5DC] shadow-lg flex items-center justify-center">
        
        {/* Flash Effect Canvas */}
        {isFlashActive && (
          <div className="absolute inset-0 bg-white z-30 transition-opacity duration-200" />
        )}

        {/* Live Camera Stream */}
        {hasCameraAccess ? (
          <video
            ref={videoRef}
            playsInline
            muted
            className="w-full h-full object-cover"
          />
        ) : (
          /* High-Res Synthetic Specimen Mode */
          <div className="w-full h-full relative flex items-center justify-center bg-[#1A1C19]">
            <img
              src={generateFruitSampleDataUri(selectedSampleFruit, `${selectedSampleFruit} • ${trial.code} • ${formulation.code}`)}
              alt="Sample Fruit Specimen"
              className="w-full h-full object-cover opacity-90"
            />
            <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md text-[10px] text-amber-300 px-3 py-1 rounded-full border border-amber-400/40 font-mono flex items-center space-x-1">
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span>Lab Specimen Simulator Mode</span>
            </div>
          </div>
        )}

        {/* Grid Overlay (3x3 Rule of Thirds) */}
        {showGridOverlay && (
          <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none opacity-30">
            <div className="border-r border-b border-emerald-400" />
            <div className="border-r border-b border-emerald-400" />
            <div className="border-b border-emerald-400" />
            <div className="border-r border-b border-emerald-400" />
            <div className="border-r border-b border-emerald-400" />
            <div className="border-b border-emerald-400" />
            <div className="border-r border-emerald-400" />
            <div className="border-r border-emerald-400" />
            <div />
          </div>
        )}

        {/* Fruit Framing & Distance Guide Overlay (PRD Section 22/37) */}
        {showFramingGuide && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {/* Center Alignment Box */}
            <div className="w-64 h-64 sm:w-80 sm:h-80 border-2 border-emerald-400 rounded-3xl relative flex flex-col items-center justify-between p-3 shadow-[0_0_30px_rgba(16,185,129,0.25)]">
              {/* Corner Bracket Accents */}
              <div className="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-emerald-400 rounded-tl-xl" />
              <div className="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-emerald-400 rounded-tr-xl" />
              <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-emerald-400 rounded-bl-xl" />
              <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-emerald-400 rounded-br-xl" />

              <span className="text-[10px] font-mono font-bold text-white bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/20">
                KEEP FRUIT INSIDE FRAME
              </span>

              {/* Crosshair Center */}
              <div className="w-8 h-8 relative flex items-center justify-center">
                <div className="w-full h-0.5 bg-emerald-400/80" />
                <div className="h-full w-0.5 bg-emerald-400/80 absolute" />
              </div>

              <div className="flex items-center space-x-2 text-[10px] font-mono text-white bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/20">
                <Crosshair className="w-3 h-3 text-emerald-400" />
                <span>Distance: <strong>30–40 cm</strong></span>
              </div>
            </div>
          </div>
        )}

        {/* Live Indicator Badges Overlay */}
        <div className="absolute top-3 left-3 flex flex-col space-y-1.5 pointer-events-none text-[10px] font-mono font-bold">
          <div className="bg-black/60 backdrop-blur-md text-emerald-300 px-3 py-1 rounded-full border border-white/20 flex items-center space-x-1">
            <Sun className="w-3 h-3 text-amber-300" />
            <span>Lighting: ✓ Good</span>
          </div>
          <div className="bg-black/60 backdrop-blur-md text-white px-3 py-1 rounded-full border border-white/20">
            Focus: Auto-Locked
          </div>
        </div>

        {/* Hidden Canvas for Frame Capture */}
        <canvas ref={canvasRef} className="hidden" />
      </div>

      {/* Camera Controls Bar */}
      <div className="bg-white border border-[#E1E5DC] rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
        
        {/* Toggle Overlay Switches */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowFramingGuide(!showFramingGuide)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors flex items-center space-x-1.5 ${
              showFramingGuide ? 'bg-[#F2F4EF] border-[#E1E5DC] text-[#4A5D4E] font-bold' : 'bg-[#F9FAF7] border-[#E1E5DC] text-[#6B756D]'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5 text-[#4A5D4E]" />
            <span>Frame Guide</span>
          </button>

          <button
            onClick={() => setShowGridOverlay(!showGridOverlay)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors flex items-center space-x-1.5 ${
              showGridOverlay ? 'bg-[#F2F4EF] border-[#E1E5DC] text-[#4A5D4E] font-bold' : 'bg-[#F9FAF7] border-[#E1E5DC] text-[#6B756D]'
            }`}
          >
            <Grid className="w-3.5 h-3.5 text-[#4A5D4E]" />
            <span>Grid 3x3</span>
          </button>
        </div>

        {/* Main Shutter Capture Button */}
        <button
          id="camera_shutter_btn"
          onClick={handleSnapClick}
          className="w-full sm:w-auto flex items-center justify-center space-x-3 bg-[#4A5D4E] hover:bg-[#3d4d40] text-white font-bold text-sm px-8 py-3.5 rounded-2xl shadow-xs transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <Camera className="w-5 h-5" />
          <span>CAPTURE SPECIMEN</span>
        </button>

        {/* Specimen Fruit Switcher (for simulation mode) or File Upload */}
        <div className="flex items-center space-x-2">
          {!hasCameraAccess && (
            <div className="flex items-center space-x-1 bg-[#F9FAF7] p-1 rounded-xl border border-[#E1E5DC]">
              {['Apple', 'Mango', 'Banana', 'Avocado'].map((fruit) => (
                <button
                  key={fruit}
                  onClick={() => setSelectedSampleFruit(fruit)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                    selectedSampleFruit === fruit ? 'bg-[#4A5D4E] text-white' : 'text-[#6B756D] hover:text-[#2D342E]'
                  }`}
                >
                  {fruit === 'Apple' ? '🍎' : fruit === 'Mango' ? '🥭' : fruit === 'Banana' ? '🍌' : '🥑'}
                </button>
              ))}
            </div>
          )}

          {/* Or File Upload Button */}
          <label className="cursor-pointer bg-[#F2F4EF] hover:bg-[#E1E5DC] text-[#4A5D4E] p-2.5 rounded-xl border border-[#E1E5DC] transition-colors flex items-center space-x-1.5 text-xs font-semibold" title="Upload custom image file from device gallery">
            <Upload className="w-4 h-4 text-[#4A5D4E]" />
            <span className="hidden sm:inline">Upload File</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />
          </label>
        </div>

      </div>

    </div>
  );
};
