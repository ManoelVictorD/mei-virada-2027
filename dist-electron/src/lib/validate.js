"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.estadoSchema = exports.itemChecklistSchema = exports.parametrosSchema = void 0;
exports.importarJSON = importarJSON;
// Validação Zod — renderer (importação/localStorage) e main do Electron
// (nunca se confia no renderer, baseline D2).
const zod_1 = require("zod");
const core_1 = require("./core");
const centavos = zod_1.z.number().int().min(0).max(core_1.LIMITES.valorCentavos);
const dataIsoOuVazia = zod_1.z.string().refine((v) => v === '' || (0, core_1.dataValida)(v), 'data inválida');
exports.parametrosSchema = zod_1.z.object({
    teto2026Centavos: centavos,
    limiteAutomaticoCentavos: centavos,
    limiteNovaOpcaoCentavos: centavos,
    piso2027Centavos: centavos,
    aliquotaComplementarBps: zod_1.z.number().int().min(0).max(core_1.LIMITES.aliquotaBps),
    aliquotaMeBps: zod_1.z.number().int().min(0).max(core_1.LIMITES.aliquotaBps),
    fonte: zod_1.z.string().trim().max(core_1.LIMITES.fonte),
    fonteConferidaEm: dataIsoOuVazia,
});
exports.itemChecklistSchema = zod_1.z.object({
    marco: zod_1.z.enum([
        'comunicacao-desenquadramento',
        'opcao-simei',
        'das-jan-jun',
        'dasn-2026',
        'segundo-empregado',
    ]),
    descricao: zod_1.z.string().trim().max(300),
    responsavel: zod_1.z.string().trim().max(80),
    dataPlanejada: dataIsoOuVazia,
    feito: zod_1.z.boolean(),
});
exports.estadoSchema = zod_1.z.object({
    versao: zod_1.z.literal(1),
    negocio: zod_1.z.string().trim().max(core_1.LIMITES.negocio),
    atividade: zod_1.z.enum(['comercio', 'servicos', 'comercio-servicos']),
    mesAbertura2026: zod_1.z.number().int().min(0).max(12),
    receitasCentavos: zod_1.z.array(centavos).length(12),
    dasPago2026Centavos: centavos,
    parametros: exports.parametrosSchema,
    segundoEmpregado: zod_1.z.object({
        salarioCentavos: centavos,
        mesInicio2027: zod_1.z.number().int().min(1).max(12),
    }),
    checklist: zod_1.z.array(exports.itemChecklistSchema).max(30),
});
function importarJSON(texto) {
    if (typeof texto !== 'string' || texto.length > 5_000_000)
        return null;
    try {
        const parsed = exports.estadoSchema.safeParse(JSON.parse(texto));
        return parsed.success ? parsed.data : null;
    }
    catch {
        return null;
    }
}
