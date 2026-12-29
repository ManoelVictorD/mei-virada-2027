# Segurança — MEI Virada 2027

## Como reportar uma vulnerabilidade

Use o **Private Vulnerability Reporting** do GitHub deste repositório
(aba *Security* → *Report a vulnerability*):
https://github.com/ManoelVictorD/mei-virada-2027/security/advisories/new

Não abra issue pública com detalhe explorável antes da correção. O
mantenedor responde em até 7 dias corridos e credita quem reportou,
salvo pedido contrário.

## Modelo de segurança (resumo)

- **Local**: a única requisição de rede do app empacotado é a checagem
  de atualização nas Releases do GitHub (electron-updater), sem dado
  do estado (CSP `connect-src 'none'` no renderer). Receita, DAS e
  checklist vivem só na máquina do usuário.
- **Sem segredos**: não há conta, senha, token, certificado nem dado de
  terceiros. Apelido basta para o negócio.
- **Electron endurecido**: `contextIsolation`, `sandbox`,
  `nodeIntegration: false`, navegação externa negada (só o repositório
  do projeto abre no navegador do sistema), IPC mínimo com revalidação
  Zod no processo main — nunca se confia no renderer.
- **Entrada hostil**: CSV/JSON importados passam por schema com limites
  de tamanho e faixa; CSV exportado neutraliza injeção de fórmula.
- **Cadeia de suprimentos**: Actions fixadas por SHA com
  `actions.lock`, Dependabot com cooldown de 7 dias (30 para major),
  Gitleaks com `[extend] useDefault = true`, TruffleHog
  `--results=verified,unknown`, secret scanning + push protection,
  branch protection sem force-push e com os checks do CI.
- **Console silencioso (A39)**: a demo é aberta em Chromium headless no
  CI e qualquer mensagem de console ou requisição externa reprova.

Detalhes e ameaças por superfície em [THREAT-MODEL.md](THREAT-MODEL.md);
resposta a incidente em [docs/INCIDENT-RESPONSE.md](docs/INCIDENT-RESPONSE.md);
matriz de testes em [docs/MATRIZ-TESTES.md](docs/MATRIZ-TESTES.md).

## Versões suportadas

A versão mais recente publicada (branch `main`) recebe correções.

## Integridade do instalador (29/12/2026, SSDF PS.2)

A release publica instaladores dos três sistemas com `SHA256SUMS` assinado
com cosign keyless e SBOM por sistema com atestação de proveniência. Antes
de instalar, confira o hash do instalador contra o `SHA256SUMS` da release
e a assinatura dele com cosign, conforme o passo a passo em
`docs/DESKTOP.md`; o atualizador confere o sha512 publicado em
`latest*.yml` servido por HTTPS. Hash que não confere significa instalador
fora do processo: não execute. Revisão periódica do processo de assinatura
na rotação de especialistas, registrada porque não há certificado pago de
assinatura de código e a integridade descansa nessas verificações.
