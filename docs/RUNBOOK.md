# RUNBOOK de operacao: MEI Virada 2027 (ESP-20)

Superficie operada: demo web no GitHub Pages e aplicativo desktop Electron, local e offline, sem servidor e sem dados de terceiros. Procedimento derivado do
proprio repositorio (README, workflows, docs/SLO.md, docs/ROLLBACK.md,
SUPPORT.md e SECURITY.md) em 2026-12-23. Nada aqui inventa servico,
contato ou numero que o repositorio nao declare.

## Subida

`npm ci --ignore-scripts`, `npm run build:web` e `pages.yml` para a demo; desktop com `npm run build` e `npm run dist` (AppImage/deb), `dist:win` e `dist:mac` para os outros sistemas. Antes de publicar: CI verde no HEAD, design-lint e
orcamento de performance verdes, e conferencia visual da pagina ou
do painel quando a mudanca toca interface.

## Saude

`uptime.yml` confere a demo; CI roda testes, `npm run console-check`, visual-qa nos 3 viewports e o check de IPC real do Electron sob xvfb. Objetivo e orcamento de erro em docs/SLO.md.

## Sintomas e primeiros sinais

Pagina fora do ar ou com conteudo estranho, workflow de uptime ou de
CI em falha, relato de usuario pela issue ou pelo canal de seguranca,
e alerta de dependencia (Dependabot, CodeQL ou secret scanning).

## Onde olhar: logs, métricas e health

Aba Actions do repositorio (CI, Pages, uptime, ZAP), logs do servico
quando auto-hospedado, e docs/SLO.md para o objetivo medido. O
canario de seguranca do repositorio nunca e acessado nem citado por
URL neste procedimento.

## Diagnóstico passo a passo

1. Confirmar o sintoma na superficie real, sem acessar link suspeito.
2. Identificar o ultimo commit e a ultima release boa.
3. Separar falha de publicacao, de dependencia e de conteudo.
4. Reproduzir localmente antes de corrigir, com teste que falha.

## Mitigação

o raio de um incidente e o repositorio, a demo publicada e a maquina de quem usa: reproduzir localmente, corrigir, cobrir com teste e republicar; dado financeiro fica no aparelho (docs/INCIDENT-RESPONSE.md).

## Rollback

ultima release boa, redeploy da demo pelo `pages.yml` e instalador da release anterior no desktop, sem tocar o estado local do usuario (docs/ROLLBACK.md). Procedimento completo em docs/ROLLBACK.md.

## Alerta por taxa de queima do orçamento de erro

Com o orcamento de erro de docs/SLO.md: queima de 14,4x em janela de
1 h com confirmacao em 5 min pede mitigacao imediata; queima de 6x
em janela de 6 h com confirmacao em 30 min pede correcao no mesmo
dia. Abaixo disso, registrar e acompanhar no ciclo normal.

## Escalação

Mantenedor unico: Manoel Victor Duarte. issue pelos templates (SUPPORT.md); seguranca pelo reporte privado do GitHub (SECURITY.md).

## Pós-incidente

Registrar causa, impacto, correcao e teste de regressao no
CHANGELOG e, quando houver licao de processo, em
docs/INCIDENT-RESPONSE.md. Fechar so com CI verde no HEAD publicado
e a superficie conferida ao vivo.
