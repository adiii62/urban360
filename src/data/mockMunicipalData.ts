import { WardInfo, LandUsePolygon, MunicipalAsset, CitizenComplaint, WorkOrder } from '../types';

export const RAIGARH_CENTER: [number, number] = [21.8974, 83.3950];

export const INITIAL_WARDS: WardInfo[] = [
  {
    id: 1,
    name: "Ward 1: Kotwali & Subhash Chowk",
    code: "RMC-W01",
    councillor: "Smt. Sunita Agrawal (Ward Representative)",
    population: 20590,
    areaSqKm: 1.45,
    populationDensity: 14200,
    healthScore: 78,
    baselineAvgResolutionDays: 14.0,
    monthlyBudgetInr: 2500000,
    color: "#3B82F6", // Blue
    boundary: [
      [21.8950, 83.3880],
      [21.9030, 83.3910],
      [21.9025, 83.3995],
      [21.8935, 83.3970],
      [21.8950, 83.3880]
    ]
  },
  {
    id: 2,
    name: "Ward 2: Sanjay Complex & Kirodimal Colony",
    code: "RMC-W02",
    councillor: "Shri Rajesh Sharma (Ward Representative)",
    population: 30240,
    areaSqKm: 1.80,
    populationDensity: 16800,
    healthScore: 61,
    baselineAvgResolutionDays: 16.5,
    monthlyBudgetInr: 3200000,
    color: "#F59E0B", // Amber
    boundary: [
      [21.9030, 83.3910],
      [21.9130, 83.3930],
      [21.9120, 83.4045],
      [21.9025, 83.3995],
      [21.9030, 83.3910]
    ]
  },
  {
    id: 3,
    name: "Ward 3: Chakradhar Nagar & Boerdad Industrial Area",
    code: "RMC-W03",
    councillor: "Shri Amit Patel (Ward Representative)",
    population: 22080,
    areaSqKm: 2.30,
    populationDensity: 9600,
    healthScore: 52,
    baselineAvgResolutionDays: 18.0,
    monthlyBudgetInr: 2800000,
    color: "#EF4444", // Crimson
    boundary: [
      [21.8935, 83.3970],
      [21.9025, 83.3995],
      [21.9010, 83.4130],
      [21.8880, 83.4110],
      [21.8890, 83.3990],
      [21.8935, 83.3970]
    ]
  },
  {
    id: 4,
    name: "Ward 4: Kabir Chowk & Marine Drive Riverfront",
    code: "RMC-W04",
    councillor: "Dr. Meena Rathore (Ward Representative)",
    population: 17010,
    areaSqKm: 2.10,
    populationDensity: 8100,
    healthScore: 84,
    baselineAvgResolutionDays: 11.5,
    monthlyBudgetInr: 2200000,
    color: "#10B981", // Emerald
    boundary: [
      [21.8860, 83.3870],
      [21.8950, 83.3880],
      [21.8935, 83.3970],
      [21.8890, 83.3990],
      [21.8795, 83.3920],
      [21.8860, 83.3870]
    ]
  },
  {
    id: 5,
    name: "Ward 5: Ganj Mandi & Railway Station Colony",
    code: "RMC-W05",
    councillor: "Shri Santosh Dewangan (Ward Representative)",
    population: 19450,
    areaSqKm: 1.65,
    populationDensity: 11780,
    healthScore: 72,
    baselineAvgResolutionDays: 13.0,
    monthlyBudgetInr: 2400000,
    color: "#8B5CF6", // Purple
    boundary: [
      [21.8980, 83.4020],
      [21.9050, 83.4050],
      [21.9030, 83.4150],
      [21.8940, 83.4120],
      [21.8980, 83.4020]
    ]
  }
];

export const INITIAL_LAND_USE_POLYGONS: LandUsePolygon[] = [
  {
    id: "LU-COM-01",
    name: "Sanjay Commercial Wholesale Market Zone",
    zone: "Commercial",
    wardId: 2,
    color: "#F97316", // Orange
    opacity: 0.28,
    coordinates: [
      [21.9035, 83.3920],
      [21.9080, 83.3935],
      [21.9075, 83.3985],
      [21.9030, 83.3970],
      [21.9035, 83.3920]
    ]
  },
  {
    id: "LU-RES-01",
    name: "Kirodimal Colony Residential Cluster",
    zone: "Residential",
    wardId: 2,
    color: "#3B82F6", // Blue
    opacity: 0.24,
    coordinates: [
      [21.9080, 83.3935],
      [21.9125, 83.3945],
      [21.9115, 83.4035],
      [21.9075, 83.3985],
      [21.9080, 83.3935]
    ]
  },
  {
    id: "LU-IND-01",
    name: "Boerdad Heavy Rail-Transit & Logistics Zone",
    zone: "Industrial",
    wardId: 3,
    color: "#A855F7", // Purple
    opacity: 0.28,
    coordinates: [
      [21.8940, 83.4010],
      [21.9015, 83.4025],
      [21.8995, 83.4115],
      [21.8895, 83.4095],
      [21.8940, 83.4010]
    ]
  },
  {
    id: "LU-GRN-01",
    name: "Kelo River Promenade & Ecological Green Belt",
    zone: "Public Green",
    wardId: 4,
    color: "#10B981", // Emerald
    opacity: 0.30,
    coordinates: [
      [21.8865, 83.3875],
      [21.8945, 83.3885],
      [21.8920, 83.3935],
      [21.8810, 83.3915],
      [21.8865, 83.3875]
    ]
  },
  {
    id: "LU-COM-02",
    name: "Kotwali Central Bazaar & Civic Plaza",
    zone: "Commercial",
    wardId: 1,
    color: "#F97316",
    opacity: 0.25,
    coordinates: [
      [21.8965, 83.3895],
      [21.9015, 83.3915],
      [21.9010, 83.3955],
      [21.8960, 83.3940],
      [21.8965, 83.3895]
    ]
  }
];

export const INITIAL_ASSETS: MunicipalAsset[] = [
  // --- WARD 1 (Kotwali & Subhash Chowk) ---
  {
    id: "AST-RD-101",
    name: "Subhash Chowk Main Arterial Corridor",
    category: "road",
    wardId: 1,
    wardName: "Kotwali & Subhash Chowk",
    coordinates: [21.8985, 83.3932],
    landUseZone: "Commercial",
    condition: "fair",
    lastSurveyDate: "2026-02-10",
    inspectorName: "Er. Ramesh Verma (JE Civil)",
    estimatedRepairCost: 145000,
    specifications: {
      "Corridor Length": "1.2 km",
      "Pavement Type": "Dense Bituminous Macadam",
      "Surface Cracking": "18%",
      "Daily Traffic Volume": "24,000 PCU"
    },
    isHighPriorityGap: false,
    priorityScore: 58,
    priorityReason: "Moderate rutting at Subhash Chowk intersection.",
    citizenComplaintCount: 2,
    photoUrl: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=600&q=80",
    notes: "Requires micro-surfacing before monsoon."
  },
  {
    id: "AST-DR-102",
    name: "Kotwali Bazaar Stormwater Primary Drain",
    category: "drain",
    wardId: 1,
    wardName: "Kotwali & Subhash Chowk",
    coordinates: [21.8970, 83.3915],
    landUseZone: "Commercial",
    condition: "critical",
    lastSurveyDate: "2026-02-14",
    inspectorName: "Er. Ramesh Verma (JE Civil)",
    estimatedRepairCost: 280000,
    specifications: {
      "Drain Type": "Covered RCC Box Culvert",
      "Cross Section": "1.8m x 1.2m",
      "Silt Deposition": "68% Clogged",
      "Discharge Point": "Kelo River Canal Outfall"
    },
    isHighPriorityGap: true,
    priorityScore: 92,
    priorityReason: "Severe commercial silt accumulation; 68% blocked with plastic waste. Flash flooding risk.",
    citizenComplaintCount: 4,
    linkedWorkOrderId: "WO-2026-041",
    photoUrl: "https://images.unsplash.com/photo-1541888946425-d0fbb18615f3?auto=format&fit=crop&w=600&q=80",
    notes: "Emergency mechanized desilting needed immediately."
  },
  {
    id: "AST-SL-103",
    name: "Old Court Road Smart LED Corridor",
    category: "streetlight",
    wardId: 1,
    wardName: "Kotwali & Subhash Chowk",
    coordinates: [21.8998, 83.3905],
    landUseZone: "Commercial",
    condition: "good",
    lastSurveyDate: "2026-02-16",
    inspectorName: "Praveen Sahu (Lineman In-charge)",
    estimatedRepairCost: 18000,
    specifications: {
      "Total Poles": "32 Octagonal Poles",
      "Luminaire Wattage": "90W Philips Smart LED",
      "Average Lux Level": "34 Lux",
      "Power Factor": "0.96"
    },
    isHighPriorityGap: false,
    priorityScore: 18,
    citizenComplaintCount: 0,
    notes: "Feeder panel operating optimally via automated timer."
  },
  {
    id: "AST-PK-104",
    name: "Gandhi Smriti Heritage Children's Park",
    category: "park",
    wardId: 1,
    wardName: "Kotwali & Subhash Chowk",
    coordinates: [21.8962, 83.3952],
    landUseZone: "Public Green",
    condition: "good",
    lastSurveyDate: "2026-02-05",
    inspectorName: "Smt. Shweta Thakur (Horticulture Officer)",
    estimatedRepairCost: 25000,
    specifications: {
      "Total Area": "4,200 sq m",
      "Canopy Trees": "64 Native Neem & Peepal",
      "Open Gym Units": "8 operational units",
      "Solar Illumination": "Fully Functional"
    },
    isHighPriorityGap: false,
    priorityScore: 12,
    citizenComplaintCount: 0,
    photoUrl: "https://images.unsplash.com/photo-1519331379826-f10be5486c6f?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "AST-RD-105",
    name: "Ganj Mandi Feeder Link Road",
    category: "road",
    wardId: 1,
    wardName: "Kotwali & Subhash Chowk",
    coordinates: [21.9015, 83.3965],
    landUseZone: "Commercial",
    condition: "fair",
    lastSurveyDate: "2026-02-12",
    inspectorName: "Er. Ramesh Verma (JE Civil)",
    estimatedRepairCost: 95000,
    specifications: {
      "Length": "650 m",
      "Carriageway Width": "5.5 m",
      "Pothole Count": "11 minor pits",
      "Drainage Provision": "Unlined Masonry"
    },
    isHighPriorityGap: false,
    priorityScore: 46,
    citizenComplaintCount: 1
  },
  {
    id: "AST-SL-106",
    name: "Bada Bazaar Foot-Over-Bridge High Mast",
    category: "streetlight",
    wardId: 1,
    wardName: "Kotwali & Subhash Chowk",
    coordinates: [21.8988, 83.3970],
    landUseZone: "Commercial",
    condition: "critical",
    lastSurveyDate: "2026-02-17",
    inspectorName: "Praveen Sahu (Lineman In-charge)",
    estimatedRepairCost: 65000,
    specifications: {
      "Mast Height": "16 m High-Mast Tower",
      "Fittings": "8 x 200W Floodlights",
      "Fault": "Phase Surge Tripping / 5 Fixtures Blown",
      "Public Safety Hazard": "High Pedestrian Density Area"
    },
    isHighPriorityGap: true,
    priorityScore: 88,
    priorityReason: "High-mast tower non-functional for 9 consecutive days in high footfall market zone.",
    citizenComplaintCount: 5,
    linkedWorkOrderId: "WO-2026-042"
  },

  // --- WARD 2 (Sanjay Complex & Kirodimal Colony) ---
  {
    id: "AST-RD-201",
    name: "Sanjay Complex Wholesale Ring Road",
    category: "road",
    wardId: 2,
    wardName: "Sanjay Complex & Kirodimal Colony",
    coordinates: [21.9055, 83.3945],
    landUseZone: "Commercial",
    condition: "critical",
    lastSurveyDate: "2026-02-11",
    inspectorName: "Er. Alok Tiwari (AE PWD-ULB)",
    estimatedRepairCost: 480000,
    specifications: {
      "Length": "1.4 km",
      "Carriageway": "Dual Lane Bituminous",
      "Deep Edge Potholes": "24 Large Craters",
      "Truck Axle Loading": "High Heavy Commercial Vehicles"
    },
    isHighPriorityGap: true,
    priorityScore: 95,
    priorityReason: "Severe cratering causing commercial transit breakdown and repeated citizen complaints.",
    citizenComplaintCount: 7,
    linkedWorkOrderId: "WO-2026-043",
    photoUrl: "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "AST-DR-202",
    name: "Kirodimal Colony Master Outfall Sump",
    category: "drain",
    wardId: 2,
    wardName: "Sanjay Complex & Kirodimal Colony",
    coordinates: [21.9090, 83.3975],
    landUseZone: "Residential",
    condition: "critical",
    lastSurveyDate: "2026-02-15",
    inspectorName: "Er. Alok Tiwari (AE PWD-ULB)",
    estimatedRepairCost: 320000,
    specifications: {
      "Type": "Stormwater Culvert Channel",
      "Length": "850 m",
      "Inflow Catchment": "14,000 Residents",
      "Obstruction": "Construction debris & weed choking"
    },
    isHighPriorityGap: true,
    priorityScore: 91,
    priorityReason: "Sump inlet jammed with masonry debris; low-lying colony will flood upon monsoon onset.",
    citizenComplaintCount: 6,
    linkedWorkOrderId: "WO-2026-044"
  },
  {
    id: "AST-SL-203",
    name: "Kirodimal Hospital Access Road Lighting",
    category: "streetlight",
    wardId: 2,
    wardName: "Sanjay Complex & Kirodimal Colony",
    coordinates: [21.9110, 83.3995],
    landUseZone: "Residential",
    condition: "good",
    lastSurveyDate: "2026-02-13",
    inspectorName: "Rakesh Barik (Lineman)",
    estimatedRepairCost: 15000,
    specifications: {
      "Poles": "26 Tubular Steel Poles",
      "Fixtures": "60W LED Surya",
      "Operating Uptime": "98.5%",
      "Control": "Automatic Photocell Sensor"
    },
    isHighPriorityGap: false,
    priorityScore: 15,
    citizenComplaintCount: 0
  },
  {
    id: "AST-PK-204",
    name: "Kirodimal Colony Senior Citizen Eco-Park",
    category: "park",
    wardId: 2,
    wardName: "Sanjay Complex & Kirodimal Colony",
    coordinates: [21.9078, 83.4010],
    landUseZone: "Residential",
    condition: "fair",
    lastSurveyDate: "2026-01-29",
    inspectorName: "Smt. Shweta Thakur (Horticulture Officer)",
    estimatedRepairCost: 75000,
    specifications: {
      "Area": "6,500 sq m",
      "Walking Track": "400 m Interlocking Paver Track (Repairs needed)",
      "Benches": "18 Granite Slabs (3 Damaged)",
      "Drip Irrigation": "Partially Functional"
    },
    isHighPriorityGap: false,
    priorityScore: 42,
    citizenComplaintCount: 2,
    notes: "Walking track paver blocks uneven due to tree root heaving."
  },
  {
    id: "AST-RD-205",
    name: "Vivekanand Vidya Mandir School Link Road",
    category: "road",
    wardId: 2,
    wardName: "Sanjay Complex & Kirodimal Colony",
    coordinates: [21.9122, 83.3960],
    landUseZone: "Residential",
    condition: "fair",
    lastSurveyDate: "2026-02-08",
    inspectorName: "Er. Alok Tiwari (AE PWD-ULB)",
    estimatedRepairCost: 120000,
    specifications: {
      "Length": "800 m",
      "Width": "6.0 m Paver Block Road",
      "Speed Calming": "2 Speed Breakers (Faded paint)",
      "School Zone Safety": "Needs Zebra Marking"
    },
    isHighPriorityGap: false,
    priorityScore: 50,
    citizenComplaintCount: 3
  },
  {
    id: "AST-DR-206",
    name: "Railway Colony Border Drain",
    category: "drain",
    wardId: 2,
    wardName: "Sanjay Complex & Kirodimal Colony",
    coordinates: [21.9042, 83.3985],
    landUseZone: "Residential",
    condition: "good",
    lastSurveyDate: "2026-02-01",
    inspectorName: "Er. Ramesh Verma (JE Civil)",
    estimatedRepairCost: 30000,
    specifications: {
      "Length": "950 m",
      "Type": "Precast Concrete U-Drain",
      "Silt Level": "Normal (15%)",
      "Covering": "Heavy Duty CI Grating"
    },
    isHighPriorityGap: false,
    priorityScore: 20,
    citizenComplaintCount: 0
  },
  {
    id: "AST-SL-207",
    name: "Agrasen Chowk to ITI Connector Road Lights",
    category: "streetlight",
    wardId: 2,
    wardName: "Sanjay Complex & Kirodimal Colony",
    coordinates: [21.9065, 83.3925],
    landUseZone: "Commercial",
    condition: "fair",
    lastSurveyDate: "2026-02-07",
    inspectorName: "Rakesh Barik (Lineman)",
    estimatedRepairCost: 42000,
    specifications: {
      "Poles": "18 Poles",
      "Issues": "4 lamps flickering, cable joints exposed",
      "Lux": "19 Lux"
    },
    isHighPriorityGap: false,
    priorityScore: 48,
    citizenComplaintCount: 2
  },

  // --- WARD 3 (Chakradhar Nagar & Boerdad Industrial Zone) ---
  {
    id: "AST-RD-301",
    name: "Boerdad Heavy Freight Corridor",
    category: "road",
    wardId: 3,
    wardName: "Chakradhar Nagar & Boerdad Industrial Area",
    coordinates: [21.8955, 83.4045],
    landUseZone: "Industrial",
    condition: "critical",
    lastSurveyDate: "2026-02-02",
    inspectorName: "Er. Vivek Mahant (JE Industrial)",
    estimatedRepairCost: 750000,
    specifications: {
      "Length": "2.4 km",
      "Surface": "Heavy Concrete Paver & WBM",
      "Damage": "Sub-base subsidence & asphalt stripping",
      "Heavy Vehicle Ratio": "65% Loaded Dumpers"
    },
    isHighPriorityGap: true,
    priorityScore: 94,
    priorityReason: "Heavy axle transit route with extensive structural alligator cracking and deep ruts.",
    citizenComplaintCount: 8,
    linkedWorkOrderId: "WO-2026-045",
    photoUrl: "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "AST-DR-302",
    name: "Boerdad Industrial Effluent Discharge Trunk Line",
    category: "drain",
    wardId: 3,
    wardName: "Chakradhar Nagar & Boerdad Industrial Area",
    coordinates: [21.8915, 83.4065],
    landUseZone: "Industrial",
    condition: "critical",
    lastSurveyDate: "2026-02-09",
    inspectorName: "Er. Vivek Mahant (JE Industrial)",
    estimatedRepairCost: 540000,
    specifications: {
      "Type": "Heavy Duty Trapezoidal Open Channel",
      "Width": "3.5 m",
      "Chemical Sludge": "55% Capacity Blocked",
      "Treatment Link": "Raigarh Common STP Inflow"
    },
    isHighPriorityGap: true,
    priorityScore: 96,
    priorityReason: "Sludge stagnation causing toxic backflow during heavy downpours into nearby Chakradhar settlements.",
    citizenComplaintCount: 9,
    linkedWorkOrderId: "WO-2026-046"
  },
  {
    id: "AST-SL-303",
    name: "Chakradhar Nagar Railway Crossing Dark Spot",
    category: "streetlight",
    wardId: 3,
    wardName: "Chakradhar Nagar & Boerdad Industrial Area",
    coordinates: [21.8980, 83.4080],
    landUseZone: "Residential",
    condition: "critical",
    lastSurveyDate: "2026-02-12",
    inspectorName: "Praveen Sahu (Lineman In-charge)",
    estimatedRepairCost: 78000,
    specifications: {
      "Stretch": "600 m Level-Crossing Approach",
      "Defunct Fixtures": "14 of 16 Streetlights Burnt",
      "Lux Level": "< 3 Lux (Pitch Black)",
      "Vulnerability": "Night-time worker transit & safety hazard"
    },
    isHighPriorityGap: true,
    priorityScore: 89,
    priorityReason: "Critical dark zone on railway approach route; zero illumination for factory night shifts.",
    citizenComplaintCount: 6,
    linkedWorkOrderId: "WO-2026-047"
  },
  {
    id: "AST-PK-304",
    name: "Chakradhar Nagar Community Memorial Park",
    category: "park",
    wardId: 3,
    wardName: "Chakradhar Nagar & Boerdad Industrial Area",
    coordinates: [21.8928, 83.4015],
    landUseZone: "Public Green",
    condition: "fair",
    lastSurveyDate: "2026-01-20",
    inspectorName: "Smt. Shweta Thakur (Horticulture Officer)",
    estimatedRepairCost: 110000,
    specifications: {
      "Area": "8,200 sq m",
      "Lighting": "Solar lights need battery replacement",
      "Boundary Wall": "12 m section collapsed",
      "Play Equipment": "Swing set needs welding"
    },
    isHighPriorityGap: false,
    priorityScore: 49,
    citizenComplaintCount: 3
  },
  {
    id: "AST-RD-305",
    name: "Shanti Nagar Colony Approach Road",
    category: "road",
    wardId: 3,
    wardName: "Chakradhar Nagar & Boerdad Industrial Area",
    coordinates: [21.8995, 83.4020],
    landUseZone: "Residential",
    condition: "good",
    lastSurveyDate: "2026-02-15",
    inspectorName: "Er. Ramesh Verma (JE Civil)",
    estimatedRepairCost: 20000,
    specifications: {
      "Length": "900 m",
      "Type": "Newly laid CC Pavement (M30 Grade)",
      "Quality Audit": "Passed CQC Test",
      "Drainage": "Integral Kerb Channel"
    },
    isHighPriorityGap: false,
    priorityScore: 10,
    citizenComplaintCount: 0
  },
  {
    id: "AST-SL-306",
    name: "Boerdad Warehouse Bypass Corridor Lights",
    category: "streetlight",
    wardId: 3,
    wardName: "Chakradhar Nagar & Boerdad Industrial Area",
    coordinates: [21.8905, 83.4100],
    landUseZone: "Industrial",
    condition: "fair",
    lastSurveyDate: "2026-02-04",
    inspectorName: "Rakesh Barik (Lineman)",
    estimatedRepairCost: 35000,
    specifications: {
      "Poles": "22 Poles",
      "Condition": "Low lux output due to industrial dust coating",
      "Uptime": "84%"
    },
    isHighPriorityGap: false,
    priorityScore: 40,
    citizenComplaintCount: 1
  },

  // --- WARD 4 (Kabir Chowk & Marine Drive Riverfront) ---
  {
    id: "AST-PK-401",
    name: "Kelo Marine Drive Waterfront Promenade & Botanical Park",
    category: "park",
    wardId: 4,
    wardName: "Kabir Chowk & Marine Drive Riverfront",
    coordinates: [21.8885, 83.3910],
    landUseZone: "Public Green",
    condition: "good",
    lastSurveyDate: "2026-02-16",
    inspectorName: "Smt. Shweta Thakur (Horticulture Officer)",
    estimatedRepairCost: 45000,
    specifications: {
      "Riverfront Promenade": "2.2 km Waterfront Deck",
      "Greenery": "14,000 Ornamental Shrubs & Palms",
      "Jogging Track": "Synthetic Rubber EPDM Surface",
      "Automated Sprinklers": "Fully Operational"
    },
    isHighPriorityGap: false,
    priorityScore: 14,
    citizenComplaintCount: 0,
    photoUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "AST-RD-402",
    name: "Kabir Chowk Boulevard Avenue",
    category: "road",
    wardId: 4,
    wardName: "Kabir Chowk & Marine Drive Riverfront",
    coordinates: [21.8910, 83.3940],
    landUseZone: "Residential",
    condition: "good",
    lastSurveyDate: "2026-02-14",
    inspectorName: "Er. Ramesh Verma (JE Civil)",
    estimatedRepairCost: 35000,
    specifications: {
      "Length": "1.8 km 4-Lane Divided Highway",
      "Median": "Drip-irrigated Bougainvillea Median",
      "Riding Quality Index": "Excellent (IRI 2.1)",
      "Signage": "Reflective Retro-reflective Boards Installed"
    },
    isHighPriorityGap: false,
    priorityScore: 16,
    citizenComplaintCount: 0
  },
  {
    id: "AST-DR-403",
    name: "Riverside Ghat Retention Drain & Bioswale",
    category: "drain",
    wardId: 4,
    wardName: "Kabir Chowk & Marine Drive Riverfront",
    coordinates: [21.8845, 83.3895],
    landUseZone: "Public Green",
    condition: "fair",
    lastSurveyDate: "2026-02-06",
    inspectorName: "Er. Ramesh Verma (JE Civil)",
    estimatedRepairCost: 85000,
    specifications: {
      "Type": "Ecological Stone Pitching Channel",
      "Length": "1.1 km",
      "Condition": "Minor riverbank scouring after winter release",
      "Safety": "Gabion wall intact"
    },
    isHighPriorityGap: false,
    priorityScore: 38,
    citizenComplaintCount: 1
  },
  {
    id: "AST-SL-404",
    name: "Marine Drive Solar Decorative Poles",
    category: "streetlight",
    wardId: 4,
    wardName: "Kabir Chowk & Marine Drive Riverfront",
    coordinates: [21.8868, 83.3930],
    landUseZone: "Public Green",
    condition: "good",
    lastSurveyDate: "2026-02-17",
    inspectorName: "Praveen Sahu (Lineman In-charge)",
    estimatedRepairCost: 12000,
    specifications: {
      "Poles": "48 Heritage Victorian Cast Iron Poles",
      "Luminaires": "Warm 45W LED Lamps",
      "Sensor": "Dusk-to-Dawn IoT Hub Controlled",
      "Efficiency": "100% Active"
    },
    isHighPriorityGap: false,
    priorityScore: 10,
    citizenComplaintCount: 0
  },
  {
    id: "AST-RD-405",
    name: "Transport Nagar Link Bypass",
    category: "road",
    wardId: 4,
    wardName: "Kabir Chowk & Marine Drive Riverfront",
    coordinates: [21.8825, 83.3960],
    landUseZone: "Industrial",
    condition: "critical",
    lastSurveyDate: "2026-02-10",
    inspectorName: "Er. Vivek Mahant (JE Industrial)",
    estimatedRepairCost: 390000,
    specifications: {
      "Length": "1.3 km",
      "Damage": "Shoulder erosion & severe water retention",
      "Accident Prone": "Yes, 3 night skidding reports"
    },
    isHighPriorityGap: true,
    priorityScore: 87,
    priorityReason: "Severe road edge collapse and water retention posing immediate hazard to heavy transport.",
    citizenComplaintCount: 4,
    linkedWorkOrderId: "WO-2026-048"
  },
  {
    id: "AST-DR-406",
    name: "Kabir Nagar Slum Resettlement Drain",
    category: "drain",
    wardId: 4,
    wardName: "Kabir Chowk & Marine Drive Riverfront",
    coordinates: [21.8898, 83.3975],
    landUseZone: "Residential",
    condition: "fair",
    lastSurveyDate: "2026-02-03",
    inspectorName: "Er. Ramesh Verma (JE Civil)",
    estimatedRepairCost: 90000,
    specifications: {
      "Length": "720 m",
      "Type": "Open Brick Masonry Drain",
      "Obstruction": "Household solid waste in culvert mouths",
      "Hygiene Factor": "Requires bioculture spray"
    },
    isHighPriorityGap: false,
    priorityScore: 52,
    citizenComplaintCount: 3
  },
  {
    id: "AST-PK-407",
    name: "Chhatrapati Shivaji Krida Maidan",
    category: "park",
    wardId: 4,
    wardName: "Kabir Chowk & Marine Drive Riverfront",
    coordinates: [21.8835, 83.3905],
    landUseZone: "Public Green",
    condition: "good",
    lastSurveyDate: "2026-02-15",
    inspectorName: "Smt. Shweta Thakur (Horticulture Officer)",
    estimatedRepairCost: 30000,
    specifications: {
      "Area": "12,000 sq m Multi-sport Ground",
      "Floodlights": "4 Mast Towers Operational",
      "Cricket Pitch": "Clay Bound Maintained",
      "Drinking Water": "RO Water ATM Installed"
    },
    isHighPriorityGap: false,
    priorityScore: 11,
    citizenComplaintCount: 0
  },
  {
    id: "AST-SL-408",
    name: "Gitanjali Enclave Residential Internal Streetlights",
    category: "streetlight",
    wardId: 4,
    wardName: "Kabir Chowk & Marine Drive Riverfront",
    coordinates: [21.8925, 83.3915],
    landUseZone: "Residential",
    condition: "good",
    lastSurveyDate: "2026-02-12",
    inspectorName: "Praveen Sahu (Lineman In-charge)",
    estimatedRepairCost: 15000,
    specifications: {
      "Poles": "20 GI Poles",
      "Wattage": "45W LED",
      "Coverage": "100% lit lanes",
      "Aesthetics": "Concealed underground cabling"
    },
    isHighPriorityGap: false,
    priorityScore: 12,
    citizenComplaintCount: 0
  }
];

export const INITIAL_COMPLAINTS: CitizenComplaint[] = [
  {
    id: "CMP-2026-101",
    ticketNumber: "RMC-GRV-8821",
    title: "Deep crater causing daily two-wheeler accidents",
    description: "Huge pothole at the bend right in front of Sanjay Complex Vegetable Market. During evenings, commuters and auto-rickshaws frequently lose balance.",
    category: "road",
    wardId: 2,
    wardName: "Sanjay Complex & Kirodimal Colony",
    assetId: "AST-RD-201",
    citizenName: "Vikas Dewangan",
    phone: "+91 98271 44521",
    coordinates: [21.9052, 83.3948],
    urgency: "high",
    status: "Work Order Created",
    submittedAt: "2026-02-16 09:30",
    upvotes: 42
  },
  {
    id: "CMP-2026-102",
    ticketNumber: "RMC-GRV-8824",
    title: "Primary storm drain overflowing into commercial shops",
    description: "Plastic sacks and silt have choked the culvert near Kotwali Thana. Foul smell and sewage water spilling on customer walkway.",
    category: "drain",
    wardId: 1,
    wardName: "Kotwali & Subhash Chowk",
    assetId: "AST-DR-102",
    citizenName: "Priya Sahu",
    phone: "+91 94252 88109",
    coordinates: [21.8968, 83.3912],
    urgency: "high",
    status: "Work Order Created",
    submittedAt: "2026-02-16 11:15",
    upvotes: 35
  },
  {
    id: "CMP-2026-103",
    ticketNumber: "RMC-GRV-8829",
    title: "Dark stretch at Chakradhar Railway Crossing",
    description: "All streetlights between gate no. 4 and factory road are dead for past two weeks. Women shift workers feel very unsafe walking home.",
    category: "streetlight",
    wardId: 3,
    wardName: "Chakradhar Nagar & Boerdad Industrial Area",
    assetId: "AST-SL-303",
    citizenName: "Kavita Sidar",
    phone: "+91 97531 22904",
    coordinates: [21.8982, 83.4078],
    urgency: "high",
    status: "Work Order Created",
    submittedAt: "2026-02-15 19:40",
    upvotes: 56
  },
  {
    id: "CMP-2026-104",
    ticketNumber: "RMC-GRV-8831",
    title: "Industrial toxic sludge overflowing into open gutter",
    description: "Thick chemical discharge backing up from Boerdad Industrial channel towards the residential houses of Lane 3. Urgent vacuum dredging needed.",
    category: "drain",
    wardId: 3,
    wardName: "Chakradhar Nagar & Boerdad Industrial Area",
    assetId: "AST-DR-302",
    citizenName: "Hemant Banjare",
    phone: "+91 88392 67101",
    coordinates: [21.8918, 83.4062],
    urgency: "high",
    status: "Work Order Created",
    submittedAt: "2026-02-17 08:20",
    upvotes: 61
  },
  {
    id: "CMP-2026-105",
    ticketNumber: "RMC-GRV-8835",
    title: "Broken boundary wall allowing stray cattle into kids park",
    description: "A 10-meter stretch of the boundary wall fell during rains at Chakradhar Memorial Park. Cows and dogs enter the playground and litter the grass.",
    category: "park",
    wardId: 3,
    wardName: "Chakradhar Nagar & Boerdad Industrial Area",
    assetId: "AST-PK-304",
    citizenName: "Anand Mishra",
    phone: "+91 93012 33418",
    coordinates: [21.8931, 83.4018],
    urgency: "medium",
    status: "Under Review",
    submittedAt: "2026-02-17 14:10",
    upvotes: 18
  },
  {
    id: "CMP-2026-106",
    ticketNumber: "RMC-GRV-8839",
    title: "High mast tower blackout at Bada Bazaar junction",
    description: "The 16m high-mast lights at the footbridge have been off for over a week. Crowded crossing becomes perilous after 7 PM.",
    category: "streetlight",
    wardId: 1,
    wardName: "Kotwali & Subhash Chowk",
    assetId: "AST-SL-106",
    citizenName: "Mohd. Tariq",
    phone: "+91 91118 76543",
    coordinates: [21.8990, 83.3972],
    urgency: "high",
    status: "Work Order Created",
    submittedAt: "2026-02-17 18:50",
    upvotes: 38
  },
  {
    id: "CMP-2026-107",
    ticketNumber: "RMC-GRV-8842",
    title: "Road shoulder collapse on Transport Nagar bypass",
    description: "Edge of the road has crumbled into the earthen ditch. Two mini trucks got stuck while reversing yesterday.",
    category: "road",
    wardId: 4,
    wardName: "Kabir Chowk & Marine Drive Riverfront",
    assetId: "AST-RD-405",
    citizenName: "Balram Yadav",
    phone: "+91 98934 11290",
    coordinates: [21.8828, 83.3958],
    urgency: "high",
    status: "Work Order Created",
    submittedAt: "2026-02-18 07:45",
    upvotes: 29
  },
  {
    id: "CMP-2026-108",
    ticketNumber: "RMC-GRV-8848",
    title: "Flickering street lamps near Agrasen Chowk",
    description: "Sparks flying from the feeder pillar junction box during evening power switch-on. Risk of short circuit.",
    category: "streetlight",
    wardId: 2,
    wardName: "Sanjay Complex & Kirodimal Colony",
    assetId: "AST-SL-207",
    citizenName: "Sunil Agrawal",
    phone: "+91 94060 55432",
    coordinates: [21.9067, 83.3927],
    urgency: "medium",
    status: "Under Review",
    submittedAt: "2026-02-18 10:15",
    upvotes: 14
  },
  {
    id: "CMP-2026-109",
    ticketNumber: "RMC-GRV-8850",
    title: "Broken interlocking pavers on morning walking track",
    description: "Tree roots have uplifted paver slabs in Kirodimal Senior Citizen Park. Multiple elders have tripped during morning walks.",
    category: "park",
    wardId: 2,
    wardName: "Sanjay Complex & Kirodimal Colony",
    assetId: "AST-PK-204",
    citizenName: "R.K. Gupta (Retd. Principal)",
    phone: "+91 98263 77801",
    coordinates: [21.9080, 83.4012],
    urgency: "medium",
    status: "Submitted",
    submittedAt: "2026-02-18 16:30",
    upvotes: 22
  }
];

export const INITIAL_WORK_ORDERS: WorkOrder[] = [
  {
    id: "WO-2026-041",
    workOrderNumber: "RMC-WO-041",
    title: "Mechanized Desilting & Sump De-choking of Kotwali Drain",
    description: "Deploy suction super-sucker tanker and excavate hardened silt along 400m stretch of RCC covered drain near Kotwali Bazaar.",
    assetId: "AST-DR-102",
    assetName: "Kotwali Bazaar Stormwater Primary Drain",
    category: "drain",
    wardId: 1,
    wardName: "Kotwali & Subhash Chowk",
    status: "in_progress",
    priority: "high",
    estimatedBudget: 280000,
    actualSpent: 195000,
    assignedContractor: "M/s Swachh Raigarh Civic Solutions",
    engineerInCharge: "Er. Ramesh Verma (JE Civil)",
    createdAt: "2026-02-15 10:00",
    dueDate: "2026-02-23",
    progressLogs: [
      {
        timestamp: "2026-02-15 10:00",
        status: "pending_approval",
        note: "Work order drafted after automated gap alert and multiple citizen complaints.",
        updatedBy: "Er. Ramesh Verma",
        role: "Junior Engineer"
      },
      {
        timestamp: "2026-02-15 14:30",
        status: "assigned",
        note: "Municipal Commissioner sanctioned priority emergency fund. Assigned to M/s Swachh Raigarh.",
        updatedBy: "Dr. Sandeep K. (IAS)",
        role: "Municipal Commissioner"
      },
      {
        timestamp: "2026-02-16 08:30",
        status: "in_progress",
        note: "Suction truck deployed at site. First 180m desilted; approx 14 tonnes plastic and silt cleared.",
        updatedBy: "Er. Ramesh Verma",
        role: "Junior Engineer"
      }
    ]
  },
  {
    id: "WO-2026-042",
    workOrderNumber: "RMC-WO-042",
    title: "Emergency Control Panel Replacement for High-Mast Tower",
    description: "Procure and replace 8 x 200W IP66 LED modules and overhaul control timer MCB panel at Bada Bazaar Footbridge.",
    assetId: "AST-SL-106",
    assetName: "Bada Bazaar Foot-Over-Bridge High Mast",
    category: "streetlight",
    wardId: 1,
    wardName: "Kotwali & Subhash Chowk",
    status: "assigned",
    priority: "high",
    estimatedBudget: 65000,
    assignedContractor: "Raigarh Electricals & Switchgear Ltd.",
    engineerInCharge: "Praveen Sahu (Lineman In-charge)",
    createdAt: "2026-02-17 11:00",
    dueDate: "2026-02-22",
    progressLogs: [
      {
        timestamp: "2026-02-17 11:00",
        status: "pending_approval",
        note: "Emergency requisition submitted due to night-time safety risk.",
        updatedBy: "Praveen Sahu",
        role: "Lineman In-charge"
      },
      {
        timestamp: "2026-02-17 16:00",
        status: "assigned",
        note: "Purchase order issued for Philips 200W modular fixtures.",
        updatedBy: "Er. Alok Tiwari",
        role: "Assistant Engineer"
      }
    ]
  },
  {
    id: "WO-2026-043",
    workOrderNumber: "RMC-WO-043",
    title: "Dense Bituminous Cold-Patching on Sanjay Wholesale Ring Road",
    description: "Level 24 deep crater potholes with high-performance polymer modified cold-mix asphalt, compact with 10-tonne roller, and apply tack coat.",
    assetId: "AST-RD-201",
    assetName: "Sanjay Complex Wholesale Ring Road",
    category: "road",
    wardId: 2,
    wardName: "Sanjay Complex & Kirodimal Colony",
    status: "in_progress",
    priority: "high",
    estimatedBudget: 480000,
    actualSpent: 310000,
    assignedContractor: "Chhattisgarh Infra Buildtech Pvt Ltd",
    engineerInCharge: "Er. Alok Tiwari (AE PWD-ULB)",
    createdAt: "2026-02-13 14:00",
    dueDate: "2026-02-21",
    progressLogs: [
      {
        timestamp: "2026-02-13 14:00",
        status: "pending_approval",
        note: "Automated trigger: 7 citizen complaints + Critical condition score.",
        updatedBy: "System Automated Gap Engine",
        role: "Urban360 AI Core"
      },
      {
        timestamp: "2026-02-14 09:30",
        status: "assigned",
        note: "Contractor mobilized batching plant trucks.",
        updatedBy: "Er. Alok Tiwari",
        role: "Assistant Engineer"
      },
      {
        timestamp: "2026-02-15 22:00",
        status: "in_progress",
        note: "Night shift resurfacing commenced to prevent commercial traffic dislocation. 65% area completed.",
        updatedBy: "Er. Alok Tiwari",
        role: "Assistant Engineer"
      }
    ]
  },
  {
    id: "WO-2026-044",
    workOrderNumber: "RMC-WO-044",
    title: "Excavation and Choke Removal at Kirodimal Master Sump",
    description: "Clear construction slurry and concrete debris obstructing water entry into the primary stormwater canal before pre-monsoon shower.",
    assetId: "AST-DR-202",
    assetName: "Kirodimal Colony Master Outfall Sump",
    category: "drain",
    wardId: 2,
    wardName: "Sanjay Complex & Kirodimal Colony",
    status: "pending_approval",
    priority: "high",
    estimatedBudget: 320000,
    assignedContractor: "Raigarh Municipal Zone-2 Rapid Gang",
    engineerInCharge: "Er. Alok Tiwari (AE PWD-ULB)",
    createdAt: "2026-02-16 15:45",
    dueDate: "2026-02-25",
    progressLogs: [
      {
        timestamp: "2026-02-16 15:45",
        status: "pending_approval",
        note: "Field survey flagged critical risk of residential waterlogging. Awaiting Commissioner sanction.",
        updatedBy: "Er. Alok Tiwari",
        role: "Assistant Engineer"
      }
    ]
  },
  {
    id: "WO-2026-045",
    workOrderNumber: "RMC-WO-045",
    title: "Subgrade Stabilization & Rigid Concrete Overlay on Boerdad Corridor",
    description: "Milling deteriorated asphalt, installing geo-grid reinforcement, and pouring 250mm thick M40 concrete pavement to withstand heavy mining trailers.",
    assetId: "AST-RD-301",
    assetName: "Boerdad Heavy Freight Corridor",
    category: "road",
    wardId: 3,
    wardName: "Chakradhar Nagar & Boerdad Industrial Area",
    status: "pending_approval",
    priority: "high",
    estimatedBudget: 750000,
    assignedContractor: "Kelo Construction & Mining Roads",
    engineerInCharge: "Er. Vivek Mahant (JE Industrial)",
    createdAt: "2026-02-17 17:00",
    dueDate: "2026-03-05",
    progressLogs: [
      {
        timestamp: "2026-02-17 17:00",
        status: "pending_approval",
        note: "Tender estimate prepared under District Mineral Foundation (DMF) Urban grant.",
        updatedBy: "Er. Vivek Mahant",
        role: "Junior Engineer"
      }
    ]
  },
  {
    id: "WO-2026-046",
    workOrderNumber: "RMC-WO-046",
    title: "Chemical Sludge Extraction & Neutralization at Industrial Trunk Channel",
    description: "Sludge dredging using long-boom amphibious excavator, lime neutralization, and transfer to designated TSDF landfill site.",
    assetId: "AST-DR-302",
    assetName: "Boerdad Industrial Effluent Discharge Trunk Line",
    category: "drain",
    wardId: 3,
    wardName: "Chakradhar Nagar & Boerdad Industrial Area",
    status: "assigned",
    priority: "high",
    estimatedBudget: 540000,
    assignedContractor: "GreenEnviro Waste Tech Raigarh",
    engineerInCharge: "Er. Vivek Mahant (JE Industrial)",
    createdAt: "2026-02-16 12:00",
    dueDate: "2026-02-28",
    progressLogs: [
      {
        timestamp: "2026-02-16 12:00",
        status: "pending_approval",
        note: "Joint inspection report submitted with State Pollution Control Board.",
        updatedBy: "Er. Vivek Mahant",
        role: "Junior Engineer"
      },
      {
        timestamp: "2026-02-17 10:15",
        status: "assigned",
        note: "Approved by Commissioner under Industrial Environmental Cess pool.",
        updatedBy: "Dr. Sandeep K. (IAS)",
        role: "Municipal Commissioner"
      }
    ]
  },
  {
    id: "WO-2026-038",
    workOrderNumber: "RMC-WO-038",
    title: "Preventive LED Retrofit and Cable Replacement on Kabir Boulevard",
    description: "Replaced 32 malfunctioning incandescent brackets with 45W Philips LED fixtures and replaced damaged underground wiring.",
    assetId: "AST-SL-408",
    assetName: "Gitanjali Enclave Residential Internal Streetlights",
    category: "streetlight",
    wardId: 4,
    wardName: "Kabir Chowk & Marine Drive Riverfront",
    status: "resolved",
    priority: "medium",
    estimatedBudget: 42000,
    actualSpent: 39500,
    assignedContractor: "Raigarh Electricals & Switchgear Ltd.",
    engineerInCharge: "Praveen Sahu (Lineman In-charge)",
    createdAt: "2026-02-08 09:00",
    dueDate: "2026-02-14",
    resolvedAt: "2026-02-13 17:30",
    progressLogs: [
      {
        timestamp: "2026-02-08 09:00",
        status: "pending_approval",
        note: "Ward councillor raised requisition for dark alley security.",
        updatedBy: "Praveen Sahu",
        role: "Lineman In-charge"
      },
      {
        timestamp: "2026-02-09 11:00",
        status: "in_progress",
        note: "Field team installed new luminaires and tested lux output.",
        updatedBy: "Praveen Sahu",
        role: "Lineman In-charge"
      },
      {
        timestamp: "2026-02-13 17:30",
        status: "resolved",
        note: "Full photometric test verified. 100% operational; signed off with ward residents.",
        updatedBy: "Er. Ramesh Verma",
        role: "Junior Engineer"
      }
    ]
  }
];

// Baseline comparison metrics (Pre-Pilot vs Urban360 Pilot)
export const IMPACT_BASELINE_METRICS = {
  prePilot: {
    avgResolutionDays: 14.2,
    slaComplianceRate: 38.5,
    preventiveMaintenanceShare: 18.0, // 82% reactive breakdown repair
    expenditureEmergencyOverhaul: 2840000, // INR ₹28.4 Lakhs
    citizenSatisfactionScore: 41, // 41%
    unmappedGapsRatio: 46.0, // 46% dark spots/choked drains unmapped
    paperApprovalHandoffDays: 5.8
  },
  pilot: {
    avgResolutionDays: 3.4,
    slaComplianceRate: 91.2,
    preventiveMaintenanceShare: 72.0, // 72% proactive scheduled interventions
    expenditurePreventiveSavings: 1250000, // Saved ₹12.5 Lakhs
    citizenSatisfactionScore: 89, // 89%
    gisAssetCoverage: 100, // 100% geo-tagged
    digitalApprovalHandoffHours: 3.2
  }
};

// Initial Real-time Operational Notifications
export const INITIAL_NOTIFICATIONS = [
  {
    id: "NOTIF-001",
    title: "Critical Drain Silt Clustered in Ward 2",
    description: "3 high-urgency waterlogging grievances logged near Sanjay Market Wholesale Corridor. Action required before monsoon.",
    wardId: 2,
    severity: "critical" as const,
    timestamp: "12 mins ago",
    read: false,
    targetCoordinates: [21.9042, 83.3948] as [number, number],
    targetAssetId: "AST-DR-202",
    targetTab: "map" as const
  },
  {
    id: "NOTIF-002",
    title: "SLA Deadline Approaching: WO-2026-041",
    description: "Kotwali Bazaar Stormwater Box Culvert desilting due in 48 hours. Assigned to Raigarh Rapid Response.",
    wardId: 1,
    severity: "warning" as const,
    timestamp: "1 hour ago",
    read: false,
    targetCoordinates: [21.8970, 83.3915] as [number, number],
    targetAssetId: "AST-DR-102",
    targetTab: "work_orders" as const
  },
  {
    id: "NOTIF-003",
    title: "Field Survey Audit Completed in Ward 4",
    description: "Marine Drive Riverfront lighting & pavement verified by Er. Ramesh Verma (100% verified status).",
    wardId: 4,
    severity: "info" as const,
    timestamp: "3 hours ago",
    read: true,
    targetCoordinates: [21.8845, 83.3905] as [number, number],
    targetAssetId: "AST-SL-403",
    targetTab: "registry" as const
  }
];

// Sample Ward 5 Expansion Data for 1-Click Live Import Demo
export const SAMPLE_WARD_5_EXPANSION_ASSETS: MunicipalAsset[] = [
  {
    id: "AST-RD-501",
    assetCode: "ROA-W05-501",
    name: "Station Road Freight Logistics Spine",
    category: "road",
    wardId: 5,
    wardName: "Ward 5: Ganj Mandi & Station Road",
    coordinates: [21.8995, 83.3855],
    landUseZone: "Commercial",
    condition: "critical",
    lastSurveyDate: "2026-02-23",
    inspectorName: "Er. Alok Verma (JE PWD)",
    estimatedRepairCost: 320000,
    specifications: {
      "Corridor Length": "1.4 km",
      "Pavement Type": "Bituminous Concrete",
      "Surface Cracking": "42% Potholed",
      "Daily Traffic Volume": "38,000 PCU"
    },
    isHighPriorityGap: true,
    priorityScore: 94,
    priorityReason: "Heavy axle loading damage; 4 deep crater clusters near Ganj Mandi gate.",
    citizenComplaintCount: 5,
    provenance: "FIELD_VERIFIED",
    verifiedBy: "Er. Alok Verma",
    verifiedDate: "2026-02-23",
    notes: "Requires complete relaying of base bituminous course."
  },
  {
    id: "AST-DR-502",
    assetCode: "DRN-W05-502",
    name: "Ganj Mandi Main Arterial Silt Channel",
    category: "drain",
    wardId: 5,
    wardName: "Ward 5: Ganj Mandi & Station Road",
    coordinates: [21.8988, 83.3842],
    landUseZone: "Commercial",
    condition: "critical",
    lastSurveyDate: "2026-02-20",
    inspectorName: "Er. Alok Verma (JE PWD)",
    estimatedRepairCost: 210000,
    specifications: {
      "Drain Type": "Open Masonry Drain",
      "Cross Section": "1.5m x 1.0m",
      "Silt Deposition": "74% Choked"
    },
    isHighPriorityGap: true,
    priorityScore: 89,
    priorityReason: "Severe organic waste choke causing overflow during light rains.",
    citizenComplaintCount: 3,
    provenance: "LEGACY_CSV",
    verifiedBy: "Surveyor S. K. Gupta",
    verifiedDate: "2025-11-18",
    notes: "Choked with agricultural packaging and commercial silt."
  },
  {
    id: "AST-SL-503",
    assetCode: "STR-W05-503",
    name: "Railway Goods Yard High-Mast Light Tower",
    category: "streetlight",
    wardId: 5,
    wardName: "Ward 5: Ganj Mandi & Station Road",
    coordinates: [21.9015, 83.3860],
    landUseZone: "Industrial",
    condition: "fair",
    lastSurveyDate: "2026-02-18",
    inspectorName: "Praveen Sahu (Lineman)",
    estimatedRepairCost: 65000,
    specifications: {
      "Mast Height": "16 meters",
      "Luminaire Wattage": "4x 250W LED Floodlights",
      "Defect Type": "Timer Switch Desynchronized"
    },
    isHighPriorityGap: false,
    priorityScore: 45,
    citizenComplaintCount: 1,
    provenance: "FIELD_VERIFIED",
    verifiedBy: "Praveen Sahu",
    verifiedDate: "2026-02-18",
    notes: "Contractor scheduled for optical realignment."
  },
  {
    id: "AST-SL-504",
    assetCode: "STR-W05-504",
    name: "Malgodam Accessway Smart LED Line",
    category: "streetlight",
    wardId: 5,
    wardName: "Ward 5: Ganj Mandi & Station Road",
    coordinates: [21.9030, 83.3872],
    landUseZone: "Commercial",
    condition: "critical",
    lastSurveyDate: "2026-02-21",
    inspectorName: "Praveen Sahu (Lineman)",
    estimatedRepairCost: 48000,
    specifications: {
      "Total Poles": "18 Poles",
      "Outages": "11 dark poles",
      "Average Lux Level": "6 Lux (Substandard)"
    },
    isHighPriorityGap: true,
    priorityScore: 82,
    priorityReason: "Dangerous dark spot near railway pedestrian overbridge.",
    citizenComplaintCount: 4,
    provenance: "LEGACY_CSV",
    verifiedBy: "Surveyor S. K. Gupta",
    verifiedDate: "2025-11-18",
    notes: "Direct citizen escalation due to nighttime safety hazard."
  },
  {
    id: "AST-PK-505",
    assetCode: "PRK-W05-505",
    name: "Shaheed Veer Narayan Memorial Community Park",
    category: "park",
    wardId: 5,
    wardName: "Ward 5: Ganj Mandi & Station Road",
    coordinates: [21.8978, 83.3868],
    landUseZone: "Public Green",
    condition: "good",
    lastSurveyDate: "2026-02-12",
    inspectorName: "Smt. Shweta Thakur (Horticulture)",
    estimatedRepairCost: 35000,
    specifications: {
      "Total Area": "3,800 sq m",
      "Canopy Trees": "48 Neem & Gulmohar Trees",
      "Solar Lighting": "100% Operational"
    },
    isHighPriorityGap: false,
    priorityScore: 22,
    citizenComplaintCount: 0,
    provenance: "FIELD_VERIFIED",
    verifiedBy: "Smt. Shweta Thakur",
    verifiedDate: "2026-02-12",
    notes: "Well maintained civic green space with drip irrigation."
  },
  {
    id: "AST-RD-506",
    assetCode: "ROA-W05-506",
    name: "Ganj Mandi Internal Loading Bay Corridor",
    category: "road",
    wardId: 5,
    wardName: "Ward 5: Ganj Mandi & Station Road",
    coordinates: [21.9022, 83.3848],
    landUseZone: "Commercial",
    condition: "good",
    lastSurveyDate: "2026-02-15",
    inspectorName: "Er. Alok Verma (JE PWD)",
    estimatedRepairCost: 55000,
    specifications: {
      "Corridor Length": "850 meters",
      "Pavement Type": "Paver Block Heavy Duty",
      "Drainage Slope": "Adequate 1:100"
    },
    isHighPriorityGap: false,
    priorityScore: 16,
    citizenComplaintCount: 0,
    provenance: "FIELD_VERIFIED",
    verifiedBy: "Er. Alok Verma",
    verifiedDate: "2026-02-15",
    notes: "Heavy duty paver interlocking in good state."
  }
];
