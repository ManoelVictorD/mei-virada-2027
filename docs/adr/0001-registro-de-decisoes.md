# ADR 0001 — Registro de decisões de arquitetura

Status: aceito (2026-12-18, elevação ESP-02).

## Contexto
Simulador local da virada do teto do MEI: classifica a faixa da Resolução CGSN 198/2026 (retorno automático até R$ 97.200, nova opção até 29/01/2027 até R$ 110 mil, sem volta acima), estima o acerto de 2026, simula o DAS de 2027 e monta o calendário — 100% local, grátis, em pt-BR. evolui com auditorias recorrentes de especialistas
(ESP-01–21). Decisão relevante sem registro vira retrabalho e regressão.

## Decisão
Toda decisão estrutural (fronteira de módulo, dependência, formato de
dado, controle de segurança, superfície pública) ganha um ADR numerado
nesta pasta, com contexto, decisão, alternativas e consequência.
Núcleo de regra de negócio fica puro e testável; borda (UI, rede, disco)
depende do núcleo, nunca o contrário (fitness conferida nos testes).

## Consequência
Histórico auditável; revisão de arquitetura compara código × ADR.
