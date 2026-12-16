// Exemplo fictício rotulado — negócio inventado, só para a demonstração
// abrir com a dor visível: receita de 2026 na faixa da nova opção
// (acima de R$ 97.200, até R$ 110 mil), com opção obrigatória em janeiro.
import { CHECKLIST_PADRAO, PARAMETROS_PADRAO, type Estado } from './core';

export const ESTADO_DEMO: Estado = {
  versao: 1,
  negocio: 'Marmitas da Lia (fictício)',
  atividade: 'comercio-servicos',
  mesAbertura2026: 0,
  // R$ 8.600/mês × 12 = R$ 103.200 — faixa da nova opção.
  receitasCentavos: new Array<number>(12).fill(860_000),
  dasPago2026Centavos: 96_000,
  parametros: { ...PARAMETROS_PADRAO },
  segundoEmpregado: { salarioCentavos: 180_000, mesInicio2027: 2 },
  checklist: CHECKLIST_PADRAO.map((item) => ({ ...item, responsavel: 'Lia' })),
};
