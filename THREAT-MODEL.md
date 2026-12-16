# Threat Model — MEI Virada 2027

Desktop local/offline (Electron + React) e demo web estática no GitHub
Pages, com o mesmo código. Ativos: a receita mês a mês do MEI, o DAS
pago, parâmetros e checklist (dado financeiro do usuário, só na
máquina dele) e a integridade do cálculo da faixa/acerto (decisão com
efeito fiscal). Não há servidor, conta, segredo nem dado de terceiros.

## Superfícies e mitigações

| Superfície | Ameaça | Mitigação |
|---|---|---|
| Renderer (demo/Electron) | XSS via nome do negócio, fonte ou CSV importado | React escapa por padrão; nenhum `dangerouslySetInnerHTML`; CSP `default-src 'none'`, `connect-src 'none'` |
| Importação CSV/JSON | Arquivo hostil (valores absurdos, fórmula, tamanho) | Schema Zod com limites, teto de 5 MB no JSON e 1 MB no CSV, valores não negativos; exportação neutraliza injeção de fórmula |
| IPC do Electron | Renderer comprometido tentando gravar estado arbitrário | IPC mínimo (carregar/salvar/info), revalidação Zod no main, escrita atômica 0600 na pasta de dados do usuário |
| Navegação | Link/redirect levando o app para fora | `will-navigate` negado; `window.open` negado, exceto o repositório do projeto no navegador do sistema; frame-buster na demo |
| Cálculo | Faixa errada por fronteira ou proporcional mal calculado | Núcleo puro testado nas fronteiras exatas (R$ 97.200,00 × R$ 97.200,01), fuzz de monotonicidade e acerto ≥ 0; parâmetros editáveis com fonte/data e aviso de confirmar com o contador |
| Cadeia de suprimentos | Dependência/Action comprometida | SHA + `actions.lock`, Dependabot com cooldown, auditoria de dependências, Socket, Scorecard, SBOM, CodeQL/Semgrep/Trivy no CI |
| Segredos no repo | Vazamento acidental | Gitleaks (histórico completo, `useDefault = true`), TruffleHog `--results=verified,unknown`, secret scanning + push protection |
| Privacidade | Receita vazando para rede/log | Zero requisições (CSP + verificação headless A39); estado local fora do repo (`.gitignore`); sem telemetria |

## A57–A64 — cobertura por catálogo e superfícies

Mapeamento conforme a baseline v2.24 (reescrito na auditoria quíntupla
de 16/12/2026 — a versão anterior rotulava A58–A63 com temas trocados).

- **A57 (cobertura por catálogo autoritativo):** superfície = desktop
  local/offline (Electron) + demo web estática, sem servidor, conta ou
  multiusuário. Ameaças do catálogo aplicáveis: XSS, injeção via
  arquivo importado (CSV/JSON hostil: tetos de tamanho, schema Zod,
  faixas numéricas, fuzz), cadeia de suprimentos, vazamento de dado
  local e erro de cálculo com impacto fiscal (dinheiro em centavos
  inteiros, fronteiras das três faixas testadas ao centavo,
  proporcional por meses de atividade, estimativas rotuladas com
  alíquota editável e fonte/data — nunca valor oficial). LGPD por
  desenho: minimização (apelido basta, sem CPF/CNPJ), dado financeiro
  só local, exportação é ação explícita do usuário, sem cookies,
  analytics ou terceiros. Classes de rede/servidor são N/A por
  superfície inexistente, não por improbabilidade. Cobertura é
  declarada por catálogo, nunca absoluta.
- **A58 (ASVS por nível de risco):** L1 aplicável (aplicativo local
  sem login nem dado de terceiros; não é pagamento nem saúde, logo
  L2/L3 N/A por superfície). Controles L1 presentes: validação de
  entrada em toda fronteira (renderer e main), codificação de saída
  (React, sem `dangerouslySetInnerHTML`), CSP `default-src 'none'` /
  `connect-src 'none'`, sem segredo no cliente.
- **A59 (LLM/agente/MCP):** N/A — superfície inexistente: o produto
  não tem IA, agente nem MCP, não lê conteúdo para um modelo e não
  executa instrução vinda de arquivo importado (importação é dado
  validado por schema, nunca comando).
- **A60 (KEV ∩ inventário diário):** inventário = `package-lock.json`
  + SBOM CycloneDX gerado no CI; Dependabot com cooldown, auditoria
  npm, Socket e Scorecard vigiam o inventário, e o cruzamento com o
  feed CISA KEV roda na auditoria diária do programa (match = correção
  imediata). Sem evidência de match aberto neste repo na auditoria de
  16/12/2026.
- **A61 (SLSA/proveniência de release):** GAP nomeado — não há release
  pública nem binário oficial distribuído (`publish: null` no
  `package.json`; AppImage/deb só são gerados localmente pelo próprio
  usuário, a partir do fonte, com `npm run dist`), logo não há
  artefato para assinar hoje. Antes de qualquer distribuição oficial
  de binário: build hospedado com provenance/attestation verificável,
  SBOM anexado, checksum SHA-256 publicado e atualização assinada —
  dono Pôti, prazo 2026-12-21 para o mecanismo de proveniência/checksum
  estar pronto e testado; distribuição sem isso é proibida.
- **A62 (superfícies cloud/K8s/IoT/mobile/desktop):** desktop é a
  superfície existente: `contextIsolation` + `sandbox` +
  `nodeIntegration: false` + `webSecurity`, preload mínimo via
  `contextBridge`, revalidação Zod no main (D2), escrita atômica 0600,
  `will-navigate`/`window.open` negados (exceto o repositório do
  projeto no navegador do sistema), CSP também por header de sessão.
  Atualização assinada: GAP nomeado em A61 (sem binário oficial, sem
  canal de update; o usuário atualiza recompilando do fonte ou
  recarregando a demo). Cloud/K8s/IoT/mobile: N/A por superfície
  inexistente. CI/CD que sustenta a superfície: permissões mínimas
  por workflow, `timeout-minutes` em todo job, Actions por SHA com
  `actions.lock` (inclui `workflows:` da trava do canário e
  `dependencies:` do checkout), zizmor, branch protection sem
  force-push e com checks obrigatórios.
- **A63 (humano: social/insider/físico):** sem equipe, pagamento ou
  mudança sensível operada por terceiros — dupla aprovação/callback
  N/A por superfície. O risco humano real é o aparelho do próprio MEI:
  estado financeiro em texto claro na pasta de dados do usuário
  (0600), sem cifra em repouso além da do sistema operacional —
  declarado, com exportação explícita para backup. Engenharia social
  fiscal (número falso se passando por contador/Receita) é mitigada
  no conteúdo: parâmetros com fonte/data e aviso de confirmar com o
  contador antes de decidir.
- **A64 (detecção/resposta exercitada):** detecção: canário A49
  (abaixo, trava estrita no CI), secret scanning + push protection,
  Gitleaks/TruffleHog, Dependabot alerts + security updates, uptime
  da demo e ZAP baseline no CI. Resposta: procedimento em
  [docs/INCIDENT-RESPONSE.md](docs/INCIDENT-RESPONSE.md); restore do
  estado = reimportar o JSON exportado (round-trip testado). GAP
  nomeado: tabletop/restore drill datado ainda não registrado —
  dono Pôti, prazo 2026-12-21.

## Canary token (A49)

- **Canary token (A49) plantado em 16/12/2026:** https://dpw8pp3scx3aicqtn7v9urfxm.canarytokens.com/ — tripwire de detecção (web bug, memo conforme o repositório); se alguém acessar, o alerta chega ao e-mail do mantenedor. Nunca acessada por nós; a trava `canary-trava` confere a presença aqui e no README sem acessar a URL.

## Verificação

Lint, typecheck, testes unitários/de componente/fuzz, build web e
Electron, pacote AppImage/deb com teste de fumaça, console silencioso
(A39) e os scans do CI rodam a cada push. Matriz de camadas de teste em
[docs/MATRIZ-TESTES.md](docs/MATRIZ-TESTES.md) (A65). Verificação ao vivo
do repositório e da demo registrada no log do lote de publicação.

## Canário A49

Canary token (web bug) A49 plantado em 16/12/2026 — tripwire de detecção: https://canarytokens.com/stuff/feedback/static/c79rnz2b4bjkmx92schfaof6w/contact.php (URL nunca acessada pela manutenção; o workflow `canary-trava.yml` confere a presença nos dois arquivos e falha se ela sumir em silêncio).
