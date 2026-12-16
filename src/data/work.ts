import {
  Database, GitBranch, Globe, Network, RadioTower, Server, Terminal,
} from "lucide-react";

export const disciplines = [
  {
    name: "Linux & systems",
    icon: Terminal,
    overview: "I manage users, permissions, packages and storage on production and staging servers.",
    tools: "Ubuntu Linux, UNIX, Windows Server, RAID, parted and mdadm.",
  },
  {
    name: "Deployment & automation",
    icon: GitBranch,
    overview: "I support CI/CD pipelines and automate recurring work such as database backups.",
    tools: "Docker, Jenkins, Git, GitHub, PM2, cron, Cursor and Antigravity.",
  },
  {
    name: "Web servers & applications",
    icon: Globe,
    overview: "I configure reverse proxies, route API requests and troubleshoot real-time connections.",
    tools: "Nginx, Apache, PHP-FPM, Node.js, WebSocket and SSL/TLS.",
  },
  {
    name: "Databases & caching",
    icon: Database,
    overview: "I maintain database connections, backups and retention policies.",
    tools: "PostgreSQL, MySQL, MariaDB and Redis.",
  },
  {
    name: "Networking & security",
    icon: Network,
    overview: "I configure network services and control access to servers and files.",
    tools: "DNS, DHCP, OpenVPN, SSH, SFTP, NFS, Samba and OpenLDAP.",
  },
  {
    name: "VMs & monitoring",
    icon: Server,
    overview: "I maintain virtual machines and monitor hosts and services for faults.",
    tools: "Proxmox, VMware, Nagios, Observium and Cacti.",
  },
  {
    name: "Telecom operations",
    icon: RadioTower,
    overview: "I support messaging services, analyze device records and prepare reports.",
    tools: "Kannel SMS Gateway, Softswitch and IMEI datasets.",
  },
];

export const roles = [
  {
    company: "BaliTech",
    title: "DevOps Engineer",
    tenure: "1 year · Present",
    description: "I deploy frontend and API releases across development, staging and production. When a service fails, I work with developers to trace the issue through Nginx, the application process and the database.",
  },
  {
    company: "CACF",
    title: "DevOps Engineer & System Support Engineer",
    tenure: "4 years",
    description: "I spent three years supporting the Pakistan Telecommunication Authority’s DIRBS project at CACF. I configured Ubuntu servers, maintained virtual machines and supported releases in staging and production.",
  },
];

export const projects = [
  {
    id: "hrms",
    name: "BaliTech HRMS",
    category: "Application deployment",
    summary: "Running the services behind attendance, payroll and real-time employee chat.",
    details: [
      "I deploy updates for the HR platform and maintain its domains, certificates, Nginx routes and PHP-FPM processes. The platform also supports finance, QA and remote work.",
      "For chat issues, I trace WebSocket connections through the reverse proxy to the application service. For login and data issues, I check permissions, Redis and MariaDB connectivity. I also maintain backups and monitor the servers.",
    ],
    tools: ["Linux", "Nginx", "PHP-FPM", "MariaDB", "Redis", "Node.js", "WebSocket"],
  },
  {
    id: "crm",
    name: "BaliTech CRM",
    category: "Database operations",
    summary: "Connecting React releases to Node.js services and a PostgreSQL database.",
    details: [
      "I deploy the React frontend and Node.js APIs, manage application processes with PM2 and configure Nginx to route requests over HTTPS.",
      "When the frontend can’t reach an API, I check the proxy route, service process and database connection. I maintain PostgreSQL access controls, schedule backups with cron and manage retention.",
    ],
    tools: ["React", "Vite", "Node.js", "PostgreSQL", "Nginx", "PM2"],
  },
  {
    id: "dirbs",
    name: "PTA DIRBS",
    category: "Telecom infrastructure",
    summary: "Supporting a national platform for mobile device identification and registration.",
    details: [
      "Through CACF, I supported the Pakistan Telecommunication Authority’s Device Identification, Registration and Blocking System. I configured Ubuntu hosts, installed dependencies and maintained the virtual environments used for releases.",
      "I worked with application and infrastructure teams to troubleshoot releases, monitor services and apply package updates. I also processed data exports, analyzed IMEI records and prepared technical reports.",
    ],
    tools: ["Ubuntu Linux", "Proxmox", "OpenVPN", "Jenkins"],
  },
] as const;
