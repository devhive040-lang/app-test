'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Header from '../components/Header';
import ContactTable from '../components/ContactTable';
import Footer from '../components/Footer';
import { demoContacts, getStoredContacts, type Contact } from '@/lib/demo-data';
import styles from './dashboard.module.css';

export default function DashboardPage() {
  const [contacts, setContacts] = useState<Contact[]>(demoContacts);
  const [activeTab, setActiveTab] = useState<'contacts' | 'chat'>('contacts');

  useEffect(() => {
    setContacts(getStoredContacts());
  }, []);

  const unreadCount = contacts.filter((c) => c.status === 'unread').length;
  const totalCount = contacts.length;

  return (
    <>
      <Header />
      <main className={styles.main}>
        <div className={styles.container}>
          <motion.div
            className={styles.header}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className={styles.title}>Dashboard</h1>
            <p className={styles.subtitle}>Manage your contacts and messages</p>
          </motion.div>

          <motion.div
            className={styles.stats}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            <div className={styles.statCard}>
              <span className={styles.statNumber}>{totalCount}</span>
              <span className={styles.statLabel}>Total Messages</span>
            </div>
            <div className={styles.statCard}>
              <span className={`${styles.statNumber} ${styles.unread}`}>{unreadCount}</span>
              <span className={styles.statLabel}>Unread</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statNumber}>{totalCount - unreadCount}</span>
              <span className={styles.statLabel}>Read</span>
            </div>
          </motion.div>

          <motion.div
            className={styles.tabs}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            <button
              className={`${styles.tab} ${activeTab === 'contacts' ? styles.active : ''}`}
              onClick={() => setActiveTab('contacts')}
            >
              📬 Contacts
            </button>
            <button
              className={`${styles.tab} ${activeTab === 'chat' ? styles.active : ''}`}
              onClick={() => setActiveTab('chat')}
            >
              💬 Email Chat
            </button>
          </motion.div>

          {activeTab === 'contacts' && <ContactTable />}

          {activeTab === 'chat' && (
            <motion.div
              className={styles.chatContainer}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <div className={styles.chatList}>
                <h3 className={styles.chatTitle}>Recent Messages</h3>
                {contacts.length === 0 ? (
                  <p className={styles.emptyChat}>No messages yet</p>
                ) : (
                  <div className={styles.chatMessages}>
                    {contacts.slice(0, 10).map((contact) => (
                      <div key={contact.id} className={styles.chatMessage}>
                        <div className={styles.chatHeader}>
                          <span className={styles.chatName}>{contact.name}</span>
                          <span className={styles.chatDate}>
                            {new Date(contact.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <p className={styles.chatEmail}>{contact.email}</p>
                        <p className={styles.chatSubject}>
                          {contact.subject || 'No subject'}
                        </p>
                        <p className={styles.chatPreview}>{contact.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
