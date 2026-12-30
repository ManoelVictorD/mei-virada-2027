// Validação Zod — renderer (importação/localStorage) e main do Electron
// (nunca se confia no renderer, baseline D2).
import { z } from 'zod';
import { LIMITES, dataValida } from './core';

const centavos = z.number().int().min(0).max(LIMITES.valorCentavos);
const dataIsoOuVazia = z.string().refine((v) => v === '' || dataValida(v), 'data inválida');

export const parametrosSchema = z.object({
  teto2026Centavos: centavos,
  limiteAutomaticoCentavos: centavos,
  limiteNovaOpcaoCentavos: centavos,
  piso2027Centavos: centavos,
  aliquotaComplementarBps: z.number().int().min(0).max(LIMITES.aliquotaBps),
  aliquotaMeBps: z.number().int().min(0).max(LIMITES.aliquotaBps),
  fonte: z.string().trim().max(LIMITES.fonte),
  fonteConferidaEm: dataIsoOuVazia,
});

export const itemChecklistSchema = z.object({
  marco: z.enum([
    'comunicacao-desenquadramento',
    'opcao-simei',
    'das-jan-jun',
    'dasn-2026',
    'segundo-empregado',
  ]),
  descricao: z.string().trim().max(300),
  responsavel: z.string().trim().max(80),
  dataPlanejada: dataIsoOuVazia,
  feito: z.boolean(),
});

export const estadoSchema = z.object({
  versao: z.literal(1),
  negocio: z.string().trim().max(LIMITES.negocio),
  atividade: z.enum(['comercio', 'servicos', 'comercio-servicos']),
  mesAbertura2026: z.number().int().min(0).max(12),
  receitasCentavos: z.array(centavos).length(12),
  dasPago2026Centavos: centavos,
  parametros: parametrosSchema,
  segundoEmpregado: z.object({
    salarioCentavos: centavos,
    mesInicio2027: z.number().int().min(1).max(12),
  }),
  checklist: z.array(itemChecklistSchema).max(30),
});

export function importarJSON(texto: string) {
  if (typeof texto !== 'string' || texto.length > 5_000_000) return null;
  try {
    const parsed = estadoSchema.safeParse(JSON.parse(texto));
    return parsed.success ? parsed.data : null;
  } catch {
    return null; // texto que não e JSON valido não vira estado aceito
  }
}
