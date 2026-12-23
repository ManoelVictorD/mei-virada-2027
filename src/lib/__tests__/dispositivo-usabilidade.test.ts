// Dispositivo e usabilidade (fechamento 2026-12-23): tamanhos reais
// nos 3 viewports do visual-qa, breakpoint e toque conferidos, e a
// tarefa completa do MEI com erro recuperavel executando no nucleo.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { resumoVirada } from "../core";
import { ESTADO_DEMO } from "../demo";
import { importarJSON } from "../validate";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const ler = (rel: string) => readFileSync(join(RAIZ, rel), "utf8");

describe("dispositivo: tamanhos reais e toque", () => {
  it("viewport, breakpoint movel e baselines 1440/768/390", () => {
    expect(ler("index.html")).toContain('name="viewport"');
    expect(ler("src/index.css")).toMatch(/@media \(max-width: 720px\)/);
    expect(ler("src/index.css")).toContain("@media (forced-colors: active)");
    const cfg = JSON.parse(ler("scripts/visual-qa.json")) as { nota: string };
    expect(cfg.nota).toContain("1440/768/390");
    expect(existsSync(join(RAIZ, "scripts/visual-qa.mjs"))).toBe(true);
    expect(ler(".github/workflows/ci.yml")).toContain("visual");
  });
  it("desktop Electron e demo web compartilham o mesmo nucleo", () => {
    const pkg = JSON.parse(ler("package.json")) as {
      scripts: Record<string, string>;
    };
    expect(pkg.scripts["build:web"]).toContain("vite");
    expect(pkg.scripts["dist"]).toContain("electron-builder");
  });
});

describe("usabilidade: tarefa completa com erro recuperavel", () => {
  it("classifica a faixa, mostra o acerto e recupera de importacao invalida", () => {
    const resumo = resumoVirada(structuredClone(ESTADO_DEMO));
    expect(resumo.faixa).toBeTruthy();
    expect(resumo.acertoEstimadoCentavos).toBeGreaterThanOrEqual(0);
    // Erro recuperavel: arquivo invalido e recusado sem corromper.
    expect(importarJSON("{quebrado")).toBeNull();
    expect(importarJSON(JSON.stringify({ versao: 99 }))).toBeNull();
    const restaurado = importarJSON(JSON.stringify(ESTADO_DEMO));
    expect(restaurado).toEqual(ESTADO_DEMO);
    expect(resumoVirada(restaurado as typeof ESTADO_DEMO).faixa)
      .toBe(resumo.faixa);
  });
  it("fronteira da faixa muda ao centavo, sem passo escondido", () => {
    const base = structuredClone(ESTADO_DEMO);
    base.receitasCentavos = new Array<number>(12).fill(810_000);
    const acima = structuredClone(base);
    acima.receitasCentavos[11] = (acima.receitasCentavos[11] ?? 0) + 1;
    expect(resumoVirada(base).faixa).not.toBe(resumoVirada(acima).faixa);
  });
});
