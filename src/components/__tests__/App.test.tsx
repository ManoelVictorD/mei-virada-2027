import { render, screen, fireEvent } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../../App';

describe('App — MEI Virada 2027', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('abre com a dor, a faixa do exemplo e o aviso do contador', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'MEI Virada 2027' })).toBeTruthy();
    expect(screen.getAllByText(/três faixas/).length).toBeGreaterThan(0);
    expect(screen.getByText(/Nova opção em janeiro — você está aqui/)).toBeTruthy();
    expect(screen.getAllByText(/confirme com o seu contador/).length).toBeGreaterThan(0);
  });

  it('mostra acerto, DAS 2027 e calendário com 29/01/2027', () => {
    render(<App />);
    expect(screen.getByText('Acerto estimado de 2026')).toBeTruthy();
    expect(screen.getByText('DAS mensal 2027')).toBeTruthy();
    expect(screen.getAllByText(/29\/01\/2027/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/31\/05\/2027/).length).toBeGreaterThan(0);
  });

  it('importar CSV de receitas muda a faixa', () => {
    render(<App />);
    const csv = Array.from({ length: 12 }, (_, i) => `${i + 1};5.000,00`).join('\n');
    fireEvent.change(screen.getByLabelText('CSV de receitas'), { target: { value: csv } });
    fireEvent.click(screen.getByRole('button', { name: 'Importar receitas do CSV' }));
    expect(screen.getByText(/Receitas importadas do CSV/)).toBeTruthy();
    expect(screen.getByText(/Dentro do teto — você está aqui/)).toBeTruthy();
  });

  it('checklist da virada pode ser marcado', () => {
    render(<App />);
    const caixa = screen.getAllByRole('checkbox')[0] as HTMLInputElement;
    expect(caixa.checked).toBe(false);
    fireEvent.click(caixa);
    expect(caixa.checked).toBe(true);
  });

  it('relatório aparece com fonte e faixa', () => {
    render(<App />);
    expect(screen.getByText(/Faixa da Resolução CGSN 198\/2026/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Baixar relatório' })).toBeTruthy();
  });
});
