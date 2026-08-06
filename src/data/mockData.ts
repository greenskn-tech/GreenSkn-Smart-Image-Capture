import { FruitProject, Trial, Formulation, UserProfile, CapturedImage, AuditLog } from '../types';

export const MOCK_USERS: UserProfile[] = [
  {
    id: 'usr_001',
    name: 'Akshi Gupta',
    email: 'akshigupta@gmail.com',
    role: 'research_associate',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    assignedProjectIds: ['proj_apple', 'proj_mango', 'proj_banana', 'proj_avocado']
  },
  {
    id: 'usr_002',
    name: 'Dr. Marcus Thorne',
    email: 'm.thorne@greenskn.com',
    role: 'project_lead',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    assignedProjectIds: ['proj_apple', 'proj_mango', 'proj_banana', 'proj_avocado']
  },
  {
    id: 'usr_003',
    name: 'Sarah Chen',
    email: 's.chen@greenskn.com',
    role: 'administrator',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80',
    assignedProjectIds: ['proj_apple', 'proj_mango', 'proj_banana', 'proj_avocado']
  }
];

export const MOCK_PROJECTS: FruitProject[] = [
  {
    id: 'proj_apple',
    name: 'Apple Preservation Trial',
    fruitType: 'Apple',
    status: 'Active',
    description: 'Post-harvest shelf-life extension trial evaluating edible wax coating vs. GreenSkn organic formula on Honeycrisp apples.',
    activeTrialsCount: 3,
    driveFolderUrl: 'https://drive.google.com/drive/folders/greenskn_apple',
    imageCount: 142
  },
  {
    id: 'proj_mango',
    name: 'Mango Shelf Life Study',
    fruitType: 'Mango',
    status: 'Active',
    description: 'Evaluating fungal spore suppression and skin dehydration rates on Alphonso mangoes over 21 storage days.',
    activeTrialsCount: 2,
    driveFolderUrl: 'https://drive.google.com/drive/folders/greenskn_mango',
    imageCount: 98
  },
  {
    id: 'proj_banana',
    name: 'Banana Ripening Control',
    fruitType: 'Banana',
    status: 'Active',
    description: 'Ethylene suppression and skin browning prevention on Cavendish banana hands under ambient export conditions.',
    activeTrialsCount: 2,
    driveFolderUrl: 'https://drive.google.com/drive/folders/greenskn_banana',
    imageCount: 64
  },
  {
    id: 'proj_avocado',
    name: 'Avocado Post-Harvest Quality',
    fruitType: 'Avocado',
    status: 'Active',
    description: 'Hass avocado firmness retention and vascular browning suppression trial.',
    activeTrialsCount: 1,
    driveFolderUrl: 'https://drive.google.com/drive/folders/greenskn_avocado',
    imageCount: 45
  }
];

export const MOCK_TRIALS: Trial[] = [
  // Apple Trials
  {
    id: 'trial_apple_1',
    projectId: 'proj_apple',
    name: 'Trial 1 - Cold Storage (4°C)',
    code: 'EXP001',
    currentObservationDay: 5,
    totalObservationDays: 20,
    status: 'Active'
  },
  {
    id: 'trial_apple_2',
    projectId: 'proj_apple',
    name: 'Trial 2 - Ambient Shipping (22°C)',
    code: 'EXP002',
    currentObservationDay: 2,
    totalObservationDays: 14,
    status: 'Active'
  },
  {
    id: 'trial_apple_3',
    projectId: 'proj_apple',
    name: 'Trial 3 - Controlled Atmosphere',
    code: 'EXP003',
    currentObservationDay: 15,
    totalObservationDays: 30,
    status: 'Completed'
  },
  // Mango Trials
  {
    id: 'trial_mango_1',
    projectId: 'proj_mango',
    name: 'Trial 1 - High Humidity Chamber',
    code: 'EXP010',
    currentObservationDay: 7,
    totalObservationDays: 21,
    status: 'Active'
  },
  {
    id: 'trial_mango_2',
    projectId: 'proj_mango',
    name: 'Trial 2 - Export Container Simulation',
    code: 'EXP011',
    currentObservationDay: 3,
    totalObservationDays: 18,
    status: 'Active'
  },
  // Banana Trials
  {
    id: 'trial_banana_1',
    projectId: 'proj_banana',
    name: 'Trial 1 - Ethylene Exposure Test',
    code: 'EXP020',
    currentObservationDay: 4,
    totalObservationDays: 12,
    status: 'Active'
  },
  // Avocado Trials
  {
    id: 'trial_avocado_1',
    projectId: 'proj_avocado',
    name: 'Trial 1 - Skin Coating Test',
    code: 'EXP030',
    currentObservationDay: 6,
    totalObservationDays: 16,
    status: 'Active'
  }
];

export const MOCK_FORMULATIONS: Formulation[] = [
  // Apple Trial 1 Formulations
  {
    id: 'form_apple_f001',
    trialId: 'trial_apple_1',
    code: 'F001',
    name: 'Control (Untreated)',
    description: 'Standard untreated baseline control sample.',
    chemicalType: 'Control'
  },
  {
    id: 'form_apple_f002',
    trialId: 'trial_apple_1',
    code: 'F002',
    name: 'Commercial Wax Coating',
    description: 'Standard carnauba-based commercial fruit wax coating (1.5% concentration).',
    chemicalType: 'Commercial Coating'
  },
  {
    id: 'form_apple_f003',
    trialId: 'trial_apple_1',
    code: 'F003',
    name: 'GreenSkn Bio-Protective Coating',
    description: 'GreenSkn proprietary nano-emulsion plant polyphenol protective coating.',
    chemicalType: 'GreenSkn Bio-Shield'
  },
  // Mango Formulations
  {
    id: 'form_mango_f001',
    trialId: 'trial_mango_1',
    code: 'F001',
    name: 'Control (Distilled Water Dip)',
    description: 'Baseline control treated with plain distilled water wash.',
    chemicalType: 'Control'
  },
  {
    id: 'form_mango_f002',
    trialId: 'trial_mango_1',
    code: 'F002',
    name: 'Chitosan Coating 1.0%',
    description: 'Natural polysaccharide chitosan antimicrobial coating.',
    chemicalType: 'Polysaccharide'
  },
  {
    id: 'form_mango_f003',
    trialId: 'trial_mango_1',
    code: 'F003',
    name: 'GreenSkn Mango Active V2',
    description: 'Enhanced GreenSkn formulation containing botanical essential oil micro-capsules.',
    chemicalType: 'GreenSkn Bio-Shield'
  }
];

// Helper to generate realistic fruit SVG data URI for sample test images
export function generateFruitSampleDataUri(fruit: string, label: string): string {
  const colorMap: Record<string, { bg1: string; bg2: string; fruitColor: string; stemColor: string }> = {
    Apple: { bg1: '#FEF2F2', bg2: '#FEE2E2', fruitColor: '#EF4444', stemColor: '#78350F' },
    Mango: { bg1: '#FFFBEB', bg2: '#FEF3C7', fruitColor: '#F59E0B', stemColor: '#92400E' },
    Banana: { bg1: '#FEFCE8', bg2: '#FEF08A', fruitColor: '#EAB308', stemColor: '#854D0E' },
    Avocado: { bg1: '#F0FDF4', bg2: '#DCFCE7', fruitColor: '#15803D', stemColor: '#14532D' }
  };

  const palette = colorMap[fruit] || colorMap['Apple'];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200" viewBox="0 0 1600 1200">
    <defs>
      <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${palette.bg1}" />
        <stop offset="100%" stop-color="${palette.bg2}" />
      </linearGradient>
      <radialGradient id="fruitGrad" cx="35%" cy="35%" r="65%">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.4" />
        <stop offset="20%" stop-color="${palette.fruitColor}" />
        <stop offset="100%" stop-color="#701A75" stop-opacity="0.8" />
      </radialGradient>
      <filter id="shadow" x="-10%" y="-10%" width="130%" height="130%">
        <feDropShadow dx="0" dy="25" stdDeviation="20" flood-color="#000000" flood-opacity="0.15" />
      </filter>
    </defs>
    
    <!-- Neutral Laboratory Background -->
    <rect width="1600" height="1200" fill="url(#bgGrad)" />
    
    <!-- Calibration Scale Grid -->
    <g stroke="#CBD5E1" stroke-width="2" opacity="0.3">
      <line x1="200" y1="0" x2="200" y2="1200" />
      <line x1="1400" y1="0" x2="1400" y2="1200" />
      <line x1="0" y1="200" x2="1600" y2="200" />
      <line x1="0" y1="1000" x2="1600" y2="1000" />
    </g>

    <!-- Lab Scale Marker -->
    <rect x="1320" y="1040" width="220" height="40" rx="8" fill="#1E293B" opacity="0.8" />
    <text x="1430" y="1066" fill="#FFFFFF" font-family="monospace" font-size="20" font-weight="bold" text-anchor="middle">5.0 cm SCALE</text>

    <!-- Main Fruit Illustration -->
    <g filter="url(#shadow)">
      <!-- Stem -->
      <path d="M 800, 380 Q 810, 310 840, 270" stroke="${palette.stemColor}" stroke-width="24" stroke-linecap="round" fill="none" />
      <!-- Leaf -->
      <path d="M 815, 330 C 860, 290 920, 320 900, 360 C 850, 380 820, 350 815, 330 Z" fill="#22C55E" />
      <!-- Fruit Body -->
      <circle cx="800" cy="620" r="260" fill="${palette.fruitColor}" />
      <circle cx="800" cy="620" r="260" fill="url(#fruitGrad)" />
    </g>

    <!-- Specimen Stamp Tag -->
    <rect x="80" y="80" width="480" height="140" rx="16" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="4" />
    <text x="110" y="130" fill="#0F172A" font-family="sans-serif" font-size="28" font-weight="800">GreenSkn R&amp;D Lab</text>
    <text x="110" y="168" fill="#059669" font-family="monospace" font-size="22" font-weight="bold">${label}</text>
    <text x="110" y="198" fill="#64748B" font-family="sans-serif" font-size="16">Resolution: 1600x1200 px (4:3) | JPEG 85%</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const INITIAL_CAPTURED_IMAGES: CapturedImage[] = [
  {
    id: 'img_001',
    googleDriveFileId: '1GDrv_apple_f003_001',
    driveUrl: 'https://drive.google.com/file/d/1GDrv_apple_f003_001/view',
    driveFolderPath: 'GreenSkn/Apple/Trial_001/Formulation_F003',
    projectId: 'proj_apple',
    projectName: 'Apple Preservation Trial',
    trialId: 'trial_apple_1',
    trialCode: 'EXP001',
    trialName: 'Trial 1 - Cold Storage (4°C)',
    formulationId: 'form_apple_f003',
    formulationCode: 'F003',
    formulationName: 'GreenSkn Bio-Protective Coating',
    fruitType: 'Apple',
    observationDay: 5,
    sequenceNo: 1,
    fileName: 'Apple_EXP001_F003_20260728_001.jpg',
    capturedBy: 'usr_001',
    capturedByName: 'Akshi Gupta',
    capturedAt: '2026-07-28T08:30:12-07:00',
    uploadedAt: '2026-07-28T08:30:24-07:00',
    originalSizeKb: 5240,
    optimizedSizeKb: 512,
    width: 1600,
    height: 1200,
    qualityJpeg: 85,
    compressionRatioPct: 90.2,
    thumbnailBase64: generateFruitSampleDataUri('Apple', 'Apple_EXP001_F003_20260728_001.jpg'),
    fullBase64: generateFruitSampleDataUri('Apple', 'Apple_EXP001_F003_20260728_001.jpg'),
    status: 'completed',
    aiAnalysis: {
      freshnessScore: 94,
      firmnessEstimate: 'Firm (Optimal)',
      colorIndex: 'Uniform bright crimson (92%)',
      surfaceDefects: [
        { type: 'browning', severity: 'None', coveragePct: 0 },
        { type: 'dehydration', severity: 'None', coveragePct: 0 }
      ],
      shelfLifeEstDays: 18,
      observationSummary: 'Honeycrisp specimen exhibits excellent cuticle integrity. Zero gloss loss or micro-cracking observed under 85% JPEG resolution.',
      aiConfidence: 0.96
    }
  },
  {
    id: 'img_002',
    googleDriveFileId: '1GDrv_apple_f001_002',
    driveUrl: 'https://drive.google.com/file/d/1GDrv_apple_f001_002/view',
    driveFolderPath: 'GreenSkn/Apple/Trial_001/Formulation_F001',
    projectId: 'proj_apple',
    projectName: 'Apple Preservation Trial',
    trialId: 'trial_apple_1',
    trialCode: 'EXP001',
    trialName: 'Trial 1 - Cold Storage (4°C)',
    formulationId: 'form_apple_f001',
    formulationCode: 'F001',
    formulationName: 'Control (Untreated)',
    fruitType: 'Apple',
    observationDay: 5,
    sequenceNo: 2,
    fileName: 'Apple_EXP001_F001_20260728_002.jpg',
    capturedBy: 'usr_001',
    capturedByName: 'Akshi Gupta',
    capturedAt: '2026-07-28T08:35:00-07:00',
    uploadedAt: '2026-07-28T08:35:11-07:00',
    originalSizeKb: 4890,
    optimizedSizeKb: 480,
    width: 1600,
    height: 1200,
    qualityJpeg: 85,
    compressionRatioPct: 90.1,
    thumbnailBase64: generateFruitSampleDataUri('Apple', 'Apple_EXP001_F001_20260728_002.jpg'),
    fullBase64: generateFruitSampleDataUri('Apple', 'Apple_EXP001_F001_20260728_002.jpg'),
    status: 'completed',
    aiAnalysis: {
      freshnessScore: 71,
      firmnessEstimate: 'Soft',
      colorIndex: 'Dull reddish-yellow with localized browning',
      surfaceDefects: [
        { type: 'dehydration', severity: 'Medium', coveragePct: 12 },
        { type: 'bruising', severity: 'Low', coveragePct: 5 }
      ],
      shelfLifeEstDays: 5,
      observationSummary: 'Control specimen shows early stage moisture loss and skin shriveling on calyx side.',
      aiConfidence: 0.92
    }
  },
  {
    id: 'img_003',
    googleDriveFileId: '1GDrv_mango_f003_001',
    driveUrl: 'https://drive.google.com/file/d/1GDrv_mango_f003_001/view',
    driveFolderPath: 'GreenSkn/Mango/Trial_001/Formulation_F003',
    projectId: 'proj_mango',
    projectName: 'Mango Shelf Life Study',
    trialId: 'trial_mango_1',
    trialCode: 'EXP010',
    trialName: 'Trial 1 - High Humidity Chamber',
    formulationId: 'form_mango_f003',
    formulationCode: 'F003',
    formulationName: 'GreenSkn Mango Active V2',
    fruitType: 'Mango',
    observationDay: 7,
    sequenceNo: 1,
    fileName: 'Mango_EXP010_F003_20260728_001.jpg',
    capturedBy: 'usr_001',
    capturedByName: 'Akshi Gupta',
    capturedAt: '2026-07-28T09:12:44-07:00',
    uploadedAt: '2026-07-28T09:12:54-07:00',
    originalSizeKb: 6100,
    optimizedSizeKb: 540,
    width: 1600,
    height: 1200,
    qualityJpeg: 85,
    compressionRatioPct: 91.1,
    thumbnailBase64: generateFruitSampleDataUri('Mango', 'Mango_EXP010_F003_20260728_001.jpg'),
    fullBase64: generateFruitSampleDataUri('Mango', 'Mango_EXP010_F003_20260728_001.jpg'),
    status: 'completed',
    aiAnalysis: {
      freshnessScore: 91,
      firmnessEstimate: 'Firm (Optimal)',
      colorIndex: 'Golden yellow with green blush (85%)',
      surfaceDefects: [
        { type: 'fungal growth', severity: 'None', coveragePct: 0 }
      ],
      shelfLifeEstDays: 14,
      observationSummary: 'Alphonso mango treated with GreenSkn V2 displays zero anthracnose spots at Day 7.',
      aiConfidence: 0.95
    }
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log_001',
    timestamp: '2026-07-28T08:29:50-07:00',
    userId: 'usr_001',
    userName: 'Akshi Gupta',
    role: 'research_associate',
    action: 'Login',
    details: 'Logged into GreenSkn Mobile PWA from Chrome Android',
    status: 'Success'
  },
  {
    id: 'log_002',
    timestamp: '2026-07-28T08:30:12-07:00',
    userId: 'usr_001',
    userName: 'Akshi Gupta',
    role: 'research_associate',
    action: 'Image Capture',
    details: 'Captured specimen photo for Apple Preservation Trial (EXP001 - F003)',
    status: 'Success'
  },
  {
    id: 'log_003',
    timestamp: '2026-07-28T08:30:14-07:00',
    userId: 'usr_001',
    userName: 'Akshi Gupta',
    role: 'research_associate',
    action: 'Image Optimization',
    details: 'Engine auto-compressed image from 5.24 MB to 512 KB (90.2% reduction)',
    status: 'Success'
  },
  {
    id: 'log_004',
    timestamp: '2026-07-28T08:30:24-07:00',
    userId: 'usr_001',
    userName: 'Akshi Gupta',
    role: 'research_associate',
    action: 'Google Drive Upload',
    details: 'Uploaded Apple_EXP001_F003_20260728_001.jpg to GreenSkn/Apple/Trial_001/Formulation_F003',
    status: 'Success'
  }
];
