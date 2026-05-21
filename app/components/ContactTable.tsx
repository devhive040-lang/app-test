'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as XLSX from 'xlsx';
import {
  demoContacts,
  getStoredContacts,
  saveStoredContacts,
  type Contact,
} from '@/lib/demo-data';
import styles from './ContactTable.module.css';

export default function ContactTable() {
  const [contacts, setContacts] = useState<Contact[]>(demoContacts);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'created_at' | 'name' | 'email'>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const syncContacts = () => {
    setContacts(getStoredContacts());
  };

  useEffect(() => {
    syncContacts();
  }, []);

  const filteredContacts = contacts
    .filter((c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      c.message.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];
      const order = sortOrder === 'asc' ? 1 : -1;
      return aVal < bVal ? -order : aVal > bVal ? order : 0;
    });

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this contact?')) return;
    const nextContacts = contacts.filter((contact) => contact.id !== id);
    saveStoredContacts(nextContacts);
    setContacts(nextContacts);
  };

  const handleExport = async () => {
    try {
      const data = contacts.map((contact) => ({
        ID: contact.id,
        Name: contact.name,
        Email: contact.email,
        Subject: contact.subject || '',
        Message: contact.message,
        Status: contact.status,
        'Created At': contact.created_at,
        'Updated At': contact.updated_at,
      }));
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.json_to_sheet(data);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Contacts');
      XLSX.writeFile(workbook, 'contacts.xlsx');
    } catch (error) {
      console.error('Failed to export contacts', error);
    }
  };

  const handleEdit = (contact: Contact) => {
    setEditingContact(contact);
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    if (!editingContact) return;
    const nextContacts = contacts.map((contact) =>
      contact.id === editingContact.id
        ? { ...editingContact, updated_at: new Date().toISOString() }
        : contact
    );
    saveStoredContacts(nextContacts);
    setContacts(nextContacts);
    setIsModalOpen(false);
    setEditingContact(null);
  };

  const toggleSort = (field: 'created_at' | 'name' | 'email') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.toolbar}>
        <div className={styles.search}>
          <input
            type="text"
            placeholder="Search contacts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={styles.searchInput}
          />
        </div>
        <button onClick={handleExport} className="btn btn-secondary">
          📊 Export Excel
        </button>
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th onClick={() => toggleSort('name')} className={styles.sortable}>
                Name {sortBy === 'name' && (sortOrder === 'asc' ? '↑' : '↓')}
              </th>
              <th onClick={() => toggleSort('email')} className={styles.sortable}>
                Email {sortBy === 'email' && (sortOrder === 'asc' ? '↑' : '↓')}
              </th>
              <th>Subject</th>
              <th>Message</th>
              <th>Status</th>
              <th onClick={() => toggleSort('created_at')} className={styles.sortable}>
                Date {sortBy === 'created_at' && (sortOrder === 'asc' ? '↑' : '↓')}
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredContacts.length === 0 ? (
              <tr>
                <td colSpan={7} className={styles.empty}>
                  No contacts found
                </td>
              </tr>
            ) : (
              filteredContacts.map((contact) => (
                <motion.tr
                  key={contact.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <td className={styles.name}>{contact.name}</td>
                  <td className={styles.email}>{contact.email}</td>
                  <td>{contact.subject || '-'}</td>
                  <td className={styles.message}>
                    {contact.message.length > 50
                      ? contact.message.slice(0, 50) + '...'
                      : contact.message}
                  </td>
                  <td>
                    <span className={`${styles.status} ${styles[contact.status]}`}>
                      {contact.status}
                    </span>
                  </td>
                  <td className={styles.date}>
                    {new Date(contact.created_at).toLocaleDateString()}
                  </td>
                  <td className={styles.actions}>
                    <button
                      onClick={() => handleEdit(contact)}
                      className={styles.editBtn}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(contact.id)}
                      className={styles.deleteBtn}
                    >
                      Delete
                    </button>
                  </td>
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {isModalOpen && editingContact && (
          <motion.div
            className={styles.modal}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsModalOpen(false)}
          >
            <motion.div
              className={styles.modalContent}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className={styles.modalTitle}>Edit Contact</h3>
              <div className={styles.formGroup}>
                <label>Name</label>
                <input
                  type="text"
                  value={editingContact.name}
                  onChange={(e) =>
                    setEditingContact({ ...editingContact, name: e.target.value })
                  }
                  className={styles.input}
                />
              </div>
              <div className={styles.formGroup}>
                <label>Email</label>
                <input
                  type="email"
                  value={editingContact.email}
                  onChange={(e) =>
                    setEditingContact({ ...editingContact, email: e.target.value })
                  }
                  className={styles.input}
                />
              </div>
              <div className={styles.formGroup}>
                <label>Subject</label>
                <input
                  type="text"
                  value={editingContact.subject}
                  onChange={(e) =>
                    setEditingContact({ ...editingContact, subject: e.target.value })
                  }
                  className={styles.input}
                />
              </div>
              <div className={styles.formGroup}>
                <label>Message</label>
                <textarea
                  value={editingContact.message}
                  onChange={(e) =>
                    setEditingContact({ ...editingContact, message: e.target.value })
                  }
                  className={styles.input}
                  rows={4}
                />
              </div>
              <div className={styles.formGroup}>
                <label>Status</label>
                <select
                  value={editingContact.status}
                  onChange={(e) =>
                    setEditingContact({ ...editingContact, status: e.target.value })
                  }
                  className={styles.input}
                >
                  <option value="unread">Unread</option>
                  <option value="read">Read</option>
                  <option value="replied">Replied</option>
                </select>
              </div>
              <div className={styles.modalActions}>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button onClick={handleSave} className="btn btn-primary">
                  Save Changes
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
