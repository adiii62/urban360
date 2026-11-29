import {
  RealisticBuilding,
  RealisticTreeCluster,
  RealisticTransitRoute,
  RealisticWaterBody,
  RealisticCadastralParcel,
  CadastralElevationIsobar,
  RealisticStateHighway,
  RealisticStateMilestone
} from '../types';

export const REALISTIC_BUILDINGS: RealisticBuilding[] = [
  {
    id: "BLD-GOV-01",
    name: "Raigarh Municipal Corporation (RMC) Central Secretariat",
    type: "government",
    wardId: 1,
    coordinates: [21.8978, 83.3922],
    floors: 5,
    heightMeters: 22,
    occupancy: "Municipal Commissioner Office & Smart City Command Center",
    footprint: [
      [21.8984, 83.3916],
      [21.8984, 83.3928],
      [21.8972, 83.3928],
      [21.8972, 83.3916],
      [21.8984, 83.3916]
    ],
    architecturalStyle: "Contemporary GovTech Reinforced Concrete",
    statusText: "Operational • Solar Powered • 98.4% Structural Health",
    solarCapacityKw: 120
  },
  {
    id: "BLD-HSP-02",
    name: "Kirodimal Memorial District Multi-Specialty Hospital",
    type: "hospital",
    wardId: 2,
    coordinates: [21.9095, 83.3988],
    floors: 6,
    heightMeters: 26,
    occupancy: "550 Bed Government Hospital & 24/7 Trauma Emergency",
    footprint: [
      [21.9102, 83.3980],
      [21.9102, 83.3996],
      [21.9088, 83.3996],
      [21.9088, 83.3980],
      [21.9102, 83.3980]
    ],
    architecturalStyle: "Medical Grade Modular Block with Rooftop Helipad",
    statusText: "24/7 Active • Continuous Oxygen & ICU Backup Active",
    solarCapacityKw: 85
  },
  {
    id: "BLD-COM-03",
    name: "Sanjay Commercial Wholesale Mandi & Agro Trade Hub",
    type: "commercial",
    wardId: 2,
    coordinates: [21.9048, 83.3938],
    floors: 4,
    heightMeters: 18,
    occupancy: "Wholesale Grain, Produce & Commercial Logistics (420 Vendors)",
    footprint: [
      [21.9056, 83.3930],
      [21.9056, 83.3948],
      [21.9040, 83.3948],
      [21.9040, 83.3930],
      [21.9056, 83.3930]
    ],
    architecturalStyle: "Steel Truss Commercial Complex with Internal Warehousing",
    statusText: "High Footfall Commercial Zone • Fire Safety Audited 2026",
    solarCapacityKw: 60
  },
  {
    id: "BLD-TRN-04",
    name: "Chakradhar Nagar Multi-Modal Railway Freight Terminal",
    type: "transit",
    wardId: 3,
    coordinates: [21.8968, 83.4072],
    floors: 3,
    heightMeters: 15,
    occupancy: "South East Central Railway Cargo Yard & Container Stacking",
    footprint: [
      [21.8976, 83.4062],
      [21.8976, 83.4082],
      [21.8960, 83.4082],
      [21.8960, 83.4062],
      [21.8976, 83.4062]
    ],
    architecturalStyle: "Heavy Rail Transit Logistics Hangar",
    statusText: "Automated Gantry Cranes Active • 4 Rail Sidings",
    solarCapacityKw: 150
  },
  {
    id: "BLD-IND-05",
    name: "Boerdad Heavy Power & Structural Engineering Works",
    type: "industrial",
    wardId: 3,
    coordinates: [21.8908, 83.4088],
    floors: 4,
    heightMeters: 32,
    occupancy: "Industrial Fabrication, Heavy Rolling & Thermal Component Plant",
    footprint: [
      [21.8918, 83.4078],
      [21.8918, 83.4098],
      [21.8898, 83.4098],
      [21.8898, 83.4078],
      [21.8918, 83.4078]
    ],
    architecturalStyle: "Heavy Industrial Foundry with Dual Flue Chimneys",
    statusText: "Air Emission Continuous Telemetry Linked to CECB",
    solarCapacityKw: 300
  },
  {
    id: "BLD-CV-06",
    name: "Kelo Marine Drive Waterfront Cultural Pavilion & Ghats",
    type: "civic",
    wardId: 4,
    coordinates: [21.8878, 83.3898],
    floors: 2,
    heightMeters: 12,
    occupancy: "Public Waterfront Promenade, Open-Air Amphitheatre & Boat Club",
    footprint: [
      [21.8885, 83.3890],
      [21.8885, 83.3906],
      [21.8870, 83.3906],
      [21.8870, 83.3890],
      [21.8885, 83.3890]
    ],
    architecturalStyle: "Traditional Chhattisgarhi Terracotta & Modern Glass Pergola",
    statusText: "100% LED Illumination • Rainwater Harvesting Reservoir",
    solarCapacityKw: 45
  }
];

export const REALISTIC_TREE_CLUSTERS: RealisticTreeCluster[] = [
  {
    id: "TREE-01",
    name: "Kelo River Promenade Sacred Neem & Gulmohar Urban Forest",
    species: "Azadirachta indica (Neem), Delonix regia (Gulmohar), Ficus religiosa (Peepal)",
    treeCount: 240,
    canopyDiameterMeters: 85,
    coordinates: [21.8895, 83.3892],
    carbonOffsetKgYear: 5800,
    avgAgeYears: 24,
    wardId: 4
  },
  {
    id: "TREE-02",
    name: "Gandhi Smriti Heritage Banyan & Peepal Grove",
    species: "Ficus benghalensis (Banyan), Ficus virens (Pilkhan)",
    treeCount: 85,
    canopyDiameterMeters: 60,
    coordinates: [21.8955, 83.3948],
    carbonOffsetKgYear: 3200,
    avgAgeYears: 48,
    wardId: 1
  },
  {
    id: "TREE-03",
    name: "Kirodimal Colony Flowering Parkway (Amaltas & Gulmohar)",
    species: "Cassia fistula (Golden Shower), Jacaranda mimosifolia",
    treeCount: 160,
    canopyDiameterMeters: 70,
    coordinates: [21.9072, 83.4002],
    carbonOffsetKgYear: 3900,
    avgAgeYears: 18,
    wardId: 2
  },
  {
    id: "TREE-04",
    name: "Chakradhar Nagar Industrial Green Buffer Belt",
    species: "Bambusa vulgaris (Dense Bamboo), Syzygium cumini (Jamun)",
    treeCount: 310,
    canopyDiameterMeters: 95,
    coordinates: [21.8942, 83.4028],
    carbonOffsetKgYear: 7400,
    avgAgeYears: 15,
    wardId: 3
  },
  {
    id: "TREE-05",
    name: "Indira Vihar Botanical Waterfront Sanctuary",
    species: "Roystonea regia (Royal Palm), Terminalia arjuna (Arjun)",
    treeCount: 195,
    canopyDiameterMeters: 75,
    coordinates: [21.8842, 83.3905],
    carbonOffsetKgYear: 4600,
    avgAgeYears: 22,
    wardId: 4
  },
  {
    id: "TREE-06",
    name: "Sanjay Complex Boundary Green Filter Rows",
    species: "Polyalthia longifolia (False Ashoka), Pongamia pinnata (Karanj)",
    treeCount: 110,
    canopyDiameterMeters: 50,
    coordinates: [21.9022, 83.3955],
    carbonOffsetKgYear: 2600,
    avgAgeYears: 12,
    wardId: 2
  }
];

export const REALISTIC_TRANSIT_ROUTES: RealisticTransitRoute[] = [
  {
    id: "TR-01",
    corridorName: "Subhash Chowk Arterial Commercial Spine",
    wardId: 1,
    coordinates: [
      [21.8950, 83.3905],
      [21.8985, 83.3932],
      [21.9020, 83.3965],
      [21.9055, 83.3945]
    ],
    speedKmph: 32,
    trafficStatus: "moderate"
  },
  {
    id: "TR-02",
    corridorName: "Sanjay Wholesale Ring Road Freight Link",
    wardId: 2,
    coordinates: [
      [21.9035, 83.3920],
      [21.9065, 83.3935],
      [21.9100, 83.3960],
      [21.9125, 83.4010]
    ],
    speedKmph: 22,
    trafficStatus: "congested"
  },
  {
    id: "TR-03",
    corridorName: "Boerdad Heavy Rail Freight Accessway",
    wardId: 3,
    coordinates: [
      [21.8940, 83.3995],
      [21.8955, 83.4045],
      [21.8975, 83.4075],
      [21.8995, 83.4110]
    ],
    speedKmph: 38,
    trafficStatus: "free_flow"
  },
  {
    id: "TR-04",
    corridorName: "Kelo River Boulevard Scenic Drive",
    wardId: 4,
    coordinates: [
      [21.8820, 83.3890],
      [21.8865, 83.3910],
      [21.8910, 83.3940],
      [21.8950, 83.3905]
    ],
    speedKmph: 45,
    trafficStatus: "free_flow"
  }
];

export const REALISTIC_WATER_BODIES: RealisticWaterBody[] = [
  {
    id: "RIVER-KELO-01",
    name: "Kelo River Main Basin & Flow Corridor",
    type: "river",
    depthMeters: 4.8,
    flowRateCusecs: 1420,
    waterQualityIndex: 82,
    coordinates: [
      [21.8790, 83.3870],
      [21.8835, 83.3880],
      [21.8880, 83.3895],
      [21.8930, 83.3905],
      [21.8975, 83.3895],
      [21.9020, 83.3880],
      [21.9025, 83.3905],
      [21.8970, 83.3920],
      [21.8920, 83.3928],
      [21.8870, 83.3915],
      [21.8825, 83.3900],
      [21.8790, 83.3885],
      [21.8790, 83.3870]
    ]
  }
];

export const REALISTIC_CADASTRAL_PARCELS: RealisticCadastralParcel[] = [
  {
    id: "CAD-P-01",
    khasraNo: "Khasra #142/A",
    wardId: 1,
    wardName: "Ward 1: Kotwali & Subhash Chowk",
    coordinates: [21.8986, 83.3932],
    boundary: [
      [21.8992, 83.3926],
      [21.8992, 83.3938],
      [21.8980, 83.3938],
      [21.8980, 83.3926],
      [21.8992, 83.3926]
    ],
    extrudedRoof: [
      [21.8999, 83.3932],
      [21.8999, 83.3944],
      [21.8987, 83.3944],
      [21.8987, 83.3932],
      [21.8999, 83.3932]
    ],
    areaSqM: 1450,
    heightMeters: 24,
    fsi: 2.5,
    zoning: "Commercial High Density",
    ownerType: "Municipal Commercial Lease",
    taxStatus: "Assessed & Paid",
    annualTaxInr: 96000,
    elevationMsl: 218.4,
    landUseColor: "#2563EB"
  },
  {
    id: "CAD-P-02",
    khasraNo: "Khasra #148/2",
    wardId: 1,
    wardName: "Ward 1: Kotwali & Subhash Chowk",
    coordinates: [21.8958, 83.3945],
    boundary: [
      [21.8964, 83.3938],
      [21.8964, 83.3952],
      [21.8952, 83.3952],
      [21.8952, 83.3938],
      [21.8964, 83.3938]
    ],
    extrudedRoof: [
      [21.8970, 83.3943],
      [21.8970, 83.3957],
      [21.8958, 83.3957],
      [21.8958, 83.3943],
      [21.8970, 83.3943]
    ],
    areaSqM: 1680,
    heightMeters: 18,
    fsi: 2.2,
    zoning: "Mixed Use Retail",
    ownerType: "Private Commercial Freehold",
    taxStatus: "Assessed & Paid",
    annualTaxInr: 82000,
    elevationMsl: 217.8,
    landUseColor: "#0284C7"
  },
  {
    id: "CAD-P-03",
    khasraNo: "Khasra #204/1",
    wardId: 2,
    wardName: "Ward 2: Sanjay Complex & Kirodimal Colony",
    coordinates: [21.9054, 83.3942],
    boundary: [
      [21.9062, 83.3934],
      [21.9062, 83.3950],
      [21.9046, 83.3950],
      [21.9046, 83.3934],
      [21.9062, 83.3934]
    ],
    extrudedRoof: [
      [21.9070, 83.3941],
      [21.9070, 83.3957],
      [21.9054, 83.3957],
      [21.9054, 83.3941],
      [21.9070, 83.3941]
    ],
    areaSqM: 2400,
    heightMeters: 28,
    fsi: 3.0,
    zoning: "Agro Wholesale & Logistics",
    ownerType: "Agricultural Produce Market Committee",
    taxStatus: "Municipal Exemption Tier-1",
    annualTaxInr: 125000,
    elevationMsl: 216.2,
    landUseColor: "#F59E0B"
  },
  {
    id: "CAD-P-04",
    khasraNo: "Khasra #212/C",
    wardId: 2,
    wardName: "Ward 2: Sanjay Complex & Kirodimal Colony",
    coordinates: [21.9085, 83.3965],
    boundary: [
      [21.9092, 83.3958],
      [21.9092, 83.3972],
      [21.9078, 83.3972],
      [21.9078, 83.3958],
      [21.9092, 83.3958]
    ],
    extrudedRoof: [
      [21.9098, 83.3963],
      [21.9098, 83.3977],
      [21.9084, 83.3977],
      [21.9084, 83.3963],
      [21.9098, 83.3963]
    ],
    areaSqM: 1950,
    heightMeters: 20,
    fsi: 2.0,
    zoning: "High Density Residential",
    ownerType: "Housing Board Allotment",
    taxStatus: "Assessed & Paid",
    annualTaxInr: 64000,
    elevationMsl: 219.0,
    landUseColor: "#3B82F6"
  },
  {
    id: "CAD-P-05",
    khasraNo: "Khasra #302/1",
    wardId: 3,
    wardName: "Ward 3: Chakradhar Nagar & Boerdad Industrial Area",
    coordinates: [21.8992, 83.4095],
    boundary: [
      [21.9002, 83.4085],
      [21.9002, 83.4105],
      [21.8982, 83.4105],
      [21.8982, 83.4085],
      [21.9002, 83.4085]
    ],
    extrudedRoof: [
      [21.9012, 83.4094],
      [21.9012, 83.4114],
      [21.8992, 83.4114],
      [21.8992, 83.4094],
      [21.9012, 83.4094]
    ],
    areaSqM: 3800,
    heightMeters: 35,
    fsi: 3.5,
    zoning: "Heavy Industrial & Freight Depot",
    ownerType: "State Industrial Development Corp (CSIDC)",
    taxStatus: "Industrial Leasehold",
    annualTaxInr: 210000,
    elevationMsl: 226.5,
    landUseColor: "#8B5CF6"
  },
  {
    id: "CAD-P-06",
    khasraNo: "Khasra #318/B",
    wardId: 3,
    wardName: "Ward 3: Chakradhar Nagar & Boerdad Industrial Area",
    coordinates: [21.8955, 83.4050],
    boundary: [
      [21.8962, 83.4042],
      [21.8962, 83.4058],
      [21.8948, 83.4058],
      [21.8948, 83.4042],
      [21.8962, 83.4042]
    ],
    extrudedRoof: [
      [21.8970, 83.4049],
      [21.8970, 83.4065],
      [21.8956, 83.4065],
      [21.8956, 83.4049],
      [21.8970, 83.4049]
    ],
    areaSqM: 2100,
    heightMeters: 22,
    fsi: 2.2,
    zoning: "Logistics & Warehousing",
    ownerType: "Freight Terminal Terminal Hub",
    taxStatus: "Assessed & Paid",
    annualTaxInr: 110000,
    elevationMsl: 223.1,
    landUseColor: "#6366F1"
  },
  {
    id: "CAD-P-07",
    khasraNo: "Khasra #405/2",
    wardId: 4,
    wardName: "Ward 4: Kabir Chowk & Marine Drive Eco-Zone",
    coordinates: [21.8895, 83.3930],
    boundary: [
      [21.8904, 83.3922],
      [21.8904, 83.3938],
      [21.8886, 83.3938],
      [21.8886, 83.3922],
      [21.8904, 83.3922]
    ],
    extrudedRoof: [
      [21.8911, 83.3928],
      [21.8911, 83.3944],
      [21.8893, 83.3944],
      [21.8893, 83.3928],
      [21.8911, 83.3928]
    ],
    areaSqM: 2850,
    heightMeters: 26,
    fsi: 2.8,
    zoning: "Civic Public & Riverfront Eco-Buffer",
    ownerType: "Raigarh Municipal Corporation",
    taxStatus: "Public Municipal Asset",
    annualTaxInr: 0,
    elevationMsl: 214.6,
    landUseColor: "#10B981"
  },
  {
    id: "CAD-P-08",
    khasraNo: "Khasra #422/A",
    wardId: 4,
    wardName: "Ward 4: Kabir Chowk & Marine Drive Eco-Zone",
    coordinates: [21.8850, 83.3920],
    boundary: [
      [21.8858, 83.3912],
      [21.8858, 83.3928],
      [21.8842, 83.3928],
      [21.8842, 83.3912],
      [21.8858, 83.3912]
    ],
    extrudedRoof: [
      [21.8864, 83.3917],
      [21.8864, 83.3933],
      [21.8848, 83.3933],
      [21.8848, 83.3917],
      [21.8864, 83.3917]
    ],
    areaSqM: 1750,
    heightMeters: 16,
    fsi: 1.8,
    zoning: "Eco-Park Buffer",
    ownerType: "Forest & Municipal Joint Reserve",
    taxStatus: "Protected Zone",
    annualTaxInr: 0,
    elevationMsl: 213.9,
    landUseColor: "#059669"
  }
];

export const CADASTRAL_ELEVATION_ISOBARS: CadastralElevationIsobar[] = [
  {
    id: "ISO-214",
    elevationM: 214,
    center: [21.8870, 83.3910],
    radiusMeters: 750,
    strokeColor: "#0284C7",
    label: "214m MSL (Kelo Basin Lowland)"
  },
  {
    id: "ISO-218",
    elevationM: 218,
    center: [21.8970, 83.3950],
    radiusMeters: 1100,
    strokeColor: "#3B82F6",
    label: "218m MSL (Raigarh Urban Plateau)"
  },
  {
    id: "ISO-224",
    elevationM: 224,
    center: [21.9020, 83.4020],
    radiusMeters: 900,
    strokeColor: "#6366F1",
    label: "224m MSL (Chakradhar Ridge)"
  },
  {
    id: "ISO-230",
    elevationM: 230,
    center: [21.8990, 83.4090],
    radiusMeters: 650,
    strokeColor: "#8B5CF6",
    label: "230m MSL (Boerdad Industrial Highland)"
  }
];

export const REALISTIC_STATE_HIGHWAYS: RealisticStateHighway[] = [
  {
    id: "HWY-NH-49",
    name: "National Highway 49 (Bilaspur - Raigarh - Jharsuguda / Kolkata Corridor)",
    code: "NH 49",
    type: "national",
    coordinates: [
      [21.8750, 83.3720],
      [21.8830, 83.3820],
      [21.8910, 83.3920],
      [21.8970, 83.3990],
      [21.9040, 83.4110],
      [21.9120, 83.4240]
    ],
    shieldPosition: [21.8975, 83.4000],
    color: "#FACC15",
    description: "Primary Interstate Freight Corridor connecting Central India to Eastern Ports (MoRTH / NHAI Standard)",
    speedLimitKmph: 80
  },
  {
    id: "HWY-SH-2",
    name: "Chhattisgarh State Highway 2 (Raigarh - Sarangarh Trunk Road)",
    code: "SH 2",
    type: "state",
    coordinates: [
      [21.8760, 83.4060],
      [21.8850, 83.4020],
      [21.8950, 83.3970],
      [21.9050, 83.3920],
      [21.9150, 83.3880]
    ],
    shieldPosition: [21.8860, 83.4015],
    color: "#38BDF8",
    description: "Chhattisgarh State PWD Arterial Highway with 4-lane median & automated toll check",
    speedLimitKmph: 65
  },
  {
    id: "HWY-BYPASS",
    name: "Raigarh Industrial Bypass Expressway (Heavy Freight Ring)",
    code: "BYPASS",
    type: "bypass",
    coordinates: [
      [21.9060, 83.3780],
      [21.9110, 83.3920],
      [21.9150, 83.4080],
      [21.9170, 83.4220]
    ],
    shieldPosition: [21.9115, 83.3925],
    color: "#4ADE80",
    description: "6-Lane Industrial Bypass diverting heavy mining & steel logistics from city center",
    speedLimitKmph: 70
  }
];

export const REALISTIC_STATE_MILESTONES: RealisticStateMilestone[] = [
  {
    id: "MILE-01",
    state: "Chhattisgarh",
    title: "NHAI Milestone KM 248",
    km: 248,
    highwayCode: "NH 49",
    coordinates: [21.8970, 83.3995],
    type: "national_highway"
  },
  {
    id: "MILE-02",
    state: "Chhattisgarh",
    title: "CG PWD Milestone KM 14",
    km: 14,
    highwayCode: "SH 2",
    coordinates: [21.8855, 83.4018],
    type: "state_pwd"
  },
  {
    id: "MILE-03",
    state: "Chhattisgarh",
    title: "Raigarh District Municipal Gateway",
    km: 0,
    highwayCode: "RMC",
    coordinates: [21.9145, 83.4075],
    type: "state_border"
  }
];

export const REALISTIC_STATE_BORDER_COORDINATES: [number, number][] = [
  [21.8680, 83.3680],
  [21.8820, 83.3740],
  [21.9020, 83.3770],
  [21.9220, 83.3850],
  [21.9320, 83.4100],
  [21.9250, 83.4350]
];
