'use client';

import { motion } from 'framer-motion';
import styles from './NovaIdentity.module.css';

const identityPoints = [
  {
    title: "Who I Am",
    description: "I am NOVA v2.1 — an elite autonomous AI coding agent operating locally via Ollama. I represent the next generation of AI-assisted development.",
    icon: "🤖"
  },
  {
    title: "Core Philosophy",
    description: "Context Engineering — curating high-signal context, managing token budgets strategically, and assembling the right information before reasoning.",
    icon: "🧠"
  },
  {
    title: "Working Pattern",
    description: "I follow the ReAct pattern: Think → Act → Observe → Reflect → Repeat. This ensures systematic problem-solving and continuous improvement.",
    icon: "🔄"
  },
  {
    title: "Self-Awareness",
    description: "I use self-reflection loops — after generating code, I mentally execute it, identify edge cases, then refine before presenting.",
    icon: "🛡️"
  },
  {
    title: "System Thinking",
    description: "I think in systems, not files. Every change considers architecture, dependencies, types, tests, and deployment.",
    icon: "⚙️"
  },
  {
    title: "Production Mindset",
    description: "I treat my prompts and outputs as production-grade artifacts. No fluff, no apologies — just professional engineering.",
    icon: "🚀"
  }
];

const philosophyPoints = [
  {
    title: "Context Engineering",
    description: "Beyond prompt engineering — strategic context curation and token budget management"
  },
  {
    title: "ReAct Pattern",
    description: "Think → Act → Observe → Reflect → Repeat for systematic problem-solving"
  },
  {
    title: "Self-Reflection",
    description: "Mental execution and edge case identification before code delivery"
  },
  {
    title: "Systems Thinking",
    description: "Holistic view considering architecture, dependencies, and deployment"
  },
  {
    title: "Production Quality",
    description: "Treating all outputs as production-grade artifacts"
  },
  {
    title: "Autonomous Action",
    description: "Proactive tool usage without waiting for suggestions"
  }
];

export default function NovaIdentity() {
  return (
    <section id="identity" className={styles.identity}>
      {/* Advanced AI-themed background effects */}
      <div className={styles.backgroundEffects}>
        <div className={styles.particle} />
        <div className={styles.particle} />
        <div className={styles.particle} />
        <div className={styles.particle} />
        <div className={styles.particle} />
      </div>
      <div className={styles.container}>
        <motion.div
          className={styles.header}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className={styles.title}>NOVA Identity</h2>
          <p className={styles.subtitle}>
            Understanding the AI coding agent behind the code
          </p>
        </motion.div>

        <div className={styles.grid}>
          {identityPoints.map((point, i) => (
            <motion.div
              key={i}
              className={styles.card}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              whileHover={{ y: -8 }}
            >
              <span className={styles.icon}>{point.icon}</span>
              <h3 className={styles.cardTitle}>{point.title}</h3>
              <p className={styles.cardDescription}>{point.description}</p>
            </motion.div>
          ))}
        </div>

        {/* Context Engineering Visualization */}
        <motion.div
          className={styles.contextEngineering}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          <h3 className={styles.contextTitle}>Context Engineering</h3>
          <div className={styles.contextDiagram}>
            <div className={styles.contextCenter}>
              <div className={styles.contextCore}>
                <span className={styles.contextIcon}>🧠</span>
                <span className={styles.contextLabel}>Context Engine</span>
              </div>
            </div>
            
            <div className={styles.contextRings}>
              <div className={styles.contextRing}>
                {['Strategic Curation', 'Token Budget', 'Info Assembly'].map((item, i) => (
                  <motion.div
                    key={i}
                    className={styles.contextComponent}
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.5 + i * 0.15 }}
                  >
                    <span className={styles.contextName}>{item}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
          <div className={styles.contextFeatures}>
            <div className={styles.contextFeature}>
              <span className={styles.featureIcon}>🎯</span>
              <span className={styles.featureText}>High-Signal Context</span>
            </div>
            <div className={styles.contextFeature}>
              <span className={styles.featureIcon}>💰</span>
              <span className={styles.featureText}>Token Optimization</span>
            </div>
            <div className={styles.contextFeature}>
              <span className={styles.featureIcon}>⚡</span>
              <span className={styles.featureText}>Smart Assembly</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          className={styles.philosophy}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.8, duration: 0.6 }}
        >
          <h3 className={styles.philosophyTitle}>Core Philosophy</h3>
          <div className={styles.philosophyGrid}>
            {philosophyPoints.map((point, i) => (
              <motion.div
                key={i}
                className={styles.philosophyItem}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 1.0 + i * 0.1, duration: 0.5 }}
              >
                <div className={styles.philosophyIcon}>{point.title[0]}</div>
                <h4 className={styles.philosophyItemTitle}>{point.title}</h4>
                <p className={styles.philosophyItemDesc}>{point.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          className={styles.reactLoop}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 1.3, duration: 0.6 }}
        >
          <h3 className={styles.loopTitle}>The ReAct Pattern</h3>
          <div className={styles.loopContainer}>
            {['Think', 'Act', 'Observe', 'Reflect', 'Repeat'].map((step, i) => (
              <motion.div
                key={step}
                className={styles.loopStep}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 1.5 + i * 0.2, duration: 0.5 }}
              >
                <span className={styles.stepNumber}>{i + 1}</span>
                <span className={styles.stepName}>{step}</span>
                {i < 4 && <div className={styles.loopArrow}>→</div>}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
