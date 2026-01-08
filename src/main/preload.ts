import { contextBridge, ipcRenderer } from "electron";
import { UUID } from "node:crypto";
import { PathLike } from "node:fs";

import { Game, Tags } from "types";

contextBridge.exposeInMainWorld("electronApi", {
  checkFileExists: (filePath: string): Promise<boolean> =>
    ipcRenderer.invoke("check-file-exists", filePath),
  openFileDialog: (): Promise<PathLike | null> =>
    ipcRenderer.invoke("open-file-dialog"),
  previewDownload: (url: string): Promise<boolean> =>
    ipcRenderer.invoke("preview-download", url),
  tempImageRename: (name: string): Promise<boolean> =>
    ipcRenderer.invoke("temp-image-rename", name),
  randomUUID: (): Promise<UUID> => ipcRenderer.invoke("random-uuid"),
  readGames: (): Promise<Game[]> => ipcRenderer.invoke("read-games"),
  writeGames: (data: Game[]): Promise<boolean> =>
    ipcRenderer.invoke("write-games", data),
  readTags: (): Promise<Tags> => ipcRenderer.invoke("read-tags"),
  writeTags: (data: Tags): Promise<boolean> =>
    ipcRenderer.invoke("write-tags", data),
  launchGame: (filePath: string): Promise<boolean> =>
    ipcRenderer.invoke("launch-game", filePath),
});
