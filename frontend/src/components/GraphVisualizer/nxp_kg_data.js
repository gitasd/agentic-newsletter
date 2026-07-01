// Real NXP Semiconductors Knowledge Graph Data
// Source: nxp-knowledge-graph-rev-long.md ingested into Neo4j

export const NXP_GRAPH_DATA = {
  nodes: [
    // ── NXPCompany ────────────────────────────────────────────────────────────
    {
      id: "NXP Semiconductors N.V.",
      label: "NXP Semiconductors N.V.",
      type: "NXPCompany",
      description: "NXP Semiconductors (NASDAQ: NXPI) — Leading semiconductor company focused on automotive, industrial & IoT, communication infrastructure, and mobile markets.",
    },

    // ── MarketSegment ─────────────────────────────────────────────────────────
    {
      id: "Automotive",
      label: "Automotive",
      type: "MarketSegment",
      description: "NXP's largest revenue segment — 58% of revenue, $7.11B. Implication weight: Highest — any threat here is existential. Sub-verticals: Software-defined vehicle (SDV), ADAS, Electrification, Body & Comfort.",
    },
    {
      id: "Communication Infrastructure",
      label: "Comm. Infrastructure",
      type: "MarketSegment",
      description: "NXP revenue segment — 13% of revenue, $1.60B. Implication weight: Declining — NXP exiting 5G RF PA.",
    },

    // ── IndustryCategory ──────────────────────────────────────────────────────
    {
      id: "Automotive & Transportation",
      label: "Auto & Transport",
      type: "IndustryCategory",
      description: "Industry grouping for automotive companies — includes Car OEMs, Tier 1 suppliers, competitors, and market trends in the automotive and transportation sector.",
    },
    {
      id: "Industrial & IoT",
      label: "Industrial & IoT",
      type: "IndustryCategory",
      description: "NXP's second-largest revenue segment — 19% of revenue, $2.33B. Implication weight: High — growth vector. Sub-verticals: Factory automation, Building & home, Healthcare, Power & energy, Data Center, Robotics.",
    },
    {
      id: "Mobile",
      label: "Mobile",
      type: "IndustryCategory",
      description: "NXP revenue segment — 10% of revenue, $1.23B. Implication weight: Stable — NFC/eSE dominant, no major growth.",
    },
    {
      id: "Communication Infrastructure & Secure ID Solutions",
      label: "CommInfra & Secure ID",
      type: "IndustryCategory",
      description: "Industry grouping for communications infrastructure and secure ID companies in the registry.",
    },
    {
      id: "Semiconductor Market",
      label: "Semiconductor Market",
      type: "IndustryCategory",
      description: "Industry grouping for semiconductor-market companies, value chain partners, and market trends.",
    },

    // ── ProductFamily ─────────────────────────────────────────────────────────
    {
      id: "S32 Automotive Processors",
      label: "S32 Auto Processors",
      type: "ProductFamily",
      description: "Displacement Risk: HIGH. NXP Position: #1 in automotive processors (>20% market share). Core platform for SDV central compute.",
    },
    {
      id: "MCX Microcontrollers",
      label: "MCX Microcontrollers",
      type: "ProductFamily",
      description: "Displacement Risk: MEDIUM. NXP Position: ~20.4% global MCU market share (2025). Competes with Infineon 23.2%.",
    },
    {
      id: "i.MX Application Processors",
      label: "i.MX App Processors",
      type: "ProductFamily",
      description: "Displacement Risk: MEDIUM. NXP Position: #1 in auto application processors; high-performance 3D graphics for Industrial & IoT. Pairs with Kinara NPU for edge AI inference.",
    },
    {
      id: "In-Vehicle Networking",
      label: "In-Vehicle Networking",
      type: "ProductFamily",
      description: "Displacement Risk: HIGH. NXP Position: Dominant in automotive in-vehicle networking (IVN). Threatened by Infineon's Marvell Automotive Ethernet acquisition.",
    },
    {
      id: "UWB Trimension",
      label: "UWB Trimension",
      type: "ProductFamily",
      description: "Displacement Risk: MEDIUM. NXP Position: Market leader in UWB ranging; ~30% of industrial RTLS design wins; majority placement in automotive digital keys. CCC digital key certification (BMW 2024).",
    },
    {
      id: "NFC Embedded Secure Element",
      label: "NFC / eSE",
      type: "ProductFamily",
      description: "Displacement Risk: LOW. NXP Position: Leadership in NFC and embedded Secure Elements (eSE). Strong moat in mobile payments and secure access.",
    },
    {
      id: "Kinara NPU",
      label: "Kinara NPU",
      type: "ProductFamily",
      description: "Displacement Risk: UNKNOWN. NXP Position: Discrete Neural Processing Units for edge AI, acquired via Kinara ($307M). Pairs with i.MX for edge inference.",
    },
    {
      id: "Automotive Radar",
      label: "Automotive Radar",
      type: "ProductFamily",
      description: "Displacement Risk: UNKNOWN. NXP Position: #1 Auto RF; RFCOMS 77/79 GHz radar sensors. Primary Competitors: Infineon, Texas Instruments, Analog Devices.",
    },
    {
      id: "Wi-Fi Bluetooth Combo",
      label: "Wi-Fi / BT Combo",
      type: "ProductFamily",
      description: "Displacement Risk: UNKNOWN. NXP Position: Connectivity portfolio for IoT and automotive. Supports Matter protocol. Competitors: Broadcom, MediaTek, Qualcomm.",
    },
    {
      id: "Power Management",
      label: "Power Management",
      type: "ProductFamily",
      description: "Displacement Risk: UNKNOWN. NXP Position: Power management ICs for automotive, industrial, and data center. Competitors: Texas Instruments, Infineon, ON Semiconductor.",
    },
    {
      id: "Gate Drivers",
      label: "Gate Drivers",
      type: "ProductFamily",
      description: "Displacement Risk: UNKNOWN. NXP Position: Isolated gate drivers (GD3160, GD3162). EV powertrain applications.",
    },
    {
      id: "Layerscape Network Processors",
      label: "Layerscape NetProc",
      type: "ProductFamily",
      description: "Displacement Risk: UNKNOWN. NXP Position: Communications processors for network edge, SD-WAN, telecom infrastructure. Competitors: Broadcom, Intel, Marvell.",
    },

    // ── Competitor ────────────────────────────────────────────────────────────
    {
      id: "Infineon",
      label: "Infineon",
      type: "Competitor",
      description: "Direct NXP competitor in automotive (AURIX MCUs, power semiconductors). 23.2% MCU share vs NXP 20.4%. Acquired Marvell's Automotive Ethernet (Aug 2025).",
    },
    {
      id: "Qualcomm",
      label: "Qualcomm",
      type: "Competitor",
      description: "NXP competitor in Automotive (Snapdragon Ride/Digital Chassis). BMW, Mercedes-Benz, VW adopted Qualcomm platforms.",
    },
    {
      id: "Renesas",
      label: "Renesas",
      type: "Competitor",
      description: "NXP competitor in automotive processors and MCUs. Renesas 365 cloud platform creates developer ecosystem lock-in.",
    },
    {
      id: "Texas Instruments",
      label: "Texas Instruments",
      type: "Competitor",
      description: "NXP competitor in automotive analog, industrial, and mobile. Massive 300mm internal wafer fab expansion enabling aggressive pricing.",
    },
    {
      id: "STMicroelectronics",
      label: "STMicroelectronics",
      type: "Competitor",
      description: "NXP competitor. Launched ST64UWB (2026) challenging UWB Trimension leadership.",
    },
    {
      id: "MediaTek",
      label: "MediaTek",
      type: "Competitor",
      description: "NXP competitor. BYD EVs using MediaTek SoCs (MT8678, custom BYD9000). Also competes in Communication Infrastructure.",
    },
    {
      id: "ADI Automotive",
      label: "ADI Automotive",
      type: "Competitor",
      description: "Analog Devices Inc. automotive division — NXP competitor in automotive analog and signal processing.",
    },
    {
      id: "NVIDIA",
      label: "NVIDIA",
      type: "Competitor",
      description: "Automotive AI chip competitor (Drive platform). BMW and VW selecting NVIDIA platforms.",
    },
    {
      id: "Broadcom",
      label: "Broadcom",
      type: "Competitor",
      description: "NXP competitor in connectivity (Wi-Fi, networking). Also competes in Communication Infrastructure and Mobile.",
    },
    {
      id: "Microchip",
      label: "Microchip",
      type: "Competitor",
      description: "NXP competitor in MCU and embedded control markets. Also competes in FPGA-adjacent application-specific solutions.",
    },
    {
      id: "ON Semiconductor",
      label: "ON Semiconductor",
      type: "Competitor",
      description: "NXP competitor in automotive power and sensing. Competes in gate drivers and power management.",
    },

    // ── ThreatPattern ─────────────────────────────────────────────────────────
    {
      id: "Ecosystem Risk Integrated SW+HW Platform",
      label: "Ecosystem Lock-in Risk",
      type: "ThreatPattern",
      description: "Competitor bundles silicon + middleware + development tools into a locked ecosystem. Real Examples: Qualcomm Snapdragon Digital Chassis, Renesas 365, Infineon RISC-V SDV ecosystem.",
    },
    {
      id: "Competitor Winning Design at NXP Customer",
      label: "Design Win Loss Risk",
      type: "ThreatPattern",
      description: "Competitor secures a design win at an account that historically used NXP silicon. Automotive design-ins have 5-7 year lifecycles — once lost, very hard to recover. Examples: TI 300mm fab pricing; Infineon 23.2% MCU share.",
    },
    {
      id: "Industry Standard Shift",
      label: "Industry Standard Shift",
      type: "ThreatPattern",
      description: "Industry adopts a new protocol standard that changes the competitive landscape. Examples: Matter protocol forcing Wi-Fi 6/7 + Thread combo silicon; RISC-V gaining traction in MCU market.",
    },
    {
      id: "Acquisition Risk Competitor Consolidation",
      label: "Competitor M&A Risk",
      type: "ThreatPattern",
      description: "Competitor acquires a company that fills a gap in their portfolio. Real Example: Infineon acquired Marvell's Automotive Ethernet (Aug 2025) — creates mega-suppliers with cross-selling advantages.",
    },
    {
      id: "Customer Adopting Competitor Platform",
      label: "Platform Displacement Risk",
      type: "ThreatPattern",
      description: "OEM or Tier-1 selects a competitor's complete HW+SW ecosystem for a major vehicle platform. Real Examples: BMW, Mercedes-Benz, VW adopted Qualcomm/NVIDIA platforms; BYD using MediaTek SoCs.",
    },
    {
      id: "Customer Scaling Existing NXP Design",
      label: "NXP Scaling Opportunity",
      type: "ThreatPattern",
      description: "Opportunity: OEM adopts NXP silicon for a platform and scales it across their fleet. Real Example: Bosch deployed NXP S32N7 for next-gen vehicle integration platform (Jan 2026).",
    },

    // ── StrategicEvent ────────────────────────────────────────────────────────
    {
      id: "Kinara Acquisition",
      label: "Kinara Acq. ($307M)",
      type: "StrategicEvent",
      description: "NXP acquired Kinara for $307M — discrete Neural Processing Units (NPUs) for edge AI inference. Strengthens i.MX + NPU edge AI stack.",
    },
    {
      id: "Aviva Links Acquisition",
      label: "Aviva Links Acq. ($243M)",
      type: "StrategicEvent",
      description: "NXP acquired Aviva Links for $243M — multi-gigabit Automotive Ethernet / SerDes Alliance (ASA). Strengthens In-Vehicle Networking portfolio.",
    },
    {
      id: "TTTech Auto Acquisition",
      label: "TTTech Auto Acq. ($625M)",
      type: "StrategicEvent",
      description: "NXP acquired TTTech Auto for $625M — safety-critical middleware (MotionWise). Enables software-defined vehicle platform strategy.",
    },

    // ── GroundingAnchor ───────────────────────────────────────────────────────
    {
      id: "Competitor Connectivity",
      label: "Competitor: Connectivity",
      type: "GroundingAnchor",
      description: "News category: Competitor connectivity (5G, Wi-Fi, UWB). Monitors connectivity competitor moves relevant to NXP's portfolio.",
    },
    {
      id: "Competitor MCU MPU",
      label: "Competitor: MCU/MPU",
      type: "GroundingAnchor",
      description: "News category: Competitor MCU / MPU. NXP Anchors: Industrial & IoT portfolio stack.",
    },
    {
      id: "Competitor Edge AI",
      label: "Competitor: Edge AI",
      type: "GroundingAnchor",
      description: "News category: Competitor edge AI. NXP Anchors: Think vector, AI/ML IP, machine learning focus area.",
    },
    {
      id: "Customer EV Electrification",
      label: "Customer: EV News",
      type: "GroundingAnchor",
      description: "News category: Customer EV / electrification news. NXP Anchors: Automotive Electrification sub-vertical, battery management, power management.",
    },
    {
      id: "AI Robotics Industry Trends",
      label: "AI & Robotics Trends",
      type: "GroundingAnchor",
      description: "News category: AI / robotics industry trends. NXP Anchors: Machine learning, edge computing, AI-enabled processing, Industrial & IoT AI/ML IP.",
    },
    {
      id: "Competitor Automotive Chip",
      label: "Competitor: Auto Chip",
      type: "GroundingAnchor",
      description: "News category: Competitor automotive chip. NXP Anchors: Automotive market positions (#1 auto processors, SDV, ADAS, electrification).",
    },

    // ── Tier1Supplier ─────────────────────────────────────────────────────────
    {
      id: "Aisin Seiki",
      label: "Aisin Seiki",
      type: "Tier1Supplier",
      description: "Japanese Tier 1 automotive supplier — NXP customer integrating NXP silicon into drivetrain and body systems.",
    },

    // ── Disconnected Nodes (Added for theme & feature verification) ───────────
    {
      id: "Strategic IoT Node",
      label: "Strategic IoT Node",
      type: "GroundingAnchor",
      description: "A completely disconnected strategic grounding anchor node to verify rendering of nodes with zero relationships.",
    },
    {
      id: "Isolated Competitor",
      label: "Isolated Competitor",
      type: "Competitor",
      description: "A completely disconnected competitor node to verify rendering of nodes with zero relationships.",
    },
  ],

  links: [
    // NXP → Market Segments
    { source: "NXP Semiconductors N.V.", target: "Automotive", label: "OPERATES_IN", value: 3 },
    { source: "NXP Semiconductors N.V.", target: "Communication Infrastructure", label: "OPERATES_IN", value: 2 },
    { source: "NXP Semiconductors N.V.", target: "Industrial & IoT", label: "OPERATES_IN", value: 2 },
    { source: "NXP Semiconductors N.V.", target: "Mobile", label: "OPERATES_IN", value: 2 },

    // IndustryCategory → MarketSegment / Competitor groupings
    // (these nodes classify the registry — link them to the corresponding segments and hub)
    { source: "Automotive & Transportation", target: "Automotive", label: "GROUPS_SEGMENT", value: 1 },
    { source: "Automotive & Transportation", target: "Infineon", label: "GROUPS_SEGMENT", value: 1 },
    { source: "Industrial & IoT", target: "MCX Microcontrollers", label: "GROUPS_SEGMENT", value: 1 },
    { source: "Industrial & IoT", target: "i.MX Application Processors", label: "GROUPS_SEGMENT", value: 1 },
    { source: "Mobile", target: "NFC Embedded Secure Element", label: "GROUPS_SEGMENT", value: 1 },
    { source: "Mobile", target: "UWB Trimension", label: "GROUPS_SEGMENT", value: 1 },
    { source: "Communication Infrastructure & Secure ID Solutions", target: "Communication Infrastructure", label: "GROUPS_SEGMENT", value: 1 },
    { source: "Communication Infrastructure & Secure ID Solutions", target: "Layerscape Network Processors", label: "GROUPS_SEGMENT", value: 1 },
    { source: "Semiconductor Market", target: "Broadcom", label: "GROUPS_SEGMENT", value: 1 },
    { source: "Semiconductor Market", target: "Texas Instruments", label: "GROUPS_SEGMENT", value: 1 },
    { source: "Semiconductor Market", target: "Microchip", label: "GROUPS_SEGMENT", value: 1 },

    // NXP → Products
    { source: "NXP Semiconductors N.V.", target: "S32 Automotive Processors", label: "MAKES", value: 2 },
    { source: "NXP Semiconductors N.V.", target: "MCX Microcontrollers", label: "MAKES", value: 2 },
    { source: "NXP Semiconductors N.V.", target: "i.MX Application Processors", label: "MAKES", value: 2 },
    { source: "NXP Semiconductors N.V.", target: "In-Vehicle Networking", label: "MAKES", value: 2 },
    { source: "NXP Semiconductors N.V.", target: "UWB Trimension", label: "MAKES", value: 2 },
    { source: "NXP Semiconductors N.V.", target: "NFC Embedded Secure Element", label: "MAKES", value: 2 },
    { source: "NXP Semiconductors N.V.", target: "Kinara NPU", label: "MAKES", value: 2 },
    { source: "NXP Semiconductors N.V.", target: "Automotive Radar", label: "MAKES", value: 2 },
    { source: "NXP Semiconductors N.V.", target: "Wi-Fi Bluetooth Combo", label: "MAKES", value: 1 },
    { source: "NXP Semiconductors N.V.", target: "Power Management", label: "MAKES", value: 1 },
    { source: "NXP Semiconductors N.V.", target: "Gate Drivers", label: "MAKES", value: 1 },
    { source: "NXP Semiconductors N.V.", target: "Layerscape Network Processors", label: "MAKES", value: 1 },

    // NXP → Strategic Events
    { source: "NXP Semiconductors N.V.", target: "Kinara Acquisition", label: "EXECUTED", value: 2 },
    { source: "NXP Semiconductors N.V.", target: "Aviva Links Acquisition", label: "EXECUTED", value: 2 },
    { source: "NXP Semiconductors N.V.", target: "TTTech Auto Acquisition", label: "EXECUTED", value: 2 },

    // Strategic Events → Products
    { source: "Kinara Acquisition", target: "Kinara NPU", label: "RESULTED_IN", value: 2 },
    { source: "Aviva Links Acquisition", target: "In-Vehicle Networking", label: "STRENGTHENS", value: 2 },
    { source: "TTTech Auto Acquisition", target: "S32 Automotive Processors", label: "STRENGTHENS", value: 2 },

    // Products → Market Segments
    { source: "S32 Automotive Processors", target: "Automotive", label: "SERVES", value: 2 },
    { source: "i.MX Application Processors", target: "Automotive", label: "SERVES", value: 2 },
    { source: "i.MX Application Processors", target: "Industrial & IoT", label: "SERVES", value: 2 },
    { source: "Kinara NPU", target: "Industrial & IoT", label: "SERVES", value: 1 },
    { source: "NFC Embedded Secure Element", target: "Mobile", label: "SERVES", value: 2 },
    { source: "UWB Trimension", target: "Mobile", label: "SERVES", value: 1 },
    { source: "MCX Microcontrollers", target: "Industrial & IoT", label: "SERVES", value: 2 },
    { source: "Layerscape Network Processors", target: "Communication Infrastructure", label: "SERVES", value: 2 },
    { source: "Automotive Radar", target: "Automotive", label: "SERVES", value: 2 },
    { source: "Wi-Fi Bluetooth Combo", target: "Industrial & IoT", label: "SERVES", value: 1 },
    { source: "Power Management", target: "Automotive", label: "SERVES", value: 1 },
    { source: "Gate Drivers", target: "Automotive", label: "SERVES", value: 1 },
    { source: "In-Vehicle Networking", target: "Automotive", label: "SERVES", value: 2 },

    // Competitors → Products (competing)
    { source: "Infineon", target: "S32 Automotive Processors", label: "COMPETES_WITH", value: 2 },
    { source: "Infineon", target: "MCX Microcontrollers", label: "COMPETES_WITH", value: 2 },
    { source: "Infineon", target: "In-Vehicle Networking", label: "COMPETES_WITH", value: 2 },
    { source: "Infineon", target: "Gate Drivers", label: "COMPETES_WITH", value: 1 },
    { source: "Qualcomm", target: "S32 Automotive Processors", label: "COMPETES_WITH", value: 2 },
    { source: "Qualcomm", target: "i.MX Application Processors", label: "COMPETES_WITH", value: 2 },
    { source: "Qualcomm", target: "Wi-Fi Bluetooth Combo", label: "COMPETES_WITH", value: 1 },
    { source: "Renesas", target: "S32 Automotive Processors", label: "COMPETES_WITH", value: 2 },
    { source: "Renesas", target: "MCX Microcontrollers", label: "COMPETES_WITH", value: 2 },
    { source: "Texas Instruments", target: "MCX Microcontrollers", label: "COMPETES_WITH", value: 2 },
    { source: "Texas Instruments", target: "Power Management", label: "COMPETES_WITH", value: 2 },
    { source: "Texas Instruments", target: "Automotive Radar", label: "COMPETES_WITH", value: 1 },
    { source: "NVIDIA", target: "S32 Automotive Processors", label: "COMPETES_WITH", value: 2 },
    { source: "NVIDIA", target: "Kinara NPU", label: "COMPETES_WITH", value: 2 },
    { source: "MediaTek", target: "i.MX Application Processors", label: "COMPETES_WITH", value: 2 },
    { source: "STMicroelectronics", target: "UWB Trimension", label: "COMPETES_WITH", value: 2 },
    { source: "Broadcom", target: "Wi-Fi Bluetooth Combo", label: "COMPETES_WITH", value: 2 },
    { source: "Broadcom", target: "Layerscape Network Processors", label: "COMPETES_WITH", value: 1 },
    { source: "ON Semiconductor", target: "Gate Drivers", label: "COMPETES_WITH", value: 2 },
    { source: "ON Semiconductor", target: "Power Management", label: "COMPETES_WITH", value: 2 },
    { source: "ADI Automotive", target: "Automotive Radar", label: "COMPETES_WITH", value: 2 },

    // Threat Patterns → Products / Market Segments
    { source: "Ecosystem Risk Integrated SW+HW Platform", target: "S32 Automotive Processors", label: "THREATENS", value: 2 },
    { source: "Competitor Winning Design at NXP Customer", target: "MCX Microcontrollers", label: "THREATENS", value: 2 },
    { source: "Industry Standard Shift", target: "Wi-Fi Bluetooth Combo", label: "AFFECTS", value: 1 },
    { source: "Industry Standard Shift", target: "MCX Microcontrollers", label: "AFFECTS", value: 1 },
    { source: "Acquisition Risk Competitor Consolidation", target: "In-Vehicle Networking", label: "THREATENS", value: 2 },
    { source: "Customer Adopting Competitor Platform", target: "Automotive", label: "THREATENS", value: 3 },
    { source: "Customer Scaling Existing NXP Design", target: "S32 Automotive Processors", label: "BENEFITS", value: 2 },

    // Grounding Anchors → Competitors / Products
    { source: "Competitor Automotive Chip", target: "S32 Automotive Processors", label: "MONITORS", value: 1 },
    { source: "Competitor Automotive Chip", target: "Automotive", label: "MONITORS", value: 1 },
    { source: "Competitor Edge AI", target: "Kinara NPU", label: "MONITORS", value: 1 },
    { source: "Competitor MCU MPU", target: "MCX Microcontrollers", label: "MONITORS", value: 1 },
    { source: "Competitor Connectivity", target: "Wi-Fi Bluetooth Combo", label: "MONITORS", value: 1 },
    { source: "Competitor Connectivity", target: "UWB Trimension", label: "MONITORS", value: 1 },
    { source: "Customer EV Electrification", target: "Gate Drivers", label: "MONITORS", value: 1 },
    { source: "Customer EV Electrification", target: "Power Management", label: "MONITORS", value: 1 },
    { source: "AI Robotics Industry Trends", target: "Kinara NPU", label: "MONITORS", value: 1 },
    { source: "AI Robotics Industry Trends", target: "i.MX Application Processors", label: "MONITORS", value: 1 },

    // Tier1 → Products / Market
    { source: "Aisin Seiki", target: "S32 Automotive Processors", label: "USES", value: 2 },
    { source: "Aisin Seiki", target: "Automotive", label: "PART_OF", value: 1 },
  ],
};

// Entity type → display color mapping
export const NODE_TYPE_COLORS = {
  NXPCompany: "#22d3ee", // bright cyan — the subject company
  MarketSegment: "#f59e0b", // amber — revenue segments
  IndustryCategory: "#a78bfa", // purple — industry groupings
  ProductFamily: "#14b8a6", // teal — NXP products
  Competitor: "#f87171", // coral red — competitors
  ThreatPattern: "#fb923c", // orange — threat patterns
  StrategicEvent: "#34d399", // emerald — NXP strategic events
  GroundingAnchor: "#60a5fa", // blue — news monitoring anchors
  Tier1Supplier: "#e879f9", // fuchsia — Tier 1 customers
  NonPlayArea: "#6b7280", // gray — out-of-scope areas
};

export const NODE_TYPE_LABELS = {
  NXPCompany: "NXP Company",
  MarketSegment: "Market Segment",
  IndustryCategory: "Industry Category",
  ProductFamily: "Product Family",
  Competitor: "Competitor",
  ThreatPattern: "Threat Pattern",
  StrategicEvent: "Strategic Event",
  GroundingAnchor: "Grounding Anchor",
  Tier1Supplier: "Tier 1 Supplier",
  NonPlayArea: "Non-Play Area",
};

export const LINK_TYPE_COLORS = {
  COMPETES_WITH: "#f87171",
  THREATENS: "#fb923c",
  OPERATES_IN: "#22d3ee",
  MAKES: "#14b8a6",
  SERVES: "#a78bfa",
  EXECUTED: "#34d399",
  RESULTED_IN: "#34d399",
  STRENGTHENS: "#34d399",
  BENEFITS: "#34d399",
  MONITORS: "#60a5fa",
  USES: "#e879f9",
  PART_OF: "#e879f9",
  AFFECTS: "#fb923c",
};
