/**
 * Avaliações reais do Perfil de Empresa no Google (SparkLab3D).
 * Fonte única: usadas na secção de depoimentos da home e na página de produto.
 * Só entram aqui avaliações que existem mesmo no Google — nada inventado.
 */

/** Nota média no Google, tal como aparece no perfil. Atualizar se mudar. */
export const GOOGLE_RATING = { pt: '5,0', en: '5.0' } as const;

export type Avaliacao = { name: string; pt: string; en: string };

export const AVALIACOES_GOOGLE: Avaliacao[] = [
  {
    name: 'Flavio Rodrigues',
    pt: 'Eu recomendo muito este serviço. Pedi o meu com todos esses detalhes e ficou perfeito. Excelente serviço. Parabéns, amei.',
    en: 'I highly recommend this service. I ordered mine with all those details and it came out perfect. Excellent service. Congratulations, I loved it.',
  },
  {
    name: 'Alex Souza',
    pt: 'Vendedor é atencioso e rápido com a encomenda.',
    en: 'The seller is attentive and quick with the order.',
  },
  {
    name: 'Caroliny Alves',
    pt: 'Excelente trabalho! Ficou muito bem feito, com atenção aos detalhes e um acabamento impecável. Dá para ver o profissionalismo e o cuidado em cada etapa. Recomendo sem dúvida!',
    en: 'Excellent work! It turned out really well, with attention to detail and a flawless finish. You can see the professionalism and the care at every step. I recommend it without a doubt!',
  },
];
