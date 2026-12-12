/**
 * Curated daily baseline edition with 15 articles per main category
 * (main, sports, health) and 15 articles per Tech partition
 * (hacking, ai, software, hardware).
 */
function buildCategorySet(now, category, entries, extraProps = {}) {
  return entries.map(([title, summary, source, author, tags], idx) => ({
    id: `seed-${category}${extraProps.techPartition ? `-${extraProps.techPartition}` : ''}-${idx + 1}`,
    category,
    ...extraProps,
    title,
    summary,
    content: `${summary} This briefing is part of today's ${extraProps.techPartitionLabel || category.toUpperCase()} edition, updated automatically each day.`,
    source,
    author,
    url: '',
    imageUrl: '',
    publishedAt: new Date(now.getTime() - (idx + 1) * 42 * 60 * 1000).toISOString(),
    readMinutes: 3 + (idx % 3),
    tags,
    isLive: false
  }));
}

function buildFallbackArticles(now = new Date()) {
  const main = buildCategorySet(now, 'main', [
    ['Global Clean-Grid Investment Surpasses Fossil Power Capacity for Second Year', 'Utility-scale solar and battery storage accounted for the majority of new electrical capacity commissioned worldwide.', 'Meridian Global Desk', 'Editorial Desk', ['Energy', 'Economy']],
    ['International Aviation Corridors Expand Direct Long-Haul Cargo Links', 'Carriers are adding high-frequency routes to meet rising trade, electronics, and pharmaceutical cold-chain demand.', 'Meridian World Wire', 'S. Mercer', ['Aviation', 'Trade']],
    ['Central Banks Signal Measured Rate Path Amid Cooling Services Inflation', 'Policymakers emphasize data-dependent adjustments as global supply chains normalize.', 'Meridian Markets', 'H. Lind', ['Markets', 'Policy']],
    ['Deep-Sea Fiber Optic Cables Upgrade Transcontinental Data Capacity', 'Next-generation subsea repeaters double bandwidth between Europe, Asia, and North America.', 'Meridian Global Desk', 'R. Cho', ['Infrastructure', 'Global']],
    ['UN Maritime Council Adopts Green Shipping Fuel Corridor Standards', 'Major container ports commit to shore-power and low-emission methanol bunkering infrastructure.', 'Meridian World Wire', 'A. Novak', ['Shipping', 'Climate']],
    ['Urban Rail Modernization Projects Accelerate Across 18 Metro Regions', 'Signaling automation and electric rolling stock cut peak-hour commuter delays.', 'Meridian Cities', 'D. Vance', ['Transit', 'Cities']],
    ['Global Manufacturing PMI Stabilizes on Electronics and Industrial Orders', 'Export-oriented factories report steady backlog recovery heading into the new quarter.', 'Meridian Markets', 'K. Tanaka', ['Industry', 'Economy']],
    ['Cross-Border Instant Payment Rails Lower Remittance Settlement Fees', 'Interoperable banking APIs reduce settlement times from days to seconds.', 'Meridian Finance', 'L. Okafor', ['Fintech', 'Payments']],
    ['International Space Agencies Coordinate Lunar Communications Relay Network', 'Shared orbital standards will support upcoming robotic and crewed surface missions.', 'Meridian Science', 'P. Nair', ['Space', 'Science']],
    ['Agricultural Commodity Reserves Strengthen Following Bumper Grain Harvests', 'Favorable rainfall patterns ease global wheat and rice price volatility.', 'Meridian World Wire', 'M. Alvarez', ['Agriculture', 'Food']],
    ['Clean Hydrogen Pilots Transition From Lab Demos to Heavy Steelmaking', 'Industrial furnaces test direct-reduced iron processes powered by renewable electrolysis.', 'Meridian Industry', 'J. Weber', ['Steel', 'Energy']],
    ['University Consortium Launches Open Multilingual Climate Modeling Archive', 'High-resolution regional forecasts become freely accessible to municipal planners.', 'Meridian Science', 'E. Rossi', ['Climate', 'Research']],
    ['Port Automation Investments Cut Container Turnaround Times by 22 Percent', 'Optical crane sensors and predictive yard scheduling streamline customs clearance.', 'Meridian Trade', 'T. Park', ['Logistics', 'Trade']],
    ['Global Semiconductor Packaging Capacity Expands Across Three Continents', 'Advanced chiplet assembly facilities aim to diversify supply chains for AI and automotive silicon.', 'Meridian Markets', 'C. Lin', ['Chips', 'Economy']],
    ['Public Libraries Worldwide Expand Digital Literacy and Open Data Hubs', 'Community centers pair high-speed fiber access with free coding and media workshops.', 'Meridian Society', 'N. Brooks', ['Education', 'Society']]
  ]);

  const sports = buildCategorySet(now, 'sports', [
    ['Title Race Tightens in Top-Flight Football as Midfield Pressing Defines Matchweek', 'High-pressing midfield structures and set-piece precision separated contenders in an intense weekend of fixtures.', 'Meridian Football', 'K. Osei', ['Football', 'Tactics']],
    ['Distance Runners Set Blistering Early-Season Pace Ahead of Major Road Classics', 'Track and marathon specialists target sub-2:03 and world-leading 10,000m marks.', 'Meridian Athletics', 'Y. Kebede', ['Athletics', 'Marathon']],
    ['Champions League Knockout Draw Sets Up Heavyweight Tactical Clashes', 'Quarterfinal pairings pit high-tempo attacking sides against disciplined counter-attacking units.', 'Meridian Football', 'L. Silva', ['UCL', 'Football']],
    ['NBA Playoff Seeding Battle Heats Up Behind Three-Point Spacing Revolution', 'Teams leaning on versatile switchable wings lead defensive efficiency ratings.', 'Meridian Basketball', 'M. Grant', ['NBA', 'Basketball']],
    ['Grand Slam Tennis Season Opens With Rising Next-Gen Baseline Power', 'Aggressive return positioning and 130mph first serves dominate hard-court openers.', 'Meridian Tennis', 'C. Moreau', ['Tennis', 'Grand Slam']],
    ['Formula 1 Aerodynamic Tweaks Narrow Qualifying Margins Across Midfield', 'Wind-tunnel correlation gains bring six teams within half a second in Q3.', 'Meridian Motorsport', 'A. Conti', ['F1', 'Motorsport']],
    ['International Cricket Tour Highlights Pace Bowling Depth on Seaming Tracks', 'Captains rotate four-pronged seam attacks to exploit morning swing.', 'Meridian Cricket', 'R. Sharma', ['Cricket', 'Test']],
    ['World Swimming Championships Showcase Breakout Short-Course Records', 'Underwater dolphin-kick efficiency shaves tenths off 100m butterfly finals.', 'Meridian Aquatics', 'H. Larsen', ['Swimming', 'Records']],
    ['Cycling Peloton Prepares for Cobblestone Classics With Tubeless Tire Tech', 'Lower rolling-resistance setups reshape spring monument race strategies.', 'Meridian Cycling', 'P. De Vries', ['Cycling', 'Classics']],
    ['Sports Science Labs Adopt Real-Time Hydration and Lactate Wearables', 'Coaching staffs tailor recovery blocks using non-invasive sweat biosensors.', 'Meridian Sports Tech', 'S. Kim', ['Sports Science', 'Fitness']],
    ['Rugby Six Nations Spotlight Turns to Breakdown Speed and Lineout Precision', 'Forwards coaches emphasize rapid ruck recycling under stricter refereeing.', 'Meridian Rugby', 'G. Davies', ['Rugby', 'Six Nations']],
    ['Women’s Football Attendance Records Fall Across European and Global Leagues', 'Expanded stadium allocations and broadcast deals fuel rapid commercial growth.', 'Meridian Football', 'E. Johansson', ['Football', 'Growth']],
    ['Golf Major Championship Course Setup Tests Iron Trajectory Control', 'Firm greens and coastal crosswinds reward conservative target golf.', 'Meridian Golf', 'T. Woodsley', ['Golf', 'Majors']],
    ['Youth Football Academies Integrate Cognitive Decision-Speed Drills', 'Video-wall scanning exercises sharpen midfielder awareness before first-team promotion.', 'Meridian Youth', 'D. Costa', ['Academy', 'Football']],
    ['Olympic Track & Field Federation Finalizes Mixed-Relay Qualification Calendar', 'New seeding windows give sprinters clearer paths to summer championships.', 'Meridian Athletics', 'J. Baptiste', ['Olympics', 'Track']]
  ]);

  const health = buildCategorySet(now, 'health', [
    ['Large Cohort Study Links Sleep Regularity to Stronger Cardiometabolic Health', 'Consistent sleep and wake schedules proved nearly as influential as total duration for blood pressure.', 'Medical Research Digest', 'Dr. E. Lindqvist', ['Cardiology', 'Sleep']],
    ['Point-of-Care Molecular Diagnostics Cut Clinic Screening Wait Times', 'Portable rapid testing readers accelerate infectious-disease and maternal triage.', 'Meridian Health', 'Dr. S. Abebe', ['Diagnostics', 'Public Health']],
    ['Nutritionists Highlight Whole Grains, Legumes, and Fiber Diversity for Gut Health', 'Minimally processed staples support microbiome resilience and steady glycemic response.', 'Meridian Wellness', 'H. Gebre', ['Nutrition', 'Wellness']],
    ['Phase 3 Clinical Trial Shows Promise for Next-Generation RSV Immunization', 'Older adults demonstrated durable antibody protection across two winter seasons.', 'Clinical Monitor', 'Dr. A. Patel', ['Vaccines', 'Clinical Trials']],
    ['Wearable ECG Algorithms Improve Early Detection of Silent Atrial Fibrillation', 'Validation studies show fewer false positives when pairing optical and single-lead sensors.', 'Digital Medicine', 'Dr. M. Chen', ['Cardiology', 'Wearables']],
    ['Strength Training Twice Weekly Linked to Improved Insulin Sensitivity in Adults', 'Resistance protocols complement aerobic walking for long-term metabolic health.', 'Meridian Fitness', 'K. Morales', ['Exercise', 'Metabolism']],
    ['Global Health Agencies Expand Heatwave Early-Warning Protocols for Clinics', 'Community cooling centers and hydration outreach protect vulnerable elderly populations.', 'Public Health Wire', 'Dr. F. Hassan', ['Public Health', 'Climate']],
    ['New Targeted Biologics Reduce Severe Asthma Exacerbations in Multi-Center Study', 'Airway inflammation markers dropped sharply within eight weeks of treatment.', 'Respiratory Journal', 'Dr. R. Singh', ['Asthma', 'Biologics']],
    ['Ophthalmologists Warn Against Prolonged Unbroken Near-Focus Screen Strain', 'The 20-20-20 visual break rule measurably reduces dry-eye symptoms in office workers.', 'Vision Care', 'Dr. L. Park', ['Vision', 'Ergonomics']],
    ['Mental Health Clinics Integrate Structured Cognitive Behavioral Digital Tools', 'Guided clinician-assisted modules shorten waitlists for mild-to-moderate anxiety care.', 'Behavioral Health', 'Dr. N. Taylor', ['Mental Health', 'CBT']],
    ['Updated Pediatric Hydration Guidelines Emphasize Water Over Sugary Beverages', 'School nutrition programs report lower dental caries and steadier classroom focus.', 'Pediatrics Today', 'Dr. C. Diaz', ['Pediatrics', 'Nutrition']],
    ['AI-Assisted Radiology Triage Speeds Up Stroke CT Scan Interpretation', 'Emergency stroke teams shave critical minutes off door-to-needle thrombolysis times.', 'Neurology Brief', 'Dr. P. Keller', ['Neurology', 'Emergency']],
    ['Vitamin D and Calcium Screening Guidance Refined for Post-Menopausal Bone Health', 'Targeted bone-density scans help clinicians personalize fracture prevention.', 'Endocrine Review', 'Dr. B. Novak', ['Bone Health', 'Preventive']],
    ['Antibiotic Stewardship Programs Cut Hospital-Acquired Resistance Rates', 'Rapid susceptibility panels allow narrower-spectrum prescribing within hours.', 'Infectious Disease', 'Dr. T. Osei', ['Antimicrobial', 'Hospitals']],
    ['Community Walking Groups Show Measurable Drops in Cortisol and Resting Heart Rate', 'Social outdoor exercise boosts adherence compared with solo gym routines.', 'Meridian Wellness', 'J. Miller', ['Wellness', 'Cardio']]
  ]);

  const techHacking = buildCategorySet(now, 'tech', [
    ['Critical Zero-Day in Enterprise VPN Appliances Patched After Active Exploitation', 'Security teams urged to apply emergency firmware updates and audit session logs for anomalous tokens.', 'The Hacker Desk', 'M. Vance', ['Zero-Day', 'VPN', 'Patch']],
    ['Passkey & FIDO2 Rollout Cuts Phishing Account Takeovers by 85% in Banking Sector', 'Hardware-bound cryptographic credentials eliminate vulnerable SMS one-time passwords.', 'Cyber Defense Wire', 'L. Chen', ['Passkeys', 'Auth', 'Security']],
    ['Supply-Chain Scanner Uncovers Malicious Typosquatted Packages in Public Registries', 'Automated behavioral sandboxing blocked credential-stealing install scripts before CI adoption.', 'AppSec Daily', 'R. Kovač', ['Supply Chain', 'npm', 'AppSec']],
    ['Ransomware Defenders Deploy Immutable Snapshot Isolation Across Cloud Storage', 'Air-gapped backup vaults prevent lateral encryption even when admin keys are compromised.', 'InfraSec', 'D. Patel', ['Ransomware', 'CloudSec']],
    ['Browser Sandbox Hardening Neutralizes JIT Compiler Memory Corruption Exploit', 'Isolated site processes and pointer authentication block drive-by code execution.', 'Browser Security', 'S. Takahashi', ['Browser', 'Exploit', 'Sandbox']],
    ['Red-Team Frameworks Shift Toward Automated Cloud IAM Privilege-Path Mapping', 'Defenders use graph analysis to prune over-permissioned service roles before attackers pivot.', 'CloudSec Brief', 'A. Brooks', ['IAM', 'Red Team', 'Cloud']],
    ['Open-Source Intrusion Detection Adds Real-Time eBPF Kernel Telemetry', 'Zero-overhead syscall tracing catches container escapes in milliseconds.', 'Kernel Watch', 'J. Lind', ['eBPF', 'Linux', 'IDS']],
    ['API Gateway Rate-Limiting & mTLS Standards Curb Automated Credential Stuffing', 'Mutual TLS certificates lock down machine-to-machine microservice endpoints.', 'API Security', 'E. Gomez', ['API', 'mTLS', 'Zero Trust']],
    ['Researchers Demonstrate Side-Channel Mitigation for Shared Cloud CPU Caches', 'Constant-time cryptographic implementations close timing leaks in multi-tenant VMs.', 'CryptoSec', 'P. Nair', ['Cryptography', 'Side-Channel']],
    ['Post-Quantum Key Encapsulation (ML-KEM) Enters Production TLS Handshakes', 'Major CDNs enable hybrid quantum-resistant encryption by default for web traffic.', 'NetSec Daily', 'H. Weber', ['Post-Quantum', 'TLS']],
    ['Mobile OS Updates Restrict Background Clipboard Access to Stop Token Theft', 'Granular permission prompts alert users whenever apps read copied sensitive data.', 'Mobile Security', 'T. Kim', ['Mobile', 'Privacy']],
    ['Firmware Signing Verification Blocks Evil-Maid Bootkit Attacks on Laptops', 'TPM-measured boot chains ensure kernel integrity from power-on.', 'Hardware Sec', 'C. Okafor', ['TPM', 'Firmware']],
    ['Threat Intel Groups Share Automated STIX/TAXII Indicators for Infostealer Campaigns', 'Cross-industry feeds help SOC teams block command-and-control domains within minutes.', 'SOC Dispatch', 'N. Alverez', ['Threat Intel', 'SOC']],
    ['Memory-Safe Rust Rewrites Eliminate Whole Classes of Parser Buffer Overflows', 'Core network daemons migrate away from unsafe C string handling.', 'Systems Security', 'K. Rossi', ['Rust', 'Memory Safety']],
    ['Bug Bounty Programs Reward AI-Assisted Static Analysis Vulnerability Discoveries', 'Security researchers pair fuzzers with code graphs to surface logic flaws.', 'Bounty Wire', 'B. Foster', ['Bug Bounty', 'Fuzzing']]
  ], { techPartition: 'hacking', techPartitionLabel: 'Hacking & Cybersecurity' });

  const techAi = buildCategorySet(now, 'tech', [
    ['Open-Weight Reasoning Model Achieves Frontier Coding Scores at 1/10th Inference Cost', 'Mixture-of-experts sparse activation delivers fast local and cloud reasoning.', 'AI Model Watch', 'N. Patel', ['LLM', 'Open Weights', 'Reasoning']],
    ['Multimodal Vision-Audio Models Enable Real-Time Low-Latency Screen & Voice Agents', 'Native end-to-end token streaming eliminates separate ASR and TTS pipeline delays.', 'Frontier AI', 'A. Zhang', ['Multimodal', 'Agents']],
    ['Compact 3B-Parameter On-Device Models Run Offline on Laptops and Smartphones', '4-bit quantization preserves 96% benchmark accuracy within 2GB RAM.', 'Edge AI', 'R. Desta', ['Edge AI', 'Quantization']],
    ['New Long-Context Attention Architecture Processes 2M Tokens With Linear Memory', 'Ring-attention and KV-cache compression unlock repository-scale codebase understanding.', 'ML Research', 'Dr. E. Park', ['Transformers', 'Context']],
    ['Synthetic Verification Loops Cut Hallucinations in Autonomous Coding Agents', 'Test-driven self-repair loops validate patches against compilers before replying.', 'Agentic Engineering', 'S. Kumar', ['Agents', 'Verification']],
    ['Open Science Lab Releases Multilingual Speech & Translation Weights for 100+ Languages', 'Expanded low-resource training corpora boost accuracy for African and Asian languages.', 'Open AI Lab', 'Y. Tadesse', ['Speech', 'Multilingual']],
    ['Diffusion Video Models Introduce Fine-Grained Camera Path and Physics Control', 'Temporal consistency layers prevent object morphing across 60fps sequences.', 'Generative Media', 'C. Laurent', ['Video AI', 'Diffusion']],
    ['Reinforcement Fine-Tuning Toolkit Lets Developers Specialize Models With 500 Examples', 'Domain-specific reward verifiers outperform generic supervised fine-tuning.', 'MLOps Daily', 'J. Miller', ['RLFT', 'Fine-Tuning']],
    ['Protein-Folding & Molecular Co-Design Model Accelerates Enzyme Discovery', 'Diffusion-based backbone generation predicts high-affinity binders in hours.', 'BioAI', 'Dr. M. Sato', ['AlphaFold', 'BioAI']],
    ['Speculative Decoding Doubles Token Generation Speed Across Production GPU Clusters', 'Lightweight draft models verify multiple tokens per forward pass.', 'Inference Infra', 'D. Hoffman', ['Inference', 'GPUs']],
    ['Model Context Protocol (MCP) Standardizes Tool & Database Integrations for Agents', 'Unified tool schemas let any AI client connect safely to local and cloud services.', 'AI Standards', 'K. Lee', ['MCP', 'Tooling']],
    ['Vector + Hybrid BM25 Retrieval Benchmarks Show Major Gains in Enterprise RAG', 'Late-interaction rerankers improve citation precision on technical manuals.', 'Search & RAG', 'F. Rossi', ['RAG', 'Search']],
    ['Neuromorphic & Custom Inference Silicon Targets 10x Watts-per-Token Efficiency', 'High-bandwidth SRAM architectures reduce memory-wall bottlenecks.', 'AI Hardware', 'T. Wu', ['AI Chips', 'Inference']],
    ['Evaluation Suites Shift From Static Quizzes to Live Sandbox Environment Tasks', 'Dynamic grading tests whether models can debug real repos and APIs.', 'Eval Lab', 'H. Grant', ['Benchmarks', 'Evals']],
    ['Watermarking & Cryptographic Provenance Standards Roll Out for Synthetic Media', 'C2PA metadata signatures verify authentic camera captures vs. generated assets.', 'AI Trust', 'L. Novak', ['C2PA', 'Provenance']]
  ], { techPartition: 'ai', techPartitionLabel: 'New AI Models' });

  const techSoftware = buildCategorySet(now, 'tech', [
    ['Node.js & V8 Performance Release Cuts Cold-Start Latency and Memory Footprint', 'Built-in TypeScript stripping and native fetch optimizations speed up serverless apps.', 'Dev Runtime', 'A. Meyer', ['Node.js', 'JavaScript']],
    ['PostgreSQL Advances Native Vector Indexing and Parallel Query Execution', 'Single-database hybrid transactional and analytical workloads simplify cloud stacks.', 'Database Weekly', 'P. Kowalski', ['PostgreSQL', 'Databases']],
    ['WebAssembly Component Model Enables Cross-Language Plugin Sandboxes', 'Rust, Go, and Python modules interoperate at near-native speed in the browser and edge.', 'Wasm Dispatch', 'C. Lin', ['WebAssembly', 'Edge']],
    ['Zero-Config Monorepo Build Caching Cuts CI Pipeline Times by 70%', 'Content-addressed remote caches skip unchanged test and lint targets.', 'DevOps Journal', 'R. Singh', ['CI/CD', 'DevOps']],
    ['CSS Anchor Positioning and View Transitions Simplify Native Web Animations', 'Modern browsers replace heavy JS layout libraries with declarative stylesheets.', 'Frontend Craft', 'E. Morales', ['CSS', 'Web Platform']],
    ['Kubernetes Gateway API Replaces Legacy Ingress Annotations With Typed Routing', 'Role-oriented traffic splitting standardizes canary and blue-green rollouts.', 'Cloud Native', 'M. Braun', ['Kubernetes', 'Cloud']],
    ['SQLite Embedded Replication Brings Multi-Region Read Replicas to Edge Apps', 'Zero-latency local reads pair with automatic background WAL streaming.', 'Systems Dev', 'J. Park', ['SQLite', 'Edge']],
    ['OpenTelemetry Unified Profiling Correlates CPU Flamegraphs With Distributed Traces', 'Engineers pinpoint tail-latency spikes down to exact function lines in production.', 'Observability', 'S. Patel', ['OpenTelemetry', 'Tracing']],
    ['TypeScript Compiler Incremental Checking Speeds Up Large Codebase Refactors', 'Isolated declarations cut type-check times in half across multi-package repos.', 'TS Weekly', 'D. Walsh', ['TypeScript', 'Tooling']],
    ['HTTP/3 & QUIC Adoption Passes 35% of Global Web Traffic for Faster Mobile Loads', '0-RTT connection resumption eliminates head-of-line blocking on lossy networks.', 'NetEng', 'H. Chen', ['HTTP/3', 'Networking']],
    ['Local-First Sync Engines Gain Traction for Offline-Capable Web Applications', 'CRDT state merging resolves collaborative edits seamlessly after reconnect.', 'Local-First', 'T. Lind', ['CRDT', 'Sync']],
    ['Containerless Micro-VM Platforms Spin Up Isolated Sandboxes in Under 50ms', 'Firecracker-style virtualization powers multi-tenant code execution.', 'Infra Daily', 'K. Osei', ['MicroVMs', 'Cloud']],
    ['Automated Dependency Renovators Pair With Regression Suites for Safer Upgrades', 'Grouped minor updates keep libraries current without breaking builds.', 'Engineering Ops', 'N. Diaz', ['Automation', 'Testing']],
    ['GraphQL Federation & REST OpenAPI Converge on Typed Schema Contracts', 'End-to-end codegen eliminates runtime payload mismatches between client and server.', 'API Craft', 'B. Vance', ['APIs', 'OpenAPI']],
    ['Linux Kernel Scheduler Tweaks Boost Interactive Desktop and Server Responsiveness', 'Extensible BPF schedulers allow workload-tuned CPU time slicing.', 'Linux Wire', 'G. Conti', ['Linux', 'Kernel']]
  ], { techPartition: 'software', techPartitionLabel: 'Software & Cloud' });

  const techHardware = buildCategorySet(now, 'tech', [
    ['Next-Gen Laptop ARM & x86 Processors Deliver 20-Hour Battery Life Under Load', '3nm fabrication nodes pair high single-thread speed with silent fanless cooling.', 'Silicon Review', 'J. Mercer', ['CPUs', 'Laptops']],
    ['Solid-State Battery Pilot Lines Hit Energy Density Milestone for EVs and Wearables', 'Ceramic electrolytes improve fast-charging safety and cold-weather range.', 'Hardware Lab', 'K. Tanaka', ['Batteries', 'EV']],
    ['Wi-Fi 7 Routers Bring Multi-Link Operation and Sub-2ms Home Wireless Latency', '6GHz wide channels eliminate interference in dense apartment buildings.', 'Connectivity', 'R. Cho', ['Wi-Fi 7', 'Networking']],
    ['PCIe 5.0 NVMe SSDs Drop in Price While Reaching 14GB/s Sequential Reads', 'Controller efficiency upgrades run cooler without bulky active heatsinks.', 'Storage Desk', 'D. Hoffman', ['SSDs', 'Storage']],
    ['Open-Hardware RISC-V Dev Boards Gain Mainline Linux Desktop Support', 'Affordable quad-core boards attract embedded engineers and educators.', 'Open Silicon', 'M. Weber', ['RISC-V', 'Hardware']],
    ['Micro-OLED Displays Expand Into Lightweight Spatial Computing Glasses', 'High-PPI pancake optics slash headset weight below 150 grams.', 'Display Tech', 'S. Park', ['OLED', 'AR/VR']],
    ['Direct-to-Cell Satellite Messaging Enters Commercial Carrier Rollouts', 'Standard LTE smartphones connect in remote dead zones without extra antennas.', 'Telecom Wire', 'A. Novak', ['Satellite', '5G']],
    ['Modular Repairable Laptops Score Top Marks in Right-to-Repair Teardowns', 'Socketed RAM, replaceable ports, and tool-free batteries extend device lifespans.', 'Green Tech', 'L. Johansson', ['Repairability', 'Hardware']],
    ['Robotics Startups Deploy General-Purpose Dexterous Hands in Warehouse Trials', 'Tactile fingertip force sensors handle fragile and irregular packaging.', 'Robotics', 'T. Wu', ['Robotics', 'Automation']],
    ['GaN Chargers Shrink 140W Multi-Port Power Bricks to Pocket Size', 'Gallium nitride switching reduces heat waste across USB-C PD 3.1 laptops.', 'Gadgets', 'E. Gomez', ['GaN', 'USB-C']],
    ['Liquid-Cooled Rack Architecture Doubles AI Server Density in Colocation Centers', 'Direct-to-chip cold plates cut data-center water and fan power usage.', 'Data Center', 'P. Nair', ['Cooling', 'Servers']],
    ['E-Ink Color Tablets Improve Refresh Rates for Distraction-Free Reading & Notes', 'Front-lit reflective screens deliver weeks of battery life.', 'Devices', 'C. Moreau', ['E-Ink', 'Tablets']],
    ['Precision LiDAR & Radar Fusion Cuts Autonomous Drone Obstacle-Avoidance Errors', 'Compact solid-state sensors map power lines and foliage in fog.', 'Drones', 'F. Hassan', ['LiDAR', 'Drones']],
    ['Thunderbolt 5 Docks Unlock Dual 6K Displays and 120Gbps Bandwidth Over One Cable', 'Bandwidth boost mode dynamically allocates lanes for external GPUs and storage.', 'Workstations', 'N. Taylor', ['Thunderbolt', 'Displays']],
    ['Seed-Stage Climate & Deep-Tech Startups Lead Venture Hardware Funding', 'Grid storage, photonics, and bio-manufacturing attract patient capital.', 'Startup Desk', 'H. Lind', ['Startups', 'DeepTech']]
  ], { techPartition: 'hardware', techPartitionLabel: 'Hardware & Startups' });

  return [
    ...main,
    ...sports,
    ...health,
    ...techHacking,
    ...techAi,
    ...techSoftware,
    ...techHardware
  ];
}

module.exports = {
  buildFallbackArticles
};
