import { Fragment, useEffect, type MouseEvent, type ReactNode } from 'react';
import { ArrowUpRight, Download, Github, Linkedin, Mail } from 'lucide-react';
import { asset } from '../../lib/asset';
import { EXPERIENCE, FACTS, PROFILE, PROJECTS, STACK, STACK_HIGHLIGHT, type DevProject } from '../../data/dev';
import './dev.css';

/**
 * DevHome — the landing a recruiter sees first: who, what stack, proof (live projects),
 * experience, contact. One short page, English only. The motion/3D portfolio lives
 * behind a single footer link (/motion).
 */

const PAPER = '#f2efe6';
const NAV = [
  { id: 'projects', label: 'Projects' },
  { id: 'stack', label: 'Stack' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
];

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f6f6b]';

function scrollToSection(e: MouseEvent<HTMLAnchorElement>, id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  e.preventDefault();
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  history.replaceState(null, '', `#${id}`);
}

function ExternalLink({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`${className} ${focusRing}`}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function SectionHeading({ index, title, note }: { index: string; title: string; note?: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 mb-8 sm:mb-10">
      <h2 className="dev-serif text-[2.25rem] sm:text-[2.75rem] leading-none tracking-[-0.01em]">
        <span className="dev-mono text-[0.8125rem] align-top mr-3 text-[#2f6f6b]">{index}</span>
        {title}
      </h2>
      {note && <p className="dev-mono text-[0.8125rem] text-[#191510]/60">{note}</p>}
    </div>
  );
}

function ProjectCard({ p }: { p: DevProject }) {
  return (
    <article className="group flex flex-col">
      <ExternalLink
        href={p.live}
        className="block overflow-hidden rounded-xl border border-[#191510]/12 bg-[#191510] aspect-[16/10]"
      >
        <img
          src={asset(p.image)}
          alt={`${p.name} — home page screenshot`}
          width={960}
          height={600}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:group-hover:scale-[1.03]"
        />
      </ExternalLink>
      <p className="dev-mono mt-5 text-[0.75rem] uppercase tracking-[0.06em] text-[#191510]/60">{p.kind}</p>
      <h3 className="mt-1.5 text-[1.375rem] font-semibold tracking-[-0.01em]">{p.name}</h3>
      <p className="mt-2 text-[0.9375rem] leading-relaxed text-[#191510]/75">{p.summary}</p>
      <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={`${p.name} tech stack`}>
        {p.stack.map((s) => (
          <li key={s} className="dev-mono rounded-full border border-[#191510]/15 px-2.5 py-1 text-[0.75rem] leading-none">
            {s}
          </li>
        ))}
      </ul>
      <div className="mt-5 flex items-center gap-5 pt-1 text-[0.9375rem] font-semibold">
        <ExternalLink href={p.live} className="dev-link inline-flex items-center gap-1 text-[#2f6f6b]">
          Live site <ArrowUpRight size={16} aria-hidden="true" />
        </ExternalLink>
        {p.code && (
          <ExternalLink href={p.code} className="dev-link inline-flex items-center gap-1">
            Code <ArrowUpRight size={16} aria-hidden="true" />
          </ExternalLink>
        )}
      </div>
    </article>
  );
}

/* Decorative: a few lines of JSX that say the same as the hero, for people who skim. */
function CodeCard() {
  const k = 'text-[#e3a368]'; // keywords
  const c = 'text-[#8fd1bd]'; // components / props
  const s = 'text-[#e8d9a8]'; // strings
  const m = 'text-[#f2efe6]/40'; // comments & punctuation
  return (
    <div
      aria-hidden="true"
      className="dev-rise hidden overflow-hidden rounded-2xl border border-[#191510] bg-[#191510] shadow-[0_24px_60px_-28px_rgba(25,21,16,0.55)] lg:block"
      style={{ animationDelay: '220ms' }}
    >
      <div className="flex items-center gap-2 border-b border-[#f2efe6]/10 px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-[#f2efe6]/20" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#f2efe6]/20" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#f2efe6]/20" />
        <span className="dev-mono ml-2 text-[0.75rem] text-[#f2efe6]/50">Tomy.tsx</span>
      </div>
      <pre className="dev-mono overflow-x-auto px-5 py-5 text-[0.8125rem] leading-[1.75] text-[#f2efe6]/90">
        <code>
          <span className={m}>{'// about me, as a component'}</span>
          {'\n'}
          <span className={k}>export const</span> Tomy <span className={m}>=</span> () <span className={m}>=&gt;</span> ({'\n'}
          {'  '}<span className={m}>&lt;</span><span className={c}>Developer</span>{'\n'}
          {'    '}<span className={c}>role</span><span className={m}>=</span><span className={s}>"Frontend Developer"</span>{'\n'}
          {'    '}<span className={c}>frontend</span><span className={m}>={'{['}</span><span className={s}>'React'</span><span className={m}>, </span><span className={s}>'Next.js'</span><span className={m}>{']}'}</span>{'\n'}
          {'    '}<span className={c}>backend</span><span className={m}>={'{['}</span><span className={s}>'Node.js'</span><span className={m}>, </span><span className={s}>'Express'</span><span className={m}>{']}'}</span>{'\n'}
          {'    '}<span className={c}>deploysTo</span><span className={m}>=</span><span className={s}>"Vercel"</span>{'\n'}
          {'    '}<span className={c}>openToRemote</span>{'\n'}
          {'  '}<span className={m}>/&gt;</span>{'\n'}
          );
        </code>
      </pre>
    </div>
  );
}

export default function DevHome() {
  useEffect(() => {
    const prevTitle = document.title;
    const html = document.documentElement;
    const prevHtmlBg = html.style.backgroundColor;
    const prevBodyBg = document.body.style.backgroundColor;
    document.title = 'Tomy Powell — Frontend Developer';
    html.style.backgroundColor = PAPER;
    document.body.style.backgroundColor = PAPER;
    return () => {
      document.title = prevTitle;
      html.style.backgroundColor = prevHtmlBg;
      document.body.style.backgroundColor = prevBodyBg;
    };
  }, []);

  const cvHref = asset(PROFILE.cv);

  return (
    <div className="dev min-h-screen bg-[#f2efe6] text-[#191510] selection:bg-[#2f6f6b] selection:text-white">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-[#191510] focus:px-4 focus:py-2 focus:text-[#f2efe6]"
      >
        Skip to content
      </a>

      {/* ── Header ─────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b border-[#191510]/10 bg-[#f2efe6]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between gap-6 px-5 sm:px-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`flex items-baseline gap-2.5 rounded ${focusRing}`}
          >
            <span className="font-semibold tracking-[-0.01em]">Tomy Powell</span>
            <span className="dev-mono hidden text-[0.75rem] text-[#191510]/60 sm:inline">Frontend Developer</span>
          </a>
          <nav aria-label="Sections" className="hidden md:block">
            <ul className="flex items-center gap-7 text-[0.9375rem] text-[#191510]/75">
              {NAV.map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`} onClick={(e) => scrollToSection(e, n.id)} className={`dev-link rounded hover:text-[#191510] ${focusRing}`}>
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <a
            href={cvHref}
            download="Tomy_Powell_CV.pdf"
            className={`dev-press inline-flex min-h-10 items-center gap-2 rounded-full bg-[#191510] px-4 text-[0.875rem] font-semibold text-[#f2efe6] transition-colors duration-200 hover:bg-[#2f6f6b] ${focusRing}`}
          >
            <Download size={15} aria-hidden="true" /> CV
          </a>
        </div>
      </header>

      <main id="main">
        {/* ── Hero ─────────────────────────────────────────── */}
        <section id="top" className="mx-auto max-w-[1120px] px-5 pb-16 pt-14 sm:px-8 sm:pb-20 sm:pt-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div>
          <p className="dev-rise dev-mono inline-flex items-center gap-2 rounded-full border border-[#191510]/15 bg-white/40 px-3 py-1.5 text-[0.75rem]">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="dev-ping absolute inline-flex h-full w-full rounded-full bg-[#3a9b6f] opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#2f8a5f]" />
            </span>
            Open to React / Next.js roles · remote
          </p>

          <p className="dev-rise mt-8 text-[1.0625rem] font-medium text-[#191510]/70" style={{ animationDelay: '60ms' }}>
            Hi, I’m Tomy Powell —
          </p>
          <h1
            className="dev-rise dev-serif mt-2 max-w-[16ch] text-[clamp(2.75rem,6.4vw,5.25rem)] leading-[0.95] tracking-[-0.015em]"
            style={{ animationDelay: '120ms' }}
          >
            <em className="text-[#2f6f6b]">Frontend</em> developer building web apps end to end.
          </h1>
          <p
            className="dev-rise mt-6 max-w-[62ch] text-[1.0625rem] leading-relaxed text-[#191510]/75 sm:text-[1.125rem]"
            style={{ animationDelay: '180ms' }}
          >
            I build React and Next.js apps in TypeScript, write backends with Node.js and Express, and ship them on Vercel.
            I’m at home with npm, Git, Mercurial and Docker. Five of my apps are live below, most with their code on
            GitHub.
          </p>

          <div className="dev-rise mt-9 flex flex-wrap items-center gap-3" style={{ animationDelay: '240ms' }}>
            <a
              href="#projects"
              onClick={(e) => scrollToSection(e, 'projects')}
              className={`dev-press inline-flex min-h-12 items-center rounded-full bg-[#191510] px-6 text-[0.9375rem] font-semibold text-[#f2efe6] transition-colors duration-200 hover:bg-[#2f6f6b] ${focusRing}`}
            >
              See projects
            </a>
            <a
              href={cvHref}
              download="Tomy_Powell_CV.pdf"
              className={`dev-press inline-flex min-h-12 items-center gap-2 rounded-full border border-[#191510]/25 px-6 text-[0.9375rem] font-semibold transition-colors duration-200 hover:border-[#191510] hover:bg-white/50 ${focusRing}`}
            >
              <Download size={16} aria-hidden="true" /> Download CV
            </a>
            <div className="flex items-center gap-1 sm:ml-2">
              <ExternalLink href={PROFILE.github} className="dev-icon">
                <Github size={20} aria-hidden="true" />
                <span className="sr-only">GitHub</span>
              </ExternalLink>
              <ExternalLink href={PROFILE.linkedin} className="dev-icon">
                <Linkedin size={20} aria-hidden="true" />
                <span className="sr-only">LinkedIn</span>
              </ExternalLink>
              <a href={`mailto:${PROFILE.email}`} className={`dev-icon ${focusRing}`}>
                <Mail size={20} aria-hidden="true" />
                <span className="sr-only">Email</span>
              </a>
            </div>
          </div>
          </div>

          <CodeCard />
          </div>

          <dl
            className="dev-rise mt-14 grid grid-cols-1 gap-x-8 border-t border-[#191510]/12 sm:grid-cols-2 lg:grid-cols-4"
            style={{ animationDelay: '300ms' }}
          >
            {FACTS.map((f) => (
              <div key={f.label} className="border-b border-[#191510]/12 py-4 lg:border-b-0">
                <dt className="dev-mono text-[0.75rem] uppercase tracking-[0.06em] text-[#191510]/55">{f.label}</dt>
                <dd className="mt-1.5 text-[0.9375rem] font-medium">{f.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* ── Projects ─────────────────────────────────────── */}
        <section id="projects" className="scroll-mt-16 border-t border-[#191510]/12">
          <div className="mx-auto max-w-[1120px] px-5 py-16 sm:px-8 sm:py-20">
            <SectionHeading index="01" title="Selected projects" note="All live on Vercel" />
            <div className="grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
              {PROJECTS.map((p) => (
                <Fragment key={p.name}>
                  <ProjectCard p={p} />
                </Fragment>
              ))}
            </div>
          </div>
        </section>

        {/* ── Stack ────────────────────────────────────────── */}
        <section id="stack" className="scroll-mt-16 border-t border-[#191510]/12">
          <div className="mx-auto max-w-[1120px] px-5 py-16 sm:px-8 sm:py-20">
            <SectionHeading index="02" title="Stack" />
            <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
              {STACK.map((g) => (
                <div key={g.group}>
                  <h3 className="dev-mono text-[0.75rem] uppercase tracking-[0.06em] text-[#191510]/55">{g.group}</h3>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {g.items.map((s) => (
                      <li
                        key={s}
                        className={`rounded-lg border px-3 py-1.5 text-[0.9375rem] font-medium ${
                          STACK_HIGHLIGHT.includes(s)
                            ? 'border-[#191510] bg-[#191510] text-[#f2efe6]'
                            : 'border-[#191510]/15 bg-white/45'
                        }`}
                      >
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Experience ───────────────────────────────────── */}
        <section id="experience" className="scroll-mt-16 border-t border-[#191510]/12">
          <div className="mx-auto max-w-[1120px] px-5 py-16 sm:px-8 sm:py-20">
            <SectionHeading index="03" title="Experience" />
            <ol className="border-t border-[#191510]/12">
              {EXPERIENCE.map((j) => (
                <li
                  key={j.role + j.org}
                  className="grid grid-cols-1 gap-1 border-b border-[#191510]/12 py-5 sm:grid-cols-[150px_minmax(0,1fr)] sm:gap-8"
                >
                  <p className="dev-mono pt-0.5 text-[0.8125rem] text-[#191510]/60">{j.when}</p>
                  <div>
                    <h3 className="text-[1.0625rem] font-semibold">
                      {j.role} <span className="font-normal text-[#191510]/60">· {j.org}</span>
                    </h3>
                    <p className="mt-1 max-w-[70ch] text-[0.9375rem] leading-relaxed text-[#191510]/75">{j.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── Contact ──────────────────────────────────────── */}
        <section id="contact" className="scroll-mt-16 bg-[#191510] text-[#f2efe6]">
          <div className="mx-auto max-w-[1120px] px-5 py-16 sm:px-8 sm:py-24">
            <p className="dev-mono text-[0.75rem] uppercase tracking-[0.06em] text-[#f2efe6]/55">04 · Contact</p>
            <h2 className="dev-serif mt-4 text-[clamp(2.5rem,6vw,4.5rem)] leading-[0.95]">Let’s talk.</h2>
            <p className="mt-4 max-w-[52ch] text-[1.0625rem] leading-relaxed text-[#f2efe6]/75">
              Looking for a frontend developer role (React / Next.js), remote or in Buenos Aires.
            </p>
            <a
              href={`mailto:${PROFILE.email}`}
              className="dev-link dev-link--light mt-8 inline-block break-all text-[clamp(1.25rem,3.2vw,2rem)] font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f2efe6]"
            >
              {PROFILE.email}
            </a>
            <div className="mt-8 flex flex-wrap gap-3">
              {[
                { href: PROFILE.linkedin, label: 'LinkedIn', icon: <Linkedin size={16} aria-hidden="true" /> },
                { href: PROFILE.github, label: 'GitHub', icon: <Github size={16} aria-hidden="true" /> },
              ].map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="dev-press inline-flex min-h-11 items-center gap-2 rounded-full border border-[#f2efe6]/25 px-5 text-[0.9375rem] font-semibold transition-colors duration-200 hover:border-[#f2efe6] hover:bg-[#f2efe6]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2efe6]"
                >
                  {l.icon} {l.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ))}
              <a
                href={cvHref}
                download="Tomy_Powell_CV.pdf"
                className="dev-press inline-flex min-h-11 items-center gap-2 rounded-full bg-[#f2efe6] px-5 text-[0.9375rem] font-semibold text-[#191510] transition-colors duration-200 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2efe6]"
              >
                <Download size={16} aria-hidden="true" /> Download CV
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* ── Footer ── (the motion / 3D site is listed in Projects like any other web) */}
      <footer className="bg-[#191510] text-[#f2efe6]/55">
        <div className="mx-auto flex max-w-[1120px] flex-col gap-2 border-t border-[#f2efe6]/10 px-5 py-6 text-[0.8125rem] sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>© 2026 Tomy Powell · Built with React, TypeScript, Vite and Tailwind CSS · Deployed on Vercel.</p>
        </div>
      </footer>
    </div>
  );
}
