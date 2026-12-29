# Produto — MEI Virada 2027

Simulador local da virada do teto do MEI: classifica a faixa da Resolução CGSN 198/2026 (retorno automático até R$ 97.200, nova opção até 29/01/2027 até R$ 110 mil, sem volta acima), estima o acerto de 2026, simula o DAS de 2027 e monta o calendário — 100% local, grátis, em pt-BR.

## Persona
Quem sente a dor que este projeto resolve, no contexto de uso real
descrito no README. Sem persona inventada além do uso documentado.

## Métrica de sucesso
A tarefa principal conclui sem erro e sem vazamento: suíte verde,
console limpo, demonstração abrindo e fluxo principal executável de
ponta a ponta por um usuário novo seguindo o "Como usar".

## Critérios de aceite
- Fluxo principal funciona como documentado, com estados de erro claros.
- Nenhum dado sai do dispositivo/serviço sem necessidade declarada
  (ver PRIVACY.md quando aplicável).
- Acessível por teclado, com foco visível e movimento reduzido.
- Regressão coberta por teste automatizado no CI.

## ESP-01 Produto: práticas vigentes (passada de 26/12/2026)

Registro de produto sem número inventado: hipótese aparece como hipótese, sem amostra, usuário ou métrica afirmada. Medição é local quando existir, sem telemetria de terceiros.

### Feature toggles com ciclo de vida

Fonte: Hodgson e Fowler, Feature Toggles. Todo toggle admitido tem tipo, dono, prazo ou condição de remoção e teste nos dois estados; experimento só liga com hipótese e métrica de guarda registradas antes.

| Toggle | Tipo | Dono | Remoção | Teste nos dois estados |
|---|---|---|---|---|
| checagem de atualização nas Releases do GitHub no app empacotado | ops | mantenedor | remover se a distribuição passar a atualizar por outro canal provado | ligada sem dado do estado e desligada sem rede, teste nos dois estados |
| parâmetros editáveis da simulação, como piso projetado e alíquotas | ops | mantenedor | sem remoção, é premissa declarada revisada a cada decreto ou resolução | parâmetro padrão e parâmetro editado testados |

### Árvore de oportunidade e solução (OST)

North Star (definição registrada, sem telemetria afirmada): viradas de 2027 classificadas na faixa certa da Resolução CGSN 198/2026, com acerto estimado, DAS simulado e calendário montado antes do prazo de opção. Definição registrada sem telemetria coletada hoje; medição local, sem inventar dado.

Oportunidades a partir da dor real:
- quem passou de 81 mil em 2026 não sabe em qual das três faixas caiu
- prazo de nova opção até 29/01/2027 passa sem pedido e a volta fecha
- acerto de 2026 aparece como surpresa no ano seguinte
- calendário da virada vive espalhado entre contador e planilha

Soluções comparadas:

| Solução | Decisão | Motivo |
|---|---|---|
| simulador local com faixa, acerto, DAS e calendário numa tela | adotada | junta a conta aberta com fonte e parâmetro editável |
| resposta só da faixa, sem acerto nem calendário | descartada | faixa sem custo e sem prazo não decide nada |
| enviar a receita para serviço externo calcular | descartada | receita do negócio nunca sai da máquina |
| prometer a faixa oficial no lugar do Portal do Simples | descartada | simulação educativa declarada, oficial é o portal |

Hipótese e teste de suposição com limiar antes de construir: fronteira exata das faixas com calendário faz a pessoa pedir a nova opção dentro do prazo. Teste: receita fictícia na fronteira de 97.200; limiar hipotético de classificar a faixa e nomear o prazo sem ajuda. Sem amostra coletada.

### Kano (hipótese, sem amostra)

Classificação hipotética nas classes obrigatória, desempenho, atrativa, indiferente e reversa, sem questionário aplicado e sem coeficiente inventado. Regra de decisão: obrigatória incompleta reprova lançamento; indiferente e reversa só permanecem ou são recusadas com a justificativa registrada.

| Funcionalidade | Classe Kano | Justificativa |
|---|---|---|
| fronteiras exatas das três faixas, centavo a centavo | obrigatória | um centavo muda a faixa e o destino no Simei |
| receita nunca sai da máquina | obrigatória | dado do negócio é sensível por natureza |
| acerto estimado de 2026 com conta aberta | desempenho | quanto mais aberta a conta, mais confiança na estimativa |
| calendário da virada com prazos nomeados | desempenho | prazo visto é prazo cumprido |
| nota de preparo e checklist com responsável e data | atrativa | transforma simulação em plano sem pedir |
| custo do segundo empregado simulado | atrativa | responde a dúvida seguinte da virada |
| tema visual do simulador | indiferente | não muda faixa; justificativa registrada |
| exportar relatório em imagem | indiferente | texto exportável resolve; mantida só se custo baixo |
| pedir a nova opção pelo Simei no lugar da pessoa | reversa | ato oficial com credencial alheia; recusada |
| afirmar o DAS de 2027 como valor oficial fechado | reversa | piso projetado aguarda decreto; recusada |

### CD3: custo de atraso dividido pela duração

Custo de atraso por semana em ordem de grandeza declarada como estimativa de produto, unidade relativa de 1 a 10, sem dado financeiro medido. Duração até resultado utilizável em semanas. Fila ordenada da maior para a menor razão; dependência obrigatória e item de data fixa não são substituídos pela razão.

| Item candidato | Custo de atraso por semana (estimativa) | Duração até utilizável (semanas) | CD3 |
|---|---:|---:|---:|
| contagem regressiva dos prazos da virada com data de hoje declarada | 9 | 1 | 9,00 |
| comparação lado a lado das três faixas com o mesmo faturamento | 8 | 2 | 4,00 |
| importação guiada da receita mês a mês com conferência | 6 | 2 | 3,00 |
| simulação do segundo empregado com custo total aberto | 6 | 3 | 2,00 |
| relatório da virada pronto para levar ao contador | 4 | 2 | 2,00 |

### Pré-mortem

Premissa: daqui a um ano o produto fracassou de forma espetacular e pública. Causas plausíveis específicas, cada uma convertida em mitigação, sinal de alerta precoce ou decisão registrada, com dono:

- Causa: resolução ou decreto muda parâmetro e a simulação envelhece. Resposta: mitigação: parâmetro editável com fonte e data registradas; dono: mantenedor.
- Causa: pessoa confunde estimativa com valor oficial. Resposta: mitigação: aviso de simulação educativa e de conferir com contador; dono: mantenedor.
- Causa: fronteira de faixa erra por arredondamento. Resposta: sinal precoce: teste nas fronteiras exatas; decisão: centavo nunca arredonda faixa; dono: mantenedor.
- Causa: prazo de opção passa sem a pessoa voltar ao simulador. Resposta: mitigação: calendário com prazo nomeado e checklist com data; dono: mantenedor.
- Causa: receita importada em CSV entra no mês errado. Resposta: sinal precoce: acumulado e mês do estouro declarados; decisão: conferência antes de classificar; dono: mantenedor.

### Mapeamento de suposições

Cada crença classificada em desejabilidade, viabilidade ou factibilidade e posicionada por importância e evidência observável. O quadrante importante e sem evidência é testado primeiro; opinião sem observação conta como ausência de evidência.

| Suposição | Tipo | Importância | Evidência | Teste do quadrante importante sem evidência | Decisão registrada |
|---|---|---|---|---|---|
| MEI perto do teto quer saber a faixa antes de falar com o contador | desejabilidade | alta | baixa | receita fictícia de fronteira e observação da pergunta seguinte | perseverar se faixa e prazo fecharem a dúvida; pivotar a tela se não fecharem |
| receita mês a mês é fácil de reunir para simular | viabilidade | alta | média | montar o ano fictício por digitação e por CSV | simplificar a entrada onde travar |
| parâmetro editável absorve mudança de decreto sem nova versão | factibilidade | média | média | trocar piso e alíquota e conferir a conta | pivotar o modelo se a troca quebrar o calendário |
| calendário com prazo muda a ação dentro da janela de opção | desejabilidade | alta | baixa | cenário fictício na faixa de nova opção | reforçar prazo e checklist se forem ignorados no teste |
| acerto estimado com conta aberta gera confiança sem virar promessa | viabilidade | média | baixa | ler o acerto fictício e nomear o que é estimativa | reescrever rótulos onde estimativa parecer oficial |
| limite proporcional de quem abriu em 2026 é entendido | factibilidade | média | baixa | caso fictício de abertura no meio do ano | explicar o proporcional na tela se confundir |

### Mapa de impacto

Objetivo mensurável no centro, atores que podem ajudar ou bloquear, impacto como mudança de comportamento observável, entregável ligado a impacto nomeado e suposição testável, sem entrega órfã. Fonte: Gojko Adzic, Impact Mapping. Replanejamento registrado quando o impacto for atingido ou a entrega não mover o comportamento.

Objetivo: viradas de 2027 classificadas na faixa certa da Resolução CGSN 198/2026, com acerto estimado, DAS simulado e calendário montado antes do prazo de opção.

| Ator | Impacto (comportamento observável) | Entregável | Suposição testável |
|---|---|---|---|
| MEI que passou do teto em 2026 | identifica a faixa e age dentro do prazo de opção | classificação com fronteira exata e calendário | o caso de fronteira classifica e nomeia o prazo |
| contador do MEI | confere acerto e calendário com conta aberta | relatório em texto exportável | o relatório sustenta a conversa sem refazer a conta |
| mantenedor | atualiza parâmetro com fonte quando sair decreto | parâmetros editáveis registrados | a atualização é ajuste curto e testado |
| MEI que vai contratar | simula o segundo empregado antes de decidir | custo total aberto na simulação | a conta fecha com salário e encargos nomeados |

## ESP-01 Produto: teste de porta falsa e sensibilidade de preço de Van Westendorp (passada de 29/12/2026)

Registro de produto sem número inventado: hipótese aparece como hipótese, sem exposição feita, sem amostra coletada e sem demanda, clique ou preço afirmado como fato. As duas práticas desta passada completam as nove do catálogo ESP-01 neste repo.

### Teste de porta falsa

Candidata ainda sem demanda provada: aviso dos prazos da própria faixa da virada, nova opção pelo Simei até 29/01/2027 para a faixa intermediária, DAS de janeiro a junho de 2027 em dia e DASN-Simei de 2026 até 31/05/2027. Ponto de entrada real no calendário da virada da demonstração, logo abaixo da faixa classificada e da estimativa do acerto de 2026, sugerindo disponibilidade sem cobrar por algo inexistente. Fonte: Testing Business Ideas, seção 2.5 Fake Door.

- Hipótese declarada antes da exposição: quem descobriu a faixa em dezembro quer ser avisado de cada prazo que a faixa impõe, porque sem o pedido até 29/01/2027 a faixa intermediária não volta ao Simei.
- Limiar de decisão definido antes da exposição: construir só se, na janela registrada e encerrada antes de 29/01/2027, os pedidos de aviso superarem os cliques sem pedido e houver pedidos da faixa intermediária; expostos, cliques e pedidos anotados antes de decidir, sem a receita digitada sair da máquina.
- Clique leva a aviso honesto de que ainda não existe, com pedido de aviso opcional, sem cobrança e sem coleta além do pedido.
- Registro do resultado: hipótese, limiar, expostos, cliques e pedidos anotados nesta seção ao fim da janela; sem exposição feita até 29/12/2026, nenhum número é afirmado e a decisão fica pendente da janela.
- Retirada do artefato: a porta sai do ar ao fim da janela do teste, construída ou não a candidata, sem manter promessa no lugar onde a necessidade aparece.

### Sensibilidade de preço de Van Westendorp

Decisão de preço ainda sem faixa provada. Conceito precificado declarado antes da coleta: acompanhamento da virada do MEI com checklist por faixa da Resolução CGSN 198/2026, acerto de 2026 estimado com a conta aberta e calendário de prazos conferido. Unidade de cobrança declarada: reais por virada acompanhada, por CNPJ. Perfil e tamanho da amostra: MEI que faturou perto ou acima do teto de 2026 e contador com carteira de MEIs na mesma situação; amostra alvo declarada como estimativa de coleta: 30 respondentes desse perfil, sem amostra coletada até 29/12/2026. Fonte: CRAN, pacote pricesensitivitymeter, Van Westendorp Price Sensitivity Meter Analysis.

Quatro perguntas abertas, nesta ordem, sem valor sugerido na pergunta:
1. Barato demais a ponto de duvidar da qualidade: abaixo de que valor por virada você duvidaria que a faixa, o acerto e os prazos foram classificados pela regra certa?
2. Barato: a partir de que valor o acompanhamento pareceria barato diante de errar a faixa e pagar o acerto retroativo do ano inteiro?
3. Caro: a partir de que valor ele começaria a parecer caro, mas ainda cogitável antes de fechar o prazo de 29/01/2027?
4. Caro demais para considerar: acima de que valor você nem cogitaria pagar e deixaria a virada para a planilha solta e a memória do contador?

- Respostas fora da ordem crescente entre as quatro perguntas são contadas como inválidas, registradas com a contagem e excluídas das curvas por critério declarado antes da coleta, sem correção silenciosa do valor respondido.
- Leitura: curvas acumuladas das quatro respostas sobre a mesma escala de preço; faixa aceitável entre o ponto de barateza marginal e o ponto de encarecimento marginal; ponto de indiferença e ponto ótimo lidos só como referência de percepção, nunca como demanda provada.
- Decisão final cruzada com custo de manter o conceito, margem necessária e teste real de compra antes de qualquer preço virar oferta; percepção de preço sozinha não autoriza cobrar.
- Registro do resultado: conceito, unidade, perfil, tamanho da amostra, respostas inválidas, curvas, os quatro pontos e a decisão tomada anotados nesta seção quando a coleta rodar; sem coleta feita até 29/12/2026, nenhuma faixa é afirmada.
