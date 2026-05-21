'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { createStoredContact } from '@/lib/demo-data';
import styles from './ContactForm.module.css';

export default function ContactForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Invalid email';
    if (!formData.message.trim()) newErrors.message = 'Message is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setStatus('loading');
    try {
      createStoredContact(formData);
      setStatus('success');
      setFormData({ name: '', email: '', subject: '', message: '' });
      setTimeout(() => setStatus('idle'), 3000);
    } catch {
      setStatus('error');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  return (
    <section className={styles.contact} id="contact">
      <div className={styles.container}>
        <motion.div
          className={styles.header}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className={styles.title}>Connect with NOVA</h2>
          <p className={styles.subtitle}>
            Have a project or question? Messages are stored in your browser in this GitHub Pages build.
          </p>
        </motion.div>

        <motion.form
          className={styles.form}
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          <div className={styles.row}>
            <div className={styles.formGroup}>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder=" "
                className={`${styles.input} ${errors.name ? styles.error : ''}`}
              />
              <label className={styles.label}>Name</label>
              {errors.name && <span className={styles.errorText}>{errors.name}</span>}
            </div>

            <div className={styles.formGroup}>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder=" "
                className={`${styles.input} ${errors.email ? styles.error : ''}`}
              />
              <label className={styles.label}>Email</label>
              {errors.email && <span className={styles.errorText}>{errors.email}</span>}
            </div>
          </div>

          <div className={styles.formGroup}>
            <input
              type="text"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              placeholder=" "
              className={styles.input}
            />
            <label className={styles.label}>Subject (Optional)</label>
          </div>

          <div className={styles.formGroup}>
            <textarea
              name="message"
              value={formData.message}
              onChange={handleChange}
              placeholder=" "
              rows={5}
              className={`${styles.input} ${styles.textarea} ${errors.message ? styles.error : ''}`}
            />
            <label className={styles.label}>Message</label>
            {errors.message && <span className={styles.errorText}>{errors.message}</span>}
          </div>

          <button
            type="submit"
            className={`btn btn-primary ${styles.submitBtn}`}
            disabled={status === 'loading'}
          >
            {status === 'loading' ? (
              <span className={styles.spinner} />
            ) : status === 'success' ? (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
              >
                ✓ Sent!
              </motion.span>
            ) : (
              'Send Message'
            )}
          </button>

          {status === 'error' && (
            <p className={styles.errorMessage}>Something went wrong. Please try again.</p>
          )}
        </motion.form>
      </div>
    </section>
  );
}
