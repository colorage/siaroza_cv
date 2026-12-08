import { readFile } from "node:fs/promises";
import { join } from "node:path";

export async function loadOgFonts(): Promise<{
  regular: Buffer;
  medium: Buffer;
}> {
  const [regular, medium] = await Promise.all([
    readFile(
      join(
        process.cwd(),
        "node_modules/geist/dist/fonts/geist-sans/Geist-Regular.ttf",
      ),
    ),
    readFile(
      join(
        process.cwd(),
        "node_modules/geist/dist/fonts/geist-sans/Geist-Medium.ttf",
      ),
    ),
  ]);
  return { regular, medium };
}
