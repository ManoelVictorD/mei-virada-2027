# Resposta a incidente — MEI Virada 2027

Projeto local/offline, sem servidor e sem dados de terceiros: o raio de
um incidente é o repositório, a demo publicada e a máquina de quem usa.

## Cenários e resposta

1. **Vulnerabilidade reportada (PVR)**: reproduzir localmente, corrigir
   na `main` com teste de regressão, publicar nota no CHANGELOG e
   responder ao reportante. Sem issue pública com detalhe explorável
   antes da correção.
2. **Dependência comprometida** (alerta do Dependabot/Socket): fixar ou
   atualizar para versão limpa respeitando o cooldown (exceção só para
   correção de segurança ativa), rodar a suíte completa e o
   console-check antes do push.
3. **Segredo vazado no repo**: revogar o segredo na origem primeiro,
   depois remover do histórico; secret scanning + push protection e
   Gitleaks/TruffleHog no CI são a detecção. Nunca só apagar o arquivo.
4. **Demo (Pages) adulterada ou fora do ar**: o uptime abre issue;
   republicar a partir da `main` verificada (workflow de Pages) e
   conferir o conteúdo servido (título e faixa do exemplo).
5. **Canário disparado (A49)**: alguém acessou a URL do canário —
   tratar como leitura indevida do repositório: revisar acessos,
   rotacionar qualquer credencial relacionada e registrar o ocorrido.
   Nunca acessar a URL do canário para "testar".
6. **Erro de cálculo com impacto fiscal**: corrigir o núcleo com teste
   na fronteira exata, registrar no CHANGELOG em linguagem simples o
   que mudou e reforçar no README o aviso de confirmar com o contador.

## Pós-incidente

Registrar causa raiz e a trava nova (teste, CI ou baseline) que impede
a repetição — correção sem trava de regressão não fecha o incidente.
