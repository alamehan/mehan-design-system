/**
 * Browser-pure PKZIP (`STORE`, compression method 0) archive writer & verifier
 * for `@mehan/portable` and `apps/studio`.
 *
 * - Zero Node.js built-ins (`Uint8Array`, `DataView`, `TextEncoder`, `TextDecoder` only)
 * - Deterministic MS-DOS timestamp (`2026-01-01 00:00:00`) so packaged `.zip` artifacts
 *   are byte-for-byte reproducible across builds and never dirty `git status`
 * - IEEE 802.3 CRC-32 checksum verification + UTF-8 filename bit (`0x0800`)
 */

export interface ZipEntryInput {
  readonly path: string;
  readonly data: string | Uint8Array;
}

export interface ZipDecodedEntry {
  readonly path: string;
  readonly crc32: number;
  readonly data: Uint8Array;
}

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

export function computeCrc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

// Deterministic MS-DOS date/time: 2026-01-01 00:00:00
const DETERMINISTIC_DOS_DATE = ((2026 - 1980) << 9) | (1 << 5) | 1;
const DETERMINISTIC_DOS_TIME = 0;
const UTF8_FLAG = 0x0800;

function normalizeZipPath(rawPath: string): string {
  const normalized = rawPath
    .replace(/\\/g, '/')
    .replace(/^(\.\/|\/)+/, '')
    .replace(/\/+/g, '/')
    .trim();
  if (!normalized || normalized.endsWith('/')) {
    throw new Error(`Invalid ZIP entry path: "${rawPath}"`);
  }
  const segments = normalized.split('/');
  for (const seg of segments) {
    if (!seg || seg === '.' || seg === '..') {
      throw new Error(`Unsafe ZIP entry path segment in "${rawPath}"`);
    }
  }
  return normalized;
}

export function createZipArchive(
  entries: ReadonlyArray<ZipEntryInput>,
): Uint8Array {
  const encoder = new TextEncoder();
  const deduped = new Map<string, Uint8Array>();
  for (const entry of entries) {
    const cleanPath = normalizeZipPath(entry.path);
    const bytes =
      typeof entry.data === 'string'
        ? encoder.encode(entry.data)
        : new Uint8Array(entry.data);
    deduped.set(cleanPath, bytes);
  }

  interface PreparedEntry {
    nameBytes: Uint8Array;
    dataBytes: Uint8Array;
    crc32: number;
    localOffset: number;
  }

  const prepared: PreparedEntry[] = [];
  let localSectionBytes = 0;
  let centralDirBytes = 0;

  if (deduped.size > 0xffff) {
    throw new Error(`ZIP archive exceeds 65,535-entry PKZIP limit (${deduped.size}).`);
  }

  for (const [cleanPath, dataBytes] of deduped.entries()) {
    const nameBytes = encoder.encode(cleanPath);
    if (nameBytes.length > 0xffff) {
      throw new Error(`ZIP entry path exceeds 65,535 bytes: "${cleanPath}"`);
    }
    if (dataBytes.length > 0xffffffff) {
      throw new Error(`ZIP entry exceeds 4 GiB PKZIP limit: "${cleanPath}"`);
    }
    const crc32 = computeCrc32(dataBytes);
    prepared.push({
      nameBytes,
      dataBytes,
      crc32,
      localOffset: localSectionBytes,
    });
    localSectionBytes += 30 + nameBytes.length + dataBytes.length;
    centralDirBytes += 46 + nameBytes.length;
  }

  const totalBytes = localSectionBytes + centralDirBytes + 22;
  if (totalBytes > 0xffffffff) {
    throw new Error('ZIP archive exceeds 4 GiB PKZIP limit.');
  }
  const out = new Uint8Array(totalBytes);
  const view = new DataView(out.buffer);
  let pos = 0;

  // 1. Local file headers + uncompressed payloads
  for (const item of prepared) {
    const size = item.dataBytes.length;
    view.setUint32(pos, 0x04034b50, true); // Local file header signature
    view.setUint16(pos + 4, 20, true); // Version needed to extract (2.0)
    view.setUint16(pos + 6, UTF8_FLAG, true); // General purpose bit flag (UTF-8)
    view.setUint16(pos + 8, 0, true); // Compression method: 0 (STORE)
    view.setUint16(pos + 10, DETERMINISTIC_DOS_TIME, true);
    view.setUint16(pos + 12, DETERMINISTIC_DOS_DATE, true);
    view.setUint32(pos + 14, item.crc32, true);
    view.setUint32(pos + 18, size, true); // Compressed size
    view.setUint32(pos + 22, size, true); // Uncompressed size
    view.setUint16(pos + 26, item.nameBytes.length, true);
    view.setUint16(pos + 28, 0, true); // Extra field length
    pos += 30;
    out.set(item.nameBytes, pos);
    pos += item.nameBytes.length;
    out.set(item.dataBytes, pos);
    pos += size;
  }

  // 2. Central directory headers
  const centralDirOffset = pos;
  for (const item of prepared) {
    const size = item.dataBytes.length;
    view.setUint32(pos, 0x02014b50, true); // Central file header signature
    view.setUint16(pos + 4, 20, true); // Version made by
    view.setUint16(pos + 6, 20, true); // Version needed to extract
    view.setUint16(pos + 8, UTF8_FLAG, true);
    view.setUint16(pos + 10, 0, true); // STORE
    view.setUint16(pos + 12, DETERMINISTIC_DOS_TIME, true);
    view.setUint16(pos + 14, DETERMINISTIC_DOS_DATE, true);
    view.setUint32(pos + 16, item.crc32, true);
    view.setUint32(pos + 20, size, true);
    view.setUint32(pos + 24, size, true);
    view.setUint16(pos + 28, item.nameBytes.length, true);
    view.setUint16(pos + 30, 0, true); // Extra field length
    view.setUint16(pos + 32, 0, true); // File comment length
    view.setUint16(pos + 34, 0, true); // Disk number start
    view.setUint16(pos + 36, 0, true); // Internal file attributes
    view.setUint32(pos + 38, 0, true); // External file attributes
    view.setUint32(pos + 42, item.localOffset, true);
    pos += 46;
    out.set(item.nameBytes, pos);
    pos += item.nameBytes.length;
  }

  // 3. End of central directory record (EOCD)
  view.setUint32(pos, 0x06054b50, true);
  view.setUint16(pos + 4, 0, true); // Number of this disk
  view.setUint16(pos + 6, 0, true); // Disk where central directory starts
  view.setUint16(pos + 8, prepared.length, true);
  view.setUint16(pos + 10, prepared.length, true);
  view.setUint32(pos + 12, centralDirBytes, true);
  view.setUint32(pos + 16, centralDirOffset, true);
  view.setUint16(pos + 20, 0, true); // ZIP file comment length

  return out;
}

export function readZipArchive(zipBytes: Uint8Array): ZipDecodedEntry[] {
  if (zipBytes.length < 22) {
    throw new Error('Invalid ZIP archive: shorter than 22-byte EOCD record.');
  }
  const view = new DataView(
    zipBytes.buffer,
    zipBytes.byteOffset,
    zipBytes.byteLength,
  );
  const decoder = new TextDecoder('utf-8');

  let eocdOffset = -1;
  const minSearch = Math.max(0, zipBytes.length - 65557);
  for (let i = zipBytes.length - 22; i >= minSearch; i -= 1) {
    if (
      view.getUint32(i, true) === 0x06054b50 &&
      i + 22 + view.getUint16(i + 20, true) === zipBytes.length
    ) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) {
    throw new Error('Invalid ZIP archive: missing End-of-Central-Directory signature.');
  }

  const entryCount = view.getUint16(eocdOffset + 10, true);
  const cdOffset = view.getUint32(eocdOffset + 16, true);
  const entries: ZipDecodedEntry[] = [];
  let pos = cdOffset;

  for (let idx = 0; idx < entryCount; idx += 1) {
    if (pos + 46 > zipBytes.length || view.getUint32(pos, true) !== 0x02014b50) {
      throw new Error(`Invalid Central Directory signature at offset ${pos}`);
    }
    const method = view.getUint16(pos + 10, true);
    if (method !== 0) {
      throw new Error(`Unsupported compression method ${method} in readZipArchive`);
    }
    const expectedCrc = view.getUint32(pos + 16, true);
    const size = view.getUint32(pos + 24, true);
    const nameLen = view.getUint16(pos + 28, true);
    const extraLen = view.getUint16(pos + 30, true);
    const commentLen = view.getUint16(pos + 32, true);
    const localOffset = view.getUint32(pos + 42, true);
    if (pos + 46 + nameLen > zipBytes.length) {
      throw new Error(`Truncated Central Directory entry name at offset ${pos}`);
    }
    const path = decoder.decode(
      zipBytes.subarray(pos + 46, pos + 46 + nameLen),
    );
    pos += 46 + nameLen + extraLen + commentLen;

    if (
      localOffset + 30 > zipBytes.length ||
      view.getUint32(localOffset, true) !== 0x04034b50
    ) {
      throw new Error(`Invalid Local File Header signature for "${path}"`);
    }
    const localNameLen = view.getUint16(localOffset + 26, true);
    const localExtraLen = view.getUint16(localOffset + 28, true);
    const dataStart = localOffset + 30 + localNameLen + localExtraLen;
    if (dataStart + size > zipBytes.length) {
      throw new Error(`Truncated ZIP entry payload for "${path}"`);
    }
    const data = zipBytes.slice(dataStart, dataStart + size);
    const actualCrc = computeCrc32(data);
    if (actualCrc !== expectedCrc) {
      throw new Error(
        `CRC-32 mismatch for "${path}": expected ${expectedCrc.toString(16)}, got ${actualCrc.toString(16)}`,
      );
    }
    entries.push({path, crc32: expectedCrc, data});
  }

  return entries;
}

export function listZipEntryPaths(zipBytes: Uint8Array): string[] {
  return readZipArchive(zipBytes).map(e => e.path);
}
