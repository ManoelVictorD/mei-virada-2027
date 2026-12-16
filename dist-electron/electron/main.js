"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// MEI Virada 2027 — processo main do Electron.
// Estado (negócio, receitas, parâmetros, checklist) num único JSON na pasta de dados
// do usuário, escrita atômica 0600, validado com Zod no main (D2: nunca se
// confia no renderer). Nenhuma requisição de rede é feita pelo app.
const electron_1 = require("electron");
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const validate_1 = require("../src/lib/validate");
const LIMITE_ESTADO_BYTES = 64 * 1024 * 1024;
function caminhoEstado() {
    const dir = electron_1.app.getPath('userData');
    (0, node_fs_1.mkdirSync)(dir, { recursive: true });
    return (0, node_path_1.join)(dir, 'mei-virada-2027-estado.json');
}
function criarJanela() {
    const janela = new electron_1.BrowserWindow({
        width: 1220, height: 860, minWidth: 900, minHeight: 620,
        title: 'MEI Virada 2027',
        webPreferences: {
            preload: (0, node_path_1.join)(__dirname, 'preload.js'),
            contextIsolation: true, nodeIntegration: false, sandbox: true,
            webSecurity: true, allowRunningInsecureContent: false,
        },
    });
    janela.webContents.on('will-navigate', (evento) => evento.preventDefault());
    janela.webContents.setWindowOpenHandler(({ url }) => {
        if (url.startsWith('https://github.com/ManoelVictorD/mei-virada-2027')) {
            void electron_1.shell.openExternal(url);
        }
        return { action: 'deny' };
    });
    void janela.loadFile((0, node_path_1.join)(__dirname, '..', '..', 'dist', 'index.html'));
}
electron_1.app.whenReady().then(() => {
    electron_1.session.defaultSession.webRequest.onHeadersReceived((detalhes, callback) => {
        callback({
            responseHeaders: {
                ...detalhes.responseHeaders,
                'Content-Security-Policy': [
                    "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; worker-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
                ],
                'X-Content-Type-Options': ['nosniff'],
                'Referrer-Policy': ['no-referrer'],
            },
        });
    });
    electron_1.ipcMain.handle('estado:carregar', () => {
        const caminho = caminhoEstado();
        if (!(0, node_fs_1.existsSync)(caminho))
            return null;
        try {
            const bruto = (0, node_fs_1.readFileSync)(caminho, 'utf-8');
            if (bruto.length > LIMITE_ESTADO_BYTES)
                return null;
            const parsed = validate_1.estadoSchema.safeParse(JSON.parse(bruto));
            return parsed.success ? parsed.data : null;
        }
        catch {
            return null;
        }
    });
    electron_1.ipcMain.handle('estado:salvar', (_evento, estado) => {
        const parsed = validate_1.estadoSchema.safeParse(estado);
        if (!parsed.success)
            return false;
        const conteudo = JSON.stringify(parsed.data);
        if (conteudo.length > LIMITE_ESTADO_BYTES)
            return false;
        const caminho = caminhoEstado();
        const temporario = `${caminho}.tmp`;
        (0, node_fs_1.writeFileSync)(temporario, conteudo, { encoding: 'utf-8', mode: 0o600 });
        (0, node_fs_1.renameSync)(temporario, caminho);
        return true;
    });
    electron_1.ipcMain.handle('app:info', () => ({ version: electron_1.app.getVersion(), platform: process.platform }));
    criarJanela();
    electron_1.app.on('activate', () => { if (electron_1.BrowserWindow.getAllWindows().length === 0)
        criarJanela(); });
});
electron_1.app.on('window-all-closed', () => { if (process.platform !== 'darwin')
    electron_1.app.quit(); });
