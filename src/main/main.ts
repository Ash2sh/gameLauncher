import { app, BrowserWindow, Menu, protocol } from "electron";
import started from "electron-squirrel-startup";

import ipcHandlers from "./ipc/ipcMain";
import createMainWindow from "./windows/mainWindow";
import imagesProtocolHandler from "./protocol/images";

if (started) {
  app.quit();
}

// Регистрация протокола для картинок
protocol.registerSchemesAsPrivileged([
  {
    scheme: "images",
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
    },
  },
]);

const createWindow = () => {
  imagesProtocolHandler();

  Menu.setApplicationMenu(null);

  createMainWindow();
};

app.on("ready", createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

ipcHandlers();
