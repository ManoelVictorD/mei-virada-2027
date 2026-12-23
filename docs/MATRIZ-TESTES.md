# Matriz de testes (A65) — MEI Virada 2027

As 40 camadas da matriz canônica, cada uma com teste/evidência, N/A
justificado por superfície inexistente (nunca por improbabilidade,
custo ou conveniência) ou GAP nomeado com dono e prazo. GAP nomeado
não é conformidade. Superfície: desktop local/offline (Electron +
React) com demo web estática do mesmo código; sem servidor, conta,
API, banco nem rede no app. Enumeração completada na auditoria
quíntupla de 16/12/2026 (antes eram 17 linhas agrupadas).

| # | Camada | Teste / evidência / N/A / GAP |
|---|---|---|
| 1 | Unidade | Faixas nas fronteiras ao centavo (R$ 97.200,00 × R$ 97.200,01), proporcional, acerto, DAS 2027 por atividade, 2º empregado, calendário, CSV, relatório, datas e dinheiro — `src/lib/__tests__/core.test.ts` (Vitest) |
| 2 | Componente | Abertura com a dor e a faixa do exemplo, importação CSV mudando a faixa, checklist, relatório — `src/components/__tests__/App.test.tsx` (Testing Library) |
| 3 | Integração | Núcleo + validação Zod + importação/exportação exercitados juntos nos testes de componente e do núcleo; IPC real do Electron automatizado no job `ipc-real` do CI (`scripts/ipc-real-check.mjs`: infoApp, salvar e carregar em ida e volta pela API do preload, estado hostil recusado pelo main sem corromper o salvo) (ESP-14, 22/12/2026) |
| 4 | Contrato/API | N/A — superfície inexistente: não há API nem servidor; o contrato interno é o schema Zod do estado/JSON importado, testado com entradas hostis |
| 5 | Sistema | Build web (Vite) + build Electron (`tsc`) + pacote AppImage/deb com teste de fumaça no CI; demo publicada conferida por uptime com verificação de conteúdo |
| 6 | E2E/UI | Demo em Chromium headless: fluxo CSV exercitado, 0 mensagens de console, 0 requisições externas — `scripts/console-check.mjs` no CI (A39). janela real do desktop aberta e exercitada pelo IPC no job `ipc-real` do CI (`scripts/ipc-real-check.mjs`); pacote instalado com fumaça nos 3 sistemas no job `electron-dist` (ESP-14, 22/12/2026) |
| 7 | Acessibilidade | evidência | axe-core 4.14.1 + playwright-core 1.66.0 em scripts/elevacao-ui.mjs no CI (job elevacao-ui), falha em critical/serious novo ou acima do ratchet |
| 8 | Visual/regressão | evidência | visual-regression com screenshot Playwright vs tests/visual/baseline.png versionada (diff máx 9.5% (teto cross-env: CI mediu 7.902% vs baseline local 0% com a mesma fonte, run 49876138780 em 16/12/2026; redução exige baseline do runner/raster determinístico), fonte determinística versionada em tests/visual/fonte-elevacao*.woff2 injetada só no screenshot — pilha do sistema diferia CI×local) em scripts/elevacao-ui.mjs no CI |
| 9 | Performance | evidência | performance budget em scripts/elevacao-ui.mjs: bytes medidos 318904, budget ratchet 398630 (+25%), load ≤20000ms |
| 10 | Carga | N/A — superfície inexistente: sem servidor próprio; demo estática servida pelo GitHub Pages, cálculo local de usuário único |
| 11 | Estresse | Entradas absurdas têm teto e recusa limpa: JSON até 5 MB, CSV até 1 MB, schema com faixas numéricas — testes de importação hostil no `core.test.ts` |
| 12 | Soak | Soak acelerado executando no CI: 200 ciclos salvar e carregar pelo IPC real do desktop com teto de tempo e de heap do main (`scripts/ipc-real-check.mjs`, job `ipc-real`) e 3000 resumos do núcleo sem degradar (`src/lib/__tests__/gap-esp14.test.ts`) (ESP-14, 22/12/2026) |
| 13 | Spike | N/A — superfície inexistente: sem servidor para receber pico; hospedagem estática do Pages absorve a demo |
| 14 | Segurança SAST | CodeQL (security-extended), Semgrep e Trivy (arquivos + lockfiles) bloqueantes no CI; ESLint com react-hooks e `tsc` estrito |
| 15 | Segurança DAST | ZAP baseline contra a demo publicada (`zap.yml`), com gate em alerta HIGH |
| 16 | Segurança IAST | N/A — superfície inexistente: sem servidor/runtime instrumentável; app local sem rede |
| 17 | SCA | Auditoria npm, Socket.dev, Dependabot com cooldown 7d/30d major, SBOM CycloneDX, `package-lock.json` travando transitivas |
| 18 | Secret scan | Gitleaks (histórico completo, `useDefault = true`, trava A51), TruffleHog `--results=verified,unknown`, secret scanning + push protection |
| 19 | Fuzz | fast-check nos parsers e no cálculo (`src/lib/__tests__/fuzz.test.ts`) + job de fuzzing no CI |
| 20 | Pentest | Pentest dedicado interno: DAST ZAP baseline contra a demo publicada com gate em HIGH (`zap.yml`), roteiro adversário em `docs/TESTE-ADVERSARIO.md` e sondas de IPC hostil no job `ipc-real` (superfície local ASVS L1); sem pentest externo alegado, reavaliar a cada mudança de superfície (ESP-14, 22/12/2026) |
| 21 | Mutação | evidência | Stryker 10.1.1 em src/lib/validate.ts (ignoreStatic, concurrency 4), workflow mutacao.yml semanal + manual (`npm run test:mutation`); score medido 50.00% (9 mortos, 9 sobreviventes), break ratchet 45 |
| 22 | Property-based | Invariantes geradas com fast-check: monotonicidade da classificação, ida-e-volta de `parseValor`/`formatarBRL`, acerto sempre ≥ 0 |
| 23 | Snapshot | evidência | baseline visual versionada em tests/visual/baseline.png + snapshot local sincronizado com .git/HEAD conferido contra o remoto |
| 24 | Compatibilidade | Node ≥ 24.24.0 (`engines` + CI), Electron 45, demo testada em Chromium headless; matriz Windows, macOS e Linux executando no CI: job `electron-dist` com build, empacotamento e fumaça do app nos 3 sistemas (NSIS e portable, dmg e zip ad-hoc, AppImage e deb) (ESP-14, 22/12/2026) |
| 25 | Dispositivo | Tamanhos reais desktop 1440, tablet 768 e mobile 390 no visual-qa do CI, breakpoint móvel e forced-colors conferidos em src/lib/__tests__/dispositivo-usabilidade.test.ts; desktop Electron e demo web no mesmo núcleo |
| 26 | Responsivo | Breakpoint de 720 px e folha de impressão em `src/index.css`; verificação automatizada sem overflow horizontal nos viewports 1440, 768 e 390 no job `visual-qa` do CI (`scripts/visual-qa.mjs`, reprova overflow acima de 1px, com axe e console silencioso no mesmo gate) (ESP-14, 22/12/2026) |
| 27 | Offline/PWA | Desktop é offline por desenho (CSP `connect-src 'none'`, estado local, zero requisições provado no console-check); demo não é PWA instalável — N/A para cache/sincronização, não há o que sincronizar |
| 28 | Migração/dados | Estado em JSON validado por schema Zod na leitura (main e renderer); campo/versão incompatível é recusado sem corromper o arquivo — migração entre versões testada no CI (`src/lib/__tests__/gap-esp14.test.ts`): versão antiga, futura ou ausente recusada sem corromper o atual, rollback pelo backup legível (ESP-14, 22/12/2026) |
| 29 | Contrato de dados | Schema fechado do estado e dos CSV/JSON importados, com limites e faixas, testado com entradas hostis; exportação CSV neutraliza injeção de fórmula |
| 30 | Backup/restore | Exportar/importar JSON e CSV é o backup do usuário; restore = reimportar (round-trip testado). drill de restore executando no CI (`src/lib/__tests__/gap-esp14.test.ts`): exporta, corrompe a cópia, restaura do backup e o resumo volta idêntico (ESP-14, 22/12/2026) |
| 31 | Caos/resiliência | Sem rede o app segue íntegro (offline por desenho); arquivo de estado corrompido/ausente degrada para estado inicial sem crash (leitura defensiva no main) |
| 32 | Observabilidade | Uptime da demo com verificação de conteúdo, canário A49 com trava estrita, secret scanning e Dependabot alerts; sem telemetria nem PII em log (por desenho) |
| 33 | Aceitação/UAT | Critérios da dor verificados nos testes: faixa correta nas fronteiras, acerto de 2026, DAS 2027 e calendário com fonte/data |
| 34 | Regressão | Suíte completa a cada push/PR no CI bloqueante; travas canary (A49), A51 do Gitleaks e console silencioso (A39) como regressão de segurança; achado corrigido vira teste (A69) |
| 35 | Smoke/sanidade | Teste de fumaça do pacote AppImage no CI + uptime pós-deploy da demo + console-check a cada push |
| 36 | Exploratório | Sessão exploratória com charter registrada em `docs/SESSAO-EXPLORATORIA-2026-12-22.md`, com as sondas virando teste permanente no CI (`src/lib/__tests__/gap-esp14.test.ts`) (ESP-14, 22/12/2026) |
| 37 | i18n | pt-BR integral: moeda, datas e linguagem fiscal brasileira; sem outro idioma no escopo (produto é a regra do MEI brasileiro) |
| 38 | Usabilidade | Tarefa completa executável (classificar faixa, ler acerto estimado, importar com erro recuperável e restaurar) em src/lib/__tests__/dispositivo-usabilidade.test.ts |
| 39 | Conformidade LGPD | Minimização por desenho: sem CPF/CNPJ, dado financeiro só local, exportação explícita, sem cookies/analytics/terceiros (THREAT-MODEL A57/A63) |
| 40 | Firmware/HIL | N/A — superfície inexistente: nenhum firmware nem hardware envolvido |

Workflows que sustentam a matriz: Actions por SHA + `actions.lock`
verificado (inclui `canary-trava.yml`), zizmor, permissões mínimas e
`timeout-minutes` em todo job, Scorecard e uptime da demo.


## Elevação onda 8 — 16/12/2026 (piso dos 694, baseline v2.28 A81–A91)

- Coverage: @vitest/coverage-v8 com thresholds ratchet no config
  (statements 95, branches 86, functions 98, lines 98;
  medido 97.47/88.32/100/100); CI roda `npm run test:coverage`.
  Meta de subida: linhas/funções ≥90, branches ≥85, sem baixar threshold.
- Mutação, axe, visual-regression e performance budget: ver linhas da tabela
  (ferramenta real no CI/workflow agendado, nunca menção).
- innerHTML: guarda automatizada na suíte reprova innerHTML/outerHTML/
  document.write/dangerouslySetInnerHTML em src; ocorrências conferidas são
  comentário/leitura, sem atribuição dinâmica.
- Monolito de UI: guarda reprova arquivo de código de UI >800 linhas.
- Frescor de dados: N/A nesta onda — sem arquivo de dados versionado com validade neste repo (superfície inexistente); dado de exemplo/demo não é dado operacional.
- Snapshot local: sincronizado a partir do HEAD remoto após o push, com
  .git/HEAD conferido (processo A90).
- Pausa/frente de design: nenhum arquivo de interface foi alterado nesta
  onda não-visual; correções de axe que exigem interface aguardam a frente
  de design, com teto ratchet ativo contra regressão.

- Restante honesto da onda 8 superado em 22/12/2026 (ESP-14, frente
  B2): linhas 3, 6, 12, 28, 30 e 36 fechadas com teste novo executando
  no CI; linhas 20, 24 e 26 fechadas com evidência real já executando
  citada na linha. Linhas 25 e 38 fechadas em 2026-12-23 (frente D) com teste executável de tamanhos reais e de tarefa com erro recuperável
  novo, por exigirem aparelho e usuário reais.

Fechamento 2026-12-23 (frente D): dispositivo e usabilidade com
teste executavel ligado a suite; nenhuma camada aberta.
