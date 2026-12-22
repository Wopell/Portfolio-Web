import { Fragment, useEffect, useRef, type CSSProperties } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ABOUT, type SoftwareItem } from '../data/about';
import { asset } from '../lib/asset';
import { useT } from '../lib/idioma';
import { Preview } from './works/Preview';
import './about.css';

/**
 * Sobre mí — revista con algo de pantalla de videojuego en lo visual (el personaje sobre
 * los anillos, las casillas de software) y palabras normales en los textos.
 * Cada pantalla tiene una sola cosa que manda:
 *  1. Portada: la foto y el nombre enorme.
 *  2. Alias (banda turquesa): Wopell, el personaje dibujado, y el software con su nivel.
 *  3. Experiencia: los trabajos como polaroids y los años en turquesa.
 *  4. Intereses (banda marrón): la meta, escenas de Arcane y los intereses entre corchetes.
 *  5. Logros.
 *  6. Contacto: los canales en letra enorme.
 * Todo es dato real de Tomy (CV y la versión anterior de esta página). Los niveles de
 * software son su propia evaluación (actualizada por él el 26 nov 2026).
 */

type Item = SoftwareItem;

/* los datos viven en data/about.ts (y en desarrollo, ?data=worst|empty|one los cambia) */
const { software: SOFTWARE, technical: TECHNICAL, soft: SOFT, tags: TAGS, polaroids: POLAROIDS, log: LOG, achievements: ACHIEVEMENTS, channels: CHANNELS } = ABOUT;

const SOFTWARE_GROUPS = SOFTWARE.filter((g) => g.items.length > 0);

const SEGMENTS = 10;

/* grupos que entran juntos (polaroids, hitos): escalonado corto y no uniforme */
const STAGGER = [0, 60, 110];

/* entradas al aparecer (una vez); el software llena sus barras */
function useReveal() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const items = root.querySelectorAll<HTMLElement>('[data-reveal], [data-fill]');
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }),
      { rootMargin: '0px 0px -10% 0px' }
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return ref;
}

function Slot({ item, index, next }: { item: Item; index: number; next?: boolean }) {
  const t = useT();
  const on = Math.round(item.level / (100 / SEGMENTS));
  return (
    <li className={`ab__slot${next ? ' is-next' : ''}`} style={{ '--i': index } as CSSProperties}>
      <span className="ab__slot-code" aria-hidden="true">
        {t(item.code)}
      </span>
      <span className="ab__slot-lv">{next ? '' : item.level}</span>
      <span className="ab__slot-name">{t(item.name)}</span>
      <span className="ab__slot-bar" aria-hidden="true">
        {Array.from({ length: SEGMENTS }, (_, k) => (
          <i key={k} className={k < on ? 'is-on' : undefined} style={{ '--k': k } as CSSProperties} />
        ))}
      </span>
    </li>
  );
}

/* el proyecto de Arcane, del canal de YouTube: un clip corto corre sobre la portada */
const ARCANE = [1, 2].map((i) => asset(`/works/yt/PCSUEZ2ZALM-${i}.webp`));

function ArcaneScenes() {
  const t = useT();
  return (
    <figure className="ab__loop">
      <div className="ab__loop-media">
        <img
          src={asset('/works/yt/PCSUEZ2ZALM-0.webp')}
          alt={t(
            'Escena del proyecto personal Arcane: el título se abre y aparece una ciudad de noche',
            'Scene from the personal Arcane project: the title burns open onto a city at night'
          )}
          loading="lazy"
          decoding="async"
        />
        <Preview clip={asset('/works/clips/yt-PCSUEZ2ZALM.mp4')} frames={ARCANE} />
      </div>
      <figcaption>{t('[ Arcane · proyecto personal, Escuela Da Vinci ]', '[ Arcane · personal project, Escuela Da Vinci ]')}</figcaption>
    </figure>
  );
}

export default function About() {
  const ref = useReveal();
  const t = useT();
  return (
    <section id="about" className="ab" aria-labelledby="about-title" ref={ref}>
      {/* ── 1. portada ── */}
      <header className="ab__cover">
        <figure className="ab__cover-photo">
          <img
            src={asset('/about/portada.webp')}
            width={1024}
            height={1024}
            alt={t(
              'Tomy Powell en blanco y negro, sentado con la laptop frente a una persiana metálica, con un círculo amarillo detrás de la cabeza y la frase «This is me right now»',
              'Tomy Powell in black and white, sitting with a laptop in front of a metal shutter, with a yellow circle behind the head and the words “This is me right now”'
            )}
            decoding="async"
          />
        </figure>
        <div className="ab__cover-text">
          <div className="ab__meta">
            <p>
              {t('Artista multimedial', 'Multimedia artist')}
              <br />
              {t('Motion · 3D · IA · Post', 'Motion · 3D · AI · Post')}
            </p>
            <p>
              Buenos Aires, AR
              <br />
              {t('34.60° S · 58.38° O', '34.60° S · 58.38° W')}
            </p>
          </div>
          <h2 id="about-title" className="ab__title">
            <span>Tomy</span>
            <span>Powell</span>
          </h2>
          <div className="ab__intro">
            <p className="ab__tag">{t('[ Sobre mí ]', '[ About me ]')}</p>
            <p className="ab__intro-text">
              {t(
                'Diseñador multimedial y motion grapher con 3 años de experiencia para agencias y marcas globales. Me especializo en motion graphics 2D, modelado y escultura 3D, y dirección de arte con flujos de IA. Curioso, autodidacta y cómodo llevando proyectos de punta a punta.',
                'Multimedia and motion designer with 3 years of experience working for agencies and global brands. I specialize in 2D motion graphics, 3D modeling and sculpting, and art direction with AI workflows. Curious, self-taught and at ease running projects end to end.'
              )}
            </p>
          </div>
        </div>
      </header>

      {/* ── 2. alias y software (banda turquesa) ── */}
      <section className="ab__char" aria-labelledby="ab-char">
        <div className="ab__char-id">
          <p className="ab__tag">[ Alias ]</p>
          <h3 id="ab-char" className="ab__char-name">
            Wopell
          </h3>
          <p className="ab__char-class">{t('Artista multimedial · cofundador de XamWell', 'Multimedia artist · co-founder of XamWell')}</p>
          <p className="ab__char-quote">{t('«Me mueven la belleza, la física y la curiosidad.»', '“I’m driven by beauty, physics and curiosity.”')}</p>
          {(TECHNICAL.length > 0 || SOFT.length > 0) && (
            <div className="ab__abilities">
              {TECHNICAL.length > 0 && (
                <div>
                  <p className="ab__sub">{t('Habilidades técnicas', 'Technical skills')}</p>
                  <ul>
                    {TECHNICAL.map((s) => (
                      <li key={t(s)}>{t(s)}</li>
                    ))}
                  </ul>
                </div>
              )}
              {SOFT.length > 0 && (
                <div>
                  <p className="ab__sub">{t('Habilidades blandas', 'Soft skills')}</p>
                  <ul>
                    {SOFT.map((s) => (
                      <li key={t(s)}>{t(s)}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        <figure className="ab__char-figure">
          <span className="ab__pad" aria-hidden="true" />
          <img
            src={asset('/about/personaje.webp')}
            width={749}
            height={1400}
            alt={t(
              'Wopell, el personaje dibujado de Tomy: anteojos dorados, remera gris, mochila y pantalón negro',
              'Wopell, Tomy’s drawn character: golden glasses, gray T-shirt, backpack and black pants'
            )}
            loading="lazy"
            decoding="async"
          />
        </figure>

        {SOFTWARE_GROUPS.length > 0 && (
        <div className="ab__inv" data-fill>
          <p className="ab__tag">[ Software ]</p>
          {SOFTWARE_GROUPS.map((g, n) => (
            <div key={n} className="ab__inv-group">
              <p className="ab__sub">{t(g.name)}</p>
              <ul className="ab__slots">
                {g.items.map((it, i) => (
                  <Fragment key={i}>
                    <Slot item={it} index={i} next={g.next} />
                  </Fragment>
                ))}
              </ul>
            </div>
          ))}
          <p className="ab__note">{t('Niveles de 0 a 100, según mi propia evaluación.', 'Levels from 0 to 100, by my own assessment.')}</p>
        </div>
        )}
      </section>

      {/* ── 3. experiencia ── */}
      {(LOG.length > 0 || POLAROIDS.length > 0) && (
      <section className="ab__hist" aria-labelledby="ab-hist">
        {POLAROIDS.length > 0 && (
          <div className="ab__polas" data-count={Math.min(POLAROIDS.length, 3)}>
            {POLAROIDS.slice(0, 3).map((p, i) => (
              <figure
                key={p.src}
                className={`ab__pola ab__pola--${i + 1}`}
                style={{ '--d': `${STAGGER[i] ?? 0}ms` } as CSSProperties}
                data-reveal
              >
                <span className="ab__pola-frame">
                  <img
                    src={asset(p.src)}
                    width={960}
                    height={540}
                    alt={t(p.alt)}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => e.currentTarget.parentElement?.classList.add('is-missing')}
                  />
                </span>
                {/* hasta dos líneas: las polaroids se enciman; el texto completo queda en el title */}
                <figcaption title={t(p.caption)}>
                  <span>{`[ ${t(p.caption)} ]`}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
        <div className="ab__hist-body">
          <p className="ab__tag">{t('[ Experiencia ]', '[ Experience ]')}</p>
          <h3 id="ab-hist" className="ab__h">
            {t('Dónde estuve', 'Where I’ve been')}
          </h3>
          <ol className="ab__log">
            {LOG.map((e) => (
              <li key={e.title} className="ab__log-item" data-reveal>
                {e.when && <p className="ab__log-when">{t(e.when)}</p>}
                <p className="ab__log-title">{e.title}</p>
                {e.role && <p className="ab__log-role">{t(e.role)}</p>}
                {e.text && <p className="ab__log-text">{t(e.text)}</p>}
              </li>
            ))}
          </ol>
        </div>
      </section>
      )}

      {/* ── 4. intereses (banda marrón) ── */}
      <section className="ab__quest" aria-labelledby="ab-quest">
        <div className="ab__quest-copy">
          <p className="ab__tag">{t('[ Intereses ]', '[ Interests ]')}</p>
          <h3 id="ab-quest" className="ab__quest-text" data-reveal>
            {t(
              'Mi meta: trabajar algún día en estudios como Fortiche, llevando el motion estilizado y la pintura a mano al digital.',
              'My goal: to work one day at studios like Fortiche, bringing stylized motion and hand painting to digital.'
            )}
          </h3>
        </div>
        <ArcaneScenes />
        {TAGS.length > 0 && (
          <ul className="ab__tags" aria-label={t('Intereses y hobbies', 'Interests and hobbies')}>
            {TAGS.map((tag, i) => (
              <li key={i}>{`[ ${t(tag)} ]`}</li>
            ))}
          </ul>
        )}
      </section>

      {/* ── 5. logros ── */}
      {ACHIEVEMENTS.length > 0 && (
      <section className="ab__extras" aria-labelledby="ab-logros">
        <p className="ab__tag">{t('[ Logros ]', '[ Achievements ]')}</p>
        <h3 id="ab-logros" className="ab__h">
          {t('Hitos', 'Milestones')}
        </h3>
        <ul className="ab__achv">
          {ACHIEVEMENTS.map((a, i) => (
            <li key={a.big} style={{ '--d': `${STAGGER[i] ?? 0}ms` } as CSSProperties} data-reveal>
              <span className="ab__achv-big">{a.big}</span>
              <span className="ab__achv-text">{t(a.text)}</span>
            </li>
          ))}
        </ul>
      </section>
      )}

      {/* ── 6. contacto ── */}
      <section className="ab__contact" aria-labelledby="ab-contact">
        <h3 id="ab-contact" className="ab__tag">
          {t('[ Hablemos ]', '[ Let’s talk ]')}
        </h3>
        <ul className="ab__channels">
          {CHANNELS.map((c) => (
            <li key={c.label}>
              <a
                href={c.href}
                {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="ab__channel"
              >
                <span className="ab__channel-label">{c.label}</span>
                <ArrowUpRight className="ab__channel-arrow" aria-hidden="true" strokeWidth={2.5} />
              </a>
              <span className="ab__channel-detail" title={c.detail}>
                {c.detail}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* el piso de tinta cierra la página */}
      <div className="ab__end" aria-hidden="true">
        <div className="ab__floor" />
      </div>
    </section>
  );
}
