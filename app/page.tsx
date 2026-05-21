import Header from './components/Header';
import Hero from './components/Hero';
import NovaIdentity from './components/NovaIdentity';
import Features from './components/Features';
import Architecture from './components/Architecture';
import ContactForm from './components/ContactForm';
import Footer from './components/Footer';
import WebsiteAssistant from './components/WebsiteAssistant';

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <NovaIdentity />
        <Features />
        <Architecture />
        <ContactForm />
      </main>
      <Footer />
      <WebsiteAssistant />
    </>
  );
}