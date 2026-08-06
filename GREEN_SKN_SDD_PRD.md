# **GreenSkn Smart Image Capture & Upload**

## **Solution Design Document (SDD) & Product Requirements Document (PRD)**

**Version:** 1.0  
**Status:** Draft – Stakeholder Review  
**Prepared By:** Product Management Team  
**Project:** GreenSkn R&D Project Management Platform  
**Module:** Smart Image Capture & Upload  
**Last Updated:** 28 July 2026  

---

## **Document Control**

| Item | Details |
| ----- | ----- |
| Document Name | GreenSkn Smart Image Capture & Upload – Solution Design Document |
| Version | 1.0 |
| Status | Draft |
| Owner | Product Management |
| Intended Audience | Business Stakeholders, R&D Team, Engineering, UX/UI, QA |
| Confidentiality | Internal Use Only |

---

## **Revision History**

| Version | Date | Author | Description |
| ----- | ----- | ----- | ----- |
| 0.1 | Jul 2026 | Product Team | Initial Draft |
| 0.5 | Jul 2026 | Product Team | Added Image Optimization Engine |
| 1.0 | Jul 2026 | Product Team | Stakeholder Review Version |

---

## **1. Executive Summary**

Researchers currently capture photographs using mobile devices and manually upload them to Google Drive. Each image requires manual renaming and placement into the correct folder, resulting in repetitive work, inconsistent naming conventions, and increased chances of human error.

The proposed Smart Image Capture & Upload module automates the entire workflow by enabling users to:
* Capture images directly from the GreenSkn mobile PWA.
* Automatically optimize and compress images (1600×1200 px, JPEG 80–85%).
* Generate standardized filenames (`FruitName_ExperimentID_FormulationID_YYYYMMDD_SequenceNo.jpg`).
* Upload images directly to Google Drive.
* Record metadata in the GreenSkn platform.
* Organize files into predefined folder structures.
* Prepare image data for future AI-assisted analysis.

A key capability introduced in this solution is the **Image Optimization & Standardization Engine**, which ensures that all uploaded images follow a consistent quality standard while significantly reducing storage (~90%) and upload times (~80%).

---

## **2. Business Problem & Objectives**

### **Pain Points**
* Manual image renaming (time-consuming and error-prone).
* Multiple applications required during experiments.
* Inconsistent filenames making search difficult.
* Folder selection mistakes causing misplaced images.
* Large raw image sizes (3MB–15MB) causing slow uploads and high storage costs.
* Lack of metadata linking images to projects, trials, and formulations.

### **Key Objectives**
1. Eliminate manual image renaming (100% compliance).
2. Reduce upload time by over 80% (≤12 seconds/image total).
3. Standardize image quality (1600×1200, 400–700 KB).
4. Reduce Google Drive storage requirements by ≥85%.
5. Ensure 100% traceability linking images to trial metadata.
6. Prepare the dataset for machine vision & AI observation scoring.

---

## **3. Return on Investment (ROI) & Storage Impact**

### **Time Savings**
* **Current Manual Process**: ~60 seconds per image (Capture 5s, Open Drive 10s, Browse Folder 8s, Upload 12s, Rename 20s, Verify 5s).
* **Proposed Automated Process**: ~12 seconds per image (Capture 5s, Auto-Optimization 2s, Auto-Upload & Metadata 5s).
* **Time Savings**: ~80% reduction in administrative overhead (saves ~16.7 hours per 1,000 images).

### **Storage Savings**
* **Original Camera Resolution**: 12MP–48MP (3MB–15MB, avg 5MB).
* **Optimized Specification**: 1600 × 1200 px (4:3 aspect ratio, JPEG Quality 80–85%, avg size 400–700 KB).
* **Storage Reduction**: ~90% reduction in Google Drive storage consumption.

---

## **4. Standard Image Specification**

| Property | Standard Requirement |
| ----- | ----- |
| Format | JPEG (.jpg) |
| Resolution | **1600 × 1200 px** |
| Aspect Ratio | **4:3** |
| JPEG Quality | **80–85%** |
| Expected File Size | **400–700 KB** |
| Thumbnail Size | **320 × 240 px** |
| Color Space | sRGB |
| Orientation | Auto-corrected EXIF |
| Distance & Lighting | 30–40 cm framing, uniform shadow-free lighting |

---

## **5. Standard Naming Convention & Folder Hierarchy**

### **Filename Standard**
`FruitName_ExperimentID_FormulationID_YYYYMMDD_SequenceNo.jpg`

*Example:* `Apple_EXP001_F003_20260728_001.jpg`

### **Google Drive Folder Structure**
```
GreenSkn/
├── Apple/
│   ├── Trial_001/
│   │   ├── Formulation_F001/
│   │   ├── Formulation_F002/
│   │   └── Formulation_F003/
│   └── Trial_002/
├── Mango/
└── Banana/
```

---

## **6. Technical Solution Architecture**

1. **Presentation Layer**: Mobile Progressive Web Application (PWA) with native browser camera access (`navigator.mediaDevices.getUserMedia`) and responsive touch controls.
2. **Image Optimization Engine**: Client-side canvas processor executing EXIF orientation fix, 1600x1200 4:3 crop/resize, JPEG quality compression, and 320x240 thumbnail generation.
3. **Backend Service Layer**: Express API handling user auth, sequence number reservation, Google Drive API upload orchestration, and audit logging.
4. **Metadata & Storage Layer**: PostgreSQL metadata index storing Google Drive File IDs, timestamps, image metrics, and project linkages.
5. **Future AI Vision Engine**: Gemini API multimodal integration analyzing fruit images for browning, firmness, fungal growth, color index, and shelf-life prediction.

---

## **7. Requirement Traceability Matrix**

| Req ID | Module | Description | Target / Metric |
| ----- | ----- | ----- | ----- |
| FR-001 | Auth | Role-based authentication | Project Lead, Research Associate, Admin |
| FR-008 | Camera | PWA smart camera overlay | Centered frame, 30-40cm guide, lighting meter |
| FR-011 | Image Engine | Client-side optimization | 1600×1200 px, 80-85% JPEG quality |
| FR-015 | Naming | Automated standardized filename | 100% compliance, zero manual editing |
| FR-017 | Drive | Automated folder creation & upload | Instant file placement in Google Drive |
| FR-021 | Metadata | Store searchable attributes | Project, Trial, Formulation, Day, Size, User |
| FR-026 | Audit | Activity & upload audit trail | Log captures, retries, downloads, logins |
