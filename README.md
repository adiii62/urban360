# Urban360: Smarter Cities, Better Services
### Municipal Asset Management & GIS Spatial Intelligence Platform
**Developed for the Seva Innovation Challenge 2026 — Pilot: Raigarh Municipal Corporation (Wards 1–5)**

🌐 **Live Web Preview**: [https://adiii62.github.io/urban360/](https://adiii62.github.io/urban360/)  
📦 **GitHub Repository**: [https://github.com/adiii62/urban360](https://github.com/adiii62/urban360)

[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?style=flat&logo=vite)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?style=flat&logo=tailwind-css)](https://tailwindcss.com/)
[![SQLite](https://img.shields.io/badge/SQLite-sql.js-003B57?style=flat&logo=sqlite)](https://sql.js.org/)
[![Leaflet](https://img.shields.io/badge/GIS-Leaflet%20%2B%20Google%20Maps-199900?style=flat&logo=leaflet)](https://leafletjs.com/)

---

## 🌟 Executive Overview
**Urban360** is a production-grade, interactive Municipal Planning & Infrastructure Asset Management platform engineered specifically for Indian Urban Local Bodies (ULBs). It integrates spatial GIS layers, real-time Google Maps telemetry, citizen grievance triage, automated gap analysis, work order dispatch, and mobile field survey logging into a unified municipal command center.

---

## 🚀 Key Modules & Capabilities

### 1. 🌐 Interactive GIS Command Center
- **Google Maps Integration**: Stream official Google Maps tiles directly under municipal vector boundaries:
  - 🗺️ **Google Roadmap / Streets**: Detailed vector road hierarchies and commercial points of interest.
  - 🛰️ **Google Satellite Hybrid**: High-resolution optical satellite imagery with street name overlays.
  - ⛰️ **Google Topographic Terrain**: Elevation contours and hillshade topography.
  - 🚦 **Google Live Traffic**: Real-time traffic congestion telemetry.
- **Multiple Basemaps**: Civic Light (CartoDB Positron), Esri World Imagery, 3D Cadastral Digital Twin, and Cyanotype Blueprint.
- **Choropleth Analytics**: Dynamic ward shading by *Critical Defect Density* and *Citizen Grievance Volume*.
- **500m Service-Gap Buffers**: Accessibility buffer rings around civic parks and stormwater drains to identify underserved residential pockets.
- **Realistic 3D Elements**: 3D extruded cadastral land parcels, LiDAR laser scanning plane, isometric buildings with active beacons, and animated swaying tree canopies.

### 2. 🗂️ Spatial Asset Registry
- Comprehensive searchable inventory of all municipal infrastructure (Roads, Drains, Streetlights, Civic Parks).
- Filterable by Ward, Asset Category, Condition (`Good`, `Fair`, `Critical`), and Data Provenance (`FIELD_VERIFIED` vs `LEGACY_CSV`).
- **Bulk Verification**: Empower ward engineers to ground-audit and batch-verify assets.
- **1-Click Municipal Data Import**: Supports CSV/GeoJSON ingestion with a pre-configured 1-click Ward 5 expansion demo dataset.
- Direct **Google Maps Navigation Links** for field personnel.

### 3. 📋 Work Orders & Dispatch Kanban
- End-to-end lifecycle tracking: `Pending Approval` → `Assigned to Field Team` → `In Progress` → `Resolved (Verified)`.
- Automatic closed-loop sync: Resolving a work order automatically transitions linked critical assets back to `Good` condition on the live GIS map and updates citizen grievance statuses.

### 4. 👥 Citizen Service Desk & RBAC
- Role-Based Access Control (RBAC):
  - **Municipal Commissioner**: Executive approvals, spatial gap analysis, budget allocation.
  - **Chief Town Planner**: Zoning policy, buffer analysis, master planning.
  - **Ward Field Engineer**: Ground inspection, survey logging, work order execution.
  - **Citizen Helpdesk Officer**: Grievance intake, SLA tracking, asset linkage.
  - **Citizen Portal**: Public ward transparency and authenticated complaint filing with phone verification.

### 5. 📱 Mobile Field Survey Mode
- Dedicated GPS audit logging station for linemen and junior engineers.
- Coordinate capture with auto-detected ward boundaries and nearest-asset detection within 350m.

### 6. 📊 Pilot Impact & Baseline Analytics
- Municipal ROI scorecard comparing fragmented legacy workflows against Urban360:
  - Average grievance resolution time reduced from **14 days to 3.5 days**.
  - **94.2% Citizen SLA Compliance**.
  - Preventive maintenance cost savings calculated in real-time.

---

## 🛠️ Technology Stack
- **Frontend Core**: React 18, TypeScript, Vite
- **Backend & Database**: Node.js, Express 5, WebAssembly SQLite (`sql.js`) with REST API (`/api/*`) & RBAC session middleware
- **GIS / Mapping**: Leaflet, React-Leaflet, Google Maps Tiles & API Integration, OpenStreetMap, Esri World Imagery, 3D Cadastral Digital Twin
- **Exports & Localization**: Multi-sheet Excel (`xlsx`), Executive Council Brief (`jspdf` + `jspdf-autotable`), Bilingual (`EN` | `हिं`)
- **Styling & UI**: Tailwind CSS, Lucide React Icons, JetBrains Mono (tabular coordinates)
- **Analytics**: Recharts with role-based KPIs & live ROI calculations

---

## 💻 Local Installation & Setup

```bash
# 1. Clone the repository
git clone https://github.com/adiii62/urban360.git
cd urban360

# 2. Install dependencies
npm install

# 3. Build frontend & run full-stack server (API + Web on port 3000)
npm run build
npm run server
```

---

## 🏛️ Pilot Deployment
- **ULB**: Raigarh Municipal Corporation (Chhattisgarh)
- **Coverage**: Wards 01 to 04 (Expansion: Ward 05 Ganj Mandi)
- **Challenge**: Seva Innovation Challenge 2026
