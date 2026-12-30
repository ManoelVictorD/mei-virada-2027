# SLO e recuperação — MEI Virada 2027

- **Objetivo:** demonstração/serviço disponível e íntegro; orçamento
  de erro mensal de 1% das verificações de uptime (quando há uptime).
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.

## Capacidade de aplicativo local (29/12/2026, A190 e A192)

Sem serviço de demanda variável: o aplicativo roda no aparelho de cada
pessoa, com instância única travada para duas janelas não disputarem o
mesmo estado, e a demonstração web é página estática. Números próprios: 0
processos residentes nossos, estado local com teto de 64 MiB validado no
processo principal e checagem de atualização que falha em silêncio sem rede,
sem impedir o uso local. Pico de download de instalador é do GitHub
Releases. Não há Kubernetes nem carga replicada no repositório, buscado em
29/12/2026, logo orçamento de interrupção de pods é N/A por superfície
inexistente.

## Quando chamar uma pessoa (ESP-20, 2026-12-30)

Pessoa é chamada aqui somente com urgência, ação possível e impacto visível juntos. Urgência é a classificação de faixa, o acerto estimado ou o calendário da virada saindo errado enquanto ainda existe prazo para o MEI optar, retornar ou se preparar. Ação possível é quem atender conseguir corrigir a regra, retirar a estimativa ou avisar quem já simulou antes da janela fechar. Impacto visível é o usuário vendo faixa falsa e tomando decisão fiscal em cima dela. Estado local perdido com retorno ao exemplo rotulado, ícone trocado e captura divergente não chamam ninguém; são registro de correção, porque não afirmam faixa que a resolução não sustenta.
