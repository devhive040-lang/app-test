'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { demoProjects, type Project } from '@/lib/demo-data';
import styles from './Portfolio.module.css';

const categories = ['All', 'Web', 'Mobile', 'Design', 'Other'];

export default function Portfolio() {
  const [projects] = useState<Project[]>(demoProjects);
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const filteredProjects = activeCategory === 'All'
    ? projects
    : projects.filter((p) => p.category === activeCategory);

  return (
    <section id="portfolio" className={styles.portfolio}>
      <div className={styles.container}>
        <motion.div
          className={styles.header}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className={styles.title}>Selected Work</h2>
          <p className={styles.subtitle}>
            A curated collection of projects showcasing innovation and craftsmanship
          </p>
        </motion.div>

        <div className={styles.categories}>
          {categories.map((category) => (
            <button
              key={category}
              className={`${styles.categoryBtn} ${activeCategory === category ? styles.active : ''}`}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className={styles.grid}>
          {filteredProjects.map((project, index) => (
            <motion.div
              key={project.id}
              className={styles.card}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              whileHover={{ y: -8 }}
              onClick={() => setSelectedProject(project)}
            >
              <div className={styles.cardImage}>
                <img src={project.image_url} alt={project.title} />
                <div className={styles.cardOverlay}>
                  <span className={styles.viewProject}>View Project</span>
                </div>
              </div>
              <div className={styles.cardContent}>
                <span className={styles.cardCategory}>{project.category}</span>
                <h3 className={styles.cardTitle}>{project.title}</h3>
                <p className={styles.cardDescription}>{project.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Modal */}
      {selectedProject && (
        <motion.div
          className={styles.modal}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setSelectedProject(null)}
        >
          <motion.div
            className={styles.modalContent}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className={styles.modalClose}
              onClick={() => setSelectedProject(null)}
            >
              ×
            </button>
            <img
              src={selectedProject.image_url}
              alt={selectedProject.title}
              className={styles.modalImage}
            />
            <div className={styles.modalBody}>
              <span className={styles.modalCategory}>{selectedProject.category}</span>
              <h3 className={styles.modalTitle}>{selectedProject.title}</h3>
              <p className={styles.modalDescription}>{selectedProject.description}</p>
              <a href={selectedProject.link} className="btn btn-primary">
                Visit Project
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </section>
  );
}
