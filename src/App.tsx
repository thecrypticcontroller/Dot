import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Services } from './components/Services';
import { SampleWork } from './components/SampleWork';
import { TechnicalProof } from './components/TechnicalProof';
import { Process } from './components/Process';
import { Pilot } from './components/Pilot';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';

export default function App() {
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <Services />
        <SampleWork />
        <TechnicalProof />
        <Process />
        <Pilot />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
