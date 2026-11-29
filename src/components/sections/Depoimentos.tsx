'use client';

import { useLang } from '@/i18n/LanguageContext';
import { GoogleMark } from '@/components/brand-marks';
import { GOOGLE_PROFILE_URL, GOOGLE_REVIEW_URL } from '@/data/site';
import { AVALIACOES_GOOGLE } from '@/data/avaliacoes';

const L = {
  pt: {
    stars: '5 estrelas',
    eyebrow: 'o que dizem de nós',
    seeReviews: 'Ver avaliações no Google',
    leaveReview: 'Deixa a tua avaliação',
    headingLine1: 'Quem já recebeu,',
    headingPre: 'voltou a ',
    headingWord: 'pedir',
    role: 'Avaliação no Google',
  },
  en: {
    stars: '5 stars',
    eyebrow: 'what people say',
    seeReviews: 'See our Google reviews',
    leaveReview: 'Leave your review',
    headingLine1: 'Those who ordered once,',
    headingPre: 'ordered ',
    headingWord: 'again',
    role: 'Google review',
  },
} as const;

const StarsSVG = ({ label }: { label: string }) => (
  // role="img" torna o aria-label válido (um <div> sem role não pode ter
  // aria-label). Assim os leitores de ecrã anunciam "5 estrelas" em vez de
  // ignorarem, e a árvore de acessibilidade fica bem formada.
  <div className="stars" role="img" aria-label={label}>
    {[...Array(5)].map((_, i) => (
      <svg key={i} width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style={{ display: 'inline-block' }} aria-hidden="true">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
    ))}
  </div>
);

export default function Depoimentos() {
  const { lang } = useLang();
  const t = L[lang];

  return (
    <section className="section section--alt" id="depoimentos">
      <div className="container">
        <div className="section__head reveal" style={{ textAlign: 'center', marginInline: 'auto' }}>
          <span className="eyebrow--hand" style={{ color: 'var(--blue)' }}>{t.eyebrow}</span>
          <h2 className="h2">{t.headingLine1}<br />{t.headingPre}<span className="hand-underline">{t.headingWord}</span>.</h2>
        </div>

        <div className="grid grid--3 testimonials">
          {AVALIACOES_GOOGLE.map((quote) => (
            <figure className="quote reveal" key={quote.name}>
              <StarsSVG label={t.stars} />
              <blockquote>
                <p>{quote[lang]}</p>
              </blockquote>
              <figcaption>
                <div>
                  <strong>{quote.name}</strong>
                  <small className="quote__source">
                    <GoogleMark size={13} />
                    {t.role}
                  </small>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>

        {/* Avaliações reais no Perfil de Empresa do Google (SparkLab3D). */}
        <div className="reviews-cta reveal">
          <a
            href={GOOGLE_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--ghost"
          >
            <GoogleMark />
            {t.seeReviews}
          </a>
          <a
            href={GOOGLE_REVIEW_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--primary"
          >
            ⭐ {t.leaveReview}
          </a>
        </div>
      </div>
    </section>
  );
}
