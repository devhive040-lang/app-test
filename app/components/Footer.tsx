import Link from 'next/link';
import styles from './Footer.module.css';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.grid}>
          <div className={styles.brand}>
            <Link href="/" className={styles.logo}>
              <span className={styles.logoText}>NOVA</span>
              <span className={styles.logoAccent}>.</span>
            </Link>
            <p className={styles.tagline}>
              NOVA v2.1 - Elite AI Coding Agent. Context Engineering, ReAct Pattern, Systems Thinking.
            </p>
          </div>

          <div className={styles.links}>
            <h4 className={styles.linksTitle}>Platform</h4>
            <Link href="/" className={styles.link}>Home</Link>
            <Link href="/#identity" className={styles.link}>Identity</Link>
            <Link href="/#features" className={styles.link}>Capabilities</Link>
            <Link href="/#architecture" className={styles.link}>Architecture</Link>
            <Link href="/contact" className={styles.link}>Contact</Link>
          </div>

          <div className={styles.links}>
            <h4 className={styles.linksTitle}>Resources</h4>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className={styles.link}>
              GitHub
            </a>
            <a href="https://ollama.ai" target="_blank" rel="noopener noreferrer" className={styles.link}>
              Ollama
            </a>
            <a href="#" className={styles.link}>Documentation</a>
          </div>

          <div className={styles.links}>
            <h4 className={styles.linksTitle}>Connect</h4>
            <a href="mailto:hello@nova.dev" className={styles.link}>
              hello@nova.dev
            </a>
            <a href="https://telegram.org" target="_blank" rel="noopener noreferrer" className={styles.link}>
              Telegram Bot
            </a>
          </div>
        </div>

        <div className={styles.bottom}>
          <p className={styles.copyright}>
            © {currentYear} NOVA v2.1 - AI Coding Agent. All rights reserved.
          </p>
          <p className={styles.credits}>
            Context Engineering • ReAct Pattern • Systems Thinking • Local Ollama
          </p>
        </div>
      </div>
    </footer>
  );
}
