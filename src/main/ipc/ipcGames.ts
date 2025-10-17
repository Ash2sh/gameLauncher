import axios, { AxiosResponse } from "axios";
import { ipcMain } from "electron";
import fs, { PathLike, ReadStream, WriteStream, promises } from "node:fs";
import path from "node:path";

import { userData } from "../config/appConfig";
import { urlRegex } from "../config/regexPattern";
import { Game } from "src/types";

function ipcGames() {
  let controller: AbortController | null = null;

  // Скачать изображение с интернета или локально
  ipcMain.handle("preview-download", async (_, url: string) => {
    // if (controller) {
    //   controller.abort();
    //   controller = null;
    // }

    if (url) {
      url = url.replace("\\", "/");
      console.log(url);
      const out: PathLike = path.join(userData.images, "temp.png");
      // controller = new AbortController();
      if (urlRegex.test(url)) {
        return await axiosDownload(url, out);
      } else if (fs.existsSync(url)) {
        return await localDownload(url, out);
      }
    }
    throw new Error(`Invalid Link "${url}"`);
  });

  // Переименование временных картинок
  ipcMain.handle("temp-image-rename", async (_, name: string) => {
    if (name) {
      const temp: PathLike = path.join(userData.images, "temp.png");
      const newPath: PathLike = path.join(userData.images, `${name}.png`);
      await fs.rename(temp, newPath, (err) => {
        if (err) throw err;
      });
      return true;
    }
    throw new Error(`Invalid name "${name}"`);
  });

  // Получить json с играми
  ipcMain.handle("read-games", async () => {
    const jsonPath: PathLike = path.join(userData.data, "games.json");
    if (!fs.existsSync(jsonPath)) {
      await promises.writeFile(jsonPath, "[]", "utf8");
    }
    const rawData: string = await promises.readFile(jsonPath, "utf8");
    const data: Game[] = JSON.parse(rawData);
    return data;
  });

  // Запись игр
  ipcMain.handle("write-games", async (_, data: object[]) => {
    const jsonPath: PathLike = path.join(userData.data, "games.json");
    const stringData: string = JSON.stringify(data, null, 2);
    await promises.writeFile(jsonPath, stringData, "utf8");
    return true;
  });
}

// Скачивание с интернета
async function axiosDownload(
  url: string,
  outputPath: PathLike,
  // controller: AbortController
) {
  const response: AxiosResponse = await axios({
    url,
    responseType: "stream",
  });
  return new Promise<boolean>((resolve, reject) => {
    const writer: WriteStream = fs.createWriteStream(outputPath);

    // controller.signal.addEventListener("abort", () => {
    //   response.data.destroy();
    //   writer.destroy();
    //   reject(new Error("Скачивание отменено"));
    // });

    writer.on("finish", () => resolve(true));
    writer.on("error", (err) => reject(err));

    response.data.pipe(writer);
  });
}

// Локальное скачивание
async function localDownload(
  filePath: string,
  outputPath: PathLike,
  // controller: AbortController
) {
  console.log(filePath);
  return new Promise<boolean>((resolve, reject) => {
    const reader: ReadStream = fs.createReadStream(filePath);
    const writer: WriteStream = fs.createWriteStream(outputPath);

    // controller.signal.addEventListener("abort", () => {
    //   reader.destroy();
    //   writer.destroy();
    //   reject(new Error("Копирование отменено"));
    // });

    writer.on("finish", () => resolve(true));
    writer.on("error", (err) => reject(err));

    reader.pipe(writer);
  });
}

export default ipcGames;
