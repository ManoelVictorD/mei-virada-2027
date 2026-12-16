# Teste adversário — MEI Virada 2027

Tentativas de quebrar o app como um adversário faria, e o resultado
esperado (coberto por teste automatizado quando indicado):

| Ataque | Resultado esperado |
|---|---|
| CSV com fórmula (`=SOMA(...)`) no mês ou no valor | Linha recusada na importação; exportação prefixa `'` em células que começam com `= + - @` |
| JSON de estado com receitas negativas, 13 meses ou tipos errados | Recusado pelo schema Zod, estado atual preservado |
| JSON gigante (> 5 MB) / CSV gigante (> 1 MB) | Recusado antes do parse completo |
| Nome do negócio com HTML/script | Renderizado como texto (React escapa); CSP bloqueia script inline |
| Receita exatamente em R$ 97.200,00 e R$ 97.200,01 | Faixas diferentes (automático × nova opção) — teste de fronteira ao centavo |
| Abertura em dezembro de 2026 com receita alta | Limites proporcionais a 1 mês; classificação coerente |
| DAS pago maior que o acerto bruto | Acerto nunca negativo (piso em zero) — fuzz |
| Valores absurdos (overflow de centavos) | `parseValor` recusa acima do limite; schema limita cada campo |
| Abrir a demo em iframe de outro site | Frame-buster barra; CSP sem `frame-ancestors` em meta (só header, para não sujar o console — A39) |
| Renderer tentando navegar para fora no Electron | `will-navigate` negado; só o repo do projeto abre externamente |
| Ler a receita de outro usuário | Não há outro usuário nem rede: estado é arquivo local 0600 / localStorage da própria origem |
