import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Services } from './components/Services';
import { SampleWork } from './components/SampleWork';
import { TechnicalProof } from './components/TechnicalProof';
import { Process } from './components/Process';
import { Pilot } from './components/Pilot';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { AnimeIntro } from './components/AnimeIntro';
import { Story } from './components/Story';
import { MorphBackdrop } from './components/MorphBackdrop';
import { Marquee } from './components/Marquee';
import { useEffect } from 'react';

export default function App() {
  useEffect(() => {
    if (import.meta.env.MODE === 'test') return;
    let dispose: (() => void) | undefined;
    let dead = false;
    import('./motion/motion').then((m) => {
      if (!dead) dispose = m.initMotion();
    });
    return () => {
      dead = true;
      dispose?.();
    };
  }, []);
  return (
    <>
      <AnimeIntro />
      <MorphBackdrop />
      <div aria-hidden="true" className="grade" />
      <Header />
      <main id="main">
        <Hero />
        <Marquee />
        <Story />
        <Services />
        <Marquee reverse />
        <SampleWork />
        <Pilot />
        <TechnicalProof />
        <Process />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
