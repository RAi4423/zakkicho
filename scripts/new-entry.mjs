import fs from "node:fs";
import path from "node:path";

const [, , type, slug, ...titleParts] = process.argv;

if (!["note", "gallery"].includes(type) || !slug) {
  console.error("使い方: npm run new:note -- <slug> [タイトル]");
  console.error("       npm run new:gallery -- <slug> [タイトル]");
  process.exit(1);
}

const safeSlug = slug
  .toLowerCase()
  .replace(/[^a-z0-9-]/g, "-")
  .replace(/-+/g, "-")
  .replace(/^-|-$/g, "");

if (!safeSlug) {
  console.error("slug は半角英数字とハイフンで指定してください。");
  process.exit(1);
}

const now = new Date();
const yyyy = now.getFullYear();
const mm = String(now.getMonth() + 1).padStart(2, "0");
const dd = String(now.getDate()).padStart(2, "0");
const dateStr = `${yyyy}-${mm}-${dd}`;

const title = titleParts.join(" ").trim() || safeSlug;
const isGallery = type === "gallery";
const dir = path.join("src", "content", isGallery ? "gallery" : "notes");
const filePath = path.join(dir, `${dateStr}-${safeSlug}.md`);

fs.mkdirSync(dir, { recursive: true });

if (fs.existsSync(filePath)) {
  console.error(`すでに存在します: ${filePath}`);
  process.exit(1);
}

const content = isGallery
  ? `---\ntitle: "${title.replace(/"/g, '\\"')}"\ndate: "${dateStr}"\nimage: "/images/${safeSlug}.png"\n---\n\n制作メモをここに書きます。\n`
  : `---\ntitle: "${title.replace(/"/g, '\\"')}"\ndate: "${dateStr}"\n---\n\nここに本文を書きます。\n`;

fs.writeFileSync(filePath, content, "utf8");
console.log(`作成しました: ${filePath}`);
if (isGallery) {
  console.log(`画像を public/images/${safeSlug}.png に配置してください。`);
}