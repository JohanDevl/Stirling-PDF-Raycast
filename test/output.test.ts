import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, expect, test } from "vitest";
import { ConfigError } from "../extension/src/lib/backend";
import { resolveOutputFolder, resultName } from "../extension/src/lib/output";
import type { ToolRequest } from "../extension/src/lib/tools";

let folder: string;
beforeAll(async () => {
  folder = await mkdtemp(join(tmpdir(), "stirling-output-"));
});
afterAll(async () => {
  await rm(folder, { recursive: true, force: true });
});

test("results go next to the original unless a folder is chosen", () => {
  expect(resolveOutputFolder({})).toBeUndefined();
  expect(
    resolveOutputFolder({
      outputLocation: "nextToOriginal",
      outputFolder: folder,
    }),
  ).toBeUndefined();
  expect(
    resolveOutputFolder({ outputLocation: "folder", outputFolder: folder }),
  ).toBe(folder);
});

test.each([
  ["no folder", undefined],
  ["a folder that does not exist", "/nonexistent/stirling-results"],
])(
  "a chosen folder mode with %s asks for the preferences",
  (_label, outputFolder) => {
    expect(() =>
      resolveOutputFolder({ outputLocation: "folder", outputFolder }),
    ).toThrow(ConfigError);
  },
);

const request: ToolRequest = {
  path: "misc/compress-pdf",
  endpoint: "compress-pdf",
  files: ["/files/report.pdf"],
  fields: {},
  suffix: "compressed",
};

test.each([
  ['a<b>c:d"e|f?g*h.pdf', "abcdefgh.pdf"],
  ["summary. . .", "summary.pdf"],
  ["CON.pdf", "_CON.pdf"],
  ["lpt1", "_lpt1.pdf"],
  ["console.pdf", "console.pdf"],
])("the served name %s is saved as %s, valid on Windows", (served, expected) => {
  const headers = {
    "content-disposition": `attachment; filename*=UTF-8''${encodeURIComponent(served)}`,
    "content-type": "application/pdf",
  };
  expect(resultName(headers, request)).toBe(expected);
});
