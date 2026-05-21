import Header from '../components/Header';
import ContactForm from '../components/ContactForm';
import Footer from '../components/Footer';

export const metadata = {
  title: 'Contact - NOVA Platform',
  description: 'Get in touch for early access to NOVA Platform',
};

export default function ContactPage() {
  return (
    <>
      <Header />
      <main>
        <ContactForm />
      </main>
      <Footer />
    </>
  );
}