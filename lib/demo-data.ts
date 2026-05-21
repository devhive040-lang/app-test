export interface Contact {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: number;
  title: string;
  description: string;
  category: string;
  image_url: string;
  link: string;
}

const now = new Date().toISOString();

export const demoContacts: Contact[] = [
  {
    id: 1,
    name: 'Ahmed Hassan',
    email: 'ahmed@example.com',
    subject: 'Project Inquiry',
    message: 'I would like to discuss a new web project',
    status: 'unread',
    created_at: now,
    updated_at: now,
  },
  {
    id: 2,
    name: 'Sarah Johnson',
    email: 'sarah@company.com',
    subject: 'Collaboration',
    message: 'Interested in collaborating on your portfolio',
    status: 'read',
    created_at: now,
    updated_at: now,
  },
  {
    id: 3,
    name: 'Mohammed Ali',
    email: 'mohammed@startup.io',
    subject: 'Job Opportunity',
    message: 'We are looking for a full-stack developer',
    status: 'unread',
    created_at: now,
    updated_at: now,
  },
  {
    id: 4,
    name: 'Fatima Ahmed',
    email: 'fatima@design.ae',
    subject: 'Design Work',
    message: 'Love your design aesthetic!',
    status: 'read',
    created_at: now,
    updated_at: now,
  },
];

export const demoProjects: Project[] = [
  {
    id: 1,
    title: 'E-Commerce Platform',
    description: 'Full-stack e-commerce solution with payment integration',
    category: 'Web',
    image_url: 'https://picsum.photos/400/300?random=1',
    link: '#',
  },
  {
    id: 2,
    title: 'Mobile Banking App',
    description: 'Secure banking application with biometric authentication',
    category: 'Mobile',
    image_url: 'https://picsum.photos/400/300?random=2',
    link: '#',
  },
  {
    id: 3,
    title: 'Brand Identity Design',
    description: 'Complete brand identity for a luxury fashion house',
    category: 'Design',
    image_url: 'https://picsum.photos/400/300?random=3',
    link: '#',
  },
  {
    id: 4,
    title: 'AI Dashboard',
    description: 'Analytics dashboard with machine learning insights',
    category: 'Web',
    image_url: 'https://picsum.photos/400/300?random=4',
    link: '#',
  },
  {
    id: 5,
    title: 'Fitness Tracker',
    description: 'Cross-platform fitness tracking application',
    category: 'Mobile',
    image_url: 'https://picsum.photos/400/300?random=5',
    link: '#',
  },
  {
    id: 6,
    title: 'Restaurant Website',
    description: 'Elegant website with online reservation system',
    category: 'Web',
    image_url: 'https://picsum.photos/400/300?random=6',
    link: '#',
  },
];

const CONTACTS_STORAGE_KEY = 'nova-portfolio-contacts';

export function getStoredContacts(): Contact[] {
  if (typeof window === 'undefined') {
    return demoContacts;
  }

  const raw = window.localStorage.getItem(CONTACTS_STORAGE_KEY);
  if (!raw) {
    window.localStorage.setItem(CONTACTS_STORAGE_KEY, JSON.stringify(demoContacts));
    return demoContacts;
  }

  try {
    const parsed = JSON.parse(raw) as Contact[];
    return Array.isArray(parsed) ? parsed : demoContacts;
  } catch {
    window.localStorage.setItem(CONTACTS_STORAGE_KEY, JSON.stringify(demoContacts));
    return demoContacts;
  }
}

export function saveStoredContacts(contacts: Contact[]) {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(CONTACTS_STORAGE_KEY, JSON.stringify(contacts));
}

export function createStoredContact(data: {
  name: string;
  email: string;
  subject?: string;
  message: string;
}): Contact {
  const contacts = getStoredContacts();
  const now = new Date().toISOString();
  const nextId = contacts.reduce((maxId, contact) => Math.max(maxId, contact.id), 0) + 1;
  const newContact: Contact = {
    id: nextId,
    name: data.name,
    email: data.email,
    subject: data.subject || '',
    message: data.message,
    status: 'unread',
    created_at: now,
    updated_at: now,
  };

  saveStoredContacts([newContact, ...contacts]);
  return newContact;
}
