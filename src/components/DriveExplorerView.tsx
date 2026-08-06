import React, { useState } from 'react';
import { FruitProject, Trial, Formulation, CapturedImage, DriveFolderNode } from '../types';
import { buildGoogleDriveFolderTree } from '../services/driveService';
import { Folder, FileText, ChevronRight, ExternalLink, HardDrive, Search, ArrowLeft, RefreshCw } from 'lucide-react';

interface DriveExplorerViewProps {
  projects: FruitProject[];
  trials: Trial[];
  formulations: Formulation[];
  images: CapturedImage[];
  onSelectImage: (img: CapturedImage) => void;
}

export const DriveExplorerView: React.FC<DriveExplorerViewProps> = ({
  projects,
  trials,
  formulations,
  images,
  onSelectImage
}) => {
  const driveTree = buildGoogleDriveFolderTree(projects, trials, formulations, images);

  const [currentFolder, setCurrentFolder] = useState<DriveFolderNode>(driveTree);
  const [breadcrumbs, setBreadcrumbs] = useState<DriveFolderNode[]>([driveTree]);
  const [searchQuery, setSearchQuery] = useState('');

  const handleNavigateToFolder = (folder: DriveFolderNode) => {
    setCurrentFolder(folder);
    setBreadcrumbs([...breadcrumbs, folder]);
  };

  const handleBreadcrumbClick = (index: number) => {
    const newBreadcrumbs = breadcrumbs.slice(0, index + 1);
    setBreadcrumbs(newBreadcrumbs);
    setCurrentFolder(newBreadcrumbs[newBreadcrumbs.length - 1]);
  };

  // Filtered files/folders for search
  const filteredChildren = currentFolder.children?.filter((item) => {
    if (!searchQuery) return true;
    return item.name.toLowerCase().includes(searchQuery.toLowerCase());
  }) || [];

  return (
    <div id="drive_explorer_container" className="space-y-6 pb-20 md:pb-8">
      
      {/* Drive Header */}
      <div className="bg-white border border-[#E1E5DC] rounded-3xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#4A5D4E] bg-[#F2F4EF] px-3 py-1 rounded-full border border-[#E1E5DC]">
            Automated Document Repository
          </span>
          <h2 className="text-xl font-bold text-[#2D342E] mt-2 flex items-center space-x-2">
            <span>Google Drive Explorer</span>
          </h2>
          <p className="text-xs text-[#6B756D] mt-1 leading-relaxed">
            Standardized folder structure automatically organized by Fruit Project, Trial, and Formulation.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#8FA88B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search folders or filenames..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#F9FAF7] border border-[#E1E5DC] focus:border-[#4A5D4E] rounded-xl pl-9 pr-4 py-2 text-xs text-[#2D342E] placeholder-[#6B756D] outline-none transition-colors"
          />
        </div>
      </div>

      {/* Breadcrumb Path Navigator */}
      <div className="bg-white border border-[#E1E5DC] rounded-2xl px-5 py-3 flex items-center space-x-2 text-xs overflow-x-auto shadow-xs">
        {breadcrumbs.map((node, idx) => {
          const isLast = idx === breadcrumbs.length - 1;
          return (
            <React.Fragment key={node.id}>
              {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-[#8FA88B] shrink-0" />}
              <button
                onClick={() => handleBreadcrumbClick(idx)}
                className={`font-mono font-semibold shrink-0 transition-colors ${
                  isLast ? 'text-[#4A5D4E] font-bold' : 'text-[#6B756D] hover:text-[#2D342E]'
                }`}
              >
                {node.name}
              </button>
            </React.Fragment>
          );
        })}
      </div>

      {/* Main Folder Contents Grid */}
      <div className="bg-white border border-[#E1E5DC] rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-[#E1E5DC] pb-3">
          <h3 className="text-sm font-bold text-[#2D342E]">
            Folder Contents ({filteredChildren.length} items)
          </h3>
          <span className="text-xs font-mono text-[#6B756D]">
            Path: {currentFolder.path}
          </span>
        </div>

        {filteredChildren.length === 0 ? (
          <div className="py-12 text-center text-[#6B756D] text-xs">
            No files or subfolders found in this directory.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredChildren.map((item) => {
              const isFolder = item.type === 'folder';

              return (
                <div
                  key={item.id}
                  className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between ${
                    isFolder
                      ? 'bg-[#F9FAF7] border-[#E1E5DC] hover:border-[#4A5D4E] cursor-pointer'
                      : 'bg-white border-[#E1E5DC] hover:border-[#8FA88B]'
                  }`}
                  onClick={() => {
                    if (isFolder) handleNavigateToFolder(item);
                  }}
                >
                  <div className="flex items-center space-x-3 truncate">
                    {isFolder ? (
                      <div className="p-2 rounded-xl bg-[#F2F4EF] text-[#4A5D4E]">
                        <Folder className="w-5 h-5 fill-[#8FA88B]/30 text-[#4A5D4E]" />
                      </div>
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-[#1A1C19] overflow-hidden shrink-0 border border-[#E1E5DC]">
                        <img
                          src={item.fileData?.thumbnailBase64 || item.fileData?.fullBase64}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div className="truncate">
                      <p className="text-xs font-bold text-[#2D342E] truncate font-mono">{item.name}</p>
                      <p className="text-[10px] text-[#6B756D] mt-0.5">
                        {isFolder ? (
                          `${item.children?.length || 0} items`
                        ) : (
                          `${item.fileData?.optimizedSizeKb} KB • ${item.fileData?.compressionRatioPct}% saved`
                        )}
                      </p>
                    </div>
                  </div>

                  {isFolder ? (
                    <ChevronRight className="w-4 h-4 text-[#8FA88B] shrink-0" />
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (item.fileData) onSelectImage(item.fileData);
                      }}
                      className="p-1.5 rounded-lg bg-[#F2F4EF] hover:bg-[#E1E5DC] text-[#4A5D4E] transition-colors"
                      title="View metadata details"
                    >
                      <ExternalLink className="w-4 h-4 text-[#4A5D4E]" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
};
