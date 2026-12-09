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

export default function App() {
  return (
    <>
      <AnimeIntro />
      <Header />
      <main id="main">
        <Hero />
        <Story />
        <Services />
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
