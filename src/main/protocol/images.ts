import path from "node:path";
import { net, protocol } from "electron";
import { pathToFileURL } from "node:url";

import { userData } from "../config/appConfig";
import { imageRegex } from "../config/regexPattern";

function imagesProtocolHandler() {
  protocol.handle("images", function (req) {
    const { host } = new URL(req.url);

    if (!imageRegex.test(host)) {
      return new Response("bad", {
        status: 400,
        statusText: "Only image files are allowed",
        headers: { "content-type": "text/html" },
      });
    }
    const root = path.resolve(__dirname, userData.images);
    const pathToServe = path.resolve(root, host);
    const relativePath = path.relative(root, pathToServe);
    const isSafe =
      relativePath &&
      !relativePath.startsWith("..") &&
      !path.isAbsolute(relativePath);
      
    if (!isSafe) {
      return new Response("bad", {
        status: 400,
        statusText: "Bad request",
        headers: { "content-type": "text/html" },
      });
    }

    return net.fetch(pathToFileURL(pathToServe).toString());
  });
}
export default imagesProtocolHandler;
