// 写真の JPEG から EXIF / XMP / IPTC（GPS の位置情報を含む）を取り除く。画素と色プロファイルは変えない。
// 使い方: node scripts/strip-photo-metadata.mjs [--check] [ファイル…]（省略時は public/images/photos の全部）
import { readFileSync, readdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const args = process.argv.slice(2)
const check = args.includes("--check")
const dir = "public/images/photos"
const given = args.filter((a) => a !== "--check")
const files = given.length ? given : readdirSync(dir).filter((f) => /\.jpe?g$/i.test(f)).map((f) => join(dir, f))

/** EXIF の回転指定。1（または無し）以外は、消すと写真が横倒しになる。 */
function orientation(tiff) {
  const le = tiff.toString("latin1", 0, 2) === "II"
  const u16 = (o) => (le ? tiff.readUInt16LE(o) : tiff.readUInt16BE(o))
  const u32 = (o) => (le ? tiff.readUInt32LE(o) : tiff.readUInt32BE(o))
  const ifd = u32(4)
  for (let i = 0; i < u16(ifd); i++) {
    const entry = ifd + 2 + i * 12
    if (u16(entry) === 0x0112) return u16(entry + 8)
  }
  return 1
}

let dirty = 0
for (const file of files) {
  const src = readFileSync(file)
  if (src.readUInt16BE(0) !== 0xffd8) throw new Error(`${file}: JPEG ではない`)
  const kept = [src.subarray(0, 2)]
  let at = 2
  let removed = 0
  // SOS（FFDA）より後ろは画素なので触らない。
  while (src[at] === 0xff && src[at + 1] !== 0xda) {
    const marker = src[at + 1]
    const size = 2 + src.readUInt16BE(at + 2)
    const segment = src.subarray(at, at + size)
    // APP1 = EXIF・XMP、APP13 = IPTC、FFFE = コメント。APP2 は色プロファイルだけ残す。
    const drop =
      marker === 0xe1 || marker === 0xed || marker === 0xfe ||
      (marker === 0xe2 && segment.toString("latin1", 4, 15) !== "ICC_PROFILE")
    if (drop) {
      if (segment.toString("latin1", 4, 8) === "Exif" && orientation(segment.subarray(10)) !== 1) {
        throw new Error(`${file}: 回転指定がある。先に画像そのものを回転させること`)
      }
      removed += size
    } else kept.push(segment)
    at += size
  }
  if (!removed) continue
  dirty++
  console.log(`${file}: ${removed} bytes`)
  if (!check) writeFileSync(file, Buffer.concat([...kept, src.subarray(at)]))
}
if (check && dirty) process.exit(1)
