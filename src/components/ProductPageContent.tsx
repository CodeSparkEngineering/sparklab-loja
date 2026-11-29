'use client';

/**
 * Conteúdo visível da página de produto (bilíngue PT/EN).
 * A page.tsx (Server Component) mantém a metadata e o JSON-LD em PT;
 * aqui troca-se o texto conforme o idioma escolhido no toggle.
 *
 * Ordem da coluna de compra: categoria → nome → preço → COMPRAR → selos →
 * descrição → detalhes recolhidos. O botão vinha depois de duas caixas
 * grandes de texto, o que no computador o empurrava para fora do ecrã (no
 * telemóvel havia a barra fixa a salvar, no computador não havia nada).
 */

import Link from 'next/link';
import { ArrowLeft, ChevronDown, Truck, RotateCcw, ShieldCheck, Gift, Star } from 'lucide-react';
import { GoogleMark } from '@/components/brand-marks';
import { GOOGLE_PROFILE_URL } from '@/data/site';
import { AVALIACOES_GOOGLE, GOOGLE_RATING } from '@/data/avaliacoes';
import { NATAL, faseNatal } from '@/data/natal';
import { useAgora } from '@/components/natal/useAgora';
import Image from 'next/image';
import { formatEUR, VISIBLE_PRODUCTS, type Product } from '@/data/products';
import ProductGallery from '@/components/ProductGallery';
import AddToCartForm from '@/components/AddToCartForm';
import { useLang, pName, pDesc, tagLabel } from '@/i18n/LanguageContext';

const L = {
  pt: {
    back: 'Voltar ao Catálogo',
    madeIn: 'Feito em Portugal',
    shipping: 'Envio CTT registado',
    wholesale: '10+ un. = −15%',
    customizable: 'Personalizável',
    madeToOrder: 'Feito por encomenda',
    specs: 'Especificações',
    specLabels: {
      material: 'Material',
      layer: 'Altura de camada',
      finish: 'Acabamento',
      printer: 'Impressora',
    },
    layerValue: '0,16 – 0,20 mm',
    finishValue: 'Base texturizada PEI',
    production: 'Produção & entrega',
    prodItems: [
      'Impresso por nós, sob encomenda, nas nossas Bambu Lab P1S.',
      'Embalagem segura e envio via CTT registado para todo o Portugal, com seguimento.',
      'Envio grátis em encomendas a partir de 40€.',
    ],
    wholesaleLine: <><strong>−15% automático</strong> em 10 ou mais unidades da mesma peça (aplicado no carrinho).</>,
    doubts: 'Dúvidas? Confirmamos prazo e detalhes no WhatsApp.',
    shippingArrange: 'Entrega a combinar',
    prodItemsArrange: [
      'Impresso por nós, sob encomenda, em várias peças, e montado antes de sair.',
      'Peça grande: não segue por CTT normal. Depois da compra contactamos-te para combinar a entrega ou o levantamento.',
      'O prazo de produção é confirmado contigo antes de começarmos.',
    ],
    assureArrange: <><strong>Entrega a combinar</strong> · peça grande, não segue por CTT normal — contactamos-te depois da compra para acertar entrega ou levantamento</>,
    assureShip: <><strong>Portes 4,90 €</strong> · grátis a partir de 40 € · CTT registado com seguimento</>,
    assureReturn: <><strong>14 dias para devolver</strong> · se chegar com defeito, substituímos ou devolvemos o dinheiro</>,
    assureCustom: <><strong>Feita só para ti</strong> · se chegar com defeito, substituímos ou devolvemos o dinheiro</>,
    assurePay: <><strong>Pagamento seguro</strong> · Visa, Mastercard ou MB WAY, pela Stripe</>,
    assureNatal: (data: string) => <><strong>Chega antes do Natal</strong> · encomenda até {data}</>,
    assureMore: 'Devoluções e garantia',
    related: 'Também vais gostar',
    ratingStars: '5 estrelas',
    ratingOn: 'no Google',
    ratingSee: 'Ver avaliações',
    reviewSource: 'Avaliação no Google',
    credit: 'Design do modelo',
    creditVia: 'via MakerWorld, licença',
  },
  en: {
    back: 'Back to Catalog',
    madeIn: 'Made in Portugal',
    shipping: 'Registered CTT shipping',
    wholesale: '10+ units = −15%',
    customizable: 'Customizable',
    madeToOrder: 'Made to order',
    specs: 'Specifications',
    specLabels: {
      material: 'Material',
      layer: 'Layer height',
      finish: 'Finish',
      printer: 'Printer',
    },
    layerValue: '0.16 – 0.20 mm',
    finishValue: 'Textured PEI plate',
    production: 'Production & delivery',
    prodItems: [
      'Printed by us, made to order, on our Bambu Lab P1S printers.',
      'Secure packaging and registered CTT shipping anywhere in Portugal, with tracking.',
      'Free shipping on orders over €40.',
    ],
    wholesaleLine: <><strong>Automatic −15%</strong> on 10 or more units of the same piece (applied in the cart).</>,
    doubts: 'Questions? We confirm timelines and details on WhatsApp.',
    shippingArrange: 'Delivery by arrangement',
    prodItemsArrange: [
      'Printed by us, made to order, in several parts, and assembled before it leaves.',
      'Large piece: it does not ship by regular CTT mail. After your purchase we contact you to arrange delivery or pickup.',
      'The production time is confirmed with you before we start.',
    ],
    assureArrange: <><strong>Delivery by arrangement</strong> · large piece, not shipped by regular CTT mail — we contact you after purchase to arrange delivery or pickup</>,
    assureShip: <><strong>Shipping €4.90</strong> · free from €40 · registered CTT mail with tracking</>,
    assureReturn: <><strong>14 days to return</strong> · if it arrives defective, we replace it or refund you</>,
    assureCustom: <><strong>Made just for you</strong> · if it arrives defective, we replace it or refund you</>,
    assurePay: <><strong>Secure payment</strong> · Visa, Mastercard or MB WAY, via Stripe</>,
    assureNatal: (data: string) => <><strong>Arrives before Christmas</strong> · order by {data}</>,
    assureMore: 'Returns & warranty',
    related: 'You may also like',
    ratingStars: '5 stars',
    ratingOn: 'on Google',
    ratingSee: 'See reviews',
    reviewSource: 'Google review',
    credit: 'Model design',
    creditVia: 'via MakerWorld, license',
  },
} as const;

const BADGE =
  'inline-flex items-center text-xs font-medium text-stone-600 dark:text-zinc-300 bg-stone-100 dark:bg-white/5 border border-stone-200 dark:border-white/10 rounded-full px-3 py-1.5';

export default function ProductPageContent({ product }: { product: Product }) {
  const { lang } = useLang();
  const t = L[lang];
  // Prazo de Natal junto ao botão de compra: é a dúvida que trava a compra em
  // dezembro. Some sozinho depois do último dia (src/data/natal.ts).
  const agora = useAgora();
  const natalATempo = agora ? faseNatal(agora) === 'a-tempo' : false;
  const dataNatal = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'pt-PT', {
    day: 'numeric',
    month: 'long',
  }).format(NATAL.ultimoDia);

  // O material vem da peça — os dados já o guardam (e o JSON-LD já o usava),
  // só a página é que dizia "PLA" a toda a gente.
  const specRows: Array<[string, string]> = [
    [t.specLabels.material, product.material ?? 'PLA'],
    [t.specLabels.layer, t.layerValue],
    [t.specLabels.finish, t.finishValue],
    [t.specLabels.printer, 'Bambu Lab P1S'],
  ];

  // Prova social no sítio onde se decide a compra. As avaliações são da loja
  // (Google), não desta peça — por isso dizem "no Google" e NÃO entram no
  // JSON-LD do produto. Roda por produto para as páginas não repetirem a mesma.
  const review =
    AVALIACOES_GOOGLE[[...product.id].reduce((n, c) => n + c.charCodeAt(0), 0) % AVALIACOES_GOOGLE.length];

  // Outras peças: primeiro as do mesmo nicho, depois o resto do catálogo.
  // Sem isto a página acabava num beco — só havia "voltar ao catálogo".
  const outras = VISIBLE_PRODUCTS.filter((p) => p.id !== product.id);
  const related = [
    ...outras.filter((p) => p.tag === product.tag),
    ...outras.filter((p) => p.tag !== product.tag),
  ].slice(0, 4);

  return (
    <div className="container max-w-6xl mx-auto px-4">
      {/* Breadcrumb / Back button */}
      <Link
        href="/#catalogo"
        className="inline-flex items-center gap-2 py-2.5 text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        {t.back}
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24">
        {/* Coluna esquerda: galeria */}
        <div>
          <ProductGallery images={product.images || []} alt={pName(product, lang)} />
        </div>

        {/* Coluna direita: comprar primeiro, ler depois */}
        <div className="flex flex-col">
          <div className="flex items-center gap-3 mb-4">
            <span className={`eyebrow eyebrow--${product.tone} !mb-0`}>
              <span className={`dot dot--${product.tone}`}></span>
              {tagLabel(product.tag, lang)}
            </span>
          </div>

          <h1 className="h2 mb-4">{pName(product, lang)}</h1>
          <p className="text-3xl font-medium text-stone-900 dark:text-stone-100 mb-3">
            {formatEUR(product.price)}
          </p>

          <a
            href={GOOGLE_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group/rating inline-flex flex-wrap items-center gap-x-2 gap-y-1 self-start py-1.5 mb-2 text-sm text-stone-600 dark:text-zinc-400"
          >
            <span className="flex text-amber-500" role="img" aria-label={t.ratingStars}>
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} className="w-4 h-4 fill-current" aria-hidden="true" />
              ))}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <strong className="font-semibold text-stone-800 dark:text-stone-200">{GOOGLE_RATING[lang]}</strong>
              <GoogleMark size={13} />
              {t.ratingOn}
            </span>
            <span className="underline group-hover/rating:text-stone-800 dark:group-hover/rating:text-stone-200">{t.ratingSee}</span>
          </a>

          {/* Personalização + quantidade + comprar, logo a seguir ao preço. */}
          <AddToCartForm product={product} />

          {/* O que o cliente quer saber antes de pagar: portes, devolução, pagamento. */}
          <ul className="mt-6 max-w-md space-y-2.5 text-sm text-stone-600 dark:text-zinc-400 [&_strong]:font-semibold [&_strong]:text-stone-800 dark:[&_strong]:text-stone-200">
            {natalATempo && !product.entregaACombinar && (
              <li className="flex gap-2.5">
                <Gift className="w-4 h-4 mt-0.5 shrink-0 text-red-600 dark:text-red-400" aria-hidden="true" />
                <span>{t.assureNatal(dataNatal)}</span>
              </li>
            )}
            <li className="flex gap-2.5">
              <Truck className="w-4 h-4 mt-0.5 shrink-0 text-orange-500" aria-hidden="true" />
              <span>{product.entregaACombinar ? t.assureArrange : t.assureShip}</span>
            </li>
            <li className="flex gap-2.5">
              <RotateCcw className="w-4 h-4 mt-0.5 shrink-0 text-orange-500" aria-hidden="true" />
              <span>
                {product.customizations && product.customizations.length > 0 ? t.assureCustom : t.assureReturn}{' '}
                <Link href="/termos#devolucoes" className="underline hover:text-stone-800 dark:hover:text-stone-200 whitespace-nowrap">
                  {t.assureMore}
                </Link>
              </span>
            </li>
            <li className="flex gap-2.5">
              <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0 text-green-600 dark:text-green-500" aria-hidden="true" />
              <span>{t.assurePay}</span>
            </li>
          </ul>

          <figure className="mt-6 max-w-md rounded-2xl border border-stone-200 dark:border-white/10 bg-stone-50 dark:bg-white/5 p-5">
            <blockquote className="text-sm leading-relaxed text-stone-700 dark:text-zinc-300">
              “{review[lang]}”
            </blockquote>
            <figcaption className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-500 dark:text-zinc-400">
              <strong className="font-semibold text-stone-800 dark:text-stone-200">{review.name}</strong>
              <span className="inline-flex items-center gap-1.5">
                <GoogleMark size={12} />
                {t.reviewSource}
              </span>
            </figcaption>
          </figure>

          {/* Selos: por baixo da compra para não a empurrarem para baixo. */}
          <div className="flex flex-wrap gap-2 mt-7 mb-7">
            <span className={BADGE}>{t.madeIn}</span>
            <span className={BADGE}>{product.entregaACombinar ? t.shippingArrange : t.shipping}</span>
            <span className="inline-flex items-center text-xs font-medium text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-900/30 border border-amber-300 dark:border-amber-700/50 rounded-full px-3 py-1.5">
              {t.wholesale}
            </span>
            {product.customizations && product.customizations.length > 0 ? (
              <span className="inline-flex items-center text-xs font-medium text-orange-600 dark:text-orange-300 bg-orange-100 dark:bg-orange-500/10 border border-orange-200 dark:border-orange-500/25 rounded-full px-3 py-1.5">
                {t.customizable}
              </span>
            ) : (
              <span className={BADGE}>{t.madeToOrder}</span>
            )}
          </div>

          <div className="prose prose-lg text-stone-600 dark:text-zinc-400 mb-8">
            <p>{pDesc(product, lang)}</p>
          </div>

          {/* Crédito ao autor do modelo: obrigatório nas licenças CC BY / BY-SA. */}
          {product.credit && (
            <p className="text-xs text-stone-500 dark:text-zinc-400 -mt-4 mb-8">
              {t.credit}:{' '}
              <a
                href={product.credit.fonte}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-stone-800 dark:hover:text-stone-200"
              >
                {product.credit.autor}
              </a>{' '}
              {t.creditVia} {product.credit.licenca}.
            </p>
          )}

          {/* Detalhes recolhidos: quem quer o pormenor abre; quem já decidiu
              não tem de percorrer duas caixas de texto. */}
          <details className="group bg-stone-50 dark:bg-white/5 rounded-2xl border border-stone-200 dark:border-white/10 mb-4">
            <summary className="flex items-center justify-between gap-3 cursor-pointer list-none p-6 [&::-webkit-details-marker]:hidden">
              <h2 className="text-lg font-medium text-stone-900 dark:text-stone-100">{t.specs}</h2>
              <ChevronDown className="w-5 h-5 shrink-0 text-stone-500 transition-transform group-open:rotate-180" />
            </summary>
            <dl className="px-6 pb-6 text-sm">
              {specRows.map(([k, v]) => (
                <div
                  key={k}
                  className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-2.5 border-t border-stone-200 dark:border-white/10"
                >
                  <dt className="w-40 shrink-0 text-stone-500 dark:text-zinc-400">{k}</dt>
                  <dd className="m-0 text-stone-800 dark:text-stone-200">{v}</dd>
                </div>
              ))}
            </dl>
          </details>

          <details className="group bg-stone-50 dark:bg-white/5 rounded-2xl border border-stone-200 dark:border-white/10 mb-8">
            <summary className="flex items-center justify-between gap-3 cursor-pointer list-none p-6 [&::-webkit-details-marker]:hidden">
              <h2 className="text-lg font-medium text-stone-900 dark:text-stone-100">{t.production}</h2>
              <ChevronDown className="w-5 h-5 shrink-0 text-stone-500 transition-transform group-open:rotate-180" />
            </summary>
            <ul className="px-6 pb-6 space-y-3 text-sm text-stone-600 dark:text-zinc-400">
              {(product.entregaACombinar ? t.prodItemsArrange : t.prodItems).map((item) => (
                <li key={item} className="flex gap-2.5"><span className="text-orange-500 mt-0.5">•</span> {item}</li>
              ))}
              <li className="flex gap-2.5"><span className="text-amber-500 mt-0.5">•</span> <span>{t.wholesaleLine}</span></li>
              <li className="flex gap-2.5"><span className="text-orange-500 mt-0.5">•</span> {t.doubts}</li>
            </ul>
          </details>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16 lg:mt-24 rounded-2xl border border-stone-200 dark:border-white/10 bg-stone-50 dark:bg-stone-900/80 p-6 md:p-8" aria-labelledby="relacionados-titulo">
          <h2 id="relacionados-titulo" className="text-2xl font-medium text-stone-900 dark:text-stone-100 mb-8">
            {t.related}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
            {related.map((p) => {
              const name = pName(p, lang);
              return (
                <article key={p.id} className="ptile">
                  <Link href={`/produto/${p.id}`} className="ptile__media" aria-label={name}>
                    {p.images?.[0] ? (
                      <Image
                        src={p.images[0]}
                        alt={name}
                        fill
                        className="ptile__img"
                        sizes="(max-width: 768px) 45vw, 260px"
                      />
                    ) : (
                      <span className="ptile__icon" aria-hidden="true">{p.icon}</span>
                    )}
                  </Link>
                  <Link href={`/produto/${p.id}`} className="ptile__name">{name}</Link>
                  <span className="ptile__price">{formatEUR(p.price)}</span>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
