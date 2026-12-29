# Privacidade — MEI Virada 2027

- **Telemetria de terceiros: nenhuma.** Sem analytics, pixel ou fonte
  externa rastreável na demonstração.
- **Dado local fica local.** O que a interface guarda no navegador
  (localStorage/IndexedDB, quando usa) serve só ao funcionamento no
  próprio dispositivo, com expiração e caminho de apagar/exportar na
  própria interface quando há dado do usuário.
- **Minimização:** só o campo necessário à tarefa; nada de CPF, senha
  ou dado sensível em log, URL ou armazenamento em claro.
- **Base legal e finalidade:** execução da tarefa pedida pelo usuário;
  nenhum compartilhamento com terceiros além do serviço que o próprio
  usuário configurar explicitamente.
- **Direitos:** apagar os dados locais do navegador encerra o
  tratamento local; dúvidas pelo canal do SECURITY.md.
- **Atualização do app desktop:** o aplicativo empacotado consulta as
  Releases do GitHub para verificar versão nova (electron-updater).
  A requisição leva o endereço IP e a versão do app ao GitHub, sem
  nenhum dado do estado local, que nunca sai da máquina. A demo web
  não faz essa consulta.

## Receita do negócio só no aparelho (29/12/2026, A190 e A192)

O estado com receitas, parâmetros e checklist fica num JSON local na pasta
de dados da pessoa usuária, escrito de forma atômica com permissão 0600.
Finalidade: classificar a faixa da virada e montar o calendário. Prazo:
enquanto a pessoa mantiver o aplicativo e o estado; apagar o estado ou
desinstalar encerra o tratamento local, e cópias em backup do próprio
aparelho seguem o ciclo de backup de quem usa, sem cópia nossa em servidor
para eliminar. A única rede do app empacotado é a checagem de atualização
nas Releases do GitHub, sem dado do estado. Não há conservação pelo artigo
16 da LGPD declarada por nós. Impacto (artigos 5, XVII, e 38): dado
financeiro existe, mas sem coleta por controlador, sem larga escala e sem
decisão automatizada sobre pessoa, não há operação de risco alto nossa que
exija relatório; o risco nomeado é o arquivo local em aparelho compartilhado,
mitigado por permissão restrita e por nada sair da máquina.
