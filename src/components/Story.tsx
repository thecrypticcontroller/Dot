import { useEffect, useRef, useState } from 'react';
import { mailto, pilotEmail } from '../config';
import { MailIcon } from './Icons';
import { eyebrow } from '../episodes';
import { exampleFact } from '../data/proof';

interface Scene {
  pose: string;
  kicker: string;
  line: string;
  fx: 'tabs' | 'none' | 'palm' | 'cards' | 'price';
}

const scenes: Scene[] = [
  { pose: 'head1', kicker: 'The problem', line: "Your agency's pipeline is full of names. Not reasons to call.", fx: 'none' },
  { pose: 'cross', kicker: 'The cost', line: 'One good outreach email can mean an hour in results statements, job posts and the news.', fx: 'tabs' },
  { pose: 'full', kicker: 'The fix', line: 'So we do the digging for you.', fx: 'palm' },
  { pose: 'present', kicker: 'What you get', line: 'Each brief gives the likely buyer role, the reason to call now, and a dated source link for every fact.', fx: 'cards' },
  { pose: 'head3', kicker: 'Start small', line: 'Start with a pilot. Five accounts. Three hundred pounds.', fx: 'price' },
];

const tabs = ['company-site.com/news', 'LinkedIn jobs', 'Annual report.pdf', 'Press release', 'Funding round?', 'Who runs marketing?'];
const cards = [
  { k: 'Company', v: exampleFact.company },
  { k: 'Fact', v: exampleFact.fact },
  { k: 'Source', v: exampleFact.published ? `${exampleFact.source}, ${exampleFact.published}` : exampleFact.source },
];

function FX({ fx }: { fx: Scene['fx'] }) {
  if (fx === 'tabs')
    return (
      <div className="st-tabs" aria-hidden="true">
        {tabs.map((t, i) => (
          <span key={t} style={{ animationDelay: `${i * 90}ms`, top: `${8 + i * 13}%`, left: `${(i % 2) * 14 + 2}%` }}>{t}</span>
        ))}
      </div>
    );
  if (fx === 'cards')
    return (
      <div className="st-cards" aria-hidden="true">
        {cards.map((c, i) => (
          <div key={c.k} style={{ animationDelay: `${150 + i * 140}ms` }}>
            <b>{c.k}</b>
            <span>{c.v}</span>
          </div>
        ))}
        <small>Real line from our public sample. Not client work.</small>
      </div>
    );
  if (fx === 'price')
    return (
      <div className="st-price" aria-hidden="true">
        <b>£300</b>
        <span>5 accounts · pilot</span>
      </div>
    );
  if (fx === 'palm') return <div className="st-burst" aria-hidden="true" />;
  return null;
}

/** The explainer video, as a scroll story: one scene per screen, subtitles like the video. */
export function Story() {
  const wrap = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);
  const [p, setP] = useState(0);
  const [still, setStill] = useState(true);
  const [video, setVideo] = useState(false);
  const B = import.meta.env.BASE_URL;

  useEffect(() => {
    const rm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? true;
    if (rm || import.meta.env.MODE === 'test') return;
    setStill(false);
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = wrap.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const span = Math.max(1, r.height - window.innerHeight);
      const prog = Math.min(1, Math.max(0, -r.top / span));
      setP(prog);
      setIdx(Math.min(scenes.length - 1, Math.floor(prog * scenes.length * 0.999)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!video) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setVideo(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [video]);

  const header = (
    <div className="container-x flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="eyebrow">{eyebrow('story', 'From signals to insights')}</p>
        <h2 id="story-heading" data-split className="mt-3 text-[1.75rem] leading-tight sm:text-4xl">What we do, in five scenes.</h2>
      </div>
      <button type="button" className="btn-ghost shrink-0" onClick={() => setVideo(true)}>
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
        Watch the 30-second video
      </button>
    </div>
  );

  return (
    <section id="story" aria-labelledby="story-heading" className="border-t border-white/[0.04] pt-16 sm:pt-24">
      {header}
      {still ? (
        <ol className="container-x mt-10 grid gap-5 pb-16 sm:grid-cols-2 lg:grid-cols-5 sm:pb-24">
          {scenes.map((s, i) => (
            <li key={s.pose} className="card flex flex-col overflow-hidden">
              <img src={`${B}story/${s.pose}.webp`} alt="" className="h-48 w-full object-contain object-bottom" loading="lazy" />
              <div className="p-5">
                <p className="label-sm">{String(i + 1).padStart(2, '0')} · {s.kicker}</p>
                <p className="mt-2 text-sm text-slate-300">{s.line}</p>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <div ref={wrap} data-story-track className="relative mt-6" style={{ height: `${scenes.length * 90}svh` }}>
          <div className="st-stage sticky top-16 h-[calc(100svh-4rem)] overflow-hidden">
            <div className="st-lines" key={`l${idx}`} aria-hidden="true" />
            {scenes.map((s, i) => (
              <div key={s.pose} className={`st-scene ${i === idx ? 'is-on' : ''}`} aria-hidden={i !== idx}>
                <img src={`${B}story/${s.pose}.webp`} alt="" className={`st-pose st-${s.pose}`} />
                {i === idx && <FX fx={s.fx} />}
              </div>
            ))}
            <div className="st-flash" key={`f${idx}`} aria-hidden="true" />
            <div className="lb lb-top" aria-hidden="true" />
            <div className="lb lb-bot" aria-hidden="true" />
            <p className="st-chapter" aria-hidden="true" key={`c${idx}`}>
              <span>Scene {String(idx + 1).padStart(2, '0')}</span> {scenes[idx].kicker}
            </p>
            <p className="st-hint" aria-hidden="true">Scroll ▸ next</p>
            <div className="st-sub" aria-live="polite">
              <p className="st-name">Controller</p>
              <p className="st-kicker">
                <span>{String(idx + 1).padStart(2, '0')}/{String(scenes.length).padStart(2, '0')}</span> {scenes[idx].kicker}
              </p>
              <p className="st-line" key={`t${idx}`} style={{ ['--n' as string]: scenes[idx].line.length }}>{scenes[idx].line}</p>
              <span className="st-next" aria-hidden="true">▼</span>
              {idx === scenes.length - 1 && (
                <a href={mailto(pilotEmail.subject, pilotEmail.body)} className="btn-primary mt-4">
                  <MailIcon /> Request a Research Pilot
                </a>
              )}
              <div className="st-bar" aria-hidden="true"><i style={{ width: `${p * 100}%` }} /></div>
            </div>
          </div>
        </div>
      )}
      {video && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" role="dialog" aria-modal="true" aria-label="Explainer video" onClick={() => setVideo(false)}>
          <div className="relative w-full max-w-[380px]" onClick={(e) => e.stopPropagation()}>
            <video src={`${B}story/explainer.mp4`} poster={`${B}story/explainer-poster.webp`} controls autoPlay playsInline className="w-full rounded-2xl border border-white/10" />
            <button type="button" className="btn-ghost absolute -top-14 right-0" onClick={() => setVideo(false)} autoFocus>Close</button>
          </div>
        </div>
      )}
    </section>
  );
}
