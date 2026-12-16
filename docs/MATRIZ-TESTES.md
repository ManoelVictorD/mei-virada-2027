# Matriz de testes (A65) — MEI Virada 2027

Camadas aplicáveis a um desktop local/offline (Electron + React) com
demo web estática. Cada camada tem teste/evidência ou N/A justificado
por superfície inexistente — nunca por improbabilidade.

| Camada | Cobertura | Evidência |
|---|---|---|
| Unidade (núcleo puro) | Faixas nas fronteiras ao centavo, proporcional, acerto, DAS 2027 por atividade, 2º empregado, calendário, CSV, relatório, datas e dinheiro | `src/lib/__tests__/core.test.ts` (Vitest) |
| Componente/UI | Abertura com a dor e a faixa do exemplo, importação CSV mudando a faixa, checklist, relatório | `src/components/__tests__/App.test.tsx` (Testing Library) |
| Propriedade/fuzz | Monotonicidade da classificação, ida-e-volta de `parseValor`/`formatarBRL`, acerto sempre ≥ 0 | fast-check no `core.test.ts` + job de fuzzing no CI |
| Validação de entrada | Schema Zod do estado, JSON/CSV hostis recusados | testes de `validate.ts` no `core.test.ts` |
| Lint + tipos | ESLint (incl. react-hooks) e `tsc` estrito | CI `lint + testes + build` |
| Build | Vite (web) + `tsc` do Electron + pacote AppImage/deb com teste de fumaça | CI (job de pacote) |
| Console silencioso (A39) | Demo aberta em Chromium headless: 0 mensagens, 0 requisições externas, fluxo CSV exercitado | `scripts/console-check.mjs` no CI |
| Segurança estática | CodeQL (security-extended), Semgrep, Trivy (arquivos + lockfiles) | workflows do CI |
| Segredos | Gitleaks (histórico completo, `useDefault = true`), TruffleHog `--results=verified,unknown`, secret scanning + push protection | CI + settings do repo |
| Dependências | Auditoria npm, Socket.dev, Dependabot com cooldown 7d/30d major, SBOM CycloneDX | CI + `.github/dependabot.yml` |
| Workflows | Actions por SHA + `actions.lock` verificado, zizmor, permissões mínimas, `timeout-minutes` em todo job | CI |
| Canário (A49) | Trava confere URL https do canário ou ressalva registrada em README + THREAT-MODEL (sem acessar a URL) | `canary-trava.yml` |
| Demo publicada | ZAP baseline, Scorecard, uptime com verificação de conteúdo | workflows `zap.yml`, `scorecard.yml`, `uptime.yml` |
| E2E desktop instalado | N/A parcial: sem instalador assinado multiplataforma; o pacote Linux é exercitado pelo teste de fumaça do AppImage no CI | job de pacote |
| API/servidor/banco | N/A — superfície inexistente: não há servidor, API nem banco; estado é JSON local validado | THREAT-MODEL |
| Firmware/HIL/IoT | N/A — superfície inexistente: nenhum hardware envolvido | — |
| Regressão | Trava canary (A49), trava A51 do Gitleaks, console silencioso (A39) e flags do TruffleHog conferidas no CI | workflows |
