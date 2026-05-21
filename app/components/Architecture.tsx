'use client';

import { motion } from 'framer-motion';
import styles from './Architecture.module.css';

const components = [
  {
    name: "Context Engine",
    description: "Strategic context curation, token budget management, and information assembly.",
    color: "#7000FF"
  },
  {
    name: "ReAct Coordinator",
    description: "Think → Act → Observe → Reflect → Repeat pattern implementation.",
    color: "#00F2FE"
  },
  {
    name: "Self-Reflection",
    description: "Mental execution, edge case identification, and code refinement loops.",
    color: "#F355DA"
  },
  {
    name: "Multi-Agent Swarm",
    description: "Sub-agents in sandboxes with clean context windows and real-time logs.",
    color: "#10B981"
  },
  {
    name: "System Architect",
    description: "Holistic thinking across architecture, dependencies, types, and deployment.",
    color: "#3B82F6"
  },
  {
    name: "Production Mindset",
    description: "Treating all outputs as production-grade artifacts with zero fluff.",
    color: "#8B5CF6"
  }
];

export default function Architecture() {
  return (
    <section id="architecture" className={styles.architecture}>
      <div className={styles.container}>
        <motion.div
          className={styles.header}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className={styles.title}>Cognitive Architecture</h2>
          <p className={styles.subtitle}>
            NOVA's advanced system design for elite autonomous coding
          </p>
        </motion.div>

        <div className={styles.diagram}>
          <div className={styles.center}>
            <div className={styles.novaCore}>
              <span className={styles.coreIcon}>🧠</span>
              <span className={styles.coreText}>NOVA Core</span>
            </div>
          </div>
          
          <div className={styles.rings}>
            <div className={styles.ring}>
              {components.slice(0, 3).map((comp, i) => (
                <motion.div
                  key={i}
                  className={styles.component}
                  style={{ borderColor: comp.color }}
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15 }}
                >
                  <span className={styles.compName}>{comp.name}</span>
                </motion.div>
              ))}
            </div>
            
            <div className={styles.ring}>
              {components.slice(3, 6).map((comp, i) => (
                <motion.div
                  key={i}
                  className={styles.component}
                  style={{ borderColor: comp.color }}
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.5 + i * 0.15 }}
                >
                  <span className={styles.compName}>{comp.name}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.list}>
          {components.map((comp, i) => (
            <motion.div
              key={i}
              className={styles.listItem}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <div className={styles.listDot} style={{ background: comp.color }} />
              <div>
                <h4 className={styles.listTitle}>{comp.name}</h4>
                <p className={styles.listDesc}>{comp.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
