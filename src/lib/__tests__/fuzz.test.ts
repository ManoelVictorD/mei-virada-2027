import { describe, expect, it } from 'vitest';
import {
  CHECKLIST_PADRAO,
  LIMITES,
  PARAMETROS_PADRAO,
  alertasVirada,
  calendarioVirada,
  classificarFaixa,
  custoSegundoEmpregado,
  das2027,
  dataValida,
  diaDaSemana,
  exportarCSV,
  formatarBRL,
  formatarData,
  importarCSVReceitas,
  mesesAtividade,
  notaVirada,
  parsePercentualBps,
  parseValor,
  proporcional,
  relatorioTexto,
  resumoVirada,
  type Atividade,
  type Estado,
} from '../core';
import { importarJSON } from '../validate';

// Fuzz determinístico (seed fixa): entrada hostil/malformada nunca gera
// NaN, exceção ou valor fora dos limites do domínio (centavos, bps, datas).
function rng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

function textoAleatorio(r: () => number, alfabeto: string, max: number): string {
  let texto = '';
  const n = Math.floor(r() * max);
  for (let i = 0; i < n; i += 1) texto += alfabeto[Math.floor(r() * alfabeto.length)];
  return texto;
}

function estadoAleatorio(r: () => number): Estado {
  const atividades: Atividade[] = ['comercio', 'servicos', 'comercio-servicos'];
  return {
    versao: 1,
    negocio: textoAleatorio(r, 'abc XYZ;=+-@\n"', 40),
    atividade: atividades[Math.floor(r() * 3)]!,
    mesAbertura2026: Math.floor(r() * 13),
    receitasCentavos: Array.from({ length: 12 }, () =>
      Math.floor(r() * 3_000_000),
    ),
    dasPago2026Centavos: Math.floor(r() * 1_000_000),
    parametros: { ...PARAMETROS_PADRAO },
    segundoEmpregado: {
      salarioCentavos: Math.floor(r() * 500_000),
      mesInicio2027: 1 + Math.floor(r() * 12),
    },
    checklist: CHECKLIST_PADRAO.map((item) => ({ ...item, feito: r() < 0.5 })),
  };
}

describe('fuzz (seed fixa)', () => {
  it('fuzz 2000: parseValor só devolve centavos inteiros dentro do limite ou null', () => {
    const r = rng(42);
    const alfabeto = '0123456789.,-R$ abcxyz;';
    for (let i = 0; i < 2000; i += 1) {
      const texto =
        r() < 0.5
          ? textoAleatorio(r, alfabeto, 30)
          : String((r() - 0.5) * 1e12) + (r() < 0.5 ? ',99' : 'x');
      const v = parseValor(texto);
      expect(v === null || (Number.isInteger(v) && Math.abs(v) <= LIMITES.valorCentavos)).toBe(true);
    }
  });

  it('fuzz 2000: parsePercentualBps só devolve bps em 0–10000 ou null', () => {
    const r = rng(7);
    for (let i = 0; i < 2000; i += 1) {
      const texto =
        r() < 0.5
          ? textoAleatorio(r, '0123456789.,-%abc ', 15)
          : `${(r() * 300 - 50).toFixed(2).replace('.', ',')}%`;
      const bps = parsePercentualBps(texto);
      expect(bps === null || (Number.isInteger(bps) && bps >= 0 && bps <= LIMITES.aliquotaBps)).toBe(true);
    }
  });

  it('fuzz 2000: datas aleatórias nunca quebram formatação nem dia da semana', () => {
    const r = rng(99);
    for (let i = 0; i < 2000; i += 1) {
      const ano = 1900 + Math.floor(r() * 300);
      const mes = Math.floor(r() * 20);
      const dia = Math.floor(r() * 45);
      const iso = `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
      const valida = dataValida(iso);
      const formatada = formatarData(iso);
      const semana = diaDaSemana(iso);
      if (valida) {
        expect(formatada).toMatch(/^\d{2}\/\d{2}\/\d{4}$/);
        expect(semana.length).toBeGreaterThan(0);
      } else {
        expect(formatada).toBe('-');
        expect(semana).toBe('');
      }
      const lixo = textoAleatorio(r, '0123456789-/abc', 20);
      expect(typeof dataValida(lixo)).toBe('boolean');
      expect(typeof formatarData(lixo)).toBe('string');
    }
  });

  it('fuzz 1000: resumo, alertas, calendário, nota e relatório sempre finitos e coerentes', () => {
    const r = rng(1234);
    const faixas = ['dentro-do-teto', 'automatico', 'nova-opcao', 'sem-volta'];
    for (let i = 0; i < 1000; i += 1) {
      const estado = estadoAleatorio(r);
      const resumo = resumoVirada(estado);
      for (const v of [
        resumo.receitaTotalCentavos,
        resumo.tetoProporcionalCentavos,
        resumo.limiteAutomaticoProporcionalCentavos,
        resumo.limiteNovaOpcaoProporcionalCentavos,
        resumo.excessoCentavos,
        resumo.excessoBps,
        resumo.acertoEstimadoCentavos,
      ]) {
        expect(Number.isFinite(v)).toBe(true);
        expect(v).toBeGreaterThanOrEqual(0);
      }
      expect(faixas).toContain(resumo.faixa);
      expect(resumo.meses).toBeGreaterThanOrEqual(1);
      expect(resumo.meses).toBeLessThanOrEqual(12);
      expect(resumo.mesEstouro).toBeGreaterThanOrEqual(0);
      expect(resumo.mesEstouro).toBeLessThanOrEqual(12);
      expect(resumo.receitaTotalCentavos).toBe(
        estado.receitasCentavos.reduce((s, v) => s + v, 0),
      );
      expect(resumo.faixa).toBe(
        classificarFaixa(
          resumo.receitaTotalCentavos,
          resumo.tetoProporcionalCentavos,
          resumo.limiteAutomaticoProporcionalCentavos,
          resumo.limiteNovaOpcaoProporcionalCentavos,
        ),
      );
      const nota = notaVirada(estado);
      expect(nota).toBeGreaterThanOrEqual(0);
      expect(nota).toBeLessThanOrEqual(100);
      expect(calendarioVirada(estado)).toHaveLength(5);
      for (const alerta of alertasVirada(estado)) {
        expect(alerta.texto.length).toBeGreaterThan(0);
        expect(alerta.texto).not.toContain('NaN');
      }
      const relatorio = relatorioTexto(estado);
      expect(relatorio).not.toContain('NaN');
      expect(relatorio).not.toContain('undefined');
      const csv = exportarCSV(estado);
      expect(csv.split('\n')).toHaveLength(13);
      expect(csv).not.toContain('NaN');
    }
  });

  it('fuzz 1000: DAS, custo do empregado, proporcional e meses sempre finitos', () => {
    const r = rng(555);
    const atividades: Atividade[] = ['comercio', 'servicos', 'comercio-servicos'];
    for (let i = 0; i < 1000; i += 1) {
      const das = das2027(atividades[Math.floor(r() * 3)]!, Math.floor(r() * 1_000_000));
      for (const v of [das.inssCentavos, das.icmsCentavos, das.issCentavos, das.mensalCentavos, das.anualCentavos]) {
        expect(Number.isFinite(v)).toBe(true);
        expect(v).toBeGreaterThanOrEqual(0);
      }
      expect(das.anualCentavos).toBe(das.mensalCentavos * 12);
      const custo = custoSegundoEmpregado(Math.floor(r() * 1_000_000), Math.floor(r() * 20) - 3);
      expect(Number.isFinite(custo.mensalCentavos)).toBe(true);
      expect(custo.mesesRestantes).toBeGreaterThanOrEqual(0);
      expect(custo.mesesRestantes).toBeLessThanOrEqual(12);
      expect(custo.restante2027Centavos).toBe(custo.mensalCentavos * custo.mesesRestantes);
      const meses = mesesAtividade(Math.floor(r() * 30) - 10);
      expect(meses).toBeGreaterThanOrEqual(1);
      expect(meses).toBeLessThanOrEqual(12);
      const prop = proporcional(Math.floor(r() * 20_000_000), meses);
      expect(Number.isFinite(prop)).toBe(true);
      expect(prop).toBeGreaterThanOrEqual(0);
      expect(formatarBRL(Math.floor((r() - 0.5) * 1e10))).toMatch(/^-?R\$ [\d.]+,\d{2}$/);
    }
  });

  it('fuzz 1000: importarCSVReceitas e importarJSON com lixo nunca lançam exceção', () => {
    const r = rng(2026);
    const alfabeto = 'janeiro;fev;1234567890.,\n-abcR$ {}[]":';
    for (let i = 0; i < 1000; i += 1) {
      const texto = textoAleatorio(r, alfabeto, 400);
      const receitas = importarCSVReceitas(texto);
      if (receitas !== null) {
        expect(receitas).toHaveLength(12);
        for (const v of receitas) {
          expect(Number.isInteger(v)).toBe(true);
          expect(v).toBeGreaterThanOrEqual(0);
          expect(v).toBeLessThanOrEqual(LIMITES.valorCentavos);
        }
      }
      const estado = importarJSON(texto);
      expect(estado === null || typeof estado === 'object').toBe(true);
      // JSON válido mas com campos hostis também é rejeitado ou sanitizado.
      const hostil = JSON.stringify({
        versao: 1,
        negocio: textoAleatorio(r, 'abc', 200),
        atividade: 'comercio',
        mesAbertura2026: Math.floor(r() * 30) - 5,
        receitasCentavos: Array.from({ length: Math.floor(r() * 15) }, () =>
          Math.floor((r() - 0.5) * 1e12),
        ),
        dasPago2026Centavos: Math.floor((r() - 0.5) * 1e10),
        parametros: PARAMETROS_PADRAO,
        segundoEmpregado: { salarioCentavos: 0, mesInicio2027: 1 },
        checklist: [],
      });
      const importado = importarJSON(hostil);
      if (importado !== null) {
        expect(importado.receitasCentavos).toHaveLength(12);
        for (const v of importado.receitasCentavos) {
          expect(v).toBeGreaterThanOrEqual(0);
          expect(v).toBeLessThanOrEqual(LIMITES.valorCentavos);
        }
      }
    }
  });
});
