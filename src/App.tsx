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
import { World } from './components/World';
import { Marquee } from './components/Marquee';
import { Faq } from './components/Faq';
import { Flythrough } from './components/Flythrough';
import { Sparks } from './components/Sparks';
import { ChapterNav } from './components/ChapterNav';
import { SoundToggle } from './components/SoundToggle';
import { EpisodeTitleCard } from './components/EpisodeTitleCard';
import { MobileCta } from './components/MobileCta';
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
      <World />
      <div aria-hidden="true" className="cursor"><i /></div>
      <div aria-hidden="true" className="grade" />
      <Sparks />
      <Header />
      <ChapterNav />
      <SoundToggle />
      <EpisodeTitleCard />
      <MobileCta />
      <main id="main">
        <Hero />
        <Flythrough />
        <Marquee />
        <Story />
        <Services />
        <Marquee reverse />
        <SampleWork />
        <TechnicalProof />
        <Pilot />
        <Process />
        <Faq />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
