import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import {
  CHECKLIST_PADRAO,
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
  formatarBps,
  formatarData,
  importarCSVReceitas,
  mesesAtividade,
  notaVirada,
  parsePercentualBps,
  parseValor,
  proporcional,
  relatorioTexto,
  resumoVirada,
  type Estado,
} from '../core';
import { ESTADO_DEMO } from '../demo';
import { estadoSchema, importarJSON } from '../validate';

function estadoCom(receitaAnualCentavos: number, parcial: Partial<Estado> = {}): Estado {
  const mensal = Math.floor(receitaAnualCentavos / 12);
  const receitas = new Array<number>(12).fill(mensal);
  receitas[11] = receitaAnualCentavos - mensal * 11;
  return {
    versao: 1,
    negocio: 'Teste',
    atividade: 'comercio',
    mesAbertura2026: 0,
    receitasCentavos: receitas,
    dasPago2026Centavos: 0,
    parametros: { ...PARAMETROS_PADRAO },
    segundoEmpregado: { salarioCentavos: 0, mesInicio2027: 1 },
    checklist: CHECKLIST_PADRAO.map((i) => ({ ...i })),
    ...parcial,
  };
}

describe('dinheiro e percentuais', () => {
  it('formata BRL com milhar e centavos', () => {
    expect(formatarBRL(9_720_000)).toBe('R$ 97.200,00');
    expect(formatarBRL(0)).toBe('R$ 0,00');
    expect(formatarBRL(-150)).toBe('-R$ 1,50');
  });
  it('parseValor aceita formatos pt-BR', () => {
    expect(parseValor('8.600,00')).toBe(860_000);
    expect(parseValor('R$ 97.200,01')).toBe(9_720_001);
    expect(parseValor('7500')).toBe(750_000);
    expect(parseValor('7500.5')).toBe(750_050);
  });
  it('parseValor recusa lixo', () => {
    expect(parseValor('')).toBeNull();
    expect(parseValor('abc')).toBeNull();
    expect(parseValor('1,2,3')).toBeNull();
    expect(parseValor('=SOMA(A1)')).toBeNull();
  });
  it('percentuais em bps', () => {
    expect(parsePercentualBps('6')).toBe(600);
    expect(parsePercentualBps('6,5%')).toBe(650);
    expect(parsePercentualBps('101')).toBeNull();
    expect(formatarBps(2000)).toBe('20,00%');
  });
});

describe('datas', () => {
  it('valida de verdade', () => {
    expect(dataValida('2027-01-29')).toBe(true);
    expect(dataValida('2027-02-31')).toBe(false);
    expect(dataValida('29/01/2027')).toBe(false);
  });
  it('formata e dia da semana', () => {
    expect(formatarData('2027-05-31')).toBe('31/05/2027');
    expect(diaDaSemana('2027-01-29')).toBe('sexta-feira');
  });
});

describe('proporcional', () => {
  it('meses de atividade', () => {
    expect(mesesAtividade(0)).toBe(12);
    expect(mesesAtividade(1)).toBe(12);
    expect(mesesAtividade(7)).toBe(6);
    expect(mesesAtividade(12)).toBe(1);
  });
  it('limites proporcionais', () => {
    expect(proporcional(8_100_000, 12)).toBe(8_100_000);
    expect(proporcional(8_100_000, 6)).toBe(4_050_000);
    expect(proporcional(11_000_000, 6)).toBe(5_500_000);
  });
});

describe('classificação nas três faixas', () => {
  it('fronteiras exatas do ano cheio', () => {
    const teto = 8_100_000;
    const auto = 9_720_000;
    const opcao = 11_000_000;
    expect(classificarFaixa(teto, teto, auto, opcao)).toBe('dentro-do-teto');
    expect(classificarFaixa(teto + 1, teto, auto, opcao)).toBe('automatico');
    expect(classificarFaixa(auto, teto, auto, opcao)).toBe('automatico');
    expect(classificarFaixa(auto + 1, teto, auto, opcao)).toBe('nova-opcao');
    expect(classificarFaixa(opcao, teto, auto, opcao)).toBe('nova-opcao');
    expect(classificarFaixa(opcao + 1, teto, auto, opcao)).toBe('sem-volta');
  });
  it('dentro do teto: sem acerto', () => {
    const r = resumoVirada(estadoCom(7_200_000));
    expect(r.faixa).toBe('dentro-do-teto');
    expect(r.acertoEstimadoCentavos).toBe(0);
    expect(r.excessoCentavos).toBe(0);
  });
  it('automático: DAS complementar sobre o excesso', () => {
    const r = resumoVirada(estadoCom(9_000_000));
    expect(r.faixa).toBe('automatico');
    expect(r.excessoCentavos).toBe(900_000);
    expect(r.acertoEstimadoCentavos).toBe(54_000); // 6% de R$ 9.000
    expect(r.destino2027).toContain('automático');
  });
  it('nova opção: retroativo abatendo o DAS pago', () => {
    const r = resumoVirada(estadoCom(10_320_000, { dasPago2026Centavos: 96_000 }));
    expect(r.faixa).toBe('nova-opcao');
    expect(r.acertoEstimadoCentavos).toBe(619_200 - 96_000);
    expect(r.destino2027).toContain('29/01/2027');
  });
  it('sem volta acima de R$ 110 mil', () => {
    const r = resumoVirada(estadoCom(12_000_000));
    expect(r.faixa).toBe('sem-volta');
    expect(r.nivel).toBe('erro');
  });
  it('exatamente R$ 97.200 é automático; um centavo acima é nova opção', () => {
    expect(resumoVirada(estadoCom(9_720_000)).faixa).toBe('automatico');
    expect(resumoVirada(estadoCom(9_720_001)).faixa).toBe('nova-opcao');
  });
  it('abertura no meio do ano usa teto proporcional', () => {
    const r = resumoVirada(estadoCom(4_500_000, { mesAbertura2026: 7 }));
    expect(r.meses).toBe(6);
    expect(r.tetoProporcionalCentavos).toBe(4_050_000);
    expect(r.faixa).toBe('automatico'); // até 4.860.000 proporcionais
  });
  it('mês do estouro é detectado', () => {
    const e = estadoCom(0);
    e.receitasCentavos = new Array<number>(12).fill(800_000); // R$ 8.000/mês
    const r = resumoVirada(e);
    expect(r.mesEstouro).toBe(11); // acumulado passa de 81 mil em novembro
  });
  it('acerto nunca fica negativo', () => {
    const r = resumoVirada(estadoCom(10_000_000, { dasPago2026Centavos: 99_000_000 }));
    expect(r.acertoEstimadoCentavos).toBe(0);
  });
  it('demo cai na faixa da nova opção', () => {
    expect(resumoVirada(ESTADO_DEMO).faixa).toBe('nova-opcao');
    expect(resumoVirada(ESTADO_DEMO).receitaTotalCentavos).toBe(10_320_000);
  });
});

describe('DAS 2027 e 2º empregado', () => {
  it('comércio: INSS 5% + ICMS R$ 1', () => {
    const d = das2027('comercio', 174_300);
    expect(d.inssCentavos).toBe(8_715);
    expect(d.mensalCentavos).toBe(8_815);
    expect(d.anualCentavos).toBe(8_815 * 12);
  });
  it('serviços: INSS + ISS R$ 5', () => {
    expect(das2027('servicos', 174_300).mensalCentavos).toBe(9_215);
  });
  it('comércio + serviços: ICMS + ISS', () => {
    expect(das2027('comercio-servicos', 174_300).mensalCentavos).toBe(9_315);
  });
  it('custo do 2º empregado: salário + 3% + 8%', () => {
    const c = custoSegundoEmpregado(180_000, 2);
    expect(c.inssPatronalCentavos).toBe(5_400);
    expect(c.fgtsCentavos).toBe(14_400);
    expect(c.mensalCentavos).toBe(199_800);
    expect(c.mesesRestantes).toBe(11);
    expect(c.restante2027Centavos).toBe(199_800 * 11);
  });
  it('início em dezembro: 1 mês restante', () => {
    expect(custoSegundoEmpregado(180_000, 12).mesesRestantes).toBe(1);
  });
});

describe('calendário, alertas e nota', () => {
  it('calendário tem os cinco marcos com as datas da virada', () => {
    const cal = calendarioVirada(ESTADO_DEMO);
    expect(cal).toHaveLength(5);
    expect(cal.find((m) => m.id === 'opcao-simei')?.data).toBe('2027-01-29');
    expect(cal.find((m) => m.id === 'opcao-simei')?.aplicavel).toBe(true);
    expect(cal.find((m) => m.id === 'dasn-2026')?.data).toBe('2027-05-31');
  });
  it('opção não se aplica dentro do teto', () => {
    const cal = calendarioVirada(estadoCom(5_000_000));
    expect(cal.find((m) => m.id === 'opcao-simei')?.aplicavel).toBe(false);
    expect(cal.find((m) => m.id === 'comunicacao-desenquadramento')?.aplicavel).toBe(false);
  });
  it('alertas nomeiam a faixa e o contador', () => {
    const textos = alertasVirada(ESTADO_DEMO).map((a) => a.texto).join(' ');
    expect(textos).toContain('29/01/2027');
    expect(textos).toContain('contador');
  });
  it('nota sobe com checklist feito', () => {
    const antes = notaVirada(ESTADO_DEMO);
    const feito: Estado = {
      ...ESTADO_DEMO,
      checklist: ESTADO_DEMO.checklist.map((i) => ({ ...i, feito: true })),
    };
    expect(notaVirada(feito)).toBeGreaterThan(antes);
    expect(notaVirada(feito)).toBeLessThanOrEqual(100);
  });
});

describe('CSV e relatório', () => {
  it('exporta 12 meses', () => {
    const csv = exportarCSV(ESTADO_DEMO);
    expect(csv.split('\n')).toHaveLength(13);
    expect(csv).toContain('janeiro;8600,00');
  });
  it('importa por nome do mês', () => {
    const r = importarCSVReceitas('janeiro;8.600,00\nfevereiro;7.000,00');
    expect(r?.[0]).toBe(860_000);
    expect(r?.[1]).toBe(700_000);
    expect(r?.[2]).toBe(0);
  });
  it('importa por número e em sequência', () => {
    expect(importarCSVReceitas('3;1.000,00')?.[2]).toBe(100_000);
    expect(importarCSVReceitas('1.000,00\n2.000,00')?.[1]).toBe(200_000);
  });
  it('recusa CSV vazio ou hostil', () => {
    expect(importarCSVReceitas('')).toBeNull();
    expect(importarCSVReceitas('=SOMA(A1);x')).toBeNull();
    expect(importarCSVReceitas('janeiro;-5,00')).toBeNull();
  });
  it('relatório traz faixa, acerto, DAS e fonte', () => {
    const rel = relatorioTexto(ESTADO_DEMO);
    expect(rel).toContain('nova opção até 29/01/2027');
    expect(rel).toContain('Acerto estimado');
    expect(rel).toContain('CGSN 198/2026');
    expect(rel).toContain('contador');
  });
});

describe('validação do estado', () => {
  it('aceita o demo', () => {
    expect(estadoSchema.safeParse(ESTADO_DEMO).success).toBe(true);
  });
  it('recusa receitas com tamanho errado e valores negativos', () => {
    expect(estadoSchema.safeParse({ ...ESTADO_DEMO, receitasCentavos: [1, 2] }).success).toBe(false);
    expect(
      estadoSchema.safeParse({ ...ESTADO_DEMO, receitasCentavos: new Array(12).fill(-1) }).success,
    ).toBe(false);
  });
  it('importarJSON trata entrada hostil', () => {
    expect(importarJSON('não é json')).toBeNull();
    expect(importarJSON(JSON.stringify(ESTADO_DEMO))?.negocio).toContain('fictício');
    expect(importarJSON('x'.repeat(5_000_001))).toBeNull();
  });
});

describe('propriedades (fuzz)', () => {
  it('classificação é monotônica na receita', () => {
    const ordem = ['dentro-do-teto', 'automatico', 'nova-opcao', 'sem-volta'];
    fc.assert(
      fc.property(fc.nat({ max: 20_000_000 }), fc.nat({ max: 20_000_000 }), (a, b) => {
        const menor = Math.min(a, b);
        const maior = Math.max(a, b);
        const iMenor = ordem.indexOf(classificarFaixa(menor, 8_100_000, 9_720_000, 11_000_000));
        const iMaior = ordem.indexOf(classificarFaixa(maior, 8_100_000, 9_720_000, 11_000_000));
        return iMenor <= iMaior;
      }),
    );
  });
  it('parseValor nunca aceita e formata de volta sem perder centavos', () => {
    fc.assert(
      fc.property(fc.nat({ max: 50_000_000 }), (centavos) => {
        const texto = formatarBRL(centavos).replace('R$ ', '');
        return parseValor(texto) === centavos;
      }),
    );
  });
  it('acerto é sempre >= 0 para qualquer receita', () => {
    fc.assert(
      fc.property(fc.nat({ max: 30_000_000 }), fc.nat({ max: 5_000_000 }), (receita, dasPago) => {
        return resumoVirada(estadoCom(receita, { dasPago2026Centavos: dasPago })).acertoEstimadoCentavos >= 0;
      }),
    );
  });
});
