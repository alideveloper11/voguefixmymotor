import { readdir, stat } from "node:fs/promises";
import path from "node:path";

const extensions = ["avif", "webp", "png", "jpg", "jpeg", "gif", "svg"];

async function findBanner(device: "desktop" | "mobile") {
  const directory = path.join(process.cwd(), "public", "banner", device);
  try {
    const entries = await readdir(directory, { withFileTypes: true });
    for (const extension of extensions) {
      const entry = entries.find((entry) => entry.isFile() && entry.name.toLowerCase() === `banner.${extension}`);
      if (!entry) continue;
      const details = await stat(path.join(directory, entry.name));
      return `/banner/${device}/${encodeURIComponent(entry.name)}?v=${Math.trunc(details.mtimeMs)}`;
    }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  return null;
}

export async function getBannerImages() {
  const [desktop, mobile] = await Promise.all([findBanner("desktop"), findBanner("mobile")]);
  return { desktop, mobile };
}
