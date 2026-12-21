# MEI Virada 2027

**O teto do MEI sobe para R$ 110 mil só em 01/01/2027 — quem passou de
R$ 81 mil em 2026 cai numa de três faixas, e errar a faixa custa caro.**
O MEI Virada 2027 classifica a sua faixa da **Resolução CGSN 198/2026**
(retorno automático ao Simei até **R$ 97.200**; nova opção até
**29/01/2027** para quem ficou entre R$ 97.200,01 e **R$ 110 mil**; sem
volta acima disso), estima o **acerto de 2026**, simula o **DAS de 2027**
com o novo piso e monta o **calendário da virada** — **local,
gratuito, em pt-BR.** A única requisição de rede do app empacotado é
a checagem de atualização nas Releases do GitHub, sem dado do estado;
a receita do seu negócio nunca sai da máquina.

▶ **Demonstração no navegador:** https://manoelvictord.github.io/mei-virada-2027/
(exemplo fictício rotulado, fica só no seu navegador)

## Captura de tela

![Captura de tela da interface do projeto](tests/visual-regression/baseline-desktop.png)

## A dor

A LC 238/2026 eleva o teto do MEI para R$ 110 mil a partir de
01/01/2027, mas 2026 continua com o teto de R$ 81 mil. Quem faturou
perto ou acima disso cai numa de três faixas da Resolução CGSN 198/2026:

- **até R$ 97.200** (excesso de até 20%): retorno **automático** ao
  Simei em 2027, com DAS complementar sobre o excesso;
- **de R$ 97.200,01 até R$ 110 mil**: desenquadramento **retroativo**
  em 2026, mas com **nova opção** pelo Simei pedida até **29/01/2027** —
  sem o pedido, não volta;
- **acima de R$ 110 mil**: **sem volta** ao Simei em 2027, seguindo como
  microempresa no Simples Nacional, com acerto retroativo do ano inteiro.

Some a isso a condição de manter o **DAS de janeiro a junho de 2027 em
dia** para manter o perdão do INSS do acerto, a **DASN-Simei de 2026
até 31/05/2027** e a permissão do **2º empregado** em 2027. Hoje isso
vive em planilha solta e na cabeça do contador; este simulador junta
faixa, acerto, DAS e calendário numa tela só, com a conta aberta.

> **Aviso:** simulação educativa e local, com parâmetros editáveis e
> fonte/data registradas. **Confirme a faixa, o acerto e os prazos com o
> seu contador** antes de agir — o valor oficial sai no Portal do
> Simples Nacional.

## O que ele faz

- **Receita mês a mês de 2026** (digitar ou importar CSV `mês;valor`),
  com acumulado, mês em que o teto estourou e limites **proporcionais**
  para quem abriu o MEI em 2026.
- **Classificação nas três faixas** com as fronteiras exatas
  (R$ 97.200,00 é automático; um centavo acima já é nova opção).
- **Acerto estimado de 2026**: DAS complementar sobre o excesso na
  faixa automática; estimativa retroativa sobre a receita, abatido o
  DAS já pago, nas faixas de desenquadramento — alíquotas editáveis.
- **DAS de 2027** com o novo piso (projeção editável de R$ 1.743,
  aguardando decreto): INSS de 5% + ICMS R$ 1 e/ou ISS R$ 5, por
  atividade, mensal e anual.
- **Calendário da virada**: comunicação do desenquadramento, opção até
  29/01/2027, DAS jan–jun/2027 em dia (perdão do INSS), DASN até
  31/05/2027 e custo do **2º empregado** (salário + INSS patronal de 3%
  + FGTS de 8%).
- **Checklist** com responsável e data, **nota de preparo**, relatório
  em texto, exportação/importação de estado em JSON e receitas em CSV.

## Como rodar

Pré-requisito: Node.js ≥ 24.24.0 (`scripts/setup-env.sh` prepara o
runtime no workspace, se precisar).

```bash
npm ci
npm run dev          # demo web local
npm test             # testes (unitários, componente e fuzz)
npm run lint
npm run build        # build web + Electron
npm run dev:electron # app desktop
npm run dist         # AppImage + deb (Linux)
```

## Segurança e privacidade

- **Offline por desenho**: CSP `connect-src 'none'`, zero requisições
  externas, console totalmente silencioso (verificado em CI, A39).
- Apelido basta: sem CPF, sem CNPJ, sem senha, sem certificado. A
  receita é dado financeiro — fica só na máquina (JSON 0600 no desktop,
  `localStorage` na demo).
- Electron com `contextIsolation`, `sandbox`, `nodeIntegration: false`,
  IPC mínimo revalidado com Zod no processo main.
- CSV exportado neutraliza injeção de fórmula; CSV/JSON importados são
  tratados como entrada hostil (limites, schema, fuzz nos testes).
- Detalhes em [SECURITY.md](SECURITY.md), [THREAT-MODEL.md](THREAT-MODEL.md)
  e na [matriz de testes](docs/MATRIZ-TESTES.md).

## Limites honestos

- O acerto é **estimativa** com alíquota editável: o cálculo oficial
  depende do anexo, do fator R e das regras do Portal do Simples
  Nacional — é conferência do contador.
- O piso de 2027 usado no DAS é **projeção** (R$ 1.743) aguardando
  decreto; ajuste o parâmetro quando o valor oficial sair.
- Os prazos padrão são parâmetros da simulação com fonte registrada; a
  regra vigente do seu caso é a do Portal e do seu contador.

## Canary token (A49)

- **Canary token (A49) plantado em 16/12/2026:** https://dpw8pp3scx3aicqtn7v9urfxm.canarytokens.com/ — tripwire de detecção (web bug, memo conforme o repositório); se alguém acessar, o alerta chega ao e-mail do mantenedor. Nunca acessada por nós; a trava `canary-trava` confere a presença aqui e no THREAT-MODEL sem acessar a URL.

## Licença

MIT — veja [LICENSE](LICENSE). Feito por Manoel Victor Duarte.

## Como usar

```bash
npm ci --ignore-scripts
npm start
npm run dev
```

Testes: rode a suíte do repositório antes de qualquer mudança (comando no `package.json`/CI). Contribuição: veja `CONTRIBUTING.md`.
