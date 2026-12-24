/* ==========================================================================
   Mehedi Hasan Shihab — Homepage Structured Catalog Data (shihabCV v6)
   Contains 46 Canonical Technical Skills (local tech-sprite.svg), All 33
   Projects (commercial case studies + latest verified releases), and All 12
   Bundled Web Tools.
   ========================================================================== */
(function () {
  window.SHIHAB_HOME_DATA = {
    skillTabs: [
      { key: 'all', label: 'All' },
      { key: 'programming', label: 'Programming', color: '#3B82F6' },
      { key: 'web', label: 'Web & Full-Stack', color: '#10B981' },
      { key: 'ai', label: 'AI & Agents', color: '#A855F7' },
      { key: 'database', label: 'Databases & CRM', color: '#F59E0B' },
      { key: 'design', label: 'Design & Media', color: '#0EA5E9' },
      { key: 'tools', label: 'Tools & Security', color: '#EC4899' }
    ],

    skills: [
      // Programming (9)
      { id: 'sk-js', spriteId: 'tech-js', name: 'JavaScript', cat: 'programming', c: '#F59E0B', badgeText: 'JS' },
      { id: 'sk-ts', spriteId: 'tech-ts', name: 'TypeScript', cat: 'programming', c: '#3B82F6', badgeText: 'TS' },
      { id: 'sk-py', spriteId: 'tech-py', name: 'Python', cat: 'programming', c: '#3776AB', badgeText: 'PY' },
      { id: 'sk-cs', spriteId: 'tech-cs', name: 'C# (.NET)', cat: 'programming', c: '#A855F7', badgeText: 'C#' },
      { id: 'sk-rust', spriteId: 'tech-rust', name: 'Rust', cat: 'programming', c: '#F97316', badgeText: 'RS' },
      { id: 'sk-php', spriteId: 'tech-php', name: 'PHP', cat: 'programming', c: '#777BB4', badgeText: 'PHP' },
      { id: 'sk-java', spriteId: 'tech-java', name: 'Java', cat: 'programming', c: '#ED8B00', badgeText: 'JV' },
      { id: 'sk-cpp', spriteId: 'tech-cpp', name: 'C++', cat: 'programming', c: '#00599C', badgeText: 'C++' },
      { id: 'sk-c', spriteId: 'tech-c', name: 'C', cat: 'programming', c: '#64748B', badgeText: 'C' },
      // Web & Full-Stack (12)
      { id: 'sk-react', spriteId: 'tech-react', name: 'React.js', cat: 'web', c: '#0EA5E9', badgeText: 'RE' },
      { id: 'sk-next', spriteId: 'tech-next', name: 'Next.js', cat: 'web', c: '#3B82F6', badgeText: 'NX' },
      { id: 'sk-node', spriteId: 'tech-node', name: 'Node.js', cat: 'web', c: '#10B981', badgeText: 'ND' },
      { id: 'sk-express', spriteId: 'tech-express', name: 'Express.js', cat: 'web', c: '#64748B', badgeText: 'EX' },
      { id: 'sk-wp', spriteId: 'tech-wp', name: 'WordPress', cat: 'web', c: '#21759B', badgeText: 'WP' },
      { id: 'sk-laravel', spriteId: 'tech-laravel', name: 'Laravel', cat: 'web', c: '#EF4444', badgeText: 'LV' },
      { id: 'sk-aspnet', spriteId: 'tech-aspnet', name: 'ASP.NET', cat: 'web', c: '#A855F7', badgeText: '.N' },
      { id: 'sk-html', spriteId: 'tech-html', name: 'HTML5', cat: 'web', c: '#E34F26', badgeText: 'H5' },
      { id: 'sk-css', spriteId: 'tech-css', name: 'CSS3', cat: 'web', c: '#1572B6', badgeText: 'C3' },
      { id: 'sk-tw', spriteId: 'tech-tw', name: 'Tailwind CSS', cat: 'web', c: '#06B6D4', badgeText: 'TW' },
      { id: 'sk-bs', spriteId: 'tech-bs', name: 'Bootstrap', cat: 'web', c: '#7952B3', badgeText: 'BS' },
      { id: 'sk-jq', spriteId: 'tech-jq', name: 'AJAX & jQuery', cat: 'web', c: '#0769AD', badgeText: 'JQ' },
      // AI & Agents (7)
      { id: 'sk-gemini', spriteId: 'tech-gemini', name: 'Gemini Live API', cat: 'ai', c: '#A855F7', badgeText: 'GM' },
      { id: 'sk-vertex', spriteId: 'tech-vertex', name: 'Google Vertex AI', cat: 'ai', c: '#3B82F6', badgeText: 'VX' },
      { id: 'sk-openclaw', spriteId: 'tech-openclaw', name: 'OpenClaw Agents', cat: 'ai', c: '#EC4899', badgeText: 'OC' },
      { id: 'sk-rasa', spriteId: 'tech-rasa', name: 'Rasa NLU', cat: 'ai', c: '#F59E0B', badgeText: 'RS' },
      { id: 'sk-llm', spriteId: 'tech-llm', name: 'LLM Training', cat: 'ai', c: '#EF4444', badgeText: 'LLM' },
      { id: 'sk-prompt', spriteId: 'tech-prompt', name: 'Prompt Crafting', cat: 'ai', c: '#10B981', badgeText: 'PE' },
      { id: 'sk-auto', spriteId: 'tech-auto', name: 'AI Automation', cat: 'ai', c: '#F59E0B', badgeText: 'AI' },
      // Databases & CRM (6)
      { id: 'sk-pg', spriteId: 'tech-pg', name: 'PostgreSQL', cat: 'database', c: '#3B82F6', badgeText: 'PG' },
      { id: 'sk-mysql', spriteId: 'tech-mysql', name: 'MySQL', cat: 'database', c: '#4479A1', badgeText: 'MY' },
      { id: 'sk-oracle', spriteId: 'tech-oracle', name: 'Oracle PL/SQL', cat: 'database', c: '#EF4444', badgeText: 'OR' },
      { id: 'sk-mssql', spriteId: 'tech-mssql', name: 'SQL Server', cat: 'database', c: '#CC2927', badgeText: 'MS' },
      { id: 'sk-mongo', spriteId: 'tech-mongo', name: 'MongoDB', cat: 'database', c: '#10B981', badgeText: 'MG' },
      { id: 'sk-crm', spriteId: 'tech-crm', name: 'Enterprise CRM', cat: 'database', c: '#3B82F6', badgeText: 'CRM' },
      // Design & Media (6)
      { id: 'sk-ps', spriteId: 'tech-ps', name: 'Photoshop', cat: 'design', c: '#0EA5E9', badgeText: 'PS' },
      { id: 'sk-ai', spriteId: 'tech-ai', name: 'Illustrator', cat: 'design', c: '#F59E0B', badgeText: 'AI' },
      { id: 'sk-figma', spriteId: 'tech-figma', name: 'Figma', cat: 'design', c: '#EC4899', badgeText: 'FG' },
      { id: 'sk-canva', spriteId: 'tech-canva', name: 'Canva', cat: 'design', c: '#06B6D4', badgeText: 'CV' },
      { id: 'sk-capcut', spriteId: 'tech-capcut', name: 'CapCut', cat: 'design', c: '#0EA5E9', badgeText: 'CC' },
      { id: 'sk-filmora', spriteId: 'tech-filmora', name: 'Filmora', cat: 'design', c: '#10B981', badgeText: 'FM' },
      // Tools & Security (6)
      { id: 'sk-git', spriteId: 'tech-git', name: 'Git & GitHub', cat: 'tools', c: '#A855F7', badgeText: 'GIT' },
      { id: 'sk-vscode', spriteId: 'tech-vscode', name: 'VS Code', cat: 'tools', c: '#3B82F6', badgeText: 'VS' },
      { id: 'sk-sec', spriteId: 'tech-sec', name: 'Cybersecurity', cat: 'tools', c: '#10B981', badgeText: 'SEC' },
      { id: 'sk-seo', spriteId: 'tech-seo', name: 'Technical SEO', cat: 'tools', c: '#F59E0B', badgeText: 'SEO' },
      { id: 'sk-pm', spriteId: 'tech-pm', name: 'Project Mgmt', cat: 'tools', c: '#A855F7', badgeText: 'PM' },
      { id: 'sk-dm', spriteId: 'tech-dm', name: 'Digital Marketing', cat: 'tools', c: '#EC4899', badgeText: 'DM' }
    ],

    projectTabs: [
      { key: 'featured', label: 'Featured Case Studies' },
      { key: 'all', label: 'All' },
      { key: 'desktop', label: 'Desktop & Systems' },
      { key: 'ai', label: 'AI & Agents' },
      { key: 'fullstack', label: 'Full-Stack & CRM' },
      { key: 'wordpress', label: 'WordPress' },
      { key: 'security', label: 'Cybersecurity' },
      { key: 'tools', label: 'Tools & SEO' },
      { key: 'games', label: 'Games & PWA' }
    ],

    projectCatLabels: {
      desktop: 'Desktop & Core Systems',
      games: 'PWA Games & Arcade',
      ai: 'AI & Autonomous Agents',
      fullstack: 'Full-Stack & Enterprise Web',
      wordpress: 'WordPress Ecosystem',
      security: 'Cybersecurity & Forensics',
      tools: 'Web Tools & Analytics'
    },

    projects: [
      {
        id: 'prj-gemini-ielts',
        title: 'AIELTS — AI English Teaching Platform by Gemini',
        cat: 'ai',
        featuredCase: true,
        flagship: true,
        serviceSlug: 'ai',
        problem: 'IELTS learners needed realistic, live voice Speaking, Reading, and Writing mock tests without waiting for human examiners or paying per-session tutor fees.',
        solution: 'Engineered a real-time voice-streaming IELTS test simulator powered by Google Gemini Live API, Vertex AI band-descriptor grading, Node.js WebSocket proxies, React UI, and PHP backends.',
        impact: 'Live production Australian edtech platform (aielts.com.au) delivering instant automated Speaking, Reading & Writing band assessments.',
        desc: 'Real-time English test practice platform featuring automated Speaking, Reading, and Writing simulations powered by Google Gemini Live API and Vertex AI.',
        highlights: [
          'Real-time Voice Chat: Implements WebSockets (via Node.js and a PHP proxy) to stream bidirectional audio with the Gemini Live API.',
          'Automated Assessment: Grades text and spoken simulated tasks dynamically using official language test band descriptors.',
          'Speech Integration: Full utilization of browser SpeechRecognition and SpeechSynthesis APIs to replicate live examiner interactions.',
          'Tech Stack: Node.js WebSocket proxies, asynchronous PHP backends, OAuth2 authentication, React UI, and Express endpoints.'
        ],
        tech: ['React', 'Node.js', 'WebSockets', 'Vertex AI', 'Gemini Live API', 'PHP'],
        c: '#A855F7',
        iconKey: 'ai-voice',
        live: 'https://aielts.com.au/',
        liveLabel: 'Visit Live',
        github: null
      },
      {
        id: 'prj-locus',
        title: 'Locus Services — Malware Recovery & HubSpot CRM',
        cat: 'security',
        featuredCase: true,
        flagship: true,
        serviceSlug: 'security',
        problem: 'An Australian business WordPress platform suffered a severe compromise with hidden file-manager backdoors, obfuscated PHP droppers, cloaked admin hooks, and 19,000+ spam posts.',
        solution: 'Executed deep forensic cleanup, purged all disguised backdoors and droppers, audited database user roles, fixed native PHP zip backups, built Tailwind CSS frontend upgrades, and wired HubSpot CRM.',
        impact: '19,000+ spam posts eradicated, clean dashboard & 143 MB backups restored, and automated HubSpot lead capture live on locusservices.com.au.',
        desc: 'Forensic WordPress malware remediation, custom Tailwind CSS & JavaScript frontend engineering, and HubSpot CRM lead automation for an Australian client.',
        highlights: [
          'Removed Disguised File Manager Backdoors: Excised rogue remote file managers masquerading inside plugin and theme directories.',
          'Eradicated Obfuscated PHP Droppers: Wiped hidden payload generators in upload folders and verified core file integrity.',
          'Purged Cloaked Spam Injections: Removed pre_get_posts cloaking hooks, deleted 19,000+ spam-bot posts, and audited authorized admin accounts.',
          'Custom UI & HubSpot CRM: Built responsive JavaScript/Tailwind CSS components and automated HubSpot CRM inquiry pipelines.'
        ],
        tech: ['Cybersecurity', 'WordPress', 'JavaScript', 'Tailwind CSS', 'HubSpot CRM', 'PHP'],
        c: '#EF4444',
        iconKey: 'shield',
        live: 'https://locusservices.com.au/',
        liveLabel: 'Visit Live',
        github: null
      },
      {
        id: 'prj-silversprig',
        title: 'SilverSprig Aged Care Platform',
        cat: 'wordpress',
        featuredCase: true,
        flagship: true,
        serviceSlug: 'wordpress',
        problem: 'A registered South Australian aged care provider needed an accessible, mobile-first website with bulletproof inquiry delivery that never silently dropped family care requests.',
        solution: 'Built a warm, accessible WordPress & Elementor platform paired with an OAuth2-authenticated Node.js + Nodemailer Gmail API microservice for reliable inquiry dispatch.',
        impact: 'Live South Australian healthcare platform (silversprig.com.au) aligned with Aged Care Act 2024 standards and authenticated zero-drop email routing.',
        desc: 'South Australian registered aged care provider platform built with WordPress and Elementor, featuring custom Nodemailer Gmail API integration for secure care inquiry routing.',
        highlights: [
          'Accessible WordPress & Elementor Build: Warm, mobile-first architecture tailored to South Australian aged care seekers and families.',
          'Nodemailer & Gmail API Microservice: Authenticated OAuth2 Node.js email dispatch eliminating silent inquiry drops.',
          'Structured Service Directories: Clear pathways covering daily living, health & wellbeing, and person-centred care routines.'
        ],
        tech: ['WordPress', 'Elementor', 'Node.js', 'Nodemailer', 'Gmail API'],
        c: '#10B981',
        iconKey: 'healthcare',
        live: 'https://silversprig.com.au/',
        liveLabel: 'Visit Live',
        github: null,
        extraLinks: [{ label: 'Explore Services', url: 'https://silversprig.com.au/services/' }]
      },
      {
        id: 'prj-hypex',
        title: 'Hypex UK Web Platform & Multi-Site Subnetworks',
        cat: 'wordpress',
        featuredCase: true,
        flagship: true,
        serviceSlug: 'wordpress',
        problem: 'A growing UK digital brand required cohesive branding and custom WordPress workflows across multiple interconnected regional domains without fragile third-party bloat.',
        solution: 'Engineered bespoke WordPress themes, tailored PHP plugins, and core hook extensions spanning hypex.co.uk, axing.uk, and blog.hypex.co.uk.',
        impact: 'Three synchronized production UK properties running unified brand architecture and fast custom PHP extensions.',
        desc: 'Dynamic UK WordPress platform featuring deep theme customization, custom PHP plugin development, and interconnected subsites including Axing UK and Hypex Blog.',
        highlights: [
          'Bespoke Theme Engineering: Cohesive corporate identity across primary and regional UK domains.',
          'Custom Plugin Development: Tailored PHP plugins and WordPress core hooks for specialized workflows.',
          'Multi-Domain Subnetwork: Deployed and synchronized Axing UK and Hypex Blog alongside the flagship site.'
        ],
        tech: ['WordPress', 'PHP', 'Plugin Development', 'Multi-Site'],
        c: '#0EA5E9',
        iconKey: 'network',
        live: 'https://hypex.co.uk/',
        liveLabel: 'Visit Live',
        github: null,
        extraLinks: [
          { label: 'Axing UK', url: 'https://axing.uk/' },
          { label: 'Hypex Blog', url: 'https://blog.hypex.co.uk/' }
        ]
      },
      {
        id: 'prj-mhs-crm',
        title: 'MHS Enterprise CRM (Zoho-Class)',
        cat: 'fullstack',
        featuredCase: true,
        flagship: true,
        serviceSlug: 'crm',
        problem: 'Growing sales teams often outgrow spreadsheets yet face steep per-seat SaaS CRM licensing costs and rigid workflow constraints.',
        solution: 'Architected a full-stack multi-module CRM modeled on Zoho CRM using Next.js, TypeScript, PostgreSQL, and Prisma with Kanban deal pipelines and rule-based automation.',
        impact: 'Complete open-source blueprint covering Leads, Accounts, Deals, Quotes, Invoices, RBAC, audit logs, and workflow triggers.',
        desc: 'Full-featured enterprise Customer Relationship Management platform modeled on Zoho CRM, engineered with Next.js and PostgreSQL featuring complete sales pipelines and workflow automation.',
        highlights: [
          'Core CRM Modules: Leads, Contacts, Accounts, Deals (Kanban & stages), Tasks, Calls, Meetings, Products, Quotes, and Invoices.',
          'Workflow Engine: Rule-based triggers, field updates, automated task assignment, and conversion pipelines.',
          'Relational Architecture: Normalized PostgreSQL schema with role-based access control, audit logs, and analytics dashboards.'
        ],
        tech: ['Next.js', 'TypeScript', 'PostgreSQL', 'Prisma', 'Tailwind CSS', 'CRM'],
        c: '#3B82F6',
        iconKey: 'crm',
        live: null,
        github: 'https://github.com/sshihabb007/MHS-CRM'
      },
      {
        id: 'prj-mhs-idm',
        title: 'MHS Download Manager — Rust v2.1.0 & C# v1.2.4',
        cat: 'desktop',
        featuredCase: true,
        flagship: true,
        serviceSlug: 'extensions',
        problem: 'Commercial Windows download managers are closed-source, bloated, or paid, while browser downloads stall on large media streams without lossless muxing or automation.',
        solution: 'Engineered dual clean-room editions — Rust Edition v2.1.0 and C# .NET Edition v1.2.4 — paired with a 14-browser Manifest V3 extension, NTFS sparse segments, pure C# lossless muxer, and 15-tool MCP server.',
        impact: 'Dual production-grade desktop + browser extension editions shipping memory-safe Rust v2.1.0 & zero-dependency C# v1.2.4 binaries.',
        desc: 'Clean-room Windows x64 download accelerator in Rust (v2.1.0) and C# .NET (v1.2.4) with 14-browser Manifest V3 capture extension, 1–128 sparse NTFS segments, lossless MP4/WebM/MKV muxer, BitTorrent/Debrid, LAN QR UI, and 15-tool MCP server.',
        highlights: [
          'Rust Edition (v2.1.0): Memory-safe, high-throughput native Rust download engine with async multi-segment acceleration and companion browser messaging.',
          'C# .NET Edition (v1.2.4): 1–128 NTFS sparse dynamic segments, 4096-byte aligned halving, TTFB stall preemption, ETag + 64-byte resume overlap checks, and SHA-512 verification.',
          '14-Browser Capture & Lossless Muxer: Auto-registers Native Messaging across 9 Chromium and 5 Firefox browsers with outside-corner Download Video pill and built-in MP4/WebM/MKV muxing.',
          'Privacy, Remote Web UI & Automation: BitTorrent/Magnet, Debrid cloud, DoH, SOCKS5/PAC relay, VPN Kill-Switch, DPAPI vault, LAN QR Dashboard, CLI, headless daemon, and 15-tool MCP JSON-RPC server.'
        ],
        tech: ['Rust v2.1.0', 'C# .NET v1.2.4', 'Manifest V3', 'Windows x64', 'BitTorrent', 'MCP Server'],
        c: '#3B82F6',
        iconKey: 'download',
        live: null,
        github: 'https://github.com/sshihabb007/MHS-DOWNLOAD-MANAGER-RUST-',
        extraLinks: [
          { label: 'Rust v2.1.0 Repo', url: 'https://github.com/sshihabb007/MHS-DOWNLOAD-MANAGER-RUST-' },
          { label: 'C# .NET v1.2.4 Repo', url: 'https://github.com/sshihabb007/MHS-DOWNLOAD-MANAGER' }
        ]
      },
      {
        id: 'prj-mediaman',
        title: 'MediaMan (v2.4.0)',
        cat: 'desktop',
        featuredCase: true,
        flagship: true,
        serviceSlug: 'extensions',
        problem: 'Creators and researchers juggle separate unsafe extensions for max-resolution image saving, format conversion, ZIP archiving, and HTML5 playback speed control.',
        solution: 'Built a single zero-dependency Manifest V3 Chrome/Brave extension uniting a Side Panel Image Studio (4K recovery, PNG/JPG/WebP conversion, ZIP) with a Shadow DOM video speed controller and RSA-4096 CRX3 auto-updates.',
        impact: 'Production v2.4.0 hardened MV3 extension with zero innerHTML, SSRF/SVG XSS guards, and automated live browser E2E verification.',
        desc: 'All-in-one Manifest V3 Chrome & Brave extension uniting a dual-mode Side Panel / Popup Image Downloader & Studio (4K recovery, format conversion, zero-dependency ZIP) with a zero-overhead HTML5 video/audio speed controller and RSA-4096 CRX3 auto-updates.',
        highlights: [
          'On-Page Quick Download & 4K Max-Res Recovery: Hover any image on Instagram, Facebook, X, Reddit, or galleries for 1-click download or format dropdown (Original/PNG/JPG/WebP) with 4096px+ rendition discovery.',
          'Dual-Mode Side Panel, Popup & Image Studio: Responsive 2→N column gallery with resolution/type/layout/regex filtering, lightbox Studio, Color Palette extraction, Deep Scan, Area Capture, and ZIP export.',
          'Embedded HTML5 Video Speed Controller (0.07×–16.00×): Zero-overhead idle sentinel, Shadow DOM overlay, per-site Positioning Studio, rate-fight arbitration, and customizable key chords.',
          'Hardened MV3 Security & Signed CRX3 Auto-Updates: Strict zero-innerHTML UI, per-hop SSRF validation, SVG XSS sanitization, RSA-4096 CRX3 signing, and updates.xml feed.'
        ],
        tech: ['JavaScript', 'Manifest V3', 'Side Panel', 'CRX3 Auto-Update', 'Shadow DOM', 'esbuild'],
        c: '#EC4899',
        iconKey: 'speed',
        live: null,
        github: 'https://github.com/sshihabb007/MediaMan',
        extraLinks: [{ label: 'Download v2.4.0', url: 'https://github.com/sshihabb007/MediaMan/releases/latest' }]
      },
      {
        id: 'prj-master-vpn',
        title: 'MASTER VPN PRO (v1.4.0)',
        cat: 'desktop',
        featuredCase: true,
        flagship: true,
        serviceSlug: 'extensions',
        problem: 'Users across Windows, Chromium browsers, and Android needed a transparent, telemetry-free multi-protocol VPN & proxy shield with verifiable supply-chain provenance.',
        solution: 'Engineered MASTER VPN PRO v1.4.0 spanning Windows C#, Chrome/Brave MV3 Extension, and signed Android APK featuring a 250-ISO catalog, 3D Cyber Shield dashboard, SOCKS5 & loopback auth relay, and SLSA attestations.',
        impact: 'Multi-platform v1.4.0 privacy suite with SLSA build attestations, 250-ISO coverage, DPAPI secret isolation, and fail-closed leak protection.',
        desc: 'Open-source multi-platform VPN & privacy shield across Windows C#, Chrome/Brave MV3 Extension, and signed Android APK featuring a 250-ISO catalog, 3D Cyber Shield dashboard, SOCKS5 & loopback auth relay, Kill-Switch, and SLSA attestations.',
        highlights: [
          '3D Cyber Shield Dashboard & 250-ISO Catalog: Interactive 3D Cyber Shield / Fibonacci Globe dashboard indexing 250 ISO regions alongside open relays and private gateway imports.',
          'Multi-Protocol Layer-3, SOCKS5 & Loopback Auth Relay: Supports native MS-SSTP, IKEv2/IPsec, L2TP, WireGuard .conf, OpenVPN .ovpn, Android VpnService, authenticated SOCKS5/loopback relay, and fail-closed Chromium PAC + WebRTC shield.',
          'Parallel Direct-IP 1-RTT Gateway Race: Fast parallel probing for lowest-latency auto-connect and 1-click dynamic IP rotation.',
          'SLSA Attestations & Hardened Diagnostics: Verifiable SLSA release provenance, split-tunneling, tunnel-scoped Secure DNS, Kill-Switch Watchdog, DPAPI vault, speed test, and GeoIP leak audit.'
        ],
        tech: ['C# / WPF', 'Manifest V3', 'Android APK', '250-ISO', 'SOCKS5 Relay', 'SLSA Attested'],
        c: '#10B981',
        iconKey: 'shield',
        live: null,
        github: 'https://github.com/sshihabb007/MASTER-VPN-PRO',
        extraLinks: [{ label: 'Download v1.4.0', url: 'https://github.com/sshihabb007/MASTER-VPN-PRO/releases/latest' }]
      },
      {
        id: 'prj-rea-enhanced',
        title: 'REA Enhanced (enhanced007 — rea-agents v7.1.0)',
        cat: 'ai',
        featuredCase: true,
        flagship: true,
        serviceSlug: 'ai',
        problem: 'Engineering and reverse-engineering teams needed a unified local-only agentic platform combining evidence-backed binary/web analysis with modular multi-agent automation.',
        solution: 'Built the REA Enhanced (enhanced007) release uniting rea-agents v7.1.0 with the 69-Plugin Antigravity Companion Pack across shared MCP and CLI workflows.',
        impact: '289 MCP tools, 231 CLI commands, 69 plugins, 535 skills, 283 specialist subagents, and 16 integrated MCP servers.',
        desc: 'Local-only reverse-engineering & multi-agent engineering ecosystem (rea-agents v7.1.0 + 69-Plugin Antigravity Companion Pack) delivering 289 MCP tools, 231 CLI commands, 535 skills, 283 subagents, and 16 MCP servers.',
        highlights: [
          '289 MCP Tools & 231 CLI Commands: Shared Model Context Protocol and CLI workflows preserving Evidence provenance across native, managed, Electron, firmware, and browser targets.',
          '69-Plugin Antigravity Companion Pack: 69 curated plugins, 535 specialized skills, 283 domain subagents, and 16 integrated MCP servers.',
          'Fail-Closed Local-Only Architecture: Ephemeral read-only analysis without mutating binaries, strict schema validation, and context-efficient delivery budgets.'
        ],
        tech: ['TypeScript', 'MCP Servers', '289 MCP Tools', '69 Plugins', '535 Skills', 'Agentic AI'],
        c: '#A855F7',
        iconKey: 'agent',
        live: null,
        github: 'https://github.com/sshihabb007/READ/tree/enhanced007',
        extraLinks: [{ label: 'Explore enhanced007', url: 'https://github.com/sshihabb007/READ/tree/enhanced007' }]
      },
      {
        id: 'prj-driverplus',
        title: 'Driver+ (v1.0.1)',
        cat: 'desktop',
        flagship: true,
        serviceSlug: 'extensions',
        problem: 'Third-party Windows driver updaters frequently bundle adware, unsigned binaries, or risky downgrades that break Windows 11 HVCI stability.',
        solution: 'Engineered a 432 KB zero-telemetry native 64-bit Windows WHQL updater resolving strictly from Microsoft Update Catalog with 4-stage cryptographic verification and a 14-runtime Crash DLL Doctor.',
        impact: 'Portable 432 KB PE32+ executable with SHA-1 + WinVerifyTrust gating, DriverStore rescue backups, and HVCI Memory Integrity auditing.',
        desc: 'Clean-room 64-bit Windows 10/11 official WHQL hardware driver updater (432 KB portable, zero telemetry) with 4-stage SHA-1 & WinVerifyTrust verification, 14 Game Runtimes & Event ID 1000 Crash DLL Doctor, Rescue Center, and Windows 11 HVCI blocker auditor.',
        highlights: [
          'Native 64-Bit PnP & Ghost Inventory: Single-pass present and unplugged device enumeration via SetupAPI and CfgMgr32 with 4-part OEM SUBSYS specificity ranking and anti-downgrade guard.',
          '4-Stage Cryptographic WHQL Gate: Enforces strict Microsoft HTTPS allowlists, mandatory 40-hex SHA-1 CAB digest verification, WinVerifyTrust Authenticode checks, and atomic DiInstallDriverW installation.',
          '14 Game Runtimes & Event ID 1000 Crash DLL Doctor: Audits Visual C++ 2010–2022, DirectX, .NET 8/9, OpenAL, PhysX, and OpenJDK, mapping faulting crash DLLs to official winget packages.',
          'Rescue Center & 6-Card Fix Toolbox: System Restore checkpoints, Zip-Slip-guarded .zip + .sha256 DriverStore backups, air-gapped JSON profiles, HVCI Memory Integrity auditor, and 60fps WPF UI.'
        ],
        tech: ['C#', 'PE32+ x64', 'Win32 P/Invoke', 'DirectX WPF', 'WHQL Signed', 'HVCI Audit'],
        c: '#A855F7',
        iconKey: 'chip',
        live: null,
        github: 'https://github.com/sshihabb007/DriverPlus',
        extraLinks: [{ label: 'Download v1.0.1', url: 'https://github.com/sshihabb007/DriverPlus/releases/latest' }]
      },
      {
        id: 'prj-gamespark',
        title: 'GamesPark — MHS Arcade (30 Offline PWA Games)',
        cat: 'games',
        flagship: true,
        serviceSlug: 'webapp',
        problem: 'Most browser game portals rely on heavy trackers, break offline, and lack responsive landscape layouts or ergonomic touch controls on phones.',
        solution: 'Built a zero-build HTML5 Canvas & Vanilla JS PWA arcade featuring 30 offline games, mobile landscape mode across 26 games, a phone Circle D-Pad with vibration toggle, 4-layer Save Vault, and signed Android APKs.',
        impact: '30 installable offline PWA games across 7 genres + signed offline Android APKs.',
        desc: 'Unified zero-build HTML5 Canvas & Vanilla JS Game Hub featuring 30 offline PWA games across 7 genres, mobile landscape mode across 26 games, phone Circle D-Pad & vibration toggle, Fullscreen Play Theatre, 4-layer Save Vault, and signed Android APKs.',
        highlights: [
          '30 Offline PWA Games Across 7 Genres: Flagship originals (Super Mario: Prism Kingdom, SpaceShootMath) plus 28 Action, Platformer, Metroidvania, Puzzle, and Endless titles.',
          'Mobile Landscape Mode (26 Games) & Circle D-Pad: Auto-adapts 26 titles to phone landscape orientation with an ergonomic phone Circle D-Pad, haptic vibration toggle, and iOS/Android home-screen installation.',
          'Fullscreen Play Theatre & 4-Layer Save Vault: Slide-out controls drawer, instant restart, fullscreen toggle, and durable sync across localStorage, IndexedDB, Android WebView bridges, and JSON export/import.',
          'Signed Offline Android APKs: Standalone APKs (Android 7.0+) for Super Mario: Prism Kingdom and SpaceShootMath.'
        ],
        tech: ['HTML5 Canvas', '30 Offline PWAs', '26 Landscape Games', 'Circle D-Pad', 'Save Vault', 'Android APKs'],
        c: '#F59E0B',
        iconKey: 'gamepad',
        live: 'https://sshihabb007.github.io/GamesPark/',
        liveLabel: 'Play Live',
        liveModalLabel: 'Play GamesPark Live (30 Games)',
        github: 'https://github.com/sshihabb007/GamesPark',
        extraLinks: [
          { label: 'Super Mario APK', url: 'https://sshihabb007.github.io/GamesPark/downloads/SuperMario-v1.0.0.apk' },
          { label: 'SpaceShootMath APK', url: 'https://sshihabb007.github.io/GamesPark/downloads/SpaceShootMath-v1.0.0.apk' }
        ]
      },
      {
        id: 'prj-openclaw',
        title: 'Agentic AI OpenClaw',
        cat: 'ai',
        serviceSlug: 'ai',
        problem: 'Professionals spend hours manually triaging inboxes and resolving calendar conflicts across repetitive daily communication loops.',
        solution: 'Created an autonomous Python agentic workflow platform on OpenClaw for context-aware email triage, drafting, and dynamic calendar orchestration.',
        impact: 'Zero-touch multi-step email and calendar automation pipeline with structured tool calling.',
        desc: 'Autonomous agent platform powered by Agentic AI and OpenClaw for zero-touch email management, dynamic calendar scheduling, and continuous multi-step workflow automation.',
        highlights: [
          'Email Automation: Autonomous reading, drafting, triaging, and managing of professional emails using context-aware AI.',
          'Calendar Management: Goal-oriented agents scheduling, rescheduling, and resolving calendar conflicts dynamically.',
          'Agentic AI Orchestration: Built on the OpenClaw framework to orchestrate multi-step tool-calling pipelines.'
        ],
        tech: ['Python', 'Agentic AI', 'OpenClaw', 'LLM Orchestration', 'Automation'],
        c: '#EC4899',
        iconKey: 'agent',
        live: null,
        github: 'https://github.com/sshihabb007/AgenticAI-OpenClaw'
      },
      {
        id: 'prj-themis',
        title: 'Themis Family Lawyers — Build & Security',
        cat: 'security',
        serviceSlug: 'security',
        problem: 'An Australian family law firm needed a full website launch and rapid incident response after unauthorized admin accounts and injected PHP scripts compromised the server.',
        solution: 'Developed the complete responsive legal website, audited MySQL roles to purge rogue administrators, stripped injected backend scripts, and hardened authentication controls.',
        impact: 'Clean, hardened legal website restored with zero unauthorized access on themisfamilylawyers.com.au.',
        desc: 'Developed the complete Australian family law firm website and executed critical incident recovery, eliminating injected backend malware and unauthorized admin accounts.',
        highlights: [
          'Complete Law Firm Platform: Responsive, authoritative web presence tailored for family law clients.',
          'Rogue Admin Eradication: Audited MySQL user and capabilities tables to eliminate unauthorized administrator accounts.',
          'Backend Hardening: Stripped injected PHP backdoors and enforced strict file and authentication controls.'
        ],
        tech: ['WordPress', 'Cybersecurity', 'Malware Recovery', 'PHP'],
        c: '#F59E0B',
        iconKey: 'shield',
        live: 'https://themisfamilylawyers.com.au/',
        liveLabel: 'Visit Live',
        github: null
      },
      {
        id: 'prj-beri',
        title: 'BERI — Bangladesh Education & Research Institute',
        cat: 'wordpress',
        serviceSlug: 'wordpress',
        problem: 'BERI required a fast, structured institutional web presence to publish academic programs, research initiatives, and student admissions cleanly.',
        solution: 'Architected and maintain the official WordPress CMS, custom UI design system, and backend PHP optimizations for beri.com.bd.',
        impact: 'Long-term production institutional platform serving students and researchers across Bangladesh.',
        desc: 'Architected and actively maintain the official institutional web presence for BERI, deploying custom UI features and robust WordPress integrations.',
        highlights: [
          'Complete Institutional CMS: Structured academic programs, research initiatives, and responsive layouts.',
          'Custom UI & Media Assets: Tailored visual design aligned with BERI institutional standards.',
          'Hardened PHP Infrastructure: Fast rendering and reliable inquiry handling.'
        ],
        tech: ['WordPress', 'PHP', 'Web Design', 'CSS3', 'JavaScript'],
        c: '#3B82F6',
        iconKey: 'network',
        live: 'https://www.beri.com.bd/',
        liveLabel: 'Visit Live',
        github: null
      },
      {
        id: 'prj-mac',
        title: 'MAC Technology Australia',
        cat: 'wordpress',
        serviceSlug: 'wordpress',
        problem: 'An Australian IT consulting business needed a modern corporate site showcasing managed IT, web engineering, and enterprise technology services.',
        solution: 'Designed and engineered the corporate WordPress platform with clear conversion funnels, responsive service catalogs, and technical SEO tuning.',
        impact: 'Production Australian corporate site (mactechnology.com.au) actively supporting client acquisition.',
        desc: 'Engineered and visually designed the official corporate website for MAC Technology Australia, implementing robust WordPress structures and responsive UI components.',
        highlights: [
          'Corporate Service Architecture: Structured enterprise IT consulting catalog and conversion funnels.',
          'Custom UI Engineering: Responsive design components tuned for Australian enterprise IT positioning.',
          'Performance & Security: Fast page delivery and hardened client inquiry workflows.'
        ],
        tech: ['WordPress', 'PHP', 'Web Design', 'SEO'],
        c: '#06B6D4',
        iconKey: 'network',
        live: 'https://mactechnology.com.au/',
        liveLabel: 'Visit Live',
        github: null
      },
      {
        id: 'prj-react-phone',
        title: 'ReactJs Online SmartPhone Shop',
        cat: 'fullstack',
        serviceSlug: 'webapp',
        problem: 'Traditional multi-page mobile storefronts created sluggish catalog filtering and jarring cart reloads.',
        solution: 'Built a component-driven React.js e-commerce SPA with instant brand/spec filtering and live cart state.',
        impact: 'Zero-reload responsive catalog browsing across desktop and mobile viewports.',
        desc: 'Modern, responsive smartphone e-commerce storefront built using React.js for fast Virtual DOM catalog browsing, brand filtering, and real-time cart interactions.',
        highlights: [
          'Component-Driven Catalog: Reusable product cards, specifications views, and interactive cart state.',
          'Zero-Reload Filtering: Instant smartphone search and brand sorting across desktop and mobile.'
        ],
        tech: ['React', 'JavaScript', 'CSS3', 'E-Commerce'],
        c: '#0EA5E9',
        iconKey: 'cart',
        live: null,
        github: 'https://github.com/sshihabb007/ReactJs---Online-SmartPhone-Shop'
      },
      {
        id: 'prj-mern-shop',
        title: 'MERN E-Commerce Website',
        cat: 'fullstack',
        serviceSlug: 'webapp',
        problem: 'Legacy coupled storefronts made scaling product catalogs and REST inventory integrations difficult.',
        solution: 'Engineered a full-stack MERN e-commerce platform with Express/Node.js REST APIs, indexed MongoDB schemas, and a reactive React frontend.',
        impact: 'Decoupled full-stack commerce blueprint with fast multi-attribute filtering and persistent cart APIs.',
        desc: 'Full-stack MERN e-commerce application featuring product cataloging, brand filtering, RESTful inventory APIs, and reactive shopping cart logic.',
        highlights: [
          'End-to-End MERN Stack: Decoupled React SPA communicating with secure Express/Node.js REST endpoints.',
          'Indexed MongoDB Schemas: Fast multi-attribute product queries and persistent cart management.'
        ],
        tech: ['MongoDB', 'Express', 'React', 'Node.js', 'MERN Stack'],
        c: '#10B981',
        iconKey: 'cart',
        live: null,
        github: 'https://github.com/sshihabb007/MERN-WEBSITE-E-COMMERCE'
      },
      {
        id: 'prj-laravel-shop',
        title: 'Modern Online Device Shop',
        cat: 'fullstack',
        serviceSlug: 'webapp',
        problem: 'A procedural PHP electronics storefront needed structured MVC maintainability, role-based access control, and repeatable schema migrations.',
        solution: 'Rebuilt the electronics platform on Laravel MVC with Eloquent ORM, guarded authentication middleware, database migrations, and Tailwind UI.',
        impact: 'Maintainable Laravel commerce architecture with full admin inventory CRUD and guarded checkout flows.',
        desc: 'Modern electronics e-commerce platform rebuilt with Laravel MVC for dynamic routing, role-protected authentication, database migrations, and inventory management.',
        highlights: [
          'Laravel MVC Architecture: Clean separation of controllers, Eloquent models, middleware, and Blade views.',
          'Role-Protected Auth & Admin CRUD: Guarded checkout flows and complete administrative product control.'
        ],
        tech: ['Laravel', 'PHP', 'MySQL', 'Tailwind CSS', 'E-Commerce'],
        c: '#EC4899',
        iconKey: 'cart',
        live: null,
        github: 'https://github.com/sshihabb007/MODERN-ONLINE-DEVICE-SHOP'
      },
      {
        id: 'prj-wai-rasa',
        title: 'WAI APAC Awards Rasa Chatbot',
        cat: 'ai',
        serviceSlug: 'ai',
        problem: 'Awards applicants across APAC repeatedly asked the same eligibility, deadline, fee, and judging criteria questions.',
        solution: 'Built a Python, Rasa NLU, and TensorFlow conversational assistant with custom DIETClassifier and TEDPolicy dialogue flows.',
        impact: 'Instant automated Q&A guidance across regional APAC award eligibility and submission rules.',
        desc: 'Conversational AI assistant built with Python, Rasa NLU, and TensorFlow to guide applicants through the Women in AI (WAI) APAC Awards.',
        highlights: [
          'Rich Intent Coverage: Answers deadlines, eligibility, judging criteria, fees, and regional APAC rules.',
          'Custom NLU & Dialogue Pipeline: CountVectorsFeaturizer, DIETClassifier, TEDPolicy, and FallbackClassifier.'
        ],
        tech: ['Python', 'Rasa', 'TensorFlow', 'Scikit-Learn', 'NLP'],
        c: '#F59E0B',
        iconKey: 'bot',
        live: null,
        github: 'https://github.com/sshihabb007/AI-CHATBOT-PROJECT'
      },
      {
        id: 'prj-aiub-forum',
        title: 'AIUB Online Forum',
        cat: 'fullstack',
        serviceSlug: 'webapp',
        problem: 'University students lacked a moderated, course-focused Q&A and academic discussion space.',
        solution: 'Built an ASP.NET & SQL Server community platform with role-based auth, threaded discussions, likes, reporting, and admin moderation.',
        impact: 'End-to-end academic social forum with clean relational persistence and moderation workflows.',
        desc: 'Social community and academic discussion platform built with ASP.NET enabling registered students to post, like, comment, report, and interact seamlessly.',
        highlights: [
          'Role-Based Auth & Profiles: Secure registration, session handling, and student profiles.',
          'Threaded Social Feed: Real-time likes, nested comments, user reporting, and admin moderation.'
        ],
        tech: ['ASP.NET', 'C#', 'SQL Server', 'Web Development'],
        c: '#A855F7',
        iconKey: 'code',
        live: null,
        github: 'https://github.com/sshihabb007/AIUB-Online-Forum-ASP.NET-'
      },
      {
        id: 'prj-php-phone',
        title: 'Online Smartphone Shop (PHP & AJAX)',
        cat: 'fullstack',
        serviceSlug: 'webapp',
        problem: 'Standard PHP storefronts suffered full-page flickers on every filter change and admin stock edit.',
        solution: 'Engineered a PHP, MySQL, AJAX, and jQuery storefront delivering asynchronous catalog filtering and admin inventory control.',
        impact: 'Fast asynchronous storefront experience backed by normalized MySQL order management.',
        desc: 'Dynamic e-commerce marketplace powered by PHP, JavaScript, AJAX, and jQuery where customers purchase smartphones securely and admins control full inventory.',
        highlights: [
          'Asynchronous AJAX Filtering: Smooth catalog updates without full page reloads.',
          'Full Admin Dashboard: Complete CRUD controls for products, orders, and pricing.'
        ],
        tech: ['PHP', 'JavaScript', 'AJAX', 'jQuery', 'MySQL'],
        c: '#3B82F6',
        iconKey: 'cart',
        live: null,
        github: 'https://github.com/sshihabb007/Online-Smartphone-Shop-PhP-JAVASCRIPT-AJAX-Jquery-CSS-'
      },
      {
        id: 'prj-hospital',
        title: 'Hospital Management System',
        cat: 'desktop',
        serviceSlug: 'crm',
        problem: 'Clinic reception and billing desks needed strict transactional data integrity across admissions, wards, and patient invoices.',
        solution: 'Built a C# desktop system backed by Oracle 10g with custom PL/SQL triggers, stored procedures, and functions.',
        impact: 'Concurrent-safe admission, medical record, and billing workflows enforced at the database layer.',
        desc: 'Robust C# desktop application backed by Oracle 10g with custom PL/SQL triggers, stored procedures, and functions for an end-to-end hospital database ecosystem.',
        highlights: [
          'Oracle PL/SQL Engine: Custom triggers, stored procedures, and functions enforcing clinical data integrity.',
          'Patient & Billing Workflows: Admission, ward allocation, medical records, and concurrent billing.'
        ],
        tech: ['C#', 'Oracle PL/SQL', 'Desktop App', 'Database Management'],
        c: '#EF4444',
        iconKey: 'hospital',
        live: null,
        github: 'https://github.com/sshihabb007/Hospital-Management-System-by-Oracle-10G-and-PLSQL'
      },
      {
        id: 'prj-inventory',
        title: 'Inventory Management System',
        cat: 'desktop',
        serviceSlug: 'crm',
        problem: 'Retail operators needed fast local desktop stock tracking, supplier ledgers, and daily margin reports without constant cloud latency.',
        solution: 'Created a keyboard-friendly C# .NET WinForms desktop application for real-time inventory alerts and automated reporting.',
        impact: 'Streamlined daily goods logging, low-stock threshold alerts, and supplier accounting.',
        desc: 'Localized C# desktop application streamlining daily goods transactions, supplier tracking, stock alerts, and administrative inventory reporting.',
        highlights: [
          'Fast WinForms Workflow: Keyboard-friendly daily transaction logging and supplier ledgers.',
          'Automated Reporting: Real-time stock thresholds and margin summaries.'
        ],
        tech: ['C#', '.NET', 'Desktop App', 'Utility'],
        c: '#A855F7',
        iconKey: 'code',
        live: null,
        github: 'https://github.com/sshihabb007/Inventory_Management_System_C-'
      },
      {
        id: 'prj-smartbook',
        title: 'SHIHAB-SmartBook',
        cat: 'desktop',
        serviceSlug: 'extensions',
        problem: 'Needed a lightweight, offline desktop directory with clean MVC separation and deterministic local storage.',
        solution: 'Engineered a Core Java Swing MVC contact directory with structured local file I/O search and sorting.',
        impact: 'Zero-database portable Java desktop reference implementation.',
        desc: 'Core Java desktop directory and smart contact book application built with clean OOP/MVC design, Swing UI, and persistent local file I/O.',
        highlights: [
          'Persistent File I/O: Structured local record engine for fast reading, searching, and sorting.',
          'Java Swing MVC: Clean separation between domain models, controllers, and views.'
        ],
        tech: ['Java', 'Java Swing', 'OOP', 'Application'],
        c: '#F59E0B',
        iconKey: 'code',
        live: null,
        github: 'https://github.com/sshihabb007/SHIHAB-SmartBook'
      },
      {
        id: 'prj-aiub-grading',
        title: 'AIUB Grading System',
        cat: 'desktop',
        serviceSlug: 'extensions',
        problem: 'Manual semester CGPA calculations across weighted credits were prone to rounding mistakes.',
        solution: 'Developed a C++ grading engine using dynamic structures and exact AIUB weighted credit-hour thresholds.',
        impact: 'Instant, accurate transcript and cumulative GPA calculation with minimal memory footprint.',
        desc: 'High-efficiency C++ academic grading engine utilizing dynamic data structures and precision floating-point algorithms to compute AIUB CGPA transcripts.',
        highlights: [
          'Precision CGPA Computation: Maps AIUB letter-grade thresholds and weighted credit-hour calculations.',
          'Dynamic C++ Structures: Clean memory footprint and structured student transcript summaries.'
        ],
        tech: ['C++', 'Algorithms', 'Education'],
        c: '#3B82F6',
        iconKey: 'code',
        live: null,
        github: 'https://github.com/sshihabb007/AIUB-Grading-System-C-'
      },
      {
        id: 'prj-aspnet-demo',
        title: 'ASP.NET Projects & HTML UI Demo',
        cat: 'fullstack',
        serviceSlug: 'webapp',
        problem: 'Starting new ASP.NET enterprise prototypes repeatedly required rebuilding session routing and UI scaffolding.',
        solution: 'Packaged modular C# controller patterns, session management helpers, and clean HTML UI templates.',
        impact: 'Reusable boilerplate accelerating full-stack ASP.NET prototyping and testing.',
        desc: 'Modular repository of C# classes, ASP.NET session management patterns, and decoupled HTML UI demonstrations for rapid full-stack prototyping.',
        highlights: [
          'Decoupled Controllers: Reusable C# request routing and session state architecture.',
          'Modular UI Templates: Structured HTML views for enterprise ASP.NET workflows.'
        ],
        tech: ['ASP.NET', 'C#', 'HTML5'],
        c: '#EC4899',
        iconKey: 'code',
        live: null,
        github: 'https://github.com/sshihabb007/ASP.NET-projects-HTML-demo'
      },
      {
        id: 'prj-budget-care',
        title: 'Budget Shop & Care Connects',
        cat: 'wordpress',
        serviceSlug: 'wordpress',
        problem: 'Local Bangladeshi e-commerce stores needed reliable WordPress checkouts supporting bKash, Rocket, and bank transfers.',
        solution: 'Delivered production WordPress storefronts with custom Bootstrap themes, tailored PHP plugins, and local payment gateway verification.',
        impact: 'Mobile-responsive client storefronts supporting real-time local payment workflows.',
        desc: 'Production WordPress tech and e-commerce client websites integrating Bangladeshi payment gateways including bKash, Rocket, and direct Bank Transfers.',
        highlights: [
          'Local Payment Gateways: Real-time checkout verification for bKash, Rocket, and bank transfers.',
          'Custom Bootstrap & PHP Extensions: Responsive storefronts engineered for reliable commerce.'
        ],
        tech: ['WordPress', 'PHP', 'Bootstrap', 'Payment Gateways'],
        c: '#10B981',
        iconKey: 'cart',
        live: null,
        github: null
      },
      {
        id: 'prj-pricevisible',
        title: 'Pricevisible',
        cat: 'fullstack',
        serviceSlug: 'webapp',
        problem: 'Shoppers comparing regional product listings needed transparent side-by-side pricing without heavy client-side scripts.',
        solution: 'Built a lightweight PHP and MySQL catalog comparison web application with fast server-side rendering.',
        impact: 'Instant transparent price comparisons with low hosting overhead.',
        desc: 'PHP-based web application engineered for transparent product pricing visibility, structured catalog comparison, and lightweight server-side rendering.',
        highlights: [
          'Server-Side PHP Engine: Fast catalog price lookups and structured comparison views.'
        ],
        tech: ['PHP', 'MySQL', 'HTML5', 'CSS3'],
        c: '#EC4899',
        iconKey: 'cart',
        live: null,
        github: 'https://github.com/sshihabb007/Pricevisible'
      },
      {
        id: 'prj-site-auditor',
        title: 'Shihab Site Auditor Pro',
        cat: 'tools',
        serviceSlug: 'crm',
        problem: 'Site owners needed quick on-page technical SEO diagnostics without handing private staging URLs to cloud crawlers.',
        solution: 'Created a pure client-side JavaScript DOM auditing tool analyzing heading hierarchy, meta/canonical tags, alt text, and keyword distribution.',
        impact: 'Privacy-first technical SEO checklists executing 100% inside the browser.',
        desc: 'Advanced client-side Technical SEO and web page auditing suite analyzing heading hierarchy, metadata completeness, keyword density, and actionable ranking fixes.',
        highlights: [
          'Deep DOM Auditing: Checks H1–H6 hierarchy, meta/canonical tags, alt text, and keyword distribution.',
          'Privacy-First Execution: Runs purely in JavaScript without externally storing audited URLs.'
        ],
        tech: ['JavaScript', 'Technical SEO', 'Web Tool'],
        c: '#F59E0B',
        iconKey: 'chart',
        live: null,
        github: 'https://github.com/sshihabb007/Shihab-Site-Auditor-pro'
      },
      {
        id: 'prj-site-analytics',
        title: 'SITE-ANALYTICS-BY-SHIHAB',
        cat: 'tools',
        serviceSlug: 'crm',
        problem: 'Small PHP sites wanted lightweight first-party impression and referrer analytics without bulky third-party tracking scripts.',
        solution: 'Developed a self-hosted PHP and MySQL analytics engine logging impressions, sessions, referrers, and geolocation metadata.',
        impact: 'Zero-bloat self-hosted traffic insights with full database ownership.',
        desc: 'Custom self-hosted PHP web analytics engine for tracking unique impressions, visitor geolocation, referrer metrics, and session performance.',
        highlights: [
          'Zero-Overhead Tracking: Lightweight PHP & MySQL event logging with visitor geo/referrer breakdowns.'
        ],
        tech: ['PHP', 'MySQL', 'Analytics'],
        c: '#EC4899',
        iconKey: 'chart',
        live: null,
        github: 'https://github.com/sshihabb007/SITE-ANALYTICS-BY-SHIHAB'
      },
      {
        id: 'prj-gphotos-npm',
        title: 'google-photos-album-url-fetch',
        cat: 'tools',
        serviceSlug: 'webapp',
        problem: 'Developers embedding shared Google Photos albums in static galleries lacked a clean programmatic CDN URL extractor.',
        solution: 'Published a Node.js NPM utility extracting direct high-resolution image CDN URLs from shared albums.',
        impact: 'Reusable Node.js automation package simplifying static gallery builds.',
        desc: 'Node.js NPM utility package for programmatically extracting high-resolution CDN image URLs from shared Google Photos albums.',
        highlights: [
          'Automated Album Traversal: Extracts direct image CDN URLs cleanly for galleries and static sites.'
        ],
        tech: ['Node.js', 'NPM', 'API', 'JavaScript'],
        c: '#10B981',
        iconKey: 'code',
        live: null,
        github: 'https://github.com/sshihabb007/google-photos-album-image-url-fetch'
      },
      {
        id: 'prj-pc-power',
        title: 'PC Power & Electric Bill Calculator',
        cat: 'tools',
        serviceSlug: 'webapp',
        problem: 'PC builders and workstation owners struggled to estimate monthly electricity bills under Bangladesh 6-slab tariffs and size the right UPS.',
        solution: 'Built an offline-capable PWA hardware TDP estimator with Bangladesh 6-slab + global tariff calculations and UPS VA sizing.',
        impact: 'Live free browser utility hosted at /power-calculator/ with itemized VAT and demand charges.',
        desc: 'Interactive hardware TDP wattage estimator and Bangladesh 6-slab / global residential electricity bill calculator hosted as a bundled PWA.',
        highlights: [
          'BD 6-Slab & Global Tariff Engine: Itemized progressive electricity slabs + demand charge + 5% VAT.',
          'Smart UPS Sizing: Recommends UPS VA rating and estimated runtime from real hardware wattage.'
        ],
        tech: ['HTML5', 'JavaScript', 'Calculator', 'PWA'],
        c: '#F59E0B',
        iconKey: 'bolt',
        live: './power-calculator/',
        liveLabel: 'Launch Tool',
        github: 'https://github.com/sshihabb007/PC-Power-Calculator'
      },
      {
        id: 'prj-tax-calc',
        title: 'NBR Bangladesh Income Tax Calculator',
        cat: 'tools',
        serviceSlug: 'webapp',
        problem: 'Salaried and individual taxpayers in Bangladesh needed a private, accurate tool matching NBR e-Return schedules and investment rebate formulas.',
        solution: 'Engineered a 5-step browser-only PWA mirroring IT-11GA, Schedule 1, Schedule 5 rebate optimization, IT-10BB, and IT-10B wealth reconciliation.',
        impact: 'Live offline-capable Bangladesh income tax planner hosted at /tax-calculator/ with zero server data upload.',
        desc: 'Multi-step financial web application modeled on NBR Bangladesh e-Return schedules (Income Tax Act, 2023) with progressive slabs and investment rebate optimization.',
        highlights: [
          '5-Step e-Return Schedules: IT-11GA profile, Schedule 1 salary, Schedule 5 investment credits, IT-10BB & IT-10B wealth reconciliation.',
          'Auto-Maximize Tax Rebate: Instant lakh/crore BDT calculation with live bundled web tool.'
        ],
        tech: ['HTML5', 'JavaScript', 'Finance', 'PWA'],
        c: '#3B82F6',
        iconKey: 'calculator',
        live: './tax-calculator/',
        liveLabel: 'Launch Tool',
        github: 'https://github.com/sshihabb007/TAX-Calculator'
      }
    ],

    toolTabs: [
      { key: 'all', label: 'All Tools' },
      { key: 'calculators', label: 'Scientific & Math' },
      { key: 'ai_media', label: 'AI & Media Suite' },
      { key: 'finance_utility', label: 'Finance & Utility' }
    ],

    tools: [
      {
        id: 'tool-adv-calc',
        title: 'Advanced Scientific Calculator',
        category: 'calculators',
        categoryLabel: 'Scientific & Math',
        subtitle: '64-Digit BigNumber · Algebra & Calculus CAS',
        desc: 'Self-hosted textbook math engine uniting MathQuill v2 live equation typesetting, 64-digit BigNumber arithmetic, exact rational fractions, and symbolic calculus (d/dx, integrals, solve).',
        url: './advanced-calculator/',
        accent: '#3B82F6',
        tags: ['MathQuill + CAS', '64-Digit', 'Offline PWA']
      },
      {
        id: 'tool-audio-text',
        title: 'ScribeAI — Audio to Text',
        category: 'ai_media',
        categoryLabel: 'AI & Media Suite',
        subtitle: 'Local WebGPU Whisper · Gemini & Groq AI',
        desc: 'Multi-engine AI audio transcription studio for MP3, WAV, and M4A files — run 100% on-device Whisper in a Web Worker or switch to BYO-key Gemini 2.5 Flash-Lite or Groq Whisper V3 Turbo.',
        url: './audio-to-text/',
        accent: '#A855F7',
        tags: ['WebGPU Whisper', 'Gemini / Groq', '100% Local']
      },
      {
        id: 'tool-compressor',
        title: 'Image & Audio Converter',
        category: 'ai_media',
        categoryLabel: 'AI & Media Suite',
        subtitle: 'Batch Compressor & FFmpeg.wasm Studio',
        desc: 'Zero-upload browser media workstation: batch-compress & convert PNG/JPG/WebP images via Canvas, or extract and trim MP3, AAC, WAV, and OGG audio from videos using FFmpeg.wasm.',
        url: './compressor/',
        accent: '#EC4899',
        tags: ['FFmpeg.wasm', 'WaveSurfer v7', 'Zero Upload']
      },
      {
        id: 'tool-universal-dl',
        title: 'Universal Downloader',
        category: 'ai_media',
        categoryLabel: 'AI & Media Suite',
        subtitle: 'Lossless Video, Slide & 320 kbps MP3 Extractor',
        desc: 'Ad-free stream extractor for TikTok, YouTube, Instagram Reels, Twitter/X, and Facebook powered by platform-aware routing, Cloudflare Worker proxy, and 6 Cobalt v10 failover nodes.',
        url: './universal-downloader/',
        accent: '#3B82F6',
        tags: ['Cobalt v10', '320 kbps MP3', 'Multi-Node']
      },
      {
        id: 'tool-teleprompter',
        title: 'Online Teleprompter Pro',
        category: 'ai_media',
        categoryLabel: 'AI & Media Suite',
        subtitle: 'Always-On-Top Floating PiP & Local Recorder',
        desc: 'CuePrompter-style browser teleprompter that floats always-on-top over Zoom, OBS, and other tabs via Document & Video PiP, auto-saves scripts locally, supports beamsplitter mirror flip, and records local video with zero uploads.',
        url: './teleprompter/',
        accent: '#0EA5E9',
        tags: ['Always-On-Top PiP', 'Mirror & Record', 'Auto-Save']
      },
      {
        id: 'tool-tax',
        title: 'NBR Bangladesh e-Return Tax Tool',
        category: 'finance_utility',
        categoryLabel: 'Finance & Utility',
        subtitle: 'AY 2025–2026 & AY 2026–2027 Income Tax Estimator',
        desc: '5-step wizard modeled on NBR Bangladesh e-Return schedules under the Income Tax Act, 2023 covering progressive slabs, investment rebates, lifestyle expenditure, and net wealth reconciliation.',
        url: './tax-calculator/',
        accent: '#10B981',
        tags: ['AY 2025–27', 'BD Finance', 'Offline PWA']
      },
      {
        id: 'tool-currency',
        title: 'Currency Converter Pro',
        category: 'finance_utility',
        categoryLabel: 'Finance & Utility',
        subtitle: '160+ Global Currencies · Live Rates',
        desc: 'Real-time currency converter supporting USD, EUR, GBP, BDT, INR, and 160+ global currencies via open keyless FX API with an embedded offline fallback table.',
        url: './currency-converter/',
        accent: '#0EA5E9',
        tags: ['160+ Currencies', 'Live FX API', 'Offline Fallback']
      },
      {
        id: 'tool-power',
        title: 'PC Power Calculator Pro',
        category: 'calculators',
        categoryLabel: 'Scientific & Math',
        subtitle: 'Electricity Bill Estimator & UPS Advisor',
        desc: 'Estimates monthly PC energy consumption (kWh) and electricity bills across Bangladesh’s 6-slab tiered tariff or global flat rates, paired with a real-time UPS capacity & thermal advisor.',
        url: './power-calculator/',
        accent: '#F59E0B',
        tags: ['BD Tariff Slabs', 'UPS Advisor', 'Hardware TDP']
      },
      {
        id: 'tool-land',
        title: 'Land Calculator Pro',
        category: 'calculators',
        categoryLabel: 'Scientific & Math',
        subtitle: 'Bangladesh Land Measurement Suite',
        desc: 'Bidirectional 8-unit land converter for Bangladesh & South Asia (Decimal, Katha, Bigha, Acre, Hectare, Sq.Ft, Sq.Links) with Gunter’s Chain survey calculator and Land Terms Wiki.',
        url: './land-calculator/',
        accent: '#10B981',
        tags: ['8 Live Units', 'Gunter’s Chain', 'BD Survey']
      },
      {
        id: 'tool-qr',
        title: 'QR Generator Pro',
        category: 'finance_utility',
        categoryLabel: 'Finance & Utility',
        subtitle: '14-Type Custom Logo & Vector QR Studio',
        desc: 'Custom QR code studio supporting 14 payload types (URL, WiFi, vCard, Event, Bitcoin), 2-stop gradients, custom dot/eye geometry, embedded logos, and PNG/SVG/PDF/EPS export.',
        url: './qr-generator/',
        accent: '#3B82F6',
        tags: ['PNG/SVG/PDF/EPS', 'Custom Logo', '14 Types']
      },
      {
        id: 'tool-bmi',
        title: 'BMI Calculator Pro',
        category: 'calculators',
        categoryLabel: 'Scientific & Math',
        subtitle: 'Body Mass Index Gauge & Ideal Weight',
        desc: 'Interactive Metric & Imperial Body Mass Index calculator featuring an animated 4-zone color needle gauge, healthy ideal weight targets, personalized guidance, and local 5-entry history.',
        url: './bmi-calculator/',
        accent: '#F59E0B',
        tags: ['Metric / Imperial', 'Visual Gauge', 'History Log']
      },
      {
        id: 'tool-age',
        title: 'Age Calculator Pro',
        category: 'calculators',
        categoryLabel: 'Scientific & Math',
        subtitle: 'Exact Age, Generation, Zodiac & Milestones',
        desc: 'Instant chronological age and life-milestone analyzer computing exact years, months, and days, next birthday countdown, generational cohort, Western & Chinese zodiacs, and life statistics.',
        url: './age-calculator/',
        accent: '#EC4899',
        tags: ['Date Math', 'Milestones', 'Offline PWA']
      }
    ]
  };
})();
