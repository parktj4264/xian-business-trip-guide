import { randomBytes, webcrypto } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const [, , inputArg, outputArg, mode, imageArg] = process.argv;

if (!inputArg || !outputArg || mode !== "--generate-key") {
  throw new Error("Usage: node scripts/encrypt-internal.mjs <plain.json> <encrypted.json> --generate-key [restaurant-image.png]");
}

const inputPath = resolve(inputArg);
const outputPath = resolve(outputArg);
const iterations = 600000;
const additionalData = new TextEncoder().encode("xian-guide/internal/v1");
const salt = randomBytes(16);
const iv = randomBytes(12);
const accessKey = randomBytes(24).toString("base64url");
const passwordBytes = new TextEncoder().encode(accessKey.normalize("NFKC"));
const sourceText = await readFile(inputPath, "utf8");
const payload = JSON.parse(sourceText);
if (imageArg) {
  const imageBytes = await readFile(resolve(imageArg));
  const restaurantBlock = payload.sections
    ?.flatMap((section) => section.blocks || [])
    .find((block) => block.type === "restaurants");
  if (!restaurantBlock) throw new Error("Restaurant block not found in payload");
  restaurantBlock.sourceImage = `data:image/png;base64,${imageBytes.toString("base64")}`;
}
const plaintext = new TextEncoder().encode(JSON.stringify(payload));

const material = await webcrypto.subtle.importKey("raw", passwordBytes, "PBKDF2", false, ["deriveKey"]);
const key = await webcrypto.subtle.deriveKey(
  { name: "PBKDF2", hash: "SHA-256", salt, iterations },
  material,
  { name: "AES-GCM", length: 256 },
  false,
  ["encrypt"]
);
const encrypted = new Uint8Array(await webcrypto.subtle.encrypt(
  { name: "AES-GCM", iv, additionalData, tagLength: 128 },
  key,
  plaintext
));

const envelope = {
  v: 1,
  kdf: { name: "PBKDF2", hash: "SHA-256", iterations },
  cipher: { name: "AES-GCM", tagLength: 128 },
  salt: salt.toString("base64"),
  iv: iv.toString("base64"),
  ciphertext: Buffer.from(encrypted).toString("base64")
};

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, `${JSON.stringify(envelope)}\n`, "utf8");

passwordBytes.fill(0);
plaintext.fill(0);
encrypted.fill(0);
additionalData.fill(0);
salt.fill(0);
iv.fill(0);

process.stdout.write(`ACCESS_KEY=${accessKey}\n`);
