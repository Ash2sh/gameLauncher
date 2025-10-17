import path from "node:path";
import { BrowserWindow } from "electron";

import { width, height } from "../config/appConfig";

function createMainWindow() {
  const window = new BrowserWindow({
    width: width,
    height: height,
    icon: path.join(__dirname, "assets", "icon/icon.jpg"),
    frame: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    window.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    window.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`)
    );
  }

  window.webContents.openDevTools();
}

export default createMainWindow;
