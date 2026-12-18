/* ==========================================================================
   js/portfolio-uupm.js (v3.3)
   Zero-CLS Pausable Hero Terminal + Accessible 29-Project Gallery & Modal
   ========================================================================== */

(function () {
    'use strict';

    const shihab_projects = [
        {
            id: 30,
            title: 'GamesPark — MHS Arcade (30 Offline PWA Games)',
            category: 'Games & PWA',
            releaseType: 'Flagship',
            isOpenSource: true,
            stack: 'HTML5 Canvas · Vanilla JS · 31 Scoped PWAs · Service Workers · 3 Android APKs',
            desc: 'Unified zero-build HTML5 Canvas game hub uniting 30 playable desktop & mobile games across 7 genres (Super Mario, SpaceShootMath, Dhaka 999, Block Buster, Color Arrow Escape, Lost Crown, GRIS, Yomi Blade & 22 more), 31 standalone installable phone PWAs with offline Service Workers, Built-in Fullscreen Play Theatre, 4-layer Save Vault persistence, and 3 v2-signed offline Android APKs.',
            tags: ['30 HTML5 Games', '31 Offline PWAs', 'Play Theatre', '3 Android APKs'],
            url: 'https://sshihabb007.github.io/GamesPark/',
            repoUrl: 'https://github.com/sshihabb007/GamesPark',
            linkLabel: 'Play Live',
            linkIcon: 'fas fa-gamepad',
            icon: 'fas fa-gamepad',
            palette: ['#3B82F6', '#8B5CF6', '#10B981', '#F97316'],
            gradient: 'linear-gradient(135deg, #070B14 0%, #1E3A8A 52%, #4C1D95 100%)',
            mockChips: ['30 PWA Games', 'Offline Cache', '3 Android APKs']
        },
        {
            id: 29,
            title: 'MHS CRM — Enterprise CRM Platform',
            category: 'Full-Stack & E-Commerce',
            releaseType: 'Flagship',
            isOpenSource: true,
            stack: 'Next.js 15.5 · React 19 · TypeScript 5.6 · Express 4.21 · PostgreSQL (118 Tables)',
            desc: '100% white-label enterprise CRM engineered across 10 TDD phases (123 passing tests, 32 Next.js workspaces, 22 standard + unlimited custom modules, 118 PostgreSQL tables) with RBAC/FLS/2FA/AES-256-GCM, CPQ, Omnichannel, Recharts BI, Leaflet Field Map, AI Assistant, and JSON-RPC 2.0 MCP server.',
            tags: ['Next.js 15', 'PostgreSQL 118', 'TypeScript', 'MCP Server'],
            url: 'https://github.com/sshihabb007/MHS-CRM',
            linkLabel: 'Source Code',
            icon: 'fas fa-building',
            palette: ['#F97316', '#2563EB', '#10B981', '#8B5CF6'],
            gradient: 'linear-gradient(135deg, #1E1B4B 0%, #1E3A8A 54%, #7C2D12 100%)',
            mockChips: ['118 PG Tables', '32 Workspaces', '123 Tests']
        },
        {
            id: 1,
            title: 'MHS Download Manager v2.0.0 (Rust Native)',
            category: 'Systems & Desktop',
            releaseType: 'Flagship',
            isOpenSource: true,
            stack: 'Rust 2024 · Win32 / Direct2D · Tokio Async · Manifest V3 · 16-Tool MCP',
            desc: 'Ground-up pure-Rust Windows x64 download accelerator (+crt-static, zero .NET/VC++ deps) featuring hardware-accelerated Direct2D UI, Tokio 1–128 sparse NTFS segments, pure-Rust lossless MP4/WebM/MKV muxer, BitTorrent P2P, 14-browser MV3 v2.0.0 extension, 31 CLI commands, and 16-tool MCP server.',
            tags: ['Rust 2024', 'Win32 / Direct2D', 'BitTorrent', '16-Tool MCP'],
            url: 'https://github.com/sshihabb007/MHS-DOWNLOAD-MANAGER-RUST-',
            linkLabel: 'Source Code',
            icon: 'fas fa-bolt',
            palette: ['#F97316', '#2563EB', '#3B82F6', '#10B981'],
            gradient: 'linear-gradient(135deg, #0F172A 0%, #1E3A8A 60%, #172554 100%)',
            mockChips: ['Rust 2024', 'Direct2D UI', '16-Tool MCP']
        },
        {
            id: 2,
            title: 'Driver+ (v1.0.1)',
            category: 'Systems & Desktop',
            releaseType: 'Flagship',
            isOpenSource: true,
            stack: 'C# · Win32 P/Invoke · DirectX WPF · Native PE32+ x64',
            desc: 'Clean-room 64-bit Windows 10/11 official WHQL hardware driver updater (432 KB portable, zero telemetry) with 4-stage SHA-1 & WinVerifyTrust verification, 14 Game Runtimes & Event ID 1000 Crash DLL Doctor, Rescue Center, and Windows 11 HVCI blocker auditor.',
            tags: ['PE32+ x64', 'Win32 P/Invoke', 'WHQL Signed', 'Systems'],
            url: 'https://github.com/sshihabb007/DriverPlus',
            linkLabel: 'Source Code',
            icon: 'fas fa-microchip',
            palette: ['#8B5CF6', '#2563EB', '#10B981', '#F97316'],
            gradient: 'linear-gradient(135deg, #111827 0%, #312E81 58%, #0F172A 100%)',
            mockChips: ['432 KB Portable', 'WHQL Gate', 'HVCI Auditor']
        },
        {
            id: 3,
            title: 'MediaMan (v2.4.0)',
            category: 'Browser & Privacy',
            releaseType: 'Flagship',
            isOpenSource: true,
            stack: 'JavaScript · Manifest V3 · 4K Image Studio · Video Speed · Signed CRX3',
            desc: 'All-in-one Manifest V3 Chrome & Brave extension unifying a dual-mode Side Panel / Popup 4K Image Downloader & Studio (on-page hover download, 4096px+ recovery) with a Shadow DOM HTML5 video speed controller (0.07×–16×), signed CRX3 releases, and Omaha auto-updates.',
            tags: ['Manifest V3', 'Image Studio 4K', 'Signed CRX3', 'Auto-Update'],
            url: 'https://github.com/sshihabb007/MediaMan',
            linkLabel: 'Source Code',
            icon: 'fas fa-photo-film',
            palette: ['#EC4899', '#3B82F6', '#10B981', '#F97316'],
            gradient: 'linear-gradient(135deg, #111827 0%, #4C1D95 55%, #1E1B4B 100%)',
            mockChips: ['4K Image Studio', '0.07×–16× Speed', 'CRX3 Auto-Update']
        },
        {
            id: 4,
            title: 'MASTER VPN PRO (v1.3.1)',
            category: 'Browser & Privacy',
            releaseType: 'Flagship',
            isOpenSource: true,
            stack: 'C# / WPF · Chrome & Brave MV3 · Android APK (VpnService)',
            desc: 'Open-source multi-platform VPN & privacy shield across Windows (~310 KB portable), Chrome/Brave MV3, and Android 8–14+ featuring 70+ country relays, interactive 3D Fibonacci Globe, MS-SSTP/IKEv2/WireGuard/OpenVPN/Proxy support, DPAPI vault, and Kill-Switch.',
            tags: ['Multi-Platform', 'MS-SSTP / IKEv2', 'Android & Win', 'Security'],
            url: 'https://github.com/sshihabb007/MASTER-VPN-PRO',
            linkLabel: 'Source Code',
            icon: 'fas fa-shield-halved',
            palette: ['#10B981', '#2563EB', '#8B5CF6', '#EC4899'],
            gradient: 'linear-gradient(135deg, #064E3B 0%, #0F172A 62%, #1E3A8A 100%)',
            mockChips: ['70+ Relays', '3D Globe', 'Kill-Switch']
        },
        {
            id: 6,
            title: 'AI English Teaching Platform by Gemini',
            category: 'AI & Automation',
            releaseType: 'Live Production',
            isOpenSource: false,
            stack: 'Node.js · React · PHP · WebSockets · Vertex AI',
            desc: 'Real-time English test practice application integrating Google Gemini Live API via Vertex AI for fully automated Speaking, Reading, and Writing mock test simulations with live voice streaming evaluation.',
            tags: ['Gemini AI', 'Vertex AI', 'WebSockets', 'EdTech'],
            url: 'https://aielts.com.au/',
            linkLabel: 'Visit Live',
            icon: 'fas fa-brain',
            palette: ['#F97316', '#2563EB', '#10B981', '#FACC15'],
            gradient: 'linear-gradient(135deg, #1E1B4B 0%, #1D4ED8 52%, #7C2D12 100%)',
            mockChips: ['Gemini Live', 'Vertex AI', 'Voice Stream']
        },
        {
            id: 28,
            title: 'SilverSprig Aged Care Platform',
            category: 'WordPress & Security',
            releaseType: 'Live Production',
            isOpenSource: false,
            stack: 'WordPress · Elementor · Node.js · Nodemailer · Gmail API',
            desc: 'South Australian registered aged care provider platform built with WordPress and Elementor, featuring a custom Node.js + Nodemailer Gmail API OAuth2 microservice for secure, automated care inquiry routing.',
            tags: ['WordPress', 'Node.js', 'Gmail API', 'Healthcare'],
            url: 'https://silversprig.com.au/',
            linkLabel: 'Visit Live',
            icon: 'fas fa-heart-pulse',
            palette: ['#EC4899', '#10B981', '#3B82F6', '#94A3B8'],
            gradient: 'linear-gradient(135deg, #1F2937 0%, #065F46 58%, #0F172A 100%)',
            mockChips: ['Aged Care AU', 'Gmail OAuth2', 'Accessible UI']
        },
        {
            id: 26,
            title: 'Locus Services — Security & CRM',
            category: 'WordPress & Security',
            releaseType: 'Live Production',
            isOpenSource: false,
            stack: 'WordPress · PHP · JavaScript · Tailwind CSS · HubSpot CRM',
            desc: 'Engineered full cybersecurity remediation, malware removal, custom frontend enhancements in JavaScript & Tailwind CSS, and seamless HubSpot CRM lead-pipeline integration.',
            tags: ['WordPress', 'Tailwind CSS', 'HubSpot CRM', 'Security'],
            url: 'https://locusservices.com.au/',
            linkLabel: 'Visit Live',
            icon: 'fas fa-user-shield',
            palette: ['#2563EB', '#10B981', '#F97316', '#8B5CF6'],
            gradient: 'linear-gradient(135deg, #0F172A 0%, #1E40AF 55%, #064E3B 100%)',
            mockChips: ['Malware Clean', 'HubSpot CRM', 'Tailwind UI']
        },
        {
            id: 27,
            title: 'Themis Family Lawyers',
            category: 'WordPress & Security',
            releaseType: 'Live Production',
            isOpenSource: false,
            stack: 'WordPress · Cyber Security · Malware Recovery',
            desc: 'Developed the complete WordPress law-firm platform and executed an emergency cybersecurity rescue—eradicating injected malware backdoors and unauthorized admin accounts.',
            tags: ['WordPress', 'Cyber Security', 'Malware Recovery'],
            url: 'https://themisfamilylawyers.com.au/',
            linkLabel: 'Visit Live',
            icon: 'fas fa-scale-balanced',
            palette: ['#10B981', '#F97316', '#3B82F6', '#64748B'],
            gradient: 'linear-gradient(135deg, #0F172A 0%, #334155 55%, #064E3B 100%)',
            mockChips: ['Forensic Clean', 'Hardened Auth', 'Legal AU']
        },
        {
            id: 25,
            title: 'BERI — Research Institute Portal',
            category: 'WordPress & Security',
            releaseType: 'Live Production',
            isOpenSource: false,
            stack: 'WordPress · Web Design · PHP · UI/UX',
            desc: 'Architected and actively maintain the official corporate web presence for the Bangladesh Education and Research Institute (BERI), deploying custom UI features and robust integrations.',
            tags: ['WordPress', 'PHP', 'Web Design', 'Corporate'],
            url: 'https://www.beri.com.bd/',
            linkLabel: 'Visit Live',
            icon: 'fas fa-building-columns',
            palette: ['#2563EB', '#10B981', '#EC4899', '#64748B'],
            gradient: 'linear-gradient(135deg, #0F172A 0%, #1D4ED8 62%, #1E293B 100%)',
            mockChips: ['Official Portal', 'Custom PHP', 'Maintained']
        },
        {
            id: 24,
            title: 'MAC Technology Australia',
            category: 'WordPress & Security',
            releaseType: 'Live Production',
            isOpenSource: false,
            stack: 'WordPress · Web Design · PHP · Responsive UI',
            desc: 'Engineered and visually designed the official corporate website for MAC Technology Australia Pty Ltd., showcasing enterprise IT consulting and managed services.',
            tags: ['WordPress', 'PHP', 'Web Design', 'IT Services'],
            url: 'https://mactechnology.com.au/',
            linkLabel: 'Visit Live',
            icon: 'fas fa-globe',
            palette: ['#3B82F6', '#F97316', '#10B981', '#0F172A'],
            gradient: 'linear-gradient(135deg, #111827 0%, #1E3A8A 55%, #0F172A 100%)',
            mockChips: ['Australia IT', 'Custom Theme', 'Fast UI']
        },
        {
            id: 23,
            title: 'Hypex Web Platform & Subnetworks',
            category: 'WordPress & Security',
            releaseType: 'Live Production',
            isOpenSource: false,
            stack: 'WordPress · PHP · Custom Plugin Development',
            desc: 'Dynamic WordPress ecosystem featuring deep theme customization, bespoke PHP plugins, and connected sub-networks including Axing UK and Hypex Blog.',
            tags: ['WordPress', 'PHP', 'Custom Plugins'],
            url: 'https://hypex.co.uk/',
            linkLabel: 'Visit Live',
            icon: 'fas fa-network-wired',
            palette: ['#EC4899', '#3B82F6', '#F97316', '#1E293B'],
            gradient: 'linear-gradient(135deg, #1E1B4B 0%, #3730A3 55%, #0F172A 100%)',
            mockChips: ['Multi-Site', 'UK Platform', 'Custom PHP']
        },
        {
            id: 9,
            title: 'MERN E-Commerce Website',
            category: 'Full-Stack & E-Commerce',
            releaseType: 'Open Source',
            isOpenSource: true,
            stack: 'MongoDB · Express · React · Node.js',
            desc: 'Full-stack MERN e-commerce application featuring scalable product cataloging, brand filtering, REST APIs, and reactive shopping cart state management.',
            tags: ['React', 'Node.js', 'MERN Stack', 'MongoDB'],
            url: 'https://github.com/sshihabb007/MERN-WEBSITE-E-COMMERCE',
            linkLabel: 'Source Code',
            icon: 'fas fa-cart-shopping',
            palette: ['#10B981', '#3B82F6', '#F97316', '#FACC15'],
            gradient: 'linear-gradient(135deg, #064E3B 0%, #1E3A8A 65%, #0F172A 100%)',
            mockChips: ['MERN Full-Stack', 'REST API', 'Live Cart']
        },
        {
            id: 11,
            title: 'Modern Online Device Shop',
            category: 'Full-Stack & E-Commerce',
            releaseType: 'Open Source',
            isOpenSource: true,
            stack: 'Laravel · PHP · MySQL · Tailwind CSS',
            desc: 'Modernized e-commerce platform rebuilt with Laravel featuring dynamic MVC routing, secure authentication, Tailwind CSS UI, and full product inventory control.',
            tags: ['Laravel', 'PHP', 'MySQL', 'Tailwind'],
            url: 'https://github.com/sshihabb007/MODERN-ONLINE-DEVICE-SHOP',
            linkLabel: 'Source Code',
            icon: 'fas fa-mobile-screen-button',
            palette: ['#EC4899', '#2563EB', '#F97316', '#10B981'],
            gradient: 'linear-gradient(135deg, #4C0519 0%, #1E293B 60%, #1E3A8A 100%)',
            mockChips: ['Laravel MVC', 'Eloquent ORM', 'Tailwind']
        },
        {
            id: 5,
            title: 'ReactJs Online SmartPhone Shop',
            category: 'Full-Stack & E-Commerce',
            releaseType: 'Open Source',
            isOpenSource: true,
            stack: 'React.js · JavaScript · Component UI',
            desc: 'Modern, modular smartphone e-commerce interface built natively with React.js for smooth zero-reload catalog filtering and real-time shopping cart updates.',
            tags: ['React', 'JavaScript', 'E-Commerce'],
            url: 'https://github.com/sshihabb007/ReactJs---Online-SmartPhone-Shop',
            linkLabel: 'Source Code',
            icon: 'fab fa-react',
            palette: ['#38BDF8', '#2563EB', '#F97316', '#8B5CF6'],
            gradient: 'linear-gradient(135deg, #0C4A6E 0%, #1E293B 65%, #0F172A 100%)',
            mockChips: ['React SPA', 'Virtual DOM', 'Live Filter']
        },
        {
            id: 10,
            title: 'Online Smartphone Shop (PHP/AJAX)',
            category: 'Full-Stack & E-Commerce',
            releaseType: 'Open Source',
            isOpenSource: true,
            stack: 'PHP · JavaScript · AJAX · jQuery · CSS',
            desc: 'Dynamic full-stack smartphone marketplace where shoppers browse & purchase securely while admins manage catalog inventory asynchronously via AJAX.',
            tags: ['PHP Stack', 'AJAX', 'E-Commerce'],
            url: 'https://github.com/sshihabb007/Online-Smartphone-Shop-PhP-JAVASCRIPT-AJAX-Jquery-CSS-',
            linkLabel: 'Source Code',
            icon: 'fas fa-store',
            palette: ['#4F5D95', '#F97316', '#3B82F6', '#10B981'],
            gradient: 'linear-gradient(135deg, #1E293B 0%, #312E81 60%, #0F172A 100%)',
            mockChips: ['PHP Backend', 'AJAX UI', 'Admin CRUD']
        },
        {
            id: 15,
            title: 'Budget Shop & Care Connects',
            category: 'Full-Stack & E-Commerce',
            releaseType: 'Open Source',
            isOpenSource: true,
            stack: 'WordPress · PHP · Bootstrap · Payment Gateways',
            desc: 'Commercial e-commerce websites engineered with localized Bangladesh payment gateway integrations including bKash, Rocket, and Bank Transfers.',
            tags: ['WordPress', 'Payment Gateways', 'Bootstrap'],
            url: 'https://github.com/sshihabb007',
            linkLabel: 'Explore Repo',
            icon: 'fas fa-credit-card',
            palette: ['#10B981', '#2563EB', '#EC4899', '#F97316'],
            gradient: 'linear-gradient(135deg, #064E3B 0%, #1F2937 60%, #1E3A8A 100%)',
            mockChips: ['bKash / Rocket', 'WooCommerce', 'Bootstrap']
        },
        {
            id: 8,
            title: 'AIUB Online Forum (ASP.NET)',
            category: 'Full-Stack & E-Commerce',
            releaseType: 'Open Source',
            isOpenSource: true,
            stack: 'ASP.NET · C# · SQL Server',
            desc: 'Social community forum for university students supporting posts, likes, threaded comments, moderation reports, and role-based authentication.',
            tags: ['ASP.NET', 'SQL Server', 'Social Platform'],
            url: 'https://github.com/sshihabb007/AIUB-Online-Forum-ASP.NET-',
            linkLabel: 'Source Code',
            icon: 'fas fa-comments',
            palette: ['#8B5CF6', '#2563EB', '#10B981', '#64748B'],
            gradient: 'linear-gradient(135deg, #3B0764 0%, #1E3A8A 62%, #0F172A 100%)',
            mockChips: ['ASP.NET MVC', 'SQL Server', 'Community']
        },
        {
            id: 12,
            title: 'Hospital Management System',
            category: 'Systems & Desktop',
            releaseType: 'Open Source',
            isOpenSource: true,
            stack: 'Oracle 10G PL/SQL · C# · Desktop UI',
            desc: 'Comprehensive C# desktop hospital system backed by Oracle 10G database triggers, stored procedures, packages, and transactional patient/billing functions.',
            tags: ['Oracle PL/SQL', 'C#', 'Desktop App', 'Database'],
            url: 'https://github.com/sshihabb007/Hospital-Management-System-by-Oracle-10G-and-PLSQL',
            linkLabel: 'Source Code',
            icon: 'fas fa-hospital',
            palette: ['#EF4444', '#8B5CF6', '#10B981', '#3B82F6'],
            gradient: 'linear-gradient(135deg, #450A0A 0%, #1E293B 58%, #0F172A 100%)',
            mockChips: ['Oracle 10G', 'PL/SQL Triggers', 'C# WinForms']
        },
        {
            id: 13,
            title: 'Inventory Management System',
            category: 'Systems & Desktop',
            releaseType: 'Open Source',
            isOpenSource: true,
            stack: 'C# · .NET · Relational DB',
            desc: 'Desktop inventory control application streamlining daily stock intake, point-of-sale goods transactions, and automated low-stock admin reporting.',
            tags: ['C#', 'Desktop App', 'Utility'],
            url: 'https://github.com/sshihabb007/Inventory_Management_System_C-',
            linkLabel: 'Source Code',
            icon: 'fas fa-boxes-stacked',
            palette: ['#8B5CF6', '#F97316', '#3B82F6', '#10B981'],
            gradient: 'linear-gradient(135deg, #1E1B4B 0%, #1F2937 60%, #0F172A 100%)',
            mockChips: ['C# .NET', 'Stock Ledger', 'Admin Panel']
        },
        {
            id: 16,
            title: 'Shihab Site Auditor Pro',
            category: 'Web Tools & NPM',
            releaseType: 'Open Source',
            isOpenSource: true,
            stack: 'JavaScript · HTML5 · CSS3 · SEO',
            desc: 'Advanced browser-based SEO and technical site auditing tool built to analyze page metadata, headings, links, and optimization metrics rapidly.',
            tags: ['JavaScript', 'SEO Tool', 'Web Tool'],
            url: 'https://github.com/sshihabb007/Shihab-Site-Auditor-pro',
            linkLabel: 'Source Code',
            icon: 'fas fa-magnifying-glass-chart',
            palette: ['#F97316', '#8B5CF6', '#3B82F6', '#10B981'],
            gradient: 'linear-gradient(135deg, #431407 0%, #1E293B 60%, #0F172A 100%)',
            mockChips: ['SEO Audit', 'Meta Check', 'Pure JS']
        },
        {
            id: 17,
            title: 'SITE-ANALYTICS-BY-SHIHAB',
            category: 'Web Tools & NPM',
            releaseType: 'Open Source',
            isOpenSource: true,
            stack: 'PHP · MySQL · Custom Analytics',
            desc: 'Lightweight, privacy-respecting self-hosted PHP website analytics engine for tracking page views, referrers, and visitor metrics with zero third-party bloat.',
            tags: ['PHP', 'MySQL', 'Analytics'],
            url: 'https://github.com/sshihabb007/SITE-ANALYTICS-BY-SHIHAB',
            linkLabel: 'Source Code',
            icon: 'fas fa-chart-line',
            palette: ['#EC4899', '#F97316', '#3B82F6', '#10B981'],
            gradient: 'linear-gradient(135deg, #312E81 0%, #1E293B 60%, #0F172A 100%)',
            mockChips: ['Zero Bloat', 'PHP + MySQL', 'Telemetry']
        },
        {
            id: 21,
            title: 'google-photos-album-url-fetch',
            category: 'Web Tools & NPM',
            releaseType: 'Open Source',
            isOpenSource: true,
            stack: 'Node.js · NPM Package · REST Utility',
            desc: 'Developer utility package on Node.js / NPM enabling programmatic extraction of direct high-resolution image URLs from public Google Photos albums.',
            tags: ['NPM', 'Node.js', 'API Utility'],
            url: 'https://github.com/sshihabb007/google-photos-album-image-url-fetch',
            linkLabel: 'Source Code',
            icon: 'fab fa-npm',
            palette: ['#10B981', '#8B5CF6', '#EF4444', '#64748B'],
            gradient: 'linear-gradient(135deg, #064E3B 0%, #1E293B 62%, #0F172A 100%)',
            mockChips: ['NPM Module', 'Node.js', 'Image Fetch']
        },
        {
            id: 18,
            title: 'PC-Power-Calculator',
            category: 'Web Tools & NPM',
            releaseType: 'Open Source',
            isOpenSource: true,
            stack: 'HTML · JavaScript · GitHub Pages',
            desc: 'Interactive hardware wattage & PSU sizing calculator dynamically estimating peak PC power draw across CPU, GPU, storage, and cooling components.',
            tags: ['HTML', 'JavaScript', 'Calculator'],
            url: 'https://github.com/sshihabb007/PC-Power-Calculator',
            linkLabel: 'Source Code',
            icon: 'fas fa-plug',
            palette: ['#10B981', '#8B5CF6', '#3B82F6', '#FACC15'],
            gradient: 'linear-gradient(135deg, #0F172A 0%, #065F46 58%, #1E293B 100%)',
            mockChips: ['Wattage Sim', 'PSU Sizing', 'Instant UI']
        },
        {
            id: 19,
            title: 'TAX-Calculator (NBR Bangladesh)',
            category: 'Web Tools & NPM',
            releaseType: 'Open Source',
            isOpenSource: true,
            stack: 'HTML · JavaScript · Finance Rules',
            desc: 'Multi-tier personal income tax calculator built for Bangladesh NBR slabs, tax rebates, and rapid net liability breakdowns right inside the browser.',
            tags: ['HTML', 'Finance', 'Web Tool'],
            url: 'https://github.com/sshihabb007/TAX-Calculator',
            linkLabel: 'Source Code',
            icon: 'fas fa-calculator',
            palette: ['#2563EB', '#10B981', '#F97316', '#64748B'],
            gradient: 'linear-gradient(135deg, #1E3A8A 0%, #0F172A 65%, #064E3B 100%)',
            mockChips: ['NBR Slabs', 'Rebate Engine', 'Zero Server']
        },
        {
            id: 20,
            title: 'Pricevisible',
            category: 'Full-Stack & E-Commerce',
            releaseType: 'Open Source',
            isOpenSource: true,
            stack: 'PHP · Web Application',
            desc: 'Clean PHP-based dynamic pricing visibility and catalog control repository tailored for structured merchant product presentation.',
            tags: ['PHP', 'Web App'],
            url: 'https://github.com/sshihabb007/Pricevisible',
            linkLabel: 'Source Code',
            icon: 'fas fa-tags',
            palette: ['#EC4899', '#4F5D95', '#3B82F6', '#64748B'],
            gradient: 'linear-gradient(135deg, #3B0764 0%, #1E293B 62%, #0F172A 100%)',
            mockChips: ['PHP Core', 'Catalog UI', 'Modular']
        },
        {
            id: 7,
            title: 'SHIHAB-SmartBook',
            category: 'Academic & Core',
            releaseType: 'Open Source',
            isOpenSource: true,
            stack: 'Java · OOP · Desktop Application',
            desc: 'Core Java desktop application demonstrating clean object-oriented design patterns, directory management, and structured record workflows.',
            tags: ['Java', 'OOP', 'Application'],
            url: 'https://github.com/sshihabb007/SHIHAB-SmartBook',
            linkLabel: 'Source Code',
            icon: 'fab fa-java',
            palette: ['#F97316', '#3B82F6', '#10B981', '#64748B'],
            gradient: 'linear-gradient(135deg, #7C2D12 0%, #1E293B 60%, #0F172A 100%)',
            mockChips: ['Java OOP', 'Desktop App', 'Clean Arch']
        },
        {
            id: 14,
            title: 'ASP.NET-projects-HTML-demo',
            category: 'Academic & Core',
            releaseType: 'Open Source',
            isOpenSource: true,
            stack: 'ASP.NET · C# · HTML UI',
            desc: 'Structured C# backend classes and ASP.NET HTML UI pattern demonstrations built for full-stack web architecture coursework and prototyping.',
            tags: ['ASP.NET', 'C#', 'HTML'],
            url: 'https://github.com/sshihabb007/ASP.NET-projects-HTML-demo',
            linkLabel: 'Source Code',
            icon: 'fas fa-code',
            palette: ['#EC4899', '#10B981', '#3B82F6', '#8B5CF6'],
            gradient: 'linear-gradient(135deg, #1E1B4B 0%, #0F172A 65%, #1E293B 100%)',
            mockChips: ['ASP.NET', 'C# Classes', 'UI Demos']
        },
        {
            id: 22,
            title: 'AIUB-Grading-System (C++)',
            category: 'Academic & Core',
            releaseType: 'Open Source',
            isOpenSource: true,
            stack: 'C++ · Dynamic Arrays · Algorithms',
            desc: 'Algorithmic C++ grading calculator engineered with dynamic arrays to compute university CGPA, credit weighting, and transcript classifications.',
            tags: ['C++', 'Algorithms', 'Education'],
            url: 'https://github.com/sshihabb007/AIUB-Grading-System-C-',
            linkLabel: 'Source Code',
            icon: 'fas fa-graduation-cap',
            palette: ['#3B82F6', '#F97316', '#8B5CF6', '#10B981'],
            gradient: 'linear-gradient(135deg, #0F172A 0%, #1E3A8A 62%, #312E81 100%)',
            mockChips: ['C++ Core', 'CGPA Engine', 'AIUB Scale']
        }
    ];

    const escapeHtml = (str) =>
        String(str).replace(/[&<>"']/g, (ch) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        }[ch]));

    const safeUrl = (url) => (/^https?:\/\//i.test(String(url)) ? escapeHtml(url) : '#');
    const safeHex = (hex) => (/^#[0-9a-fA-F]{6}$/.test(String(hex)) ? hex : '#2563EB');
    const safeIconClass = (cls) => (/^[a-z0-9\s-]+$/i.test(String(cls)) ? cls : 'fas fa-code');
    const prefersReducedMotion = () =>
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ----------------------------------------------------------------------
       1. Zero-CLS Pausable Hero Terminal (Intersection + Visibility aware)
       ---------------------------------------------------------------------- */
    function initHeroTerminal() {
        const el = document.getElementById('shihab_terminal_text');
        const bar = document.getElementById('shihab_terminal_bar');
        const toggleBtn = document.getElementById('shihab_term_toggle');
        if (!el || !bar) return;

        const commands = [
            'shihab init --role "Sr. Software Engineer @ BERI"',
            'gamespark launch --titles 30 --pwa-offline --apks 3',
            'cargo build --release -p mdm --target x86_64-pc-windows-msvc',
            'gemini deploy --app aielts.com.au --vertex-ai',
            'mhs-suite --catalog 18-tools --flagship 6',
            'wp security --audit --harden production'
        ];

        let userPaused = prefersReducedMotion();
        let inViewport = true;
        let timerId = null;
        let cmdIndex = 0;
        let charIndex = commands[0].length;
        let deleting = false;

        el.textContent = commands[0];

        const syncPauseUi = () => {
            bar.classList.toggle('paused', userPaused);
            if (toggleBtn) {
                toggleBtn.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
                toggleBtn.setAttribute('aria-label', userPaused ? 'Resume terminal command preview' : 'Pause terminal command preview');
                toggleBtn.setAttribute('title', userPaused ? 'Play preview' : 'Pause preview');
                const icon = toggleBtn.querySelector('i');
                if (icon) {
                    icon.classList.toggle('fa-play', userPaused);
                    icon.classList.toggle('fa-pause', !userPaused);
                }
            }
        };

        const schedule = (delay) => {
            clearTimeout(timerId);
            if (userPaused || !inViewport || document.hidden) return;
            timerId = setTimeout(tick, delay);
        };

        const tick = () => {
            if (userPaused || !inViewport || document.hidden) return;
            const current = commands[cmdIndex];
            if (!deleting) {
                charIndex++;
                el.textContent = current.slice(0, charIndex);
                if (charIndex >= current.length) {
                    deleting = true;
                    schedule(2400);
                    return;
                }
                schedule(46);
            } else {
                charIndex--;
                el.textContent = current.slice(0, Math.max(0, charIndex));
                if (charIndex <= 0) {
                    deleting = false;
                    cmdIndex = (cmdIndex + 1) % commands.length;
                    schedule(340);
                    return;
                }
                schedule(24);
            }
        };

        syncPauseUi();

        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
                userPaused = !userPaused;
                if (userPaused) {
                    clearTimeout(timerId);
                    el.textContent = commands[cmdIndex];
                    charIndex = commands[cmdIndex].length;
                } else {
                    deleting = true;
                    schedule(600);
                }
                syncPauseUi();
            });
        }

        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                inViewport = Boolean(entries[0] && entries[0].isIntersecting);
                if (inViewport && !userPaused && !document.hidden) {
                    schedule(800);
                } else {
                    clearTimeout(timerId);
                }
            }, { threshold: 0.1 });
            observer.observe(bar);
        }

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                clearTimeout(timerId);
            } else if (inViewport && !userPaused) {
                schedule(800);
            }
        });

        if (!userPaused) {
            deleting = true;
            schedule(2600);
        }
    }

    /* ----------------------------------------------------------------------
       2. Accessible 29-Project Gallery & Hardened Native <dialog> Modal
       ---------------------------------------------------------------------- */
    function initProjectGallery() {
        const grid = document.getElementById('shihab_gallery_grid');
        const catBar = document.getElementById('shihab_cat_filters');
        const typeBar = document.getElementById('shihab_type_filters');
        const loadMoreBtn = document.getElementById('shihab_load_more_btn');
        const countEl = document.getElementById('shihab_gallery_count');
        const modal = document.getElementById('shihab_project_modal');
        const modalBody = document.getElementById('shihab_modal_body');
        const modalClose = document.getElementById('shihab_modal_close');

        if (!grid || !catBar || !typeBar) return;

        const categories = [
            'All',
            'Games & PWA',
            'Systems & Desktop',
            'Browser & Privacy',
            'AI & Automation',
            'WordPress & Security',
            'Full-Stack & E-Commerce',
            'Web Tools & NPM',
            'Academic & Core'
        ];

        const releaseTypes = [
            { id: 'All', label: 'All Releases', icon: 'fas fa-layer-group' },
            { id: 'Flagship', label: 'Flagship Suites', icon: 'fas fa-star' },
            { id: 'Live Production', label: 'Live Production', icon: 'fas fa-globe' },
            { id: 'Open Source', label: 'Open Source', icon: 'fab fa-github' }
        ];

        let activeCat = 'All';
        let activeType = 'All';
        let visibleCount = 6;
        let lastFocusedTrigger = null;

        const closeModal = () => {
            if (!modal) return;
            if (typeof modal.close === 'function' && modal.open) {
                modal.close();
            } else {
                modal.removeAttribute('open');
                if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
                    lastFocusedTrigger.focus();
                    lastFocusedTrigger = null;
                }
            }
        };

        const openModal = (proj, triggerEl) => {
            if (!modal || !modalBody) return;
            lastFocusedTrigger = triggerEl || document.activeElement;
            const href = safeUrl(proj.url);
            const primaryIcon = safeIconClass(proj.linkIcon || (proj.isOpenSource ? 'fab fa-github' : 'fas fa-external-link-alt'));
            const repoButton = proj.repoUrl
                ? `<a href="${safeUrl(proj.repoUrl)}" target="_blank" rel="noopener noreferrer" class="btn-secondary">
                        <i class="fab fa-github" aria-hidden="true"></i>
                        Source Code<span class="sr-only"> (opens in new tab)</span>
                    </a>`
                : '';
            modalBody.innerHTML = `
                <div style="display:flex; align-items:center; gap:10px; margin-bottom:10px; flex-wrap:wrap;">
                    <span class="shihab_card_cat" style="margin-bottom:0;">${escapeHtml(proj.category)}</span>
                    <span class="shihab_verified_pill">${escapeHtml(proj.releaseType)}</span>
                </div>
                <h2 id="shihab_modal_title" class="font-heading" style="font-size:1.5rem; font-weight:700; margin-bottom:8px; color:var(--text-main);">${escapeHtml(proj.title)}</h2>
                <p style="font-family:var(--font-mono); font-size:0.8rem; color:var(--tag-blue-text); margin-bottom:16px;">${escapeHtml(proj.stack)}</p>
                <p style="font-size:0.96rem; color:var(--text-muted); line-height:1.7; margin-bottom:18px;">${escapeHtml(proj.desc)}</p>
                <div class="shihab_chip_row" style="margin-bottom:24px;">
                    ${proj.tags.map((t) => `<span class="shihab_chip">${escapeHtml(t)}</span>`).join('')}
                </div>
                <div style="display:flex; gap:12px; flex-wrap:wrap;">
                    <a href="${href}" target="_blank" rel="noopener noreferrer" class="btn-primary">
                        <i class="${primaryIcon}" aria-hidden="true"></i>
                        ${escapeHtml(proj.linkLabel)}<span class="sr-only"> (opens in new tab)</span>
                    </a>
                    ${repoButton}
                    <a href="front/projects" class="btn-secondary">
                        <i class="fas fa-book-open" aria-hidden="true"></i>
                        Full Technical Breakdown
                    </a>
                </div>
            `;
            if (typeof modal.showModal === 'function') {
                if (!modal.open) modal.showModal();
            } else {
                modal.setAttribute('open', 'open');
            }
        };

        if (modal && modalClose) {
            modalClose.addEventListener('click', closeModal);
            modal.addEventListener('close', () => {
                if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
                    lastFocusedTrigger.focus();
                    lastFocusedTrigger = null;
                }
            });
            // Safe backdrop click detection (never fires on scrollbar drag or text selection release)
            modal.addEventListener('pointerdown', (e) => {
                if (e.target !== modal) return;
                const rect = modal.getBoundingClientRect();
                const outside =
                    e.clientX < rect.left ||
                    e.clientX > rect.right ||
                    e.clientY < rect.top ||
                    e.clientY > rect.bottom;
                if (outside) closeModal();
            });
        }

        // Render filter bars ONCE so clicking buttons never destroys keyboard focus
        catBar.innerHTML = categories
            .map(
                (cat) =>
                    `<button type="button" class="shihab_filter_btn${cat === activeCat ? ' active' : ''}" data-cat="${escapeHtml(cat)}" aria-pressed="${cat === activeCat}">${escapeHtml(cat)}</button>`
            )
            .join('');

        typeBar.innerHTML = releaseTypes
            .map(
                (t) =>
                    `<button type="button" class="shihab_filter_btn${t.id === activeType ? ' active' : ''}" data-type="${escapeHtml(t.id)}" aria-pressed="${t.id === activeType}"><i class="${safeIconClass(t.icon)}" aria-hidden="true"></i> ${escapeHtml(t.label)}</button>`
            )
            .join('');

        const syncFilterStates = () => {
            catBar.querySelectorAll('button[data-cat]').forEach((btn) => {
                const isActive = btn.getAttribute('data-cat') === activeCat;
                btn.classList.toggle('active', isActive);
                btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
            });
            typeBar.querySelectorAll('button[data-type]').forEach((btn) => {
                const isActive = btn.getAttribute('data-type') === activeType;
                btn.classList.toggle('active', isActive);
                btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
            });
        };

        const getFiltered = () =>
            shihab_projects.filter((p) => {
                const catMatch = activeCat === 'All' || p.category === activeCat;
                const typeMatch =
                    activeType === 'All' ||
                    (activeType === 'Open Source' ? p.isOpenSource : p.releaseType === activeType);
                return catMatch && typeMatch;
            });

        const renderGrid = () => {
            const filtered = getFiltered();
            const shown = filtered.slice(0, visibleCount);

            if (shown.length === 0) {
                grid.innerHTML = `
                    <div class="glass-card" style="grid-column: 1 / -1; padding: 40px 24px; text-align: center;">
                        <p style="color: var(--text-muted); margin-bottom: 14px;">No projects match that exact combination.</p>
                        <button type="button" id="shihab_reset_filters" class="btn-primary">Reset Filters</button>
                    </div>
                `;
            } else {
                grid.innerHTML = shown
                    .map((p) => {
                        const badgeClass = p.releaseType === 'Live Production' ? '' : ' dark-pill';
                        const href = safeUrl(p.url);
                        const c0 = safeHex(p.palette[0]);
                        const c1 = safeHex(p.palette[1]);
                        const iconCls = safeIconClass(p.icon);
                        return `
                        <article class="glass-card-hover shihab_project_card">
                            <div class="shihab_card_preview" style="background: ${p.gradient};">
                                <div class="shihab_card_preview_top">
                                    <div class="shihab_window_dots" aria-hidden="true">
                                        <span style="background:#EF4444;"></span>
                                        <span style="background:#F59E0B;"></span>
                                        <span style="background:#10B981;"></span>
                                    </div>
                                    <span class="shihab_mode_badge${badgeClass}">${escapeHtml(p.releaseType)}</span>
                                </div>
                                <div class="shihab_preview_mock" aria-hidden="true">
                                    <div class="shihab_mock_header">
                                        <div class="shihab_mock_icon" style="background: linear-gradient(135deg, ${c0}, ${c1});">
                                            <i class="${iconCls}"></i>
                                        </div>
                                        <div class="shihab_mock_lines">
                                            <div class="shihab_mock_line strong"></div>
                                            <div class="shihab_mock_line short"></div>
                                        </div>
                                    </div>
                                    <div class="shihab_mock_pills">
                                        ${p.mockChips.map((c) => `<span class="shihab_mock_pill">${escapeHtml(c)}</span>`).join('')}
                                    </div>
                                </div>
                                <div class="shihab_card_overlay" aria-hidden="true">
                                    <a href="${href}" target="_blank" rel="noopener noreferrer" tabindex="-1" class="shihab_ov_btn shihab_ov_primary">
                                        <i class="${safeIconClass(p.linkIcon || (p.isOpenSource ? 'fab fa-github' : 'fas fa-external-link-alt'))}" aria-hidden="true"></i>
                                        ${escapeHtml(p.linkLabel)}
                                    </a>
                                    <button type="button" tabindex="-1" class="shihab_ov_btn shihab_ov_secondary shihab_open_details" data-project-id="${p.id}">
                                        <i class="fas fa-circle-info" aria-hidden="true"></i>
                                        Details
                                    </button>
                                </div>
                            </div>
                            <div class="shihab_card_body">
                                <span class="shihab_card_cat">${escapeHtml(p.category)}</span>
                                <h3 class="shihab_card_title">
                                    <a href="${href}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.title)}<span class="sr-only"> (opens in new tab)</span></a>
                                </h3>
                                <p class="shihab_card_desc">${escapeHtml(p.desc)}</p>
                                <div class="shihab_card_footer">
                                    <div class="shihab_swatches">
                                        <span aria-hidden="true">Stack:</span>
                                        <span class="sr-only">Tech stack: ${escapeHtml(p.stack)}</span>
                                        ${p.palette.map((hex) => `<span class="shihab_swatch" aria-hidden="true" style="background:${safeHex(hex)};"></span>`).join('')}
                                    </div>
                                    <button type="button" class="shihab_open_details shihab_inspect_btn" data-project-id="${p.id}" aria-label="Inspect ${escapeHtml(p.title)} details">
                                        Inspect &rarr;
                                    </button>
                                </div>
                            </div>
                        </article>`;
                    })
                    .join('');
            }

            if (countEl) {
                countEl.textContent = `Showing ${shown.length} of ${filtered.length} projects`;
            }

            if (loadMoreBtn) {
                if (filtered.length <= 6) {
                    loadMoreBtn.style.display = 'none';
                } else if (visibleCount < filtered.length) {
                    const remaining = filtered.length - visibleCount;
                    loadMoreBtn.style.display = 'inline-flex';
                    loadMoreBtn.innerHTML = `Load More (${remaining} remaining) <i class="fas fa-chevron-down" aria-hidden="true"></i>`;
                } else {
                    loadMoreBtn.style.display = 'inline-flex';
                    loadMoreBtn.innerHTML = `Show Fewer <i class="fas fa-chevron-up" aria-hidden="true"></i>`;
                }
            }
        };

        catBar.addEventListener('click', (e) => {
            const btn = e.target.closest('button[data-cat]');
            if (!btn) return;
            activeCat = btn.getAttribute('data-cat');
            visibleCount = 6;
            syncFilterStates();
            renderGrid();
        });

        typeBar.addEventListener('click', (e) => {
            const btn = e.target.closest('button[data-type]');
            if (!btn) return;
            activeType = btn.getAttribute('data-type');
            visibleCount = 6;
            syncFilterStates();
            renderGrid();
        });

        grid.addEventListener('click', (e) => {
            const resetBtn = e.target.closest('#shihab_reset_filters');
            if (resetBtn) {
                activeCat = 'All';
                activeType = 'All';
                visibleCount = 6;
                syncFilterStates();
                renderGrid();
                const firstCat = catBar.querySelector('button[data-cat]');
                if (firstCat) firstCat.focus();
                return;
            }
            const detailBtn = e.target.closest('.shihab_open_details');
            if (!detailBtn) return;
            const pid = Number(detailBtn.getAttribute('data-project-id'));
            const proj = shihab_projects.find((p) => p.id === pid);
            if (proj) openModal(proj, detailBtn);
        });

        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', () => {
                const total = getFiltered().length;
                if (visibleCount < total) {
                    visibleCount = Math.min(total, visibleCount + 9);
                } else {
                    visibleCount = 6;
                    const sec = document.getElementById('projects');
                    if (sec) sec.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
                }
                renderGrid();
            });
        }

        renderGrid();
    }

    const boot = () => {
        initHeroTerminal();
        initProjectGallery();
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();
