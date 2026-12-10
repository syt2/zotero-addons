import assert from "node:assert/strict";
import { test } from "node:test";
import { createJiti } from "jiti";
import Fuse from "fuse.js";

const jiti = createJiti(import.meta.url, { interopDefault: true });
const { resolveAddonDescription } = await jiti.import(
  "../src/utils/addonDescription.ts",
);
const { fuseOptions } = await jiti.import(
  "../src/ui/table/TableSearchHandler.ts",
);

test("prefers aiSummary.zh for Chinese locales", () => {
  const addonInfo = {
    description: "Original English description",
    aiSummary: {
      zh: "中文 AI 摘要",
      en: "English AI summary",
    },
  };

  assert.equal(
    resolveAddonDescription(addonInfo, null, "zh-CN"),
    "中文 AI 摘要",
  );
  assert.equal(
    resolveAddonDescription(addonInfo, null, "zh-TW"),
    "中文 AI 摘要",
  );
});

test("prefers aiSummary.en for English and other non-Chinese locales", () => {
  const addonInfo = {
    description: "Original English description",
    aiSummary: {
      zh: "中文 AI 摘要",
      en: "English AI summary",
    },
  };

  assert.equal(
    resolveAddonDescription(addonInfo, null, "en-US"),
    "English AI summary",
  );
  assert.equal(
    resolveAddonDescription(addonInfo, null, "ja-JP"),
    "English AI summary",
  );
  assert.equal(
    resolveAddonDescription(addonInfo, null, undefined),
    "English AI summary",
  );
});

test("falls back to local, release, then addon description when preferred aiSummary is missing", () => {
  const addonInfo = {
    description: "Catalog description",
    aiSummary: {
      en: "English AI summary",
    },
  };

  assert.equal(
    resolveAddonDescription(
      addonInfo,
      { description: "Release description" },
      "zh-CN",
      "Local description",
    ),
    "Local description",
  );
  assert.equal(
    resolveAddonDescription(
      addonInfo,
      { description: "Release description" },
      "zh-CN",
    ),
    "Release description",
  );
  assert.equal(
    resolveAddonDescription(addonInfo, null, "zh-CN"),
    "Catalog description",
  );
  assert.equal(
    resolveAddonDescription(
      { aiSummary: { en: "Only EN summary" } },
      null,
      "zh-CN",
    ),
    "Only EN summary",
  );
});

test("Fuse search matches both Chinese and English aiSummary fields", () => {
  const items = [
    [
      {
        repo: "windingwind/zotero-pdf-translate",
        name: "Translate for Zotero",
        description: "Translate PDF and notes.",
        aiSummary: {
          zh: "翻译PDF、EPub、网页、元数据、注释和笔记到目标语言。",
          en: "Translate PDF, EPub, webpage, metadata, annotations, notes to the target language.",
        },
      },
      {
        "menu-name": "Translate for Zotero",
        "menu-desc": "翻译PDF、EPub、网页、元数据、注释和笔记到目标语言。",
      },
    ],
    [
      {
        repo: "ethanwillis/zotero-scihub",
        name: "Sci-Hub Plugin",
        description: "Download PDFs from sci-hub",
        aiSummary: {
          zh: "通过DOI从Sci-Hub自动下载PDF并附加到Zotero条目",
          en: "Falls back to Sci-Net for newer papers and configures mirror URLs.",
        },
      },
      {
        "menu-name": "Sci-Hub Plugin",
        "menu-desc": "通过DOI从Sci-Hub自动下载PDF并附加到Zotero条目",
      },
    ],
  ];

  const fuse = new Fuse(items, fuseOptions);
  assert.equal(
    fuse.search("元数据")[0]?.item[0].repo,
    "windingwind/zotero-pdf-translate",
  );
  assert.equal(
    fuse.search("Sci-Net")[0]?.item[0].repo,
    "ethanwillis/zotero-scihub",
  );
});
