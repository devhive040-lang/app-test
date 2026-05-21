'use client';

import { useEffect, useState, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import styles from './Hero.module.css';

export default function Hero() {
  const [mounted, setMounted] = useState(false);
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start end', 'end start']
  });
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.8]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const title = "NOVA v2.1";
  const subtitle = "Next-Gen AI Coding Agent";
  const description = "Elite autonomous AI coding agent. Context Engineering, ReAct Pattern, Systems Thinking. Local via Ollama, 100% private, self-healing architecture.";

  const features = [
    "🧠 Context Engineering",
    "🔄 ReAct Pattern",
    "⚡ Multi-Agent Swarm",
    "🛡️ Self-Reflection Loops",
    "💻 Local Ollama",
    "🔒 100% Private"
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
        delayChildren: 0.3,
      },
    },
  };

  const letterVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: [0.25, 0.46, 0.45, 0.94],
      },
    },
  };

  const floatingShapeVariants = {
    animate: {
      y: [0, -20, 0],
      rotate: [0, 5, -5, 0],
      transition: {
        duration: 6,
        repeat: Infinity,
        ease: "easeInOut",
      },
    },
  };

  if (!mounted) return null;

  return (
    <section ref={heroRef} className={styles.hero}>
      <motion.div
        className={styles.background}
        style={{ opacity, scale }}
      >
        <motion.div
          className={`${styles.shape} ${styles.shape1}`}
          variants={floatingShapeVariants}
          animate="animate"
        />
        <motion.div
          className={`${styles.shape} ${styles.shape2}`}
          variants={floatingShapeVariants}
          animate="animate"
          style={{ animationDelay: '1s' }}
        />
        <motion.div
          className={`${styles.shape} ${styles.shape3}`}
          variants={floatingShapeVariants}
          animate="animate"
          style={{ animationDelay: '2s' }}
        />
        <motion.div
          className={`${styles.shape} ${styles.shape4}`}
          variants={floatingShapeVariants}
          animate="animate"
          style={{ animationDelay: '3s' }}
        />
        
        {/* Grid lines */}
        <div className={styles.gridLines} />
      </motion.div>

      <div className={styles.container}>
        <motion.div
          className={styles.content}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div
            className={styles.badge}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <span className={styles.badgeDot} />
            NOVA v2.1 - AI Coding Agent
          </motion.div>

          <div className={styles.titleWrapper}>
            <h1 className={styles.title}>
              {title.split('').map((char, i) => (
                <motion.span key={i} variants={letterVariants} className={styles.letter}>
                  {char === ' ' ? '\u00A0' : char}
                </motion.span>
              ))}
            </h1>
            <h1 className={styles.title}>
              {subtitle.split('').map((char, i) => (
                <motion.span key={i} variants={letterVariants} className={styles.letter}>
                  {char === ' ' ? '\u00A0' : char}
                </motion.span>
              ))}
            </h1>
          </div>

          <motion.p
            className={styles.description}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.6 }}
          >
            {description}
          </motion.p>

          <motion.div
            className={styles.features}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.4, duration: 0.6 }}
          >
            {features.map((feature, i) => (
              <span key={i} className={styles.featureTag}>{feature}</span>
            ))}
          </motion.div>

          <motion.div
            className={styles.cta}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.6, duration: 0.6 }}
          >
            <a href="#features" className="btn btn-primary">
              Explore Features
            </a>
            <a href="/contact" className="btn btn-secondary">
              Meet NOVA
            </a>
          </motion.div>
        </motion.div>
      </div>

      <motion.div
        className={styles.scrollIndicator}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 0.6 }}
      >
        <motion.div
          className={styles.scrollMouse}
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>
    </section>
  );
}
