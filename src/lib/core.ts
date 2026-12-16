// MEI Virada 2027 — núcleo puro (sem rede, sem relógio implícito).
//
// Dor: o teto do MEI sobe para R$ 110 mil só em 01/01/2027 (LC 238/2026).
// Quem passou de R$ 81 mil em 2026 cai numa de três faixas da Resolução
// CGSN 198/2026 — retorno automático ao Simei até R$ 97.200, nova opção
// em janeiro até R$ 110 mil, sem volta acima disso — com desenquadramento
// retroativo no excesso acima de 20% e condição de DAS em dia de janeiro
// a junho de 2027 para manter o perdão do INSS. Errar a faixa é pagar
// imposto de microempresa retroativo ao ano inteiro ou perder o Simei por
// não pedir a opção até 29/01/2027.
//
// Este módulo classifica a faixa a partir da receita mês a mês de 2026
// (proporcional se o MEI abriu no ano), estima o acerto, simula o DAS de
// 2027 com o novo piso e monta o calendário da virada. Simulação
// educativa: parâmetros editáveis, fonte/data registradas, e o aviso de
// confirmar com o contador acompanha todo resultado.
//
// Dinheiro sempre em centavos inteiros; datas ISO (AAAA-MM-DD) validadas
// de verdade (31/02 não passa). Nenhuma função lê a data do sistema.

export const LIMITES = {
  negocio: 120,
  fonte: 300,
  valorCentavos: 100_000_000_00,
  aliquotaBps: 10_000,
  meses: 12,
} as const;

export type Atividade = 'comercio' | 'servicos' | 'comercio-servicos';

export interface Parametros {
  teto2026Centavos: number;
  limiteAutomaticoCentavos: number;
  limiteNovaOpcaoCentavos: number;
  piso2027Centavos: number;
  aliquotaComplementarBps: number;
  aliquotaMeBps: number;
  fonte: string;
  fonteConferidaEm: string;
}

export type MarcoId =
  | 'comunicacao-desenquadramento'
  | 'opcao-simei'
  | 'das-jan-jun'
  | 'dasn-2026'
  | 'segundo-empregado';

export interface ItemChecklist {
  marco: MarcoId;
  descricao: string;
  responsavel: string;
  dataPlanejada: string;
  feito: boolean;
}

export interface Estado {
  versao: 1;
  negocio: string;
  atividade: Atividade;
  /** Mês de abertura em 2026 (1–12); 0 = já era MEI antes de 2026. */
  mesAbertura2026: number;
  receitasCentavos: number[];
  dasPago2026Centavos: number;
  parametros: Parametros;
  segundoEmpregado: { salarioCentavos: number; mesInicio2027: number };
  checklist: ItemChecklist[];
}

export const PARAMETROS_PADRAO: Parametros = {
  teto2026Centavos: 8_100_000,
  limiteAutomaticoCentavos: 9_720_000,
  limiteNovaOpcaoCentavos: 11_000_000,
  piso2027Centavos: 174_300,
  aliquotaComplementarBps: 600,
  aliquotaMeBps: 600,
  fonte:
    'LC 238/2026 (teto de R$ 110 mil a partir de 01/01/2027) e Resolução CGSN 198/2026 (três faixas da virada); piso de 2027 projetado em R$ 1.743, aguardando decreto — confira os valores vigentes.',
  fonteConferidaEm: '2026-12-16',
};

export const CHECKLIST_PADRAO: ItemChecklist[] = [
  {
    marco: 'comunicacao-desenquadramento',
    descricao:
      'Comunicar o desenquadramento do Simei pelo excesso de 2026 (Portal do Simples Nacional) dentro do prazo da sua faixa',
    responsavel: '',
    dataPlanejada: '2027-01-31',
    feito: false,
  },
  {
    marco: 'opcao-simei',
    descricao:
      'Se estiver na faixa da nova opção (acima de R$ 97.200 até R$ 110 mil), pedir a opção pelo Simei até 29/01/2027 — sem o pedido, não volta',
    responsavel: '',
    dataPlanejada: '2027-01-29',
    feito: false,
  },
  {
    marco: 'das-jan-jun',
    descricao:
      'Manter o DAS de janeiro a junho de 2027 em dia — é a condição para manter o perdão do INSS do acerto',
    responsavel: '',
    dataPlanejada: '2027-06-20',
    feito: false,
  },
  {
    marco: 'dasn-2026',
    descricao: 'Entregar a DASN-Simei do ano de 2026 até 31/05/2027, mesmo desenquadrado',
    responsavel: '',
    dataPlanejada: '2027-05-31',
    feito: false,
  },
  {
    marco: 'segundo-empregado',
    descricao:
      'Se for contratar o 2º empregado permitido em 2027, registrar em carteira e recolher INSS patronal + FGTS desde o primeiro mês',
    responsavel: '',
    dataPlanejada: '2027-02-01',
    feito: false,
  },
];

export function formatarBRL(centavos: number): string {
  const sinal = centavos < 0 ? '-' : '';
  const abs = Math.abs(Math.round(centavos));
  const reais = Math.floor(abs / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const cents = (abs % 100).toString().padStart(2, '0');
  return `${sinal}R$ ${reais},${cents}`;
}

/** Aceita "7.500,00", "7500", "7500.5" e "R$ 7.500,00". Null se inválido. */
export function parseValor(texto: string): number | null {
  if (typeof texto !== 'string') return null;
  const limpo = texto.trim().replace(/^R\$\s*/i, '').replace(/\s/g, '');
  if (!/^-?\d{1,3}(\.\d{3})*(,\d{1,2})?$|^-?\d+(,\d{1,2})?$|^-?\d+\.\d{1,2}$/.test(limpo)) return null;
  const normalizado = limpo.includes(',') ? limpo.replace(/\./g, '').replace(',', '.') : limpo;
  const valor = Number(normalizado);
  if (!Number.isFinite(valor)) return null;
  const centavos = Math.round(valor * 100);
  if (Math.abs(centavos) > LIMITES.valorCentavos) return null;
  return centavos;
}

export function formatarBps(bps: number): string {
  return `${(bps / 100).toFixed(2).replace('.', ',')}%`;
}

/** "6", "6,5" ou "6,5%" → bps. Null se inválido ou fora de 0–100%. */
export function parsePercentualBps(texto: string): number | null {
  if (typeof texto !== 'string') return null;
  const limpo = texto.trim().replace(/%$/, '').trim();
  if (!/^\d+(,\d{1,2})?$/.test(limpo)) return null;
  const bps = Math.round(Number(limpo.replace(',', '.')) * 100);
  return bps >= 0 && bps <= LIMITES.aliquotaBps ? bps : null;
}

export function dataValida(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [ano, mes, dia] = iso.split('-').map(Number) as [number, number, number];
  if (mes < 1 || mes > 12 || dia < 1 || dia > 31) return false;
  const d = new Date(Date.UTC(ano, mes - 1, dia));
  return d.getUTCFullYear() === ano && d.getUTCMonth() === mes - 1 && d.getUTCDate() === dia;
}

export function formatarData(iso: string): string {
  if (!dataValida(iso)) return '—';
  const [ano, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${ano}`;
}

const DIAS_SEMANA = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];

export function diaDaSemana(iso: string): string {
  if (!dataValida(iso)) return '';
  const [ano, mes, dia] = iso.split('-').map(Number) as [number, number, number];
  return DIAS_SEMANA[new Date(Date.UTC(ano, mes - 1, dia)).getUTCDay()] ?? '';
}

export const MESES = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
] as const;

export function mesesAtividade(mesAbertura2026: number): number {
  if (mesAbertura2026 <= 0) return 12;
  return Math.min(12, Math.max(1, 13 - mesAbertura2026));
}

/** Limite proporcional aos meses de atividade (teto cheio ÷ 12 × meses). */
export function proporcional(limiteAnoCheioCentavos: number, meses: number): number {
  return Math.round((limiteAnoCheioCentavos / 12) * meses);
}

export type Faixa = 'dentro-do-teto' | 'automatico' | 'nova-opcao' | 'sem-volta';

export interface ResumoVirada {
  receitaTotalCentavos: number;
  meses: number;
  tetoProporcionalCentavos: number;
  limiteAutomaticoProporcionalCentavos: number;
  limiteNovaOpcaoProporcionalCentavos: number;
  faixa: Faixa;
  excessoCentavos: number;
  excessoBps: number;
  mesEstouro: number;
  acertoEstimadoCentavos: number;
  acertoExplicacao: string;
  destino2027: string;
  nivel: 'ok' | 'atencao' | 'erro';
}

export function classificarFaixa(
  receitaCentavos: number,
  tetoPropCentavos: number,
  limiteAutomaticoPropCentavos: number,
  limiteNovaOpcaoPropCentavos: number,
): Faixa {
  if (receitaCentavos <= tetoPropCentavos) return 'dentro-do-teto';
  if (receitaCentavos <= limiteAutomaticoPropCentavos) return 'automatico';
  if (receitaCentavos <= limiteNovaOpcaoPropCentavos) return 'nova-opcao';
  return 'sem-volta';
}

export function resumoVirada(estado: Estado): ResumoVirada {
  const p = estado.parametros;
  const meses = mesesAtividade(estado.mesAbertura2026);
  const tetoProp = proporcional(p.teto2026Centavos, meses);
  const autoProp = proporcional(p.limiteAutomaticoCentavos, meses);
  const opcaoProp = proporcional(p.limiteNovaOpcaoCentavos, meses);
  const receita = estado.receitasCentavos.reduce((s, v) => s + v, 0);
  const faixa = classificarFaixa(receita, tetoProp, autoProp, opcaoProp);
  const excesso = Math.max(0, receita - tetoProp);
  const excessoBps = tetoProp > 0 ? Math.round((excesso / tetoProp) * 10_000) : 0;

  let acumulado = 0;
  let mesEstouro = 0;
  for (let i = 0; i < 12; i++) {
    acumulado += estado.receitasCentavos[i] ?? 0;
    if (mesEstouro === 0 && acumulado > tetoProp) mesEstouro = i + 1;
  }

  let acerto = 0;
  let explicacao = '';
  let destino = '';
  let nivel: ResumoVirada['nivel'] = 'ok';
  if (faixa === 'dentro-do-teto') {
    explicacao = 'Sem excesso: nenhum acerto complementar estimado para 2026.';
    destino = 'Segue no Simei em 2027, já com o novo teto de R$ 110 mil.';
  } else if (faixa === 'automatico') {
    acerto = Math.round((excesso * p.aliquotaComplementarBps) / 10_000);
    explicacao =
      `Excesso de até 20%: DAS complementar estimado de ${formatarBps(p.aliquotaComplementarBps)} ` +
      `sobre o excesso de ${formatarBRL(excesso)} (alíquota editável — o valor oficial sai no Portal do Simples Nacional).`;
    destino = 'Retorno automático ao Simei em 2027 — sem precisar pedir opção, mantendo o DAS em dia.';
    nivel = 'atencao';
  } else if (faixa === 'nova-opcao') {
    acerto = Math.max(0, Math.round((receita * p.aliquotaMeBps) / 10_000) - estado.dasPago2026Centavos);
    explicacao =
      `Excesso acima de 20% desenquadra retroativo: estimativa de ${formatarBps(p.aliquotaMeBps)} ` +
      `sobre a receita de 2026, abatido o DAS já pago de ${formatarBRL(estado.dasPago2026Centavos)} ` +
      `(alíquota editável; o cálculo oficial é do contador, anexo a anexo).`;
    destino =
      'Desenquadrado em 2026, mas pode pedir nova opção pelo Simei até 29/01/2027 e voltar em 2027 — o pedido é obrigatório, não é automático.';
    nivel = 'erro';
  } else {
    acerto = Math.max(0, Math.round((receita * p.aliquotaMeBps) / 10_000) - estado.dasPago2026Centavos);
    explicacao =
      `Acima do novo teto: desenquadramento retroativo ao ano inteiro. Estimativa de ${formatarBps(p.aliquotaMeBps)} ` +
      `sobre a receita de 2026, abatido o DAS já pago de ${formatarBRL(estado.dasPago2026Centavos)} ` +
      `(alíquota editável; o cálculo oficial é do contador).`;
    destino =
      'Sem volta ao Simei em 2027: segue como microempresa no Simples Nacional. Planeje o regime com o contador antes de janeiro.';
    nivel = 'erro';
  }

  return {
    receitaTotalCentavos: receita,
    meses,
    tetoProporcionalCentavos: tetoProp,
    limiteAutomaticoProporcionalCentavos: autoProp,
    limiteNovaOpcaoProporcionalCentavos: opcaoProp,
    faixa,
    excessoCentavos: excesso,
    excessoBps,
    mesEstouro,
    acertoEstimadoCentavos: acerto,
    acertoExplicacao: explicacao,
    destino2027: destino,
    nivel,
  };
}

export interface Das2027 {
  inssCentavos: number;
  icmsCentavos: number;
  issCentavos: number;
  mensalCentavos: number;
  anualCentavos: number;
}

/** DAS mensal de 2027: INSS de 5% do piso + ICMS R$ 1 e/ou ISS R$ 5. */
export function das2027(atividade: Atividade, pisoCentavos: number): Das2027 {
  const inss = Math.round(pisoCentavos * 0.05);
  const icms = atividade === 'servicos' ? 0 : 100;
  const iss = atividade === 'comercio' ? 0 : 500;
  const mensal = inss + icms + iss;
  return { inssCentavos: inss, icmsCentavos: icms, issCentavos: iss, mensalCentavos: mensal, anualCentavos: mensal * 12 };
}

export interface CustoEmpregado {
  salarioCentavos: number;
  inssPatronalCentavos: number;
  fgtsCentavos: number;
  mensalCentavos: number;
  restante2027Centavos: number;
  mesesRestantes: number;
}

/** MEI empregador: INSS patronal de 3% + FGTS de 8% sobre o salário. */
export function custoSegundoEmpregado(salarioCentavos: number, mesInicio2027: number): CustoEmpregado {
  const inss = Math.round(salarioCentavos * 0.03);
  const fgts = Math.round(salarioCentavos * 0.08);
  const mensal = salarioCentavos + inss + fgts;
  const mesesRestantes = Math.min(12, Math.max(0, 13 - Math.max(1, mesInicio2027)));
  return {
    salarioCentavos,
    inssPatronalCentavos: inss,
    fgtsCentavos: fgts,
    mensalCentavos: mensal,
    restante2027Centavos: mensal * mesesRestantes,
    mesesRestantes,
  };
}

export interface MarcoCalendario {
  id: MarcoId;
  titulo: string;
  data: string;
  detalhe: string;
  aplicavel: boolean;
}

export function calendarioVirada(estado: Estado): MarcoCalendario[] {
  const { faixa } = resumoVirada(estado);
  return [
    {
      id: 'comunicacao-desenquadramento',
      titulo: 'Comunicação do desenquadramento',
      data: '2027-01-31',
      detalhe:
        faixa === 'dentro-do-teto'
          ? 'Sem excesso em 2026, não há desenquadramento a comunicar.'
          : 'Comunicar o excesso de 2026 no Portal do Simples Nacional dentro do prazo da faixa (confirme o dia exato com o contador).',
      aplicavel: faixa !== 'dentro-do-teto',
    },
    {
      id: 'opcao-simei',
      titulo: 'Nova opção pelo Simei — até 29/01/2027',
      data: '2027-01-29',
      detalhe:
        faixa === 'nova-opcao'
          ? 'Sua faixa exige o pedido: sem opção até 29/01/2027, você não volta ao Simei em 2027.'
          : faixa === 'automatico'
            ? 'Sua faixa volta automaticamente — a opção de janeiro não é necessária, mas confira a situação no Portal.'
            : faixa === 'sem-volta'
              ? 'Acima do novo teto, a opção de janeiro não se aplica: segue como microempresa.'
              : 'Dentro do teto: nenhuma opção a pedir.',
      aplicavel: faixa === 'nova-opcao',
    },
    {
      id: 'das-jan-jun',
      titulo: 'DAS de janeiro a junho de 2027 em dia',
      data: '2027-06-20',
      detalhe:
        'Pagar o DAS de jan–jun/2027 em dia é a condição para manter o perdão do INSS do acerto. Vencimento mensal no dia 20.',
      aplicavel: faixa !== 'dentro-do-teto',
    },
    {
      id: 'dasn-2026',
      titulo: 'DASN-Simei de 2026 — até 31/05/2027',
      data: '2027-05-31',
      detalhe: 'Declaração anual do ano de 2026, obrigatória mesmo para quem desenquadrou.',
      aplicavel: true,
    },
    {
      id: 'segundo-empregado',
      titulo: '2º empregado permitido em 2027',
      data: '2027-01-01',
      detalhe:
        'A virada permite o segundo empregado registrado. Custo estimado abaixo: salário + INSS patronal de 3% + FGTS de 8%.',
      aplicavel: estado.segundoEmpregado.salarioCentavos > 0,
    },
  ];
}

export interface Alerta {
  nivel: 'ok' | 'atencao' | 'erro';
  texto: string;
}

export function alertasVirada(estado: Estado): Alerta[] {
  const r = resumoVirada(estado);
  const alertas: Alerta[] = [];
  if (r.faixa === 'dentro-do-teto') {
    alertas.push({
      nivel: 'ok',
      texto: `Receita de ${formatarBRL(r.receitaTotalCentavos)} dentro do teto proporcional de ${formatarBRL(r.tetoProporcionalCentavos)}: segue no Simei, sem acerto.`,
    });
  }
  if (r.faixa === 'automatico') {
    alertas.push({
      nivel: 'atencao',
      texto: `Excesso de ${formatarBRL(r.excessoCentavos)} (${formatarBps(r.excessoBps)} do teto), dentro dos 20%: retorno automático ao Simei em 2027, com DAS complementar sobre o excesso.`,
    });
  }
  if (r.faixa === 'nova-opcao') {
    alertas.push({
      nivel: 'erro',
      texto: `Excesso de ${formatarBRL(r.excessoCentavos)} (${formatarBps(r.excessoBps)} do teto), acima dos 20%: desenquadramento retroativo em 2026 e nova opção obrigatória até 29/01/2027 para voltar ao Simei.`,
    });
  }
  if (r.faixa === 'sem-volta') {
    alertas.push({
      nivel: 'erro',
      texto: `Receita acima do novo teto proporcional de ${formatarBRL(r.limiteNovaOpcaoProporcionalCentavos)}: sem volta ao Simei em 2027, com acerto retroativo do ano inteiro.`,
    });
  }
  if (r.mesEstouro > 0) {
    alertas.push({
      nivel: 'atencao',
      texto: `O acumulado passou do teto em ${MESES[r.mesEstouro - 1]} de 2026 — guarde as notas desse mês em diante para o acerto.`,
    });
  }
  if (r.meses < 12) {
    alertas.push({
      nivel: 'atencao',
      texto: `Abertura em ${MESES[estado.mesAbertura2026 - 1]} de 2026: limites proporcionais a ${r.meses} meses de atividade.`,
    });
  }
  const pendentes = estado.checklist.filter((i) => !i.feito).length;
  if (pendentes > 0) {
    alertas.push({ nivel: 'atencao', texto: `${pendentes} item(ns) do calendário da virada ainda sem marcação.` });
  }
  alertas.push({
    nivel: 'ok',
    texto: 'Simulação educativa e local: confirme a faixa, o acerto e os prazos com o seu contador antes de agir.',
  });
  return alertas;
}

/** Nota 0–100 de preparo para a virada: faixa + checklist concluído. */
export function notaVirada(estado: Estado): number {
  const r = resumoVirada(estado);
  const base = { 'dentro-do-teto': 60, automatico: 45, 'nova-opcao': 25, 'sem-volta': 10 }[r.faixa];
  const total = estado.checklist.length || 1;
  const feitos = estado.checklist.filter((i) => i.feito).length;
  return Math.min(100, base + Math.round((feitos / total) * 40));
}

function escaparCSV(valor: string): string {
  const seguro = /^[=+\-@\t\r]/.test(valor) ? `'${valor}` : valor;
  return /[";\n]/.test(seguro) ? `"${seguro.replace(/"/g, '""')}"` : seguro;
}

export function exportarCSV(estado: Estado): string {
  const linhas = ['mes;receita_2026'];
  estado.receitasCentavos.forEach((v, i) => {
    linhas.push(`${escaparCSV(MESES[i] ?? '')};${(v / 100).toFixed(2).replace('.', ',')}`);
  });
  return linhas.join('\n');
}

/**
 * Importa receitas de CSV colado: uma linha por mês, "mes;valor" ou só
 * "valor" (na ordem jan–dez). Meses aceitos por nome ou número 1–12.
 * Retorna o vetor de 12 meses ou null se nada válido.
 */
export function importarCSVReceitas(texto: string): number[] | null {
  if (typeof texto !== 'string' || texto.length > 1_000_000) return null;
  const receitas = new Array<number>(12).fill(0);
  let sequencial = 0;
  let importados = 0;
  for (const linhaBruta of texto.split(/\r?\n/)) {
    const linha = linhaBruta.trim();
    if (!linha || /^mes\b/i.test(linha)) continue;
    const partes = linha.split(';').map((p) => p.trim());
    let mes = 0;
    let valorTexto = '';
    if (partes.length >= 2) {
      const rotulo = (partes[0] ?? '').toLowerCase();
      const porNome = MESES.findIndex((m) => rotulo.length >= 3 && m.startsWith(rotulo.slice(0, 3)));
      const porNumero = /^\d{1,2}$/.test(rotulo) ? Number(rotulo) : 0;
      mes = porNome >= 0 ? porNome + 1 : porNumero;
      valorTexto = partes[1] ?? '';
    } else {
      mes = sequencial + 1;
      valorTexto = partes[0] ?? '';
    }
    if (mes < 1 || mes > 12) continue;
    const valor = parseValor(valorTexto);
    if (valor === null || valor < 0) continue;
    receitas[mes - 1] = valor;
    sequencial = mes;
    importados++;
  }
  return importados > 0 ? receitas : null;
}

export function relatorioTexto(estado: Estado): string {
  const r = resumoVirada(estado);
  const das = das2027(estado.atividade, estado.parametros.piso2027Centavos);
  const emp = custoSegundoEmpregado(estado.segundoEmpregado.salarioCentavos, estado.segundoEmpregado.mesInicio2027);
  const faixaNome = {
    'dentro-do-teto': 'dentro do teto de 2026',
    automatico: 'retorno automático ao Simei (até R$ 97.200 no ano cheio)',
    'nova-opcao': 'nova opção até 29/01/2027 (acima de R$ 97.200 até R$ 110 mil no ano cheio)',
    'sem-volta': 'sem volta ao Simei em 2027 (acima de R$ 110 mil no ano cheio)',
  }[r.faixa];
  const linhas = [
    `MEI Virada 2027 — ${estado.negocio || 'meu MEI'}`,
    `Receita de 2026: ${formatarBRL(r.receitaTotalCentavos)} (${r.meses} meses de atividade; teto proporcional ${formatarBRL(r.tetoProporcionalCentavos)})`,
    `Faixa da Resolução CGSN 198/2026: ${faixaNome}`,
    `Excesso: ${formatarBRL(r.excessoCentavos)} (${formatarBps(r.excessoBps)} do teto)`,
    `Acerto estimado de 2026: ${formatarBRL(r.acertoEstimadoCentavos)} — ${r.acertoExplicacao}`,
    `Destino em 2027: ${r.destino2027}`,
    `DAS mensal estimado de 2027: ${formatarBRL(das.mensalCentavos)} (INSS ${formatarBRL(das.inssCentavos)} + ICMS ${formatarBRL(das.icmsCentavos)} + ISS ${formatarBRL(das.issCentavos)}; piso de ${formatarBRL(estado.parametros.piso2027Centavos)})`,
  ];
  if (emp.salarioCentavos > 0) {
    linhas.push(
      `2º empregado: ${formatarBRL(emp.mensalCentavos)}/mês (salário ${formatarBRL(emp.salarioCentavos)} + INSS patronal ${formatarBRL(emp.inssPatronalCentavos)} + FGTS ${formatarBRL(emp.fgtsCentavos)})`,
    );
  }
  linhas.push('Calendário:');
  for (const marco of calendarioVirada(estado)) {
    linhas.push(`- ${formatarData(marco.data)} — ${marco.titulo}: ${marco.detalhe}`);
  }
  linhas.push(`Fonte registrada: ${estado.parametros.fonte} (conferida em ${formatarData(estado.parametros.fonteConferidaEm)})`);
  linhas.push('Simulação educativa e local. Confirme com o seu contador antes de agir.');
  return linhas.join('\n');
}
