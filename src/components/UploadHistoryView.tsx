import React, { useState } from 'react';
import { CapturedImage } from '../types';
import { Search, Filter, ExternalLink, HardDrive, Calendar, User, Tag, FileText, CheckCircle2, Download, Eye, X } from 'lucide-react';

interface UploadHistoryViewProps {
  images: CapturedImage[];
}

export const UploadHistoryView: React.FC<UploadHistoryViewProps> = ({ images }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFruitFilter, setSelectedFruitFilter] = useState<string>('All');
  const [selectedImageModal, setSelectedImageModal] = useState<CapturedImage | null>(null);

  const filteredImages = images.filter((img) => {
    const matchesSearch =
      img.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      img.trialCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      img.formulationCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      img.capturedByName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFruit = selectedFruitFilter === 'All' || img.fruitType === selectedFruitFilter;

    return matchesSearch && matchesFruit;
  });

  return (
    <div id="upload_history_container" className="space-y-6 pb-20 md:pb-8">
      
      {/* Header */}
      <div className="bg-white border border-[#E1E5DC] rounded-3xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#4A5D4E] bg-[#F2F4EF] px-3 py-1 rounded-full border border-[#E1E5DC]">
            PRD Section 56 • Traceability Index
          </span>
          <h2 className="text-xl font-bold text-[#2D342E] mt-2">Upload History &amp; Research Metadata</h2>
          <p className="text-xs text-[#6B756D] mt-1 leading-relaxed">
            Searchable log of all standardized experiment photographs linked to trials and formulations.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Fruit Filter */}
          <select
            value={selectedFruitFilter}
            onChange={(e) => setSelectedFruitFilter(e.target.value)}
            className="bg-[#F9FAF7] border border-[#E1E5DC] text-xs text-[#2D342E] rounded-xl px-3 py-2 outline-none focus:border-[#4A5D4E] font-semibold transition-colors"
          >
            <option value="All">All Fruits</option>
            <option value="Apple">🍎 Apple</option>
            <option value="Mango">🥭 Mango</option>
            <option value="Banana">🍌 Banana</option>
            <option value="Avocado">🥑 Avocado</option>
          </select>

          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#8FA88B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filter by code, user, or date..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#F9FAF7] border border-[#E1E5DC] focus:border-[#4A5D4E] rounded-xl pl-9 pr-4 py-2 text-xs text-[#2D342E] placeholder-[#6B756D] outline-none transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Uploads Grid */}
      {filteredImages.length === 0 ? (
        <div className="bg-white border border-[#E1E5DC] rounded-3xl p-12 text-center text-[#6B756D]">
          <p className="text-sm font-semibold">No upload records matched your search query.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredImages.map((img) => (
            <div
              key={img.id}
              className="bg-white border border-[#E1E5DC] hover:border-[#8FA88B] rounded-2xl overflow-hidden shadow-xs transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[4/3] bg-[#1A1C19] overflow-hidden">
                  <img
                    src={img.thumbnailBase64 || img.fullBase64}
                    alt={img.fileName}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-md text-[10px] font-mono text-white px-2 py-0.5 rounded border border-white/20 font-bold">
                    Day {img.observationDay} • Seq #{img.sequenceNo}
                  </div>
                  <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-md text-[10px] text-white px-2 py-0.5 rounded border border-white/20">
                    {img.optimizedSizeKb} KB ({img.compressionRatioPct}% saved)
                  </div>
                </div>

                <div className="p-4 space-y-2">
                  <p className="text-xs font-mono font-bold text-[#2D342E] truncate">{img.fileName}</p>
                  
                  <div className="text-[11px] text-[#6B756D] space-y-1 font-mono">
                    <p>Trial: <strong className="text-[#2D342E]">{img.trialCode}</strong> ({img.trialName})</p>
                    <p>Formulation: <strong className="text-[#4A5D4E]">{img.formulationCode}</strong> ({img.formulationName})</p>
                    <p>By: <span className="text-[#2D342E]">{img.capturedByName}</span></p>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-[#F9FAF7] border-t border-[#E1E5DC] flex items-center justify-between">
                <span className="text-[10px] font-mono text-[#4A5D4E] font-bold">✓ Google Drive</span>
                
                <button
                  onClick={() => setSelectedImageModal(img)}
                  className="flex items-center space-x-1 text-xs font-semibold text-[#4A5D4E] hover:text-[#3d4d40] bg-[#F2F4EF] px-3 py-1.5 rounded-xl border border-[#E1E5DC] transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View Metadata</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detailed Metadata Drawer / Modal */}
      {selectedImageModal && (
        <div className="fixed inset-0 z-50 bg-[#2D342E]/70 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-[#E1E5DC] rounded-3xl max-w-xl w-full p-6 shadow-xl space-y-5 my-8 relative">
            <button
              onClick={() => setSelectedImageModal(null)}
              className="absolute top-4 right-4 text-[#6B756D] hover:text-[#2D342E] p-1.5 rounded-xl bg-[#F2F4EF] hover:bg-[#E1E5DC]"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#4A5D4E] bg-[#F2F4EF] px-3 py-1 rounded-full border border-[#E1E5DC]">
                Metadata Record • FR-021
              </span>
              <h3 className="text-lg font-bold text-[#2D342E] mt-2 font-mono">{selectedImageModal.fileName}</h3>
            </div>

            <div className="aspect-[4/3] bg-[#1A1C19] rounded-2xl overflow-hidden border border-[#E1E5DC]">
              <img
                src={selectedImageModal.fullBase64 || selectedImageModal.thumbnailBase64}
                alt={selectedImageModal.fileName}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Metadata Fields List */}
            <div className="bg-[#F9FAF7] p-4 rounded-2xl border border-[#E1E5DC] space-y-2 text-xs font-mono">
              <div className="flex justify-between border-b border-[#E1E5DC] pb-1.5">
                <span className="text-[#6B756D]">Google Drive File ID:</span>
                <span className="text-[#4A5D4E] font-bold">{selectedImageModal.googleDriveFileId}</span>
              </div>
              <div className="flex justify-between border-b border-[#E1E5DC] pb-1.5">
                <span className="text-[#6B756D]">Folder Path:</span>
                <span className="text-[#2D342E]">{selectedImageModal.driveFolderPath}</span>
              </div>
              <div className="flex justify-between border-b border-[#E1E5DC] pb-1.5">
                <span className="text-[#6B756D]">Resolution Standard:</span>
                <span className="text-[#2D342E]">{selectedImageModal.width} × {selectedImageModal.height} px (4:3)</span>
              </div>
              <div className="flex justify-between border-b border-[#E1E5DC] pb-1.5">
                <span className="text-[#6B756D]">Original Size vs Optimized:</span>
                <span className="text-[#4A5D4E] font-bold">{(selectedImageModal.originalSizeKb / 1024).toFixed(2)} MB → {selectedImageModal.optimizedSizeKb} KB ({selectedImageModal.compressionRatioPct}% saved)</span>
              </div>
              <div className="flex justify-between border-b border-[#E1E5DC] pb-1.5">
                <span className="text-[#6B756D]">Captured By:</span>
                <span className="text-[#2D342E]">{selectedImageModal.capturedByName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B756D]">Timestamp:</span>
                <span className="text-[#2D342E]">{new Date(selectedImageModal.capturedAt).toLocaleString()}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <a
                href={selectedImageModal.driveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-1.5 text-xs font-bold text-white bg-[#4A5D4E] hover:bg-[#3d4d40] px-4 py-2.5 rounded-2xl shadow-xs transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Open in Google Drive</span>
              </a>

              <button
                onClick={() => setSelectedImageModal(null)}
                className="text-xs font-semibold text-[#2D342E] hover:bg-[#E1E5DC] bg-[#F2F4EF] px-4 py-2.5 rounded-2xl border border-[#E1E5DC] transition-colors"
              >
                Close Drawer
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
