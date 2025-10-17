import { app } from "electron";
import fs from "node:fs";
import path from "node:path";

import { UserDataPath } from "src/types";

export const width = 1800;
export const height = 1600;

const userDataPath = app.getPath("userData");
export const userData: UserDataPath = {
  root: userDataPath,
  images: path.join(userDataPath, "images"),
  data: path.join(userDataPath, "data"),
};

if (!fs.existsSync(userData.images)) {
  fs.mkdirSync(userData.images, { recursive: true });
} else if (!fs.existsSync(userData.data)) {
  fs.mkdirSync(userData.data, { recursive: true });
}
