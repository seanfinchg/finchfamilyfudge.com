import assert from "node:assert/strict";
import { test } from "node:test";

import { buildSrcSet, pictureSources } from "../src/lib/images.ts";

const manifest = {
  "/images/fudge-1.jpg": { width: 1200, height: 904, widths: [480, 960] },
  "/images/empty.jpg": { width: 10, height: 10, widths: [] },
};

void test("buildSrcSet lists each width with its descriptor", () => {
  assert.equal(
    buildSrcSet("/images/fudge-1.jpg", [480, 960], "avif"),
    "/images/fudge-1-480.avif 480w, /images/fudge-1-960.avif 960w",
  );
});

void test("buildSrcSet keeps dots in folder names", () => {
  assert.equal(buildSrcSet("/a.b/c.jpg", [480], "webp"), "/a.b/c-480.webp 480w");
});

void test("pictureSources returns AVIF, WebP, fallback and size for a known image", () => {
  assert.deepEqual(pictureSources("/images/fudge-1.jpg", manifest), {
    avif: "/images/fudge-1-480.avif 480w, /images/fudge-1-960.avif 960w",
    webp: "/images/fudge-1-480.webp 480w, /images/fudge-1-960.webp 960w",
    fallback: "/images/fudge-1.jpg",
    width: 1200,
    height: 904,
  });
});

void test("pictureSources is null for unknown images and images without copies", () => {
  assert.equal(pictureSources("/images/missing.jpg", manifest), null);
  assert.equal(pictureSources("/images/empty.jpg", manifest), null);
});
