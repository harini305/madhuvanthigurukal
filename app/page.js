import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Gurukul from '@/components/Gurukul';
import Classes from '@/components/Classes';
import Riyaz from '@/components/Riyaz';
import Stage from '@/components/Stage';
import Voices from '@/components/Voices';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import WhatsAppFloat from '@/components/WhatsAppFloat';
import MotionRoot from '@/components/MotionRoot';

export default function Home() {
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <Gurukul />
        <Classes />
        <Riyaz />
        <Stage />
        <Voices />
        <Contact />
      </main>
      <Footer />
      <WhatsAppFloat />
      <MotionRoot />
    </>
  );
}
