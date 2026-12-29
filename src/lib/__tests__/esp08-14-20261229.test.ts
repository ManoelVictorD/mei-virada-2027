// ESP-08 e ESP-14 de 29/12/2026: janela do Electron e caso de uso da faixa.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { classificarFaixa, parseValor, resumoVirada } from '../core';
import { ESTADO_DEMO } from '../demo';

const main = readFileSync('electron/main.ts', 'utf-8');
const preload = readFileSync('electron/preload.ts', 'utf-8');

describe('recursos experimentais desligados e ponte minima', () => {
  it('toda janela nasce sem experimentalFeatures e sem Blink extra', () => {
    expect(main).toContain('experimentalFeatures: false');
    expect(main).toContain("enableBlinkFeatures: ''");
    expect(main).not.toMatch(/experimentalFeatures:\s*true/);
    expect(main.match(/new BrowserWindow/g)).toHaveLength(1);
  });
  it('preload expoe tres funcoes nomeadas e nenhum canal livre', () => {
    expect(preload).toContain('contextBridge.exposeInMainWorld');
    for (const nome of ['carregarEstado', 'salvarEstado', 'infoApp']) {
      expect(preload).toContain(nome);
    }
    expect(preload).not.toMatch(/exposeInMainWorld\([^,]+,\s*ipcRenderer\)/);
    expect(preload).not.toMatch(/\bsend\s*:/);
    expect(preload).not.toMatch(/\bon\s*:/);
    expect(preload.match(/ipcRenderer\.invoke/g)).toHaveLength(3);
  });
});

describe('caso de uso da virada e adivinhacao de erro', () => {
  it('principal na faixa da nova opcao, alternativo dentro do teto, excecao acima', () => {
    expect(resumoVirada(ESTADO_DEMO).faixa).toBe('nova-opcao');
    expect(classificarFaixa(5000000, 8100000, 9720000, 11000000)).toBe('dentro-do-teto');
    expect(classificarFaixa(12000000, 8100000, 9720000, 11000000)).toBe('sem-volta');
    expect(classificarFaixa(9720000, 8100000, 9720000, 11000000)).toBe('automatico');
  });
  it('valor digitado errado nao vira receita inventada', () => {
    expect(parseValor('abc')).toBeNull();
    expect(parseValor('')).toBeNull();
    expect(parseValor('R$ 1.234,56')).toBe(123456);
  });
});
