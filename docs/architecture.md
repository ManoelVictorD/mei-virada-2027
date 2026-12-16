# Arquitetura — MEI Virada 2027

Um único código React serve ao desktop (Electron) e à demo web
(GitHub Pages). Sem servidor, sem rede, sem banco.

```
src/lib/core.ts      núcleo puro: faixas, proporcional, acerto, DAS 2027,
                     2º empregado, calendário, alertas, nota, CSV, relatório
src/lib/validate.ts  schema Zod do estado (renderer e main do Electron)
src/lib/demo.ts      exemplo fictício rotulado (faixa da nova opção)
src/App.tsx          interface: faixa, receita mês a mês, acerto/DAS,
                     calendário + checklist, relatório e arquivos
electron/main.ts     janela endurecida, IPC mínimo, estado em JSON 0600
electron/preload.ts  contextBridge com 3 funções
scripts/             console-check (A39) e setup do runtime
```

## Decisões

- **Núcleo puro e testável**: nenhuma função lê relógio ou rede;
  dinheiro em centavos inteiros; datas ISO validadas de verdade.
- **Parâmetros editáveis com fonte/data**: teto, limites das faixas,
  piso de 2027 e alíquotas são dados, não constantes escondidas — a
  regra muda, o usuário ajusta e registra a fonte.
- **Estado único versionado** (`versao: 1`), validado por Zod em toda
  entrada (localStorage, arquivo importado e IPC do Electron).
- **Offline por desenho**: CSP `connect-src 'none'`; a demo e o
  desktop funcionam sem internet depois de carregados/instalados.
- **Identidade própria**: ameixa, lima e magenta; tipografia do sistema
  (nenhuma fonte externa é baixada).
