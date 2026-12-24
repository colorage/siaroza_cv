import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import matter from "gray-matter";
import { cvVersions } from "../content/cv";
import { localized } from "../lib/vault/markdown";
import { isAllowedMediaFile, resolveSafeVaultFile } from "../lib/vault/paths";

test("each rotating job title has its own downloadable CV", () => {
  assert.equal(cvVersions.length, 4);
  assert.equal(new Set(cvVersions.map(({ title }) => title)).size, 4);
  for (const { title, href } of cvVersions) {
    assert.equal(href, `/cv/Siaroza_${title.replaceAll(" ", "_")}.pdf`);
    const pdf = readFileSync(path.join(process.cwd(), "public", href));
    assert.equal(pdf.toString("ascii", 0, 5), "%PDF-", title);
  }
  assert.ok(existsSync("public/cv/siaroza-cv.pdf"));
});

function walkFiles(dir: string, ext: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, ext, acc);
    } else if (entry.name.endsWith(ext)) {
      acc.push(full);
    }
  }
  return acc;
}

test("resolveSafeVaultFile rejects traversal and malformed URI sequences", () => {
  assert.equal(resolveSafeVaultFile("../package.json"), null);
  assert.equal(resolveSafeVaultFile("projects/../../etc/passwd"), null);
  assert.equal(resolveSafeVaultFile("%E0%A4%A"), null);
  assert.notEqual(resolveSafeVaultFile("projects/lacinka/logo.png"), null);
});

test("isAllowedMediaFile permits known media extensions and blocks markdown/text/json", () => {
  for (const allowed of ["a.jpg", "b.PNG", "c.webp", "d.mp4", "e.svg"]) {
    assert.equal(isAllowedMediaFile(allowed), true, allowed);
  }
  for (const blocked of ["inx.en.md", "data.json", "notes.txt", "route.ts", "noext"]) {
    assert.equal(isAllowedMediaFile(blocked), false, blocked);
  }
});

test("no Belarusian Łacinka caron U+01D4/U+01D3 remains in messages or vault", () => {
  const targets = [
    ...walkFiles(path.join(process.cwd(), "messages"), ".json"),
    ...walkFiles(path.join(process.cwd(), "content/vault"), ".md"),
  ];
  for (const file of targets) {
    const text = readFileSync(file, "utf8");
    assert.equal(
      /[\u01d3\u01d4]/.test(text),
      false,
      `Found U+01D3/U+01D4 in ${file}`,
    );
  }
});

test("all non-NDA projects resolve non-empty descriptions for en, by, and pl", () => {
  const enNotes = walkFiles(path.join(process.cwd(), "content/vault/projects"), ".en.md");
  assert.ok(enNotes.length > 0);
  for (const enPath of enNotes) {
    const enParsed = matter(readFileSync(enPath, "utf8"));
    if (enParsed.data.stage === "nda") continue;
    const byPath = enPath.replace(/\.en\.md$/, ".by.md");
    const plPath = enPath.replace(/\.en\.md$/, ".pl.md");
    const byParsed = existsSync(byPath) ? matter(readFileSync(byPath, "utf8")) : undefined;
    const plParsed = existsSync(plPath) ? matter(readFileSync(plPath, "utf8")) : undefined;

    const enDesc = (typeof enParsed.data.description === "string" ? enParsed.data.description.trim() : "") || enParsed.content.trim();
    const byDesc = (typeof byParsed?.data.description === "string" ? byParsed.data.description.trim() : "") || byParsed?.content.trim() || undefined;
    const plDesc = (typeof plParsed?.data.description === "string" ? plParsed.data.description.trim() : "") || plParsed?.content.trim() || undefined;

    const resolved = localized(enDesc, byDesc, plDesc);
    assert.ok(resolved.en.length > 0, `Empty en description in ${enPath}`);
    assert.ok(resolved.by.length > 0, `Empty by description in ${enPath}`);
    assert.ok(resolved.pl.length > 0, `Empty pl description in ${enPath}`);
  }
});
