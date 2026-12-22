// ipc-real-check.mjs: IPC real do Electron, E2E da janela do desktop
// e soak (ESP-14, 22/12/2026). Lanca o app construído (dist +
// dist-electron) com playwright-core, usa a API do preload como o
// renderer usa: infoApp, salvarEstado e carregarEstado em ida e
// volta, recusa de estado hostil sem corromper o salvo e 200 ciclos
// salvar/carregar (soak acelerado) com teto de tempo e heap do main.
// Uso: xvfb-run -a node scripts/ipc-real-check.mjs
import { _electron } from "playwright-core";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const electronPath = require("electron");
const userData = mkdtempSync(join(tmpdir(), "mei-ipc-"));

function estadoValido(negocio) {
  return {
    versao: 1,
    negocio,
    atividade: "comercio-servicos",
    mesAbertura2026: 0,
    receitasCentavos: new Array(12).fill(860000),
    dasPago2026Centavos: 96000,
    parametros: {
      teto2026Centavos: 8100000,
      limiteAutomaticoCentavos: 9720000,
      limiteNovaOpcaoCentavos: 11000000,
      piso2027Centavos: 174300,
      aliquotaComplementarBps: 600,
      aliquotaMeBps: 600,
      fonte: "teste ipc",
      fonteConferidaEm: "2026-12-22",
    },
    segundoEmpregado: { salarioCentavos: 180000, mesInicio2027: 2 },
    checklist: [],
  };
}

function assert(condicao, mensagem) {
  if (!condicao) throw new Error(`FALHOU: ${mensagem}`);
}

const app = await _electron.launch({
  executablePath: electronPath,
  args: [".", "--no-sandbox", `--user-data-dir=${userData}`],
  timeout: 60000,
});
try {
  const janela = await app.firstWindow({ timeout: 60000 });
  await janela.waitForLoadState("domcontentloaded");
  const texto = await janela.evaluate(() => document.body.innerText.slice(0, 1000));
  assert(texto.length > 0, "janela do desktop sem conteudo");

  const resultado = await janela.evaluate(async (estado) => {
    const api = window.meiVirada2027;
    if (!api) return { erro: "preload sem api meiVirada2027" };
    const info = await api.infoApp();
    const salvou = await api.salvarEstado(estado);
    const carregado = await api.carregarEstado();
    const hostil = await api.salvarEstado({ versao: 99, negocio: "ataque" });
    const depoisDoAtaque = await api.carregarEstado();
    return { info, salvou, carregado, hostil, depoisDoAtaque };
  }, estadoValido("Negocio IPC"));
  assert(!resultado.erro, resultado.erro ?? "erro ipc");
  assert(resultado.info.platform.length > 0, "infoApp sem plataforma");
  assert(resultado.salvou === true, "salvarEstado valido recusado");
  assert(resultado.carregado?.negocio === "Negocio IPC", "carregarEstado nao devolveu o salvo");
  assert(resultado.hostil === false, "estado hostil foi aceito pelo main");
  assert(resultado.depoisDoAtaque?.negocio === "Negocio IPC", "ataque corrompeu o estado salvo");

  const heapAntes = await app.evaluate(() => process.memoryUsage().heapUsed);
  const inicio = Date.now();
  for (let i = 0; i < 200; i += 1) {
    const ok = await janela.evaluate(async (estado) => {
      const api = window.meiVirada2027;
      const salvou = await api.salvarEstado(estado);
      const carregado = await api.carregarEstado();
      return salvou === true && carregado?.negocio === estado.negocio;
    }, estadoValido(`Negocio soak ${i}`));
    assert(ok, `ciclo soak ${i} falhou`);
  }
  const duracaoMs = Date.now() - inicio;
  const heapDepois = await app.evaluate(() => process.memoryUsage().heapUsed);
  assert(duracaoMs < 120000, `soak lento demais: ${duracaoMs}ms`);
  assert(heapDepois - heapAntes < 128 * 1024 * 1024,
    `heap do main cresceu ${heapDepois - heapAntes} bytes no soak`);
  console.log(`OK: IPC real e janela do desktop (info, salvar, carregar, recusa hostil) e soak 200 ciclos em ${duracaoMs}ms, heap +${heapDepois - heapAntes} bytes.`);
} finally {
  await app.close();
}
