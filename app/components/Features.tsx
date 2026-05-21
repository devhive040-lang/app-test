'use client';

import { motion } from 'framer-motion';
import styles from './Features.module.css';

const features = [
  {
    icon: "🧠",
    title: "Context Engineering",
    description: "Strategic context curation and token budget management for optimal AI performance.",
    color: "#7000FF"
  },
  {
    icon: "🔄",
    title: "ReAct Pattern",
    description: "Think → Act → Observe → Reflect → Repeat for systematic problem-solving.",
    color: "#00F2FE"
  },
  {
    icon: "⚡",
    title: "Multi-Agent Swarm",
    description: "Delegate complex tasks to isolated Sub-Agents with clean context windows.",
    color: "#F355DA"
  },
  {
    icon: "🛡️",
    title: "Self-Reflection Loops",
    description: "Mental execution and edge case identification before code delivery.",
    color: "#10B981"
  },
  {
    icon: "💻",
    title: "Local Ollama",
    description: "100% private, offline AI assistance. Your code never leaves your machine.",
    color: "#00F2FE"
  },
  {
    icon: "⚙️",
    title: "Systems Thinking",
    description: "Holistic view considering architecture, dependencies, types, and deployment.",
    color: "#7000FF"
  },
  {
    icon: "🚀",
    title: "Production Quality",
    description: "Treating all outputs as production-grade artifacts with zero fluff.",
    color: "#F355DA"
  },
  {
    icon: "🔒",
    title: "Autonomous Action",
    description: "Proactive tool usage without waiting for suggestions. Self-directed efficiency.",
    color: "#10B981"
  }
];

export default function Features() {
  return (
    <section id="features" className={styles.features}>
      <div className={styles.container}>
        <motion.div
          className={styles.header}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className={styles.title}>NOVA Capabilities</h2>
          <p className={styles.subtitle}>
            Advanced AI agent features for elite autonomous coding assistance
          </p>
        </motion.div>

        <div className={styles.grid}>
          {features.map((feature, index) => (
            <motion.div
              key={index}
              className={styles.card}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              whileHover={{ y: -8 }}
              style={{ '--accent-color': feature.color } as React.CSSProperties}
            >
              <span className={styles.icon}>{feature.icon}</span>
              <h3 className={styles.cardTitle}>{feature.title}</h3>
              <p className={styles.cardDescription}>{feature.description}</p>
              <div className={styles.cardGlow} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
