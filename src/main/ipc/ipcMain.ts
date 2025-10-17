import { ipcMain, dialog } from "electron";
import { randomUUID } from "node:crypto";
import fs, { PathLike } from "node:fs";

import ipcGames from "./ipcGames";
import ipcTags from "./ipcTags";
import path from "node:path";

function ipcHandlers() {
  ipcGames();
  ipcTags();

  ipcMain.handle("check-file-exists", async (_, filePath: PathLike) => {
    if (!filePath) {
      throw new Error("file path is required");
    }
    return fs.existsSync(filePath);
  });

  ipcMain.handle("random-uuid", async (_) => {
    return randomUUID();
  });

  ipcMain.handle("open-file-dialog", async () => {
    const result = await dialog.showOpenDialog({
      properties: ["openFile"],
    });
    const imgPath = result.filePaths[0];
    return imgPath || null;
  });
}

export default ipcHandlers;
