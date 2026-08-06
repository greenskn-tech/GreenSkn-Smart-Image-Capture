import React from 'react';
import { Camera, Calendar, Hash, Tag, Sparkles } from 'lucide-react';

interface ExperimentSelectorProps {
  fruitName: string;
  experimentNo: number;
  formulationCode: string;
  observationDay: number;
  onFruitNameChange: (val: string) => void;
  onExperimentNoChange: (val: number) => void;
  onFormulationCodeChange: (val: string) => void;
  onChangeObservationDay: (day: number) => void;
  onConfirmLaunchCamera: () => void;
}

export const ExperimentSelector: React.FC<ExperimentSelectorProps> = ({
  fruitName,
  experimentNo,
  formulationCode,
  observationDay,
  onFruitNameChange,
  onExperimentNoChange,
  onFormulationCodeChange,
  onChangeObservationDay,
  onConfirmLaunchCamera
}) => {
  const fruitPresets = ['Apple', 'Mango', 'Banana', 'Avocado', 'Dragonfruit', 'Papaya', 'Guava'];
  const expPresets = [1, 2, 3, 4, 5, 10];
  const formulationPresets = [
    { code: 'F001', name: 'GreenSkn Coating' },
    { code: 'F002', name: 'Wax Formulation' },
    { code: 'F003', name: 'Untreated Control' },
  ];

  return (
    <div id="experiment_selector_container" className="space-y-6 pb-20 md:pb-8 max-w-4xl mx-auto">
      
      {/* Header Stepper Title */}
      <div className="bg-white border border-[#E1E5DC] rounded-3xl p-6 shadow-xs">
        <h2 className="text-xl font-bold text-[#2D342E] tracking-tight flex items-center space-x-2">
          <span>Experiment Metadata Setup</span>
        </h2>
        <p className="text-xs text-[#6B756D] mt-1 leading-relaxed">
          Specify Fruit Name, Experiment Number, and Formulation Code before launching the Smart Camera. Standardized folder placement and filenames are generated automatically.
        </p>

        {/* Stepper Progress Bar */}
        <div className="grid grid-cols-3 gap-3 mt-5 text-xs font-semibold text-center">
          <div className={`p-2.5 rounded-2xl border transition-all ${
            fruitName ? 'bg-[#F2F4EF] border-[#4A5D4E] text-[#4A5D4E] font-bold' : 'bg-white border-[#E1E5DC] text-[#6B756D]'
          }`}>
            <span className="block text-[10px] text-[#8FA88B] uppercase font-bold">Step 1</span>
            <span>1. {fruitName || 'Fruit Name'}</span>
          </div>

          <div className={`p-2.5 rounded-2xl border transition-all ${
            experimentNo ? 'bg-[#F2F4EF] border-[#4A5D4E] text-[#4A5D4E] font-bold' : 'bg-white border-[#E1E5DC] text-[#6B756D]'
          }`}>
            <span className="block text-[10px] text-[#8FA88B] uppercase font-bold">Step 2</span>
            <span>2. Exp #{experimentNo || 1}</span>
          </div>

          <div className={`p-2.5 rounded-2xl border transition-all ${
            formulationCode ? 'bg-[#F2F4EF] border-[#4A5D4E] text-[#4A5D4E] font-bold' : 'bg-white border-[#E1E5DC] text-[#6B756D]'
          }`}>
            <span className="block text-[10px] text-[#8FA88B] uppercase font-bold">Step 3</span>
            <span>3. {formulationCode || 'Formulation'}</span>
          </div>
        </div>
      </div>

      {/* Step 1: Fruit Name (Free Text Box) */}
      <div className="bg-white border border-[#E1E5DC] rounded-3xl p-6 space-y-3 shadow-xs">
        <label className="text-xs font-bold text-[#4A5D4E] uppercase tracking-wider block">
          1. Enter Fruit Name (Free Text Box)
        </label>
        <div className="space-y-2">
          <input
            id="fruit_name_input"
            type="text"
            value={fruitName}
            onChange={(e) => onFruitNameChange(e.target.value)}
            placeholder="Type fruit name (e.g. Apple, Mango, Dragonfruit, Papaya...)"
            className="w-full bg-[#F9FAF7] border border-[#E1E5DC] focus:border-[#4A5D4E] rounded-2xl px-4 py-3 text-sm font-bold text-[#2D342E] placeholder-[#6B756D] outline-none transition-colors"
          />
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[10px] text-[#6B756D] font-semibold mr-1">Quick Presets:</span>
            {fruitPresets.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => onFruitNameChange(f)}
                className={`text-xs px-2.5 py-1 rounded-full border transition-all ${
                  fruitName.toLowerCase() === f.toLowerCase()
                    ? 'bg-[#4A5D4E] text-white border-[#4A5D4E] font-bold'
                    : 'bg-[#F2F4EF] text-[#4A5D4E] border-[#E1E5DC] hover:bg-[#E1E5DC]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Step 2: Experiment No (Number selection) */}
      <div className="bg-white border border-[#E1E5DC] rounded-3xl p-6 space-y-3 shadow-xs">
        <label className="text-xs font-bold text-[#4A5D4E] uppercase tracking-wider block">
          2. Enter Experiment No. (Number Selection)
        </label>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => onExperimentNoChange(Math.max(1, experimentNo - 1))}
              className="w-11 h-11 rounded-2xl bg-[#F2F4EF] hover:bg-[#E1E5DC] text-[#2D342E] font-bold text-base flex items-center justify-center border border-[#E1E5DC] transition-colors"
            >
              -
            </button>
            <input
              id="experiment_no_input"
              type="number"
              min="1"
              step="1"
              value={experimentNo}
              onChange={(e) => onExperimentNoChange(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-28 text-center bg-[#F9FAF7] border border-[#E1E5DC] focus:border-[#4A5D4E] rounded-2xl px-3 py-2.5 text-base font-mono font-bold text-[#4A5D4E] outline-none"
            />
            <button
              type="button"
              onClick={() => onExperimentNoChange(experimentNo + 1)}
              className="w-11 h-11 rounded-2xl bg-[#F2F4EF] hover:bg-[#E1E5DC] text-[#2D342E] font-bold text-base flex items-center justify-center border border-[#E1E5DC] transition-colors"
            >
              +
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:border-l sm:border-[#E1E5DC] sm:pl-4">
            <span className="text-[10px] text-[#6B756D] font-semibold mr-1">Presets:</span>
            {expPresets.map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => onExperimentNoChange(num)}
                className={`text-xs px-3 py-1.5 rounded-xl border transition-all ${
                  experimentNo === num
                    ? 'bg-[#4A5D4E] text-white border-[#4A5D4E] font-bold'
                    : 'bg-[#F2F4EF] text-[#4A5D4E] border-[#E1E5DC] hover:bg-[#E1E5DC]'
                }`}
              >
                Exp #{num}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Step 3: Formulation Code (VarChar Text Box) */}
      <div className="bg-white border border-[#E1E5DC] rounded-3xl p-6 space-y-3 shadow-xs">
        <label className="text-xs font-bold text-[#4A5D4E] uppercase tracking-wider block">
          3. Enter Formulation Code (VarChar Text Box)
        </label>
        <div className="space-y-2">
          <input
            id="formulation_code_input"
            type="text"
            value={formulationCode}
            onChange={(e) => onFormulationCodeChange(e.target.value)}
            placeholder="Type formulation code (e.g. F001, F002, F-WAX-01...)"
            className="w-full bg-[#F9FAF7] border border-[#E1E5DC] focus:border-[#4A5D4E] rounded-2xl px-4 py-3 text-sm font-mono font-bold text-[#2D342E] placeholder-[#6B756D] outline-none transition-colors"
          />
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[10px] text-[#6B756D] font-semibold mr-1">Sample Codes:</span>
            {formulationPresets.map((f) => (
              <button
                key={f.code}
                type="button"
                onClick={() => onFormulationCodeChange(f.code)}
                className={`text-xs px-2.5 py-1 rounded-full border transition-all ${
                  formulationCode.toLowerCase() === f.code.toLowerCase()
                    ? 'bg-[#4A5D4E] text-white border-[#4A5D4E] font-bold'
                    : 'bg-[#F2F4EF] text-[#4A5D4E] border-[#E1E5DC] hover:bg-[#E1E5DC]'
                }`}
              >
                {f.code} ({f.name})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Step 4: Observation Day & Launch Confirmation */}
      <div className="bg-white border border-[#E1E5DC] rounded-3xl p-6 space-y-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <label className="text-xs font-bold text-[#4A5D4E] uppercase tracking-wider block mb-1.5">
              4. Observation Day Counter
            </label>
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => onChangeObservationDay(Math.max(1, observationDay - 1))}
                className="w-9 h-9 rounded-xl bg-[#F2F4EF] hover:bg-[#E1E5DC] text-[#2D342E] font-bold text-sm flex items-center justify-center border border-[#E1E5DC]"
              >
                -
              </button>
              <span className="font-mono font-bold text-lg text-[#4A5D4E] bg-[#F2F4EF] px-5 py-1 rounded-xl border border-[#E1E5DC]">
                Day {observationDay}
              </span>
              <button
                type="button"
                onClick={() => onChangeObservationDay(observationDay + 1)}
                className="w-9 h-9 rounded-xl bg-[#F2F4EF] hover:bg-[#E1E5DC] text-[#2D342E] font-bold text-sm flex items-center justify-center border border-[#E1E5DC]"
              >
                +
              </button>
            </div>
          </div>

          <div className="text-right sm:border-l sm:border-[#E1E5DC] sm:pl-6">
            <p className="text-[11px] text-[#6B756D] uppercase font-semibold">Standard Destination Path</p>
            <p className="text-xs font-mono text-[#4A5D4E] font-bold mt-0.5">
              GreenSkn / {fruitName || 'Fruit'} / EXP{experimentNo || 1} / Formulation_{formulationCode || 'F001'}
            </p>
          </div>
        </div>

        <button
          id="confirm_launch_camera_btn"
          type="button"
          onClick={onConfirmLaunchCamera}
          className="w-full flex items-center justify-center space-x-2 bg-[#4A5D4E] hover:bg-[#3d4d40] text-white font-bold text-sm py-4 px-6 rounded-2xl shadow-sm transition-all hover:scale-[1.01] active:scale-[0.99]"
        >
          <Camera className="w-5 h-5" />
          <span>Launch Smart Camera ({fruitName || 'Fruit'} • EXP{experimentNo || 1} • Formulation {formulationCode || 'F001'} • Day {observationDay})</span>
        </button>
      </div>

    </div>
  );
};

