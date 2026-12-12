/**
 * Curated daily baseline edition across all 5 categories.
 * Used as an immediate fallback when live RSS feeds are offline or unreachable,
 * and stamped to the active edition date so every section remains populated.
 */
function buildFallbackArticles(now = new Date()) {
  const hoursAgo = (hours) => new Date(now.getTime() - hours * 3600 * 1000).toISOString();

  return [
    // MAIN / TOP STORIES
    {
      id: 'seed-main-1',
      category: 'main',
      title: 'Global Clean-Grid Investment Surpasses Fossil Power Capacity for Second Straight Year',
      summary: 'New energy market data shows grid-scale battery storage and solar interconnect projects driving record infrastructure expansion across emerging and developed economies.',
      content: 'Energy analysts report that utility-scale renewable installations paired with long-duration battery storage accounted for the majority of new electrical capacity commissioned this year. Grid operators across East Africa, Europe, and Asia are prioritizing transmission modernization to stabilize peak demand and lower industrial energy costs.',
      source: 'Meridian Global Desk',
      author: 'Editorial Desk',
      url: '',
      imageUrl: '',
      publishedAt: hoursAgo(1.2),
      readMinutes: 4,
      tags: ['Global Economy', 'Energy', 'Infrastructure'],
      isLive: false
    },
    {
      id: 'seed-main-2',
      category: 'main',
      title: 'International Aviation Corridors Expand Direct Links Across East Africa and Asia',
      summary: 'Major carriers are adding high-frequency cargo and passenger routes to meet rising trade, tourism, and pharmaceutical cold-chain demand.',
      content: 'Regional aviation authorities highlighted new bilateral air-service agreements designed to cut transit times between East African hubs and manufacturing centers in Asia and Europe. Cargo terminals are investing in automated customs clearance and temperature-controlled warehousing.',
      source: 'Meridian World Wire',
      author: 'S. Tesfaye',
      url: '',
      imageUrl: '',
      publishedAt: hoursAgo(3.1),
      readMinutes: 3,
      tags: ['Trade', 'Aviation', 'World'],
      isLive: false
    },
    {
      id: 'seed-main-3',
      category: 'main',
      title: 'Central Banks Signal Measured Rate Path Amid Cooling Services Inflation',
      summary: 'Policymakers emphasize data-dependent adjustments as supply chains normalize and regional food price indices show steady seasonal moderation.',
      content: 'Financial ministers and central bank governors concluded quarterly consultations noting improved resilience in cross-border payment rails and moderating headline inflation. Analysts expect capital investment in manufacturing and digital services to remain steady through the next fiscal quarter.',
      source: 'Meridian Markets',
      author: 'H. Mekonnen',
      url: '',
      imageUrl: '',
      publishedAt: hoursAgo(5.4),
      readMinutes: 3,
      tags: ['Markets', 'Policy'],
      isLive: false
    },

    // ETHIOPIAN NEWS
    {
      id: 'seed-eth-1',
      category: 'ethiopia',
      title: 'Addis Ababa Urban Corridor & Public Transit Upgrade Enters Next Operational Phase',
      summary: 'Expanded pedestrian boulevards, dedicated bus lanes, and smart traffic signaling aim to ease daily commuter bottlenecks across key city districts.',
      content: 'Municipal transport planners in Addis Ababa reported steady progress on the latest corridor modernization phase, integrating upgraded drainage systems, cycling paths, and synchronized intersections. Commuters along major east-west arteries are already seeing shorter peak-hour transit times as feeder buses connect directly with light-rail stations.',
      source: 'Addis Meridian',
      author: 'B. Alemayehu',
      url: '',
      imageUrl: '',
      publishedAt: hoursAgo(0.9),
      readMinutes: 4,
      tags: ['Addis Ababa', 'Infrastructure', 'Transit'],
      isLive: false
    },
    {
      id: 'seed-eth-2',
      category: 'ethiopia',
      title: 'Ethiopian Specialty Coffee Exports Post Strong Seasonal Volume on Direct Roaster Contracts',
      summary: 'Traceable washed and natural lots from Yirgacheffe, Sidama, and Guji continue commanding premium prices across European and East Asian markets.',
      content: 'Exporters and cooperative unions reported rising demand for single-origin Ethiopian specialty beans verified through digital lot-traceability systems. Improved washing station processing and direct-trade partnerships are helping smallholder farmers capture a higher share of export value.',
      source: 'Ethiopia Business Watch',
      author: 'D. Bekele',
      url: '',
      imageUrl: '',
      publishedAt: hoursAgo(2.6),
      readMinutes: 3,
      tags: ['Agriculture', 'Coffee', 'Exports'],
      isLive: false
    },
    {
      id: 'seed-eth-3',
      category: 'ethiopia',
      title: 'Digital Public Services Portal Expands Citizen ID and Business Licensing Access',
      summary: 'Entrepreneurs in regional capitals can now complete commercial registration, tax clearance, and document verification online in under 48 hours.',
      content: 'The Ministry of Innovation and Technology expanded interoperability between national digital ID registries and commercial licensing desks. Regional bureaus in Hawassa, Bahir Dar, Adama, and Dire Dawa have onboarded unified digital verification workflows to reduce paperwork for small enterprises.',
      source: 'Addis Meridian',
      author: 'M. Girma',
      url: '',
      imageUrl: '',
      publishedAt: hoursAgo(4.8),
      readMinutes: 3,
      tags: ['Digital Ethiopia', 'GovTech', 'Economy'],
      isLive: false
    },
    {
      id: 'seed-eth-4',
      category: 'ethiopia',
      title: 'Highland Watershed Restoration Boosts Dry-Season Irrigation Reserves',
      summary: 'Community terracing and native reforestation programs across highland basins are measurably improving groundwater recharge and soil retention.',
      content: 'Hydrologists tracking highland catchment areas noted stronger dry-season spring flows following multi-year terracing and agroforestry efforts. Local agricultural extension teams are pairing watershed conservation with drought-tolerant wheat and teff seed distribution.',
      source: 'Horn Environment Desk',
      author: 'T. Worku',
      url: '',
      imageUrl: '',
      publishedAt: hoursAgo(7.2),
      readMinutes: 4,
      tags: ['Environment', 'Agriculture'],
      isLive: false
    },

    // SPORTS
    {
      id: 'seed-sports-1',
      category: 'sports',
      title: 'Ethiopian Distance Runners Set Blistering Early-Season Pace Ahead of Major Road Classics',
      summary: 'High-altitude training camps in Sululta and Bekoji showcase emerging track and marathon talent targeting sub-2:03 and world-leading 10,000m marks.',
      content: 'Coaches at Ethiopia’s national distance camps reported sharp time-trial performances as veteran Olympic medalists train alongside a new generation of 5,000m and half-marathon specialists. Athletics federations expect fierce tactical racing across upcoming Diamond League and major city marathon calendars.',
      source: 'Meridian Athletics',
      author: 'Y. Kebede',
      url: '',
      imageUrl: '',
      publishedAt: hoursAgo(1.5),
      readMinutes: 4,
      tags: ['Athletics', 'Ethiopia', 'Marathon'],
      isLive: false
    },
    {
      id: 'seed-sports-2',
      category: 'sports',
      title: 'Title Race Tightens in Top-Flight Football as Midfield Pressing Defines Crucial Matchweek',
      summary: 'Late tactical substitutions and disciplined defensive transitions separated contenders in an intense weekend of league fixtures.',
      content: 'League analysts pointed to high-pressing midfield structures and set-piece precision as the decisive factors in this week’s top-of-the-table clashes. With fixtures compressing across domestic cups and continental competitions, squad rotation depth is emerging as the defining edge.',
      source: 'Meridian Football',
      author: 'K. Osei',
      url: '',
      imageUrl: '',
      publishedAt: hoursAgo(3.8),
      readMinutes: 3,
      tags: ['Football', 'Premier League', 'Tactics'],
      isLive: false
    },
    {
      id: 'seed-sports-3',
      category: 'sports',
      title: 'Ethiopian Premier League Clubs Invest in Youth Academies and Sports Science Analytics',
      summary: 'GPS workload monitoring and structured U-17 pathways are raising fitness standards across domestic football.',
      content: 'Several Ethiopian Premier League clubs have partnered with sports medicine specialists to introduce structured recovery protocols and youth scouting networks. Technical directors say consistent academy minutes are already paying dividends for national youth selections.',
      source: 'Meridian Sports Africa',
      author: 'A. Tadesse',
      url: '',
      imageUrl: '',
      publishedAt: hoursAgo(6.0),
      readMinutes: 3,
      tags: ['Ethiopian Premier League', 'Youth'],
      isLive: false
    },

    // TECH
    {
      id: 'seed-tech-1',
      category: 'tech',
      title: 'Compact Open-Weight Reasoning Models Bring Low-Latency AI to Edge and Local Devices',
      summary: 'Quantized inference engines now deliver high coding and multilingual accuracy on standard developer laptops without cloud round-trips.',
      content: 'Software engineers are increasingly pairing specialized local models with lightweight verification harnesses to cut API costs and protect sensitive enterprise data. Benchmarks show notable gains in structured tool use, multilingual translation—including Amharic and Swahili—and offline developer productivity.',
      source: 'Meridian Tech',
      author: 'N. Patel',
      url: '',
      imageUrl: '',
      publishedAt: hoursAgo(1.1),
      readMinutes: 4,
      tags: ['AI', 'Edge Computing', 'Open Source'],
      isLive: false
    },
    {
      id: 'seed-tech-2',
      category: 'tech',
      title: 'East African Fintech & Telecom Infrastructure Expands Cross-Border Instant Settlement',
      summary: 'Open API payment rails are enabling instant merchant payouts and lower-cost remittances for small digital businesses.',
      content: 'Mobile money platforms and commercial banks across East Africa are adopting interoperable QR and API standards that settle cross-border invoices within seconds. Startup founders note that reliable micro-payment infrastructure is unlocking growth in e-commerce, agritech, and logistics.',
      source: 'Africa Tech Brief',
      author: 'R. Desta',
      url: '',
      imageUrl: '',
      publishedAt: hoursAgo(4.2),
      readMinutes: 3,
      tags: ['Fintech', 'East Africa', 'APIs'],
      isLive: false
    },
    {
      id: 'seed-tech-3',
      category: 'tech',
      title: 'Passkey Adoption Accelerates Across Banking and Cloud Platforms to Curb Phishing',
      summary: 'Hardware-backed FIDO2 credentials are cutting account-takeover incidents by replacing SMS one-time codes.',
      content: 'Security engineering teams report rapid enterprise adoption of cryptographic passkeys across web and mobile applications. By binding authentication to device biometrics and origin verification, organizations significantly reduce credential-stuffing and social engineering exposure.',
      source: 'Meridian Security',
      author: 'L. Chen',
      url: '',
      imageUrl: '',
      publishedAt: hoursAgo(6.7),
      readMinutes: 3,
      tags: ['Cybersecurity', 'Authentication'],
      isLive: false
    },

    // HEALTH
    {
      id: 'seed-health-1',
      category: 'health',
      title: 'Community Telehealth & Point-of-Care Diagnostics Cut Rural Screening Wait Times',
      summary: 'Portable ultrasound and rapid molecular testing kits connected via mobile networks are accelerating maternal and infectious-disease triage.',
      content: 'Public health researchers report significant improvements in early diagnosis when rural primary clinics are equipped with portable diagnostic readers linked to regional hospital specialists. Faster triage reduces unnecessary travel for patients while ensuring high-risk cases receive timely referrals.',
      source: 'Meridian Health',
      author: 'Dr. S. Abebe',
      url: '',
      imageUrl: '',
      publishedAt: hoursAgo(1.8),
      readMinutes: 4,
      tags: ['Public Health', 'Diagnostics', 'Telehealth'],
      isLive: false
    },
    {
      id: 'seed-health-2',
      category: 'health',
      title: 'Large Cohort Study Links Consistent Sleep Regularity to Stronger Cardiometabolic Health',
      summary: 'Maintaining steady sleep and wake schedules proved nearly as influential as total sleep duration for blood pressure and glucose regulation.',
      content: 'Cardiology and sleep medicine researchers analyzing multi-year wearable data found that adults with consistent bedtimes experienced measurably lower resting heart rates and improved insulin sensitivity. Clinicians recommend anchoring morning light exposure and limiting late-night screen brightness.',
      source: 'Medical Research Digest',
      author: 'Dr. E. Lindqvist',
      url: '',
      imageUrl: '',
      publishedAt: hoursAgo(3.5),
      readMinutes: 3,
      tags: ['Cardiology', 'Sleep', 'Wellness'],
      isLive: false
    },
    {
      id: 'seed-health-3',
      category: 'health',
      title: 'Nutritionists Highlight Whole Grains, Legumes, and Micronutrient Diversity for Daily Energy',
      summary: 'Updated dietary guidance emphasizes minimally processed fiber-rich staples—such as teff, lentils, and leafy greens—for gut and heart health.',
      content: 'Clinical dietitians emphasized that traditional whole-grain and legume-centered diets offer balanced slow-release carbohydrates, iron, and prebiotic fiber. Pairing iron-rich grains with vitamin-C-rich vegetables further improves nutrient absorption across all age groups.',
      source: 'Meridian Wellness',
      author: 'H. Gebre',
      url: '',
      imageUrl: '',
      publishedAt: hoursAgo(5.9),
      readMinutes: 3,
      tags: ['Nutrition', 'Preventive Care'],
      isLive: false
    }
  ];
}

module.exports = {
  buildFallbackArticles
};
