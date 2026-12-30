import { useEffect, useMemo, useRef, useState } from 'react';
import {
  MESES,
  alertasVirada,
  calendarioVirada,
  custoSegundoEmpregado,
  das2027,
  diaDaSemana,
  exportarCSV,
  formatarBRL,
  formatarBps,
  formatarData,
  importarCSVReceitas,
  notaVirada,
  parsePercentualBps,
  parseValor,
  relatorioTexto,
  resumoVirada,
  type Atividade,
  type Estado,
} from './lib/core';
import { ESTADO_DEMO } from './lib/demo';
import { estadoSchema, importarJSON } from './lib/validate';

declare global {
  interface Window {
    meiVirada2027?: {
      carregarEstado: () => Promise<unknown>;
      salvarEstado: (estado: unknown) => Promise<boolean>;
      infoApp: () => Promise<{ version: string; platform: string }>;
    };
  }
}

const CHAVE_LOCAL = 'mei-virada-2027-estado-v1';

function carregarLocal(): Estado {
  try {
    const bruto = window.localStorage.getItem(CHAVE_LOCAL);
    if (bruto) {
      const parsed = estadoSchema.safeParse(JSON.parse(bruto));
      if (parsed.success) return parsed.data;
    }
  } catch {
    // estado local inválido cai para o exemplo rotulado
  }
  return ESTADO_DEMO;
}

function baixar(nome: string, conteudo: string, tipo: string): void {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  a.click();
  URL.revokeObjectURL(url);
}

function textoValor(centavos: number): string {
  return (centavos / 100).toFixed(2).replace('.', ',');
}

export default function App() {
  const [estado, setEstado] = useState<Estado>(carregarLocal);
  const [mensagem, setMensagem] = useState('');
  const [csvTexto, setCsvTexto] = useState('');
  const primeiraCarga = useRef(true);

  useEffect(() => {
    const ponte = window.meiVirada2027;
    if (!ponte) return;
    void ponte
      .carregarEstado()
      .then((bruto) => {
        const parsed = estadoSchema.safeParse(bruto);
        if (parsed.success) setEstado(parsed.data);
      })
      .catch(() => undefined); // leitura do estado salvo falhou: a tela segue com o exemplo rotulado
  }, []);

  useEffect(() => {
    if (primeiraCarga.current) {
      primeiraCarga.current = false;
      return;
    }
    try {
      window.localStorage.setItem(CHAVE_LOCAL, JSON.stringify(estado));
    } catch {
      // armazenamento cheio/indisponível: o app segue em memória
    }
    void window.meiVirada2027?.salvarEstado(estado).catch(() => undefined); // gravação local opcional: a classificação da faixa não depende dela
  }, [estado]);

  const resumo = useMemo(() => resumoVirada(estado), [estado]);
  const das = useMemo(
    () => das2027(estado.atividade, estado.parametros.piso2027Centavos),
    [estado.atividade, estado.parametros.piso2027Centavos],
  );
  const empregado = useMemo(
    () => custoSegundoEmpregado(estado.segundoEmpregado.salarioCentavos, estado.segundoEmpregado.mesInicio2027),
    [estado.segundoEmpregado],
  );
  const calendario = useMemo(() => calendarioVirada(estado), [estado]);
  const alertas = useMemo(() => alertasVirada(estado), [estado]);
  const nota = useMemo(() => notaVirada(estado), [estado]);
  const relatorio = useMemo(() => relatorioTexto(estado), [estado]);
  const percentualTeto =
    resumo.tetoProporcionalCentavos > 0
      ? Math.min(100, Math.round((resumo.receitaTotalCentavos / resumo.tetoProporcionalCentavos) * 100))
      : 0;

  const atualizar = (parcial: Partial<Estado>) => setEstado((e) => ({ ...e, ...parcial }));
  const atualizarParametros = (parcial: Partial<Estado['parametros']>) =>
    setEstado((e) => ({ ...e, parametros: { ...e.parametros, ...parcial } }));

  const campoValor = (
    rotulo: string,
    centavos: number,
    aplicar: (v: number) => void,
    ajuda?: string,
  ) => (
    <label className="campo">
      {rotulo}
      <input
        defaultValue={textoValor(centavos)}
        key={`${rotulo}-${centavos}`}
        inputMode="decimal"
        aria-label={rotulo}
        onBlur={(e) => {
          const v = parseValor(e.target.value);
          if (v !== null && v >= 0) aplicar(v);
          else e.target.value = textoValor(centavos);
        }}
      />
      {ajuda ? <small>{ajuda}</small> : null}
    </label>
  );

  const campoPercentual = (rotulo: string, bps: number, aplicar: (v: number) => void, ajuda?: string) => (
    <label className="campo">
      {rotulo}
      <input
        defaultValue={(bps / 100).toFixed(2).replace('.', ',')}
        key={`${rotulo}-${bps}`}
        inputMode="decimal"
        aria-label={rotulo}
        onBlur={(e) => {
          const v = parsePercentualBps(e.target.value);
          if (v !== null) aplicar(v);
          else e.target.value = (bps / 100).toFixed(2).replace('.', ',');
        }}
      />
      {ajuda ? <small>{ajuda}</small> : null}
    </label>
  );

  const faixas = [
    {
      id: 'dentro-do-teto',
      titulo: 'Dentro do teto',
      valor: `até ${formatarBRL(resumo.tetoProporcionalCentavos)}`,
      detalhe: 'Segue no Simei em 2027, já com o novo teto de R$ 110 mil. Sem acerto.',
      nivel: 'ok',
    },
    {
      id: 'automatico',
      titulo: 'Retorno automático',
      valor: `até ${formatarBRL(resumo.limiteAutomaticoProporcionalCentavos)}`,
      detalhe: 'Excesso de até 20%: volta ao Simei automaticamente em 2027, com DAS complementar sobre o excesso.',
      nivel: 'atencao',
    },
    {
      id: 'nova-opcao',
      titulo: 'Nova opção em janeiro',
      valor: `até ${formatarBRL(resumo.limiteNovaOpcaoProporcionalCentavos)}`,
      detalhe: 'Desenquadrado em 2026 (retroativo), mas volta ao Simei se pedir a opção até 29/01/2027.',
      nivel: 'erro',
    },
    {
      id: 'sem-volta',
      titulo: 'Sem volta',
      valor: `acima de ${formatarBRL(resumo.limiteNovaOpcaoProporcionalCentavos)}`,
      detalhe: 'Segue como microempresa no Simples Nacional em 2027, com acerto retroativo do ano inteiro.',
      nivel: 'erro',
    },
  ] as const;

  return (
    <main className="pagina">
      <header className="topo">
        <div>
          <p className="selo">MEI · virada de teto · Resolução CGSN 198/2026</p>
          <h1>MEI Virada 2027</h1>
          <p className="subtitulo">
            O teto sobe para R$ 110 mil só em 01/01/2027. Quem passou de R$ 81 mil em 2026 cai numa de
            três faixas, retorno automático até R$ 97.200, nova opção até 29/01/2027 até R$ 110 mil,
            sem volta acima disso. Descubra a sua, estime o acerto e monte o calendário da virada.
          </p>
        </div>
        <div className="nota" aria-label={`Nota de preparo para a virada: ${nota} de 100`}>
          <strong>{nota}</strong>
          <span>/100</span>
          <p>preparo para a virada</p>
        </div>
      </header>

      <p className="aviso">
        Simulação educativa, 100% local e gratuita: nenhum dado sai desta máquina. Os valores são
        estimativas com parâmetros editáveis e fonte registrada, <strong>confirme com o seu contador</strong>{' '}
        antes de agir. O exemplo aberto é fictício; troque pelos seus números.
      </p>
      {mensagem ? <p className="mensagem" role="status">{mensagem}</p> : null}

      <section aria-labelledby="titulo-faixa">
        <h2 id="titulo-faixa">1 · Sua faixa na virada</h2>
        <div className="grade">
          <label className="campo">
            Nome do negócio (apelido basta)
            <input
              value={estado.negocio}
              maxLength={120}
              aria-label="Nome do negócio"
              onChange={(e) => atualizar({ negocio: e.target.value })}
            />
          </label>
          <label className="campo">
            Atividade
            <select
              value={estado.atividade}
              aria-label="Atividade"
              onChange={(e) => atualizar({ atividade: e.target.value as Atividade })}
            >
              <option value="comercio">Comércio/indústria (ICMS)</option>
              <option value="servicos">Serviços (ISS)</option>
              <option value="comercio-servicos">Comércio + serviços (ICMS + ISS)</option>
            </select>
          </label>
          <label className="campo">
            Abertura do MEI
            <select
              value={estado.mesAbertura2026}
              aria-label="Mês de abertura em 2026"
              onChange={(e) => atualizar({ mesAbertura2026: Number(e.target.value) })}
            >
              <option value={0}>Já era MEI antes de 2026</option>
              {MESES.map((mes, i) => (
                <option key={mes} value={i + 1}>
                  Abriu em {mes} de 2026
                </option>
              ))}
            </select>
            <small>Quem abriu em 2026 tem limites proporcionais aos meses de atividade.</small>
          </label>
          {campoValor('DAS já pago em 2026 (R$)', estado.dasPago2026Centavos, (v) =>
            atualizar({ dasPago2026Centavos: v }),
          )}
        </div>

        <div className="barra" role="img" aria-label={`Receita de 2026 em ${percentualTeto}% do teto proporcional`}>
          <div className="barra-preenchida" style={{ width: `${percentualTeto}%` }} />
        </div>
        <p>
          Receita de 2026: <strong>{formatarBRL(resumo.receitaTotalCentavos)}</strong>, {percentualTeto}% do
          teto proporcional de {formatarBRL(resumo.tetoProporcionalCentavos)} ({resumo.meses} meses de
          atividade). Excesso: <strong>{formatarBRL(resumo.excessoCentavos)}</strong> (
          {formatarBps(resumo.excessoBps)} do teto).
        </p>

        <div className="faixas">
          {faixas.map((faixa) => (
            <article
              key={faixa.id}
              className={`faixa nivel-${faixa.nivel}${resumo.faixa === faixa.id ? ' ativa' : ''}`}
              aria-current={resumo.faixa === faixa.id ? 'true' : undefined}
            >
              <h3>{faixa.titulo}{resumo.faixa === faixa.id ? ': você está aqui' : ''}</h3>
              <p className="faixa-valor">{faixa.valor}</p>
              <p>{faixa.detalhe}</p>
            </article>
          ))}
        </div>

        <ul className="alertas">
          {alertas.map((alerta) => (
            <li key={alerta.texto} className={`alerta nivel-${alerta.nivel}`}>
              {alerta.texto}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="titulo-receita">
        <h2 id="titulo-receita">2 · Receita mês a mês de 2026</h2>
        <div className="tabela-rolagem">
          <table>
            <thead>
              <tr>
                <th>Mês</th>
                <th>Receita bruta (R$)</th>
                <th>Acumulado</th>
              </tr>
            </thead>
            <tbody>
              {MESES.map((mes, i) => {
                const acumulado = estado.receitasCentavos.slice(0, i + 1).reduce((s, v) => s + v, 0);
                return (
                  <tr key={mes}>
                    <td>{mes}{resumo.mesEstouro === i + 1 ? ', passou do teto aqui' : ''}</td>
                    <td>
                      <input
                        defaultValue={textoValor(estado.receitasCentavos[i] ?? 0)}
                        key={`${mes}-${estado.receitasCentavos[i] ?? 0}`}
                        inputMode="decimal"
                        aria-label={`Receita de ${mes} de 2026`}
                        onBlur={(e) => {
                          const v = parseValor(e.target.value);
                          if (v !== null && v >= 0) {
                            const receitas = [...estado.receitasCentavos];
                            receitas[i] = v;
                            atualizar({ receitasCentavos: receitas });
                          } else {
                            e.target.value = textoValor(estado.receitasCentavos[i] ?? 0);
                          }
                        }}
                      />
                    </td>
                    <td>{formatarBRL(acumulado)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <label className="campo largo">
          Importar receitas em CSV (uma linha por mês: mês;valor)
          <textarea
            value={csvTexto}
            rows={4}
            aria-label="CSV de receitas"
            placeholder={'janeiro;8.600,00\nfevereiro;8.600,00'}
            onChange={(e) => setCsvTexto(e.target.value)}
          />
        </label>
        <button
          type="button"
          className="botao"
          onClick={() => {
            const receitas = importarCSVReceitas(csvTexto);
            if (receitas) {
              atualizar({ receitasCentavos: receitas });
              setMensagem('Receitas importadas do CSV. Confira mês a mês antes de confiar na faixa.');
            } else {
              setMensagem('CSV sem nenhuma linha válida, use o formato mês;valor, por exemplo janeiro;8.600,00.');
            }
          }}
        >
          Importar receitas do CSV
        </button>
      </section>

      <section aria-labelledby="titulo-acerto">
        <h2 id="titulo-acerto">3 · Acerto estimado e DAS de 2027</h2>
        <div className="resumo">
          <div className="destaque">
            <span>Acerto estimado de 2026</span>
            <strong>{formatarBRL(resumo.acertoEstimadoCentavos)}</strong>
          </div>
          <div>
            <span>DAS mensal 2027</span>
            <strong>{formatarBRL(das.mensalCentavos)}</strong>
          </div>
          <div>
            <span>DAS anual 2027</span>
            <strong>{formatarBRL(das.anualCentavos)}</strong>
          </div>
          <div>
            <span>INSS (5% do piso)</span>
            <strong>{formatarBRL(das.inssCentavos)}</strong>
          </div>
          <div>
            <span>ICMS + ISS</span>
            <strong>{formatarBRL(das.icmsCentavos + das.issCentavos)}</strong>
          </div>
        </div>
        <p>{resumo.acertoExplicacao}</p>
        <p>
          <strong>Destino em 2027:</strong> {resumo.destino2027} Manter o DAS de janeiro a junho de 2027 em
          dia é a condição para manter o perdão do INSS do acerto.
        </p>
        <div className="grade">
          {campoPercentual(
            'Alíquota do DAS complementar (%)',
            estado.parametros.aliquotaComplementarBps,
            (v) => atualizarParametros({ aliquotaComplementarBps: v }),
            'Sobre o excesso, na faixa automática.',
          )}
          {campoPercentual(
            'Alíquota estimada de ME (%)',
            estado.parametros.aliquotaMeBps,
            (v) => atualizarParametros({ aliquotaMeBps: v }),
            'Sobre a receita, no desenquadramento retroativo.',
          )}
          {campoValor(
            'Piso de 2027 (R$)',
            estado.parametros.piso2027Centavos,
            (v) => atualizarParametros({ piso2027Centavos: v }),
            'Projeção aguardando decreto, ajuste quando sair o valor oficial.',
          )}
          {campoValor('Teto de 2026, ano cheio (R$)', estado.parametros.teto2026Centavos, (v) =>
            atualizarParametros({ teto2026Centavos: v }),
          )}
          {campoValor('Limite automático, ano cheio (R$)', estado.parametros.limiteAutomaticoCentavos, (v) =>
            atualizarParametros({ limiteAutomaticoCentavos: v }),
          )}
          {campoValor('Novo teto, ano cheio (R$)', estado.parametros.limiteNovaOpcaoCentavos, (v) =>
            atualizarParametros({ limiteNovaOpcaoCentavos: v }),
          )}
        </div>
        <label className="campo largo">
          Fonte dos parâmetros (com data)
          <textarea
            value={estado.parametros.fonte}
            rows={3}
            maxLength={300}
            aria-label="Fonte dos parâmetros"
            onChange={(e) => atualizarParametros({ fonte: e.target.value })}
          />
          <small>
            Conferida em {formatarData(estado.parametros.fonteConferidaEm)}. LC 238/2026 e Resolução CGSN
            198/2026, confira os valores vigentes no Portal do Simples Nacional.
          </small>
        </label>
      </section>

      <section aria-labelledby="titulo-calendario">
        <h2 id="titulo-calendario">4 · Calendário da virada</h2>
        <div className="faixas">
          {calendario.map((marco) => (
            <article key={marco.id} className={`faixa${marco.aplicavel ? ' ativa' : ''}`}>
              <h3>{marco.titulo}</h3>
              <p className="faixa-valor">{formatarData(marco.data)}</p>
              <p>{diaDaSemana(marco.data)}</p>
              <p>{marco.detalhe}</p>
            </article>
          ))}
        </div>

        <h3>2º empregado em 2027</h3>
        <div className="grade">
          {campoValor(
            'Salário do 2º empregado (R$)',
            estado.segundoEmpregado.salarioCentavos,
            (v) => atualizar({ segundoEmpregado: { ...estado.segundoEmpregado, salarioCentavos: v } }),
            'Zero se não for contratar.',
          )}
          <label className="campo">
            Mês de início em 2027
            <select
              value={estado.segundoEmpregado.mesInicio2027}
              aria-label="Mês de início do segundo empregado"
              onChange={(e) =>
                atualizar({
                  segundoEmpregado: { ...estado.segundoEmpregado, mesInicio2027: Number(e.target.value) },
                })
              }
            >
              {MESES.map((mes, i) => (
                <option key={mes} value={i + 1}>
                  {mes}
                </option>
              ))}
            </select>
          </label>
        </div>
        {empregado.salarioCentavos > 0 ? (
          <p>
            Custo mensal estimado: <strong>{formatarBRL(empregado.mensalCentavos)}</strong> (salário{' '}
            {formatarBRL(empregado.salarioCentavos)} + INSS patronal {formatarBRL(empregado.inssPatronalCentavos)}{' '}
            + FGTS {formatarBRL(empregado.fgtsCentavos)}). Nos {empregado.mesesRestantes} meses restantes de
            2027: <strong>{formatarBRL(empregado.restante2027Centavos)}</strong>.
          </p>
        ) : (
          <p>Informe um salário para estimar o custo do segundo empregado (salário + 3% de INSS patronal + 8% de FGTS).</p>
        )}

        <h3>Checklist da virada</h3>
        <ul className="checklist">
          {estado.checklist.map((item, i) => (
            <li key={item.marco}>
              <label>
                <input
                  type="checkbox"
                  checked={item.feito}
                  aria-label={`Marcar como feito: ${item.descricao}`}
                  onChange={(e) => {
                    const checklist = estado.checklist.map((c, j) =>
                      j === i ? { ...c, feito: e.target.checked } : c,
                    );
                    atualizar({ checklist });
                  }}
                />
                {item.descricao}
              </label>
              <div className="grade">
                <label className="campo">
                  Responsável
                  <input
                    value={item.responsavel}
                    maxLength={80}
                    aria-label={`Responsável por ${item.marco}`}
                    onChange={(e) => {
                      const checklist = estado.checklist.map((c, j) =>
                        j === i ? { ...c, responsavel: e.target.value } : c,
                      );
                      atualizar({ checklist });
                    }}
                  />
                </label>
                <label className="campo">
                  Data planejada
                  <input
                    type="date"
                    value={item.dataPlanejada}
                    aria-label={`Data planejada de ${item.marco}`}
                    onChange={(e) => {
                      const checklist = estado.checklist.map((c, j) =>
                        j === i ? { ...c, dataPlanejada: e.target.value } : c,
                      );
                      atualizar({ checklist });
                    }}
                  />
                </label>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="titulo-relatorio">
        <h2 id="titulo-relatorio">5 · Relatório e arquivos</h2>
        <pre className="relatorio">{relatorio}</pre>
        <div className="acoes">
          <button type="button" className="botao" onClick={() => baixar('mei-virada-2027-relatorio.txt', relatorio, 'text/plain')}>
            Baixar relatório
          </button>
          <button type="button" className="botao secundario" onClick={() => baixar('mei-virada-2027-receitas.csv', exportarCSV(estado), 'text/csv')}>
            Baixar receitas em CSV
          </button>
          <button
            type="button"
            className="botao secundario"
            onClick={() => baixar('mei-virada-2027-estado.json', JSON.stringify(estado, null, 2), 'application/json')}
          >
            Exportar estado (JSON)
          </button>
          <label className="botao secundario arquivo">
            Importar estado (JSON)
            <input
              type="file"
              accept="application/json"
              aria-label="Importar estado em JSON"
              style={{ display: 'none' }}
              onChange={(e) => {
                const arquivo = e.target.files?.[0];
                if (!arquivo) return;
                void arquivo
                  .text()
                  .then((texto) => {
                    const importado = importarJSON(texto);
                    if (importado) {
                      setEstado(importado);
                      setMensagem('Estado importado e validado.');
                    } else {
                      setMensagem('Arquivo recusado: não é um estado válido do MEI Virada 2027.');
                    }
                  })
                  .catch(() => setMensagem('Não foi possível ler o arquivo.'));
              }}
            />
          </label>
          <button
            type="button"
            className="botao secundario"
            onClick={() => {
              setEstado(ESTADO_DEMO);
              setMensagem('Exemplo fictício restaurado.');
            }}
          >
            Restaurar exemplo fictício
          </button>
        </div>
      </section>

      <footer className="rodape">
        <p>
          MEI Virada 2027, desktop local e offline, gratuito, em pt-BR. Sem CPF, sem CNPJ, sem senha:
          apelido basta e a receita nunca sai da máquina. Fontes: LC 238/2026 e Resolução CGSN 198/2026,
          registradas com data nos parâmetros. Confirme a faixa, o acerto e os prazos com o seu contador.
        </p>
      </footer>
    </main>
  );
}
