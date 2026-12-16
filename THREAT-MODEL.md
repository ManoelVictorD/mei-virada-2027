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

- **A57 (catálogo de ameaças):** superfície = desktop local + demo web
  estática. Ameaças do catálogo aplicáveis: XSS, injeção via arquivo
  importado, cadeia de suprimentos, vazamento de dado local e erro de
  cálculo com impacto fiscal — tratadas acima. Sem servidor, sem
  autenticação e sem multiusuário: classes de ameaça de rede/servidor
  são N/A por superfície inexistente, não por improbabilidade.
- **A58 (entrada hostil):** todo CSV/JSON é tratado como hostil —
  limites de tamanho, schema fechado, faixas numéricas e fuzz nos
  testes (`importarJSON`, `importarCSVReceitas`, `parseValor`).
- **A59 (integridade do cálculo):** dinheiro em centavos inteiros,
  fronteiras das três faixas testadas ao centavo, proporcional por
  meses de atividade testado, estimativas rotuladas com alíquota
  editável e fonte/data — nunca apresentadas como valor oficial.
- **A60 (privacidade/LGPD):** minimização por desenho — apelido basta,
  sem CPF/CNPJ; dado financeiro só local; exportação é ação explícita
  do usuário; sem cookies, sem analytics, sem terceiros.
- **A61 (Electron):** `contextIsolation` + `sandbox` +
  `nodeIntegration: false`, preload mínimo via `contextBridge`,
  validação no main (D2), CSP também por header de sessão.
- **A62 (CI/CD):** permissões mínimas por workflow, `timeout-minutes`
  em todo job, Actions por SHA com lock (inclui a entrada `workflows:`
  da trava do canário e `dependencies:` do checkout), zizmor auditando
  os workflows, branch protection sem PR exigido, sem force-push e com
  os checks obrigatórios.
- **A63 (detecção):** canário A49 (abaixo), secret scanning, Dependabot
  alerts + security updates, uptime da demo e ZAP baseline no CI.
- **A64 (resposta):** procedimento em
  [docs/INCIDENT-RESPONSE.md](docs/INCIDENT-RESPONSE.md); canário A49
  como tripwire de leitura indevida do repositório.

## Canary token (A49)

**PENDENTE (ressalva registrada em 16/12/2026):** a criação do token
pela rota web do canarytokens.org (web bug, alerta para o e-mail de
monitoramento do mantenedor) foi tentada na publicação e ficou aguardando
aprovação do envio; nenhuma URL foi inventada e nenhuma URL de canário
foi acessada. Assim que o token for gerado, a URL https entra aqui e no
README (conferência A49 repo a repo, trava `canary-trava`).

## Verificação

Lint, typecheck, testes unitários/de componente/fuzz, build web e
Electron, pacote AppImage/deb com teste de fumaça, console silencioso
(A39) e os scans do CI rodam a cada push. Matriz de camadas de teste em
[docs/MATRIZ-TESTES.md](docs/MATRIZ-TESTES.md) (A65). Verificação ao vivo
do repositório e da demo registrada no log do lote de publicação.
