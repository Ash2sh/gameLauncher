import { UUID } from "node:crypto";

import { Game } from "types";
import { PathLike } from "node:fs";

export {};

declare global {
  interface Window {
    electronApi: {
      checkFileExists: (filePath: PathLike) => Promise<boolean>;
      openFileDialog: () => Promise<PathLike | undefined>;
      previewDownload: (url: string) => Promise<boolean>;
      tempImageRename: (name: string) => Promise<boolean>;
      randomUUID: () => Promise<UUID>;
      readGames: () => Promise<Game[]>;
      writeGames: (data: Game[]) => Promise<boolean>;
      readTags: () => Promise<Tags>;
      writeTags: (data: Tags) => Promise<Tags>;
      launchGame: (filePath: string) => Promise<boolean>;
    };
  }
}
