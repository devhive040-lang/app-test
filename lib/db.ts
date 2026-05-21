// Simple in-memory database for demo
// In production, use a proper database like PostgreSQL

interface Contact {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
  updated_at: string;
}

interface Project {
  id: number;
  title: string;
  description: string;
  category: string;
  image_url: string;
  link: string;
  created_at: string;
}

let contacts: Contact[] = [
  { id: 1, name: 'Ahmed Hassan', email: 'ahmed@example.com', subject: 'Project Inquiry', message: 'I would like to discuss a new web project', status: 'unread', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 2, name: 'Sarah Johnson', email: 'sarah@company.com', subject: 'Collaboration', message: 'Interested in collaborating on your portfolio', status: 'read', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 3, name: 'Mohammed Ali', email: 'mohammed@startup.io', subject: 'Job Opportunity', message: 'We are looking for a full-stack developer', status: 'unread', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 4, name: 'Fatima Ahmed', email: 'fatima@design.ae', subject: 'Design Work', message: 'Love your design aesthetic!', status: 'read', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
];

let projects: Project[] = [
  { id: 1, title: 'E-Commerce Platform', description: 'Full-stack e-commerce solution with payment integration', category: 'Web', image_url: 'https://picsum.photos/400/300?random=1', link: '#', created_at: new Date().toISOString() },
  { id: 2, title: 'Mobile Banking App', description: 'Secure banking application with biometric authentication', category: 'Mobile', image_url: 'https://picsum.photos/400/300?random=2', link: '#', created_at: new Date().toISOString() },
  { id: 3, title: 'Brand Identity Design', description: 'Complete brand identity for a luxury fashion house', category: 'Design', image_url: 'https://picsum.photos/400/300?random=3', link: '#', created_at: new Date().toISOString() },
  { id: 4, title: 'AI Dashboard', description: 'Analytics dashboard with machine learning insights', category: 'Web', image_url: 'https://picsum.photos/400/300?random=4', link: '#', created_at: new Date().toISOString() },
  { id: 5, title: 'Fitness Tracker', description: 'Cross-platform fitness tracking application', category: 'Mobile', image_url: 'https://picsum.photos/400/300?random=5', link: '#', created_at: new Date().toISOString() },
  { id: 6, title: 'Restaurant Website', description: 'Elegant website with online reservation system', category: 'Web', image_url: 'https://picsum.photos/400/300?random=6', link: '#', created_at: new Date().toISOString() },
];

let nextContactId = 5;
let nextProjectId = 7;

export const getContacts = () => [...contacts].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
export const getContactById = (id: number) => contacts.find(c => c.id === id);
export const createContact = (data: { name: string; email: string; subject?: string; message: string }) => {
  const now = new Date().toISOString();
  const newContact: Contact = {
    id: nextContactId++,
    name: data.name,
    email: data.email,
    subject: data.subject || '',
    message: data.message,
    status: 'unread',
    created_at: now,
    updated_at: now,
  };
  contacts.push(newContact);
  return newContact.id;
};
export const updateContact = (id: number, data: { name?: string; email?: string; subject?: string; message?: string; status?: string }) => {
  const index = contacts.findIndex(c => c.id === id);
  if (index === -1) return false;
  contacts[index] = { ...contacts[index], ...data, updated_at: new Date().toISOString() };
  return true;
};
export const deleteContact = (id: number) => {
  const index = contacts.findIndex(c => c.id === id);
  if (index === -1) return false;
  contacts.splice(index, 1);
  return true;
};
export const getProjects = () => [...projects].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
export const createProject = (data: { title: string; description?: string; category?: string; image_url?: string; link?: string }) => {
  const newProject: Project = {
    id: nextProjectId++,
    title: data.title,
    description: data.description || '',
    category: data.category || 'Other',
    image_url: data.image_url || '',
    link: data.link || '#',
    created_at: new Date().toISOString(),
  };
  projects.push(newProject);
  return newProject.id;
};

export const ensureDb = async () => {}; // No-op for in-memory DB

export default { getContacts, getContactById, createContact, updateContact, deleteContact, getProjects, createProject, ensureDb };