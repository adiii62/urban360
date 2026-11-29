import { HousingSociety } from '../types';

export const HOUSING_SOCIETIES: HousingSociety[] = [
  {
    id: "SOC-001",
    name: "Kirodimal Colony Housing Society & Enclave",
    shortName: "Kirodimal Colony",
    registrationNo: "RWA-CG-RGH-2018-024",
    wardId: 2,
    wardName: "Ward 2: Sanjay Complex & Kirodimal Colony",
    coordinates: [21.9075, 83.3965],
    boundary: [
      [21.9050, 83.3940],
      [21.9105, 83.3948],
      [21.9100, 83.3995],
      [21.9045, 83.3985],
      [21.9050, 83.3940]
    ],
    totalPlots: 420,
    totalFlats: 380,
    estimatedResidents: 2150,
    establishedYear: 1998,
    rwaPresident: "Shri Rajesh Sharma (President, RWA)",
    rwaContactPhone: "+91 98271 44521",
    infrastructureHealthScore: 84,
    color: "#2563EB",
    description: "Prestigious planned residential colony featuring 6 internal avenue lanes, dedicated senior citizen park, automated boom barriers, and master stormwater sump.",
    googleMapsPlaceQuery: "Kirodimal Colony, Raigarh, Chhattisgarh",
    gates: [
      {
        id: "GATE-001-A",
        name: "Main North Entry Portal (Boom Barrier & Security Cabin)",
        coordinates: [21.9102, 83.3952],
        type: "main",
        security24x7: true
      },
      {
        id: "GATE-001-B",
        name: "South Culvert Service Gate (Emergency Exit)",
        coordinates: [21.9048, 83.3982],
        type: "service",
        security24x7: true
      }
    ],
    internalAssets: [
      {
        id: "SOCIETY-AST-101",
        name: "100KL Overhead Water Reservoir & Dual Borewell",
        category: "water",
        coordinates: [21.9082, 83.3958],
        status: "operational",
        conditionNotes: "Chlorination plant working; serves all 6 avenue blocks."
      },
      {
        id: "SOCIETY-AST-102",
        name: "Kirodimal Society Senior Citizen Park & Community Hall",
        category: "park",
        coordinates: [21.9070, 83.3972],
        status: "operational",
        conditionNotes: "Walking track, solar pathway lights, and open gym."
      },
      {
        id: "SOCIETY-AST-103",
        name: "Society Step-down Power Transformer (250 kVA)",
        category: "power",
        coordinates: [21.9062, 83.3950],
        status: "operational",
        conditionNotes: "Underground distribution cable box inspected."
      },
      {
        id: "SOCIETY-AST-104",
        name: "Master Internal Outfall Stormwater Sump",
        category: "drain",
        coordinates: [21.9052, 83.3978],
        status: "maintenance_required",
        conditionNotes: "Silt desilting required before upcoming heavy rains."
      }
    ]
  },
  {
    id: "SOC-002",
    name: "Shanti Nagar Co-operative Housing Society",
    shortName: "Shanti Nagar Society",
    registrationNo: "COOP-CG-RGH-2015-112",
    wardId: 1,
    wardName: "Ward 1: Kotwali & Subhash Chowk",
    coordinates: [21.8995, 83.3920],
    boundary: [
      [21.8975, 83.3895],
      [21.9020, 83.3905],
      [21.9015, 83.3945],
      [21.8970, 83.3935],
      [21.8975, 83.3895]
    ],
    totalPlots: 310,
    totalFlats: 280,
    estimatedResidents: 1640,
    establishedYear: 2004,
    rwaPresident: "Smt. Sunita Agrawal (Secretary, Housing Society)",
    rwaContactPhone: "+91 98765 43210",
    infrastructureHealthScore: 88,
    color: "#059669",
    description: "Centrally located registered co-operative housing society adjacent to Subhash Chowk with 100% LED street lighting and active rainwater harvesting.",
    googleMapsPlaceQuery: "Shanti Nagar, Raigarh, Chhattisgarh",
    gates: [
      {
        id: "GATE-002-A",
        name: "Main Kotwali Approach Gate (24x7 Guard)",
        coordinates: [21.9018, 83.3908],
        type: "main",
        security24x7: true
      },
      {
        id: "GATE-002-B",
        name: "East Bazaar Pedestrian Turnstile",
        coordinates: [21.8972, 83.3938],
        type: "service",
        security24x7: false
      }
    ],
    internalAssets: [
      {
        id: "SOCIETY-AST-201",
        name: "Shanti Nagar Community Centre & RWA Office",
        category: "security",
        coordinates: [21.8998, 83.3922],
        status: "operational",
        conditionNotes: "Houses society administrative council and CCTV control room."
      },
      {
        id: "SOCIETY-AST-202",
        name: "Society Central Children's Playground",
        category: "park",
        coordinates: [21.8988, 83.3930],
        status: "operational",
        conditionNotes: "Equipped with solar pole illumination."
      },
      {
        id: "SOCIETY-AST-203",
        name: "Society High-Capacity Rainwater Recharge Well",
        category: "water",
        coordinates: [21.9008, 83.3915],
        status: "operational",
        conditionNotes: "Recharges groundwater aquifer at 45,000 L/hr."
      }
    ]
  },
  {
    id: "SOC-003",
    name: "Chakradhar Nagar Enclave Gated Society",
    shortName: "Chakradhar Enclave",
    registrationNo: "RWA-CG-RGH-2020-058",
    wardId: 3,
    wardName: "Ward 3: Chakradhar Nagar & Boerdad",
    coordinates: [21.8910, 83.4020],
    boundary: [
      [21.8885, 83.3995],
      [21.8940, 83.4005],
      [21.8935, 83.4055],
      [21.8880, 83.4045],
      [21.8885, 83.3995]
    ],
    totalPlots: 520,
    totalFlats: 450,
    estimatedResidents: 2800,
    establishedYear: 2012,
    rwaPresident: "Er. Amit Patel (President, RWA)",
    rwaContactPhone: "+91 94252 88123",
    infrastructureHealthScore: 76,
    color: "#7C3AED",
    description: "Expansive gated township layout with dual wide avenue boulevards, solar streetlights, integrated shopping complex, and sports club.",
    googleMapsPlaceQuery: "Chakradhar Nagar, Raigarh, Chhattisgarh",
    gates: [
      {
        id: "GATE-003-A",
        name: "Enclave Grand Arch Gate (Industrial Bypass Entry)",
        coordinates: [21.8938, 83.4008],
        type: "main",
        security24x7: true
      },
      {
        id: "GATE-003-B",
        name: "South Ring Road Emergency Exit",
        coordinates: [21.8882, 83.4042],
        type: "emergency",
        security24x7: true
      }
    ],
    internalAssets: [
      {
        id: "SOCIETY-AST-301",
        name: "Society Sports Pavilion & Badminton Court",
        category: "park",
        coordinates: [21.8915, 83.4028],
        status: "operational",
        conditionNotes: "Lighted indoor/outdoor courts."
      },
      {
        id: "SOCIETY-AST-302",
        name: "Dual Sump Filtration & Chlorination Plant",
        category: "water",
        coordinates: [21.8925, 83.4015],
        status: "maintenance_required",
        conditionNotes: "Pressure pump valve 2 requires gasket replacement."
      },
      {
        id: "SOCIETY-AST-303",
        name: "CCTV Central Monitoring Tower & Server Hub",
        category: "security",
        coordinates: [21.8935, 83.4010],
        status: "operational",
        conditionNotes: "28 HD camera feeds covering all society lanes."
      }
    ]
  },
  {
    id: "SOC-004",
    name: "Riverfront Palm Greens Gated Society",
    shortName: "Palm Greens Society",
    registrationNo: "RWA-CG-RGH-2022-091",
    wardId: 4,
    wardName: "Ward 4: Marine Drive & Riverfront",
    coordinates: [21.8860, 83.3930],
    boundary: [
      [21.8835, 83.3905],
      [21.8880, 83.3915],
      [21.8875, 83.3960],
      [21.8830, 83.3950],
      [21.8835, 83.3905]
    ],
    totalPlots: 240,
    totalFlats: 240,
    estimatedResidents: 1180,
    establishedYear: 2019,
    rwaPresident: "Smt. Rashmi Dewangan (RWA Secretary)",
    rwaContactPhone: "+91 97524 11990",
    infrastructureHealthScore: 94,
    color: "#0284C7",
    description: "Premium riverfront luxury residential society alongside Kelo River Marine Drive with underground electrical cabling and private riverside jogging track.",
    googleMapsPlaceQuery: "Marine Drive, Raigarh, Chhattisgarh",
    gates: [
      {
        id: "GATE-004-A",
        name: "Marine Drive Riverfront Boulevard Gate",
        coordinates: [21.8878, 83.3918],
        type: "main",
        security24x7: true
      },
      {
        id: "GATE-004-B",
        name: "Kelo River Promenade Walkway Gate",
        coordinates: [21.8832, 83.3948],
        type: "service",
        security24x7: true
      }
    ],
    internalAssets: [
      {
        id: "SOCIETY-AST-401",
        name: "Compact Society Sewage Treatment Plant (STP)",
        category: "drain",
        coordinates: [21.8840, 83.3945],
        status: "operational",
        conditionNotes: "Recycled tertiary treated water powers society landscaping."
      },
      {
        id: "SOCIETY-AST-402",
        name: "Clubhouse, Infinity Pool & Gazebo",
        category: "park",
        coordinates: [21.8865, 83.3935],
        status: "operational",
        conditionNotes: "Grade A municipal compliance."
      },
      {
        id: "SOCIETY-AST-403",
        name: "Underground Power Grid & Solar Inverter Station",
        category: "power",
        coordinates: [21.8872, 83.3925],
        status: "operational",
        conditionNotes: "Zero overhead exposed wiring; 100% underground ducting."
      }
    ]
  },
  {
    id: "SOC-005",
    name: "Railway Officers & Staff Colony Society",
    shortName: "Railway Colony RWA",
    registrationNo: "RAIL-SER-RGH-1982-004",
    wardId: 2,
    wardName: "Ward 2: Sanjay Complex & Kirodimal Colony",
    coordinates: [21.9025, 83.3880],
    boundary: [
      [21.9005, 83.3860],
      [21.9050, 83.3868],
      [21.9045, 83.3905],
      [21.9000, 83.3895],
      [21.9005, 83.3860]
    ],
    totalPlots: 195,
    totalFlats: 195,
    estimatedResidents: 920,
    establishedYear: 1982,
    rwaPresident: "Shri V. K. Nambiar (Colony Welfare Officer)",
    rwaContactPhone: "+91 94060 22345",
    infrastructureHealthScore: 82,
    color: "#D97706",
    description: "Historical Indian Railways residential enclave with lush heritage rain trees, British-era culverts, staff quarters, and dedicated tennis court.",
    googleMapsPlaceQuery: "Railway Colony, Raigarh, Chhattisgarh",
    gates: [
      {
        id: "GATE-005-A",
        name: "Station Road Historic Arch Gate",
        coordinates: [21.9048, 83.3870],
        type: "main",
        security24x7: true
      },
      {
        id: "GATE-005-B",
        name: "Platform Overbridge Pedestrian Gate",
        coordinates: [21.9002, 83.3892],
        type: "service",
        security24x7: false
      }
    ],
    internalAssets: [
      {
        id: "SOCIETY-AST-501",
        name: "Railway Institute Playground & Community Hall",
        category: "park",
        coordinates: [21.9028, 83.3885],
        status: "operational",
        conditionNotes: "Standard green pavilion."
      },
      {
        id: "SOCIETY-AST-502",
        name: "Heritage Masonry Stormwater Outfall",
        category: "drain",
        coordinates: [21.9010, 83.3875],
        status: "maintenance_required",
        conditionNotes: "Requires desilting near platform culvert wall."
      }
    ]
  },
  {
    id: "SOC-006",
    name: "Ganj Mandi Traders & Staff Residential Society",
    shortName: "Ganj Mandi Society",
    registrationNo: "COOP-CG-RGH-2019-073",
    wardId: 5,
    wardName: "Ward 5: Ganj Mandi & Station Road",
    coordinates: [21.8965, 83.3835],
    boundary: [
      [21.8940, 83.3815],
      [21.8985, 83.3822],
      [21.8980, 83.3860],
      [21.8935, 83.3850],
      [21.8940, 83.3815]
    ],
    totalPlots: 260,
    totalFlats: 220,
    estimatedResidents: 1400,
    establishedYear: 2017,
    rwaPresident: "Shri O. P. Agrawal (Mandi Housing Representative)",
    rwaContactPhone: "+91 98261 55678",
    infrastructureHealthScore: 78,
    color: "#EA580C",
    description: "Planned cooperative society built for wholesale mandi merchants and logistics staff featuring heavy-duty interlocking paver internal avenues.",
    googleMapsPlaceQuery: "Ganj Mandi, Raigarh, Chhattisgarh",
    gates: [
      {
        id: "GATE-006-A",
        name: "Mandi Bypass Security Checkpoint",
        coordinates: [21.8982, 83.3824],
        type: "main",
        security24x7: true
      },
      {
        id: "GATE-006-B",
        name: "Freight Corridor Side Gate",
        coordinates: [21.8938, 83.3848],
        type: "service",
        security24x7: true
      }
    ],
    internalAssets: [
      {
        id: "SOCIETY-AST-601",
        name: "Community RO Drinking Water Kiosk",
        category: "water",
        coordinates: [21.8968, 83.3840],
        status: "operational",
        conditionNotes: "Dispenses 5,000L purified water daily."
      },
      {
        id: "SOCIETY-AST-602",
        name: "Society Paver Block Internal Spine Road",
        category: "road",
        coordinates: [21.8955, 83.3832],
        status: "operational",
        conditionNotes: "Heavy duty 80mm interlock pavers in prime condition."
      }
    ]
  }
];
