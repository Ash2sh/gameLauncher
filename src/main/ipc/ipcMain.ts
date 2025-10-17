import { ipcMain, dialog } from "electron";
import { randomUUID } from "node:crypto";
import fs, { PathLike } from "node:fs";

import ipcGames from "./ipcGames";
import ipcTags from "./ipcTags";

function ipcHandlers() {
  ipcGames();
  ipcTags();

  // Проверить существование файлов
  ipcMain.handle("check-file-exists", async (_, filePath: PathLike) => {
    if (!filePath) {
      throw new Error("file path is required");
    }
    return fs.existsSync(filePath);
  });

  // получить случайный UUID
  ipcMain.handle("random-uuid", async (_) => {
    return randomUUID();
  });

  // открыть проводник
  ipcMain.handle("open-file-dialog", async () => {
    const result = await dialog.showOpenDialog({
      properties: ["openFile"],
    });
    const imgPath = result.filePaths[0];
    return imgPath || null;
  });
}

export default ipcHandlers;
