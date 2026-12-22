# Sessão exploratória com charter (22/12/2026, ESP-14)

Charter: tentar quebrar a virada do MEI como um usuário apressado e
como um adversário, nas fronteiras de faixa, na importação CSV e JSON
e na exportação, procurando erro silencioso de faixa ou de acerto.

Áreas sondadas e resultado:

1. Fronteira ao centavo: receita anual exatamente em R$ 97.200,00
   fica na faixa automática e um centavo acima muda para nova opção.
   Sem defeito. Sonda permanente em
   `src/lib/__tests__/gap-esp14.test.ts`.
2. CSV hostil: fórmula no valor, mês 13 e valor absurdo são recusados
   na importação, sem receita parcial silenciosa. Sem defeito. Sonda
   permanente no mesmo arquivo.
3. Exportação CSV: nenhuma linha emitida começa com fórmula. Sem
   defeito. Sonda permanente no mesmo arquivo.
4. JSON de outra versão do schema: versão antiga, futura ou ausente
   é recusada e o estado atual permanece legível pelo backup. Sem
   defeito. Sonda permanente no mesmo arquivo.
5. Repetição longa do cálculo (soak acelerado): 3000 resumos variados
   sem degradar, acerto nunca negativo e resultado determinístico ao
   final. Sem defeito.

Nenhum defeito novo encontrado nesta sessão; as sondas viraram teste
permanente executando no CI, para a sessão não virar só relato.
