"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// MEI Virada 2027 — preload (contextBridge, baseline D2).
const electron_1 = require("electron");
const api = {
    carregarEstado: () => electron_1.ipcRenderer.invoke('estado:carregar'),
    salvarEstado: (estado) => electron_1.ipcRenderer.invoke('estado:salvar', estado),
    infoApp: () => electron_1.ipcRenderer.invoke('app:info'),
};
electron_1.contextBridge.exposeInMainWorld('meiVirada2027', api);
