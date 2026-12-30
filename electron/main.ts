// MEI Virada 2027 — processo main do Electron.
// Estado (negócio, receitas, parâmetros, checklist) num único JSON na pasta de dados
// do usuário, escrita atômica 0600, validado com Zod no main (D2: nunca se
// confia no renderer). Nenhuma requisição de rede é feita pelo app.
import { app, BrowserWindow, crashReporter, ipcMain, session, shell } from 'electron';
import { closeSync, existsSync, fsyncSync, mkdirSync, openSync, readFileSync, renameSync, writeSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { autoUpdater } from 'electron-updater';
import { instalarProtocoloApp, registrarEsquemaApp, URL_APP } from './protocolo';
import {
  canalProtegido, esquemaDeUmArgumento, esquemaSemArgumentos,
  permissaoConcedida, urlSemFragmento,
} from '../src/lib/ipcSeguranca';
import { estadoSchema } from '../src/lib/validate';

// Relatório de falha local (A128, ESP-08): o minidump fica no disco do
// usuário, na pasta de dados do app. uploadToServer false significa
// nenhum envio, nunca; envio futuro só com opt-in explícito do usuário,
// que não existe hoje. Nada sai da máquina.
crashReporter.start({ submitURL: '', uploadToServer: false, compress: true });

const LIMITE_ESTADO_BYTES = 64 * 1024 * 1024;

// ESP-08 (A159): nenhuma permissão de plataforma é estritamente
// necessária ao produto. Sem câmera, microfone, geolocalização,
// notificação, área de transferência nem dispositivo: arquivo entra e
// sai pelo IPC validado e pelos diálogos nativos. A lista vazia é a
// decisão nomeada; permissão nova só entra aqui com necessidade provada.
const PERMISSOES_NECESSARIAS: readonly string[] = [];

let janelaPrincipal: BrowserWindow | null = null;

function urlPropria(): string {
  return URL_APP;
}

function senderEsperado(): unknown {
  return janelaPrincipal?.webContents ?? null;
}

// Permissão negada por padrão (ESP-08): pedido e checagem síncrona só
// passam para permissão nomeada acima, no quadro principal e na URL
// própria. Todo o resto, inclusive origem estranha e quadro embutido,
// recebe não.
function registrarPermissoesNegadasPorPadrao(): void {
  session.defaultSession.setPermissionRequestHandler((_webContents, permissao, callback, detalhes) => {
    callback(
      permissaoConcedida(permissao, PERMISSOES_NECESSARIAS)
      && detalhes.isMainFrame
      && urlSemFragmento(detalhes.requestingUrl) === urlPropria(),
    );
  });
  session.defaultSession.setPermissionCheckHandler((_webContents, permissao, _origem, detalhes) => (
    permissaoConcedida(permissao, PERMISSOES_NECESSARIAS)
    && detalhes.isMainFrame
    && urlSemFragmento(detalhes.requestingUrl ?? '') === urlPropria()
  ));
}

// Atualização pelo electron-updater nas Releases do GitHub, só no app
// empacotado. Limite honesto, sem fingir assinatura: não há certificado
// de assinatura de código. No Linux, o AppImage baixa o pacote novo e
// confere o sha512 publicado no latest-linux.yml da Release, servido
// por HTTPS pelo GitHub; o pacote deb não se atualiza sozinho e segue
// pela instalação manual da Release. Sem Release publicada ou sem
// rede, a checagem falha em silêncio para o usuário e o app segue
// funcionando local, sem dado do estado na requisição.
function verificarAtualizacoes(): void {
  if (!app.isPackaged) return;
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('error', () => {
    // Sem atualização disponível ou sem rede: nada a fazer nesta abertura.
  });
  void autoUpdater.checkForUpdatesAndNotify().catch(() => {
    // Mesmo tratamento do evento de erro acima.
  });
}

function caminhoEstado(): string {
  const dir = app.getPath('userData');
  mkdirSync(dir, { recursive: true });
  return join(dir, 'mei-virada-2027-estado.json');
}

function criarJanela(): void {
  const janela = new BrowserWindow({
    width: 1220, height: 860, minWidth: 900, minHeight: 620,
    title: 'MEI Virada 2027',
    webPreferences: {
      preload: join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: true,
      webSecurity: true, allowRunningInsecureContent: false,
      // ESP-08 de 29/12/2026: nenhum recurso experimental nem Blink
      // extra entra na janela; excecao futura so nomeada, com motivo,
      // teste e remocao quando o recurso estabilizar.
      experimentalFeatures: false, enableBlinkFeatures: '',
    },
  });
  // A janela criada é a principal: só o webContents dela chama IPC.
  janelaPrincipal = janela;
  janela.on('closed', () => { if (janelaPrincipal === janela) janelaPrincipal = null; });
  janela.webContents.on('will-navigate', (evento) => evento.preventDefault());
  janela.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://github.com/ManoelVictorD/mei-virada-2027')) {
      void shell.openExternal(url);
    }
    return { action: 'deny' };
  });
  void janela.loadURL(URL_APP);
}

// Instância única (A127, ESP-08): segunda abertura foca a janela
// existente em vez de disputar o mesmo estado em disco entre processos.
const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const janela = BrowserWindow.getAllWindows()[0];
    if (janela) { if (janela.isMinimized()) janela.restore(); janela.focus(); }
  });
}

registrarEsquemaApp();

app.whenReady().then(() => {
  instalarProtocoloApp();
  if (!gotSingleInstanceLock) return;
  registrarPermissoesNegadasPorPadrao();
  session.defaultSession.webRequest.onHeadersReceived((detalhes, callback) => {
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

  // Todo canal IPC passa pelo canal protegido (A159): remetente no
  // quadro principal da janela principal, na URL própria, e argumento
  // validado por esquema antes de qualquer efeito.
  ipcMain.handle('estado:carregar', canalProtegido(
    { urlPropria, senderEsperado, esquema: esquemaSemArgumentos, recusa: null },
    () => {
    const caminho = caminhoEstado();
    if (!existsSync(caminho)) return null;
    try {
      const bruto = readFileSync(caminho, 'utf-8');
      if (bruto.length > LIMITE_ESTADO_BYTES) return null;
      const parsed = estadoSchema.safeParse(JSON.parse(bruto));
      return parsed.success ? parsed.data : null;
    } catch { return null; } // estado salvo ilegível volta ao exemplo rotulado, sem inventar receita
    },
  ));

  ipcMain.handle('estado:salvar', canalProtegido(
    {
      urlPropria, senderEsperado,
      esquema: esquemaDeUmArgumento(estadoSchema), recusa: false,
    },
    (_evento, estado) => {
    const conteudo = JSON.stringify(estado);
    if (Buffer.byteLength(conteudo, 'utf-8') > LIMITE_ESTADO_BYTES) return false;
    const caminho = caminhoEstado();
    // Temporário imprevisível criado com O_EXCL 0600 (symlink plantado
    // não é seguido), fsync antes do rename atômico.
    const temporario = `${caminho}.tmp-${randomUUID()}`;
    const fd = openSync(temporario, 'wx', 0o600);
    try {
      writeSync(fd, conteudo, null, 'utf-8');
      fsyncSync(fd);
    } finally { closeSync(fd); }
    renameSync(temporario, caminho);
    return true;
    },
  ));

  ipcMain.handle('app:info', canalProtegido(
    {
      urlPropria, senderEsperado, esquema: esquemaSemArgumentos,
      recusa: { version: '', platform: '' },
    },
    () => ({ version: app.getVersion(), platform: process.platform }),
  ));
  criarJanela();
  verificarAtualizacoes();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) criarJanela(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
