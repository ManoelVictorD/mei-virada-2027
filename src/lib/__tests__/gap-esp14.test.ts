// Fechamento ESP-14 de 22/12/2026 (frente B2): soak acelerado do
// nucleo, migracao entre versoes do schema, drill de restore e sondas
// da sessao exploratoria registrada em
// docs/SESSAO-EXPLORATORIA-2026-12-22.md, executando no CI (npm test).
// O soak do desktop com IPC real roda em scripts/ipc-real-check.mjs
// no job ipc-real do CI.
import { describe, expect, it } from "vitest";
import { exportarCSV, importarCSVReceitas, resumoVirada } from "../core";
import { ESTADO_DEMO } from "../demo";
import { importarJSON } from "../validate";

describe("soak acelerado do nucleo", () => {
  it("3000 resumos variados sem degradar nem vazar memoria", () => {
    const inicio = Date.now();
    const heapAntes = process.memoryUsage().heapUsed;
    for (let i = 0; i < 3000; i += 1) {
      const estado = structuredClone(ESTADO_DEMO);
      estado.receitasCentavos = estado.receitasCentavos.map(
        (valor, mes) => valor + ((i + mes) % 97) * 100,
      );
      const resumo = resumoVirada(estado);
      expect(resumo.acertoEstimadoCentavos).toBeGreaterThanOrEqual(0);
      expect(Number.isInteger(resumo.acertoEstimadoCentavos)).toBe(true);
    }
    expect(Date.now() - inicio).toBeLessThan(30_000);
    expect(process.memoryUsage().heapUsed - heapAntes)
      .toBeLessThan(128 * 1024 * 1024);
    expect(resumoVirada(structuredClone(ESTADO_DEMO)))
      .toEqual(resumoVirada(structuredClone(ESTADO_DEMO)));
  });
});

describe("migracao entre versoes do schema com rollback", () => {
  it("versao antiga, futura ou ausente e recusada sem corromper o atual", () => {
    const backup = JSON.stringify(ESTADO_DEMO);
    for (const versao of [0, 2, 99, "1", null]) {
      expect(importarJSON(JSON.stringify({ ...ESTADO_DEMO, versao }))).toBeNull();
    }
    const semVersao: Record<string, unknown> = { ...ESTADO_DEMO };
    delete semVersao.versao;
    expect(importarJSON(JSON.stringify(semVersao))).toBeNull();
    expect(importarJSON(backup)).toEqual(ESTADO_DEMO);
  });
});

describe("drill de restore datado", () => {
  it("exporta, corrompe a copia e restaura do backup com mesmo resumo", () => {
    const backup = JSON.stringify(ESTADO_DEMO);
    expect(importarJSON(backup.slice(0, 80))).toBeNull();
    const restaurado = importarJSON(backup);
    expect(restaurado).toEqual(ESTADO_DEMO);
    expect(resumoVirada(restaurado as typeof ESTADO_DEMO))
      .toEqual(resumoVirada(structuredClone(ESTADO_DEMO)));
  });
});

describe("sondas da sessao exploratoria de 22/12/2026", () => {
  it("CSV com formula, mes repetido e valor absurdo nao entra", () => {
    expect(importarCSVReceitas("mes;valor\n1;=SOMA(A1:A9)")).toBeNull();
    expect(importarCSVReceitas("mes;valor\n13;100")).toBeNull();
    expect(importarCSVReceitas("mes;valor\n1;999999999999999")).toBeNull();
  });

  it("exportacao CSV nunca emite linha comecando com formula", () => {
    const estado = structuredClone(ESTADO_DEMO);
    estado.negocio = "=cmd|calc";
    const csv = exportarCSV(estado);
    for (const linha of csv.split("\n")) {
      expect(linha.startsWith("=cmd")).toBe(false);
    }
  });

  it("receita exatamente nas fronteiras muda de faixa ao centavo", () => {
    const naFronteira = structuredClone(ESTADO_DEMO);
    naFronteira.receitasCentavos = new Array<number>(12).fill(810_000);
    const umCentavoAcima = structuredClone(naFronteira);
    umCentavoAcima.receitasCentavos[11] += 1;
    expect(resumoVirada(naFronteira).faixa).not.toBe(
      resumoVirada(umCentavoAcima).faixa,
    );
  });
});
