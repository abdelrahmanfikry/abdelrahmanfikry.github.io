export const DEFAULT_SITE = {
  profile: {
    name: 'Ahmed Hassan',
    title: 'DevOps Engineer',
    headline: 'DevOps Engineer building reliable cloud platforms.',
    bio: 'Four years designing CI/CD, Kubernetes and infrastructure-as-code for product teams on AWS.',
    location: 'Cairo, Egypt',
    available: true,
    availableText: 'Available for new roles',
    photo: '',
    email: 'you@email.com',
    phone: '',
    whatsapp: '',
    github: 'https://github.com/',
    linkedin: 'https://linkedin.com/',
    cv: '',
    cvDocx: ''
  },
  theme: { style: 'midnight', accent: '#4CB782', font: 'Inter', lang: 'en' },
  sections: [
    { key: 'bento', label: 'About', visible: true },
    { key: 'infra', label: 'Live infrastructure', visible: true },
    { key: 'projects', label: 'Selected work', visible: true },
    { key: 'terminal', label: 'Terminal', visible: true },
    { key: 'experience', label: 'Experience', visible: true },
    { key: 'contact', label: 'Contact', visible: true }
  ],
  stats: [
    { value: '4 yrs', label: 'Production experience' },
    { value: '8 min', label: 'Avg. pipeline time' },
    { value: '99.95%', label: 'Platform uptime' },
    { value: '30+', label: 'Services on Kubernetes' }
  ],
  experience: [
    { role: 'DevOps Engineer', company: '[Company]', from: '2023', to: 'Present', note: 'Own CI/CD and the Kubernetes platform for 6 product teams.' },
    { role: 'Systems Administrator', company: '[Company]', from: '2021', to: '2023', note: 'Linux fleet, backups and the first Terraform modules.' }
  ],
  skills: ['AWS', 'Kubernetes', 'Docker', 'Terraform', 'Ansible', 'GitHub Actions', 'ArgoCD', 'Jenkins', 'Prometheus', 'Grafana', 'Linux', 'Python', 'Bash'],
  certs: ['Certified Kubernetes Administrator (CKA)', 'AWS Solutions Architect – Associate'],
  contactTitle: 'Let’s work together.'
};

export const DEFAULT_PROJECTS = [
  { id: 'p1', order: 1, visible: true, featured: true, title: 'Zero-downtime migration to Kubernetes', tags: 'EKS, Helm, ArgoCD', desc: 'Moved 30 services from VMs to Amazon EKS with blue/green releases and GitOps.', problem: '30 services on hand-managed VMs with uneven scaling.', approach: 'Containerised every service, wrote Helm charts and migrated with blue/green rollouts.', metric: '0 min', metricLabel: 'customer downtime', image: '', link: '' },
  { id: 'p2', order: 2, visible: true, featured: false, title: 'Standardised CI/CD platform', tags: 'GitHub Actions, Trivy, Docker', desc: 'Reusable pipeline templates with caching, parallel tests and image scanning.', problem: 'Manual deployments took 45 minutes and often failed late.', approach: 'Shared workflows, test parallelism, image scanning and ArgoCD sync.', metric: '−70%', metricLabel: 'release time', image: '', link: '' },
  { id: 'p3', order: 3, visible: true, featured: false, title: 'Infrastructure as code', tags: 'Terraform, AWS, Atlantis', desc: 'Rebuilt the AWS estate as versioned Terraform modules with plan-on-PR review.', problem: 'Click-ops infrastructure nobody could reproduce.', approach: 'Imported resources into Terraform modules with remote state and PR plans.', metric: '100%', metricLabel: 'infra in code', image: '', link: '' }
];
