import { ipcMain } from "electron";
import fs, { PathLike, promises } from "node:fs";
import path from "node:path";

import { userData } from "../config/appConfig";
import { Tags } from "src/types";

function ipcTags() {
  // Получить теги юзера
  ipcMain.handle("read-tags", async () => {
    const jsonPath: PathLike = path.join(userData.data, "tags.json");
    if (!fs.existsSync(jsonPath)) {
      await promises.writeFile(jsonPath, "{}", "utf8");
    }
    const rawData: string = await promises.readFile(jsonPath, "utf8");
    const data: Tags = JSON.parse(rawData)
    return data;
  });

  // заменить теги юзера
  ipcMain.handle("write-tags", async (_, data: object[]) => {
    const jsonPath: PathLike = path.join(userData.data, "tags.json");
    const stringData: string = JSON.stringify(data, null, 2);
    await promises.writeFile(jsonPath, stringData, "utf8");
    return true;
  });
}

export default ipcTags;
