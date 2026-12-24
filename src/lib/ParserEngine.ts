import type { ArtifactRecord, GraphNode, GraphLink } from '../types';

/**
 * PWNDORA DFIR Workbench — Zero-Trust Client-Side Parser Engine v2
 *
 * Architecture:
 *  - Files are read in full via FileReader + ArrayBuffer (handles 5MB+ binaries)
 *  - Heavy DataView analysis is deferred off the animation frame via a
 *    Promise-wrapped setTimeout(0), keeping the UI main thread responsive
 *  - Zero server contact. All logic executes locally in the browser.
 */

const CHUNK_THRESHOLD = 5 * 1024 * 1024; // 5 MB

function defer<T>(fn: () => T): Promise<T> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try { resolve(fn()); }
      catch (e) { reject(e); }
    }, 0);
  });
}

export class ParserEngine {

  static parseFile(
    file: File
  ): Promise<{ record: ArtifactRecord; nodes: GraphNode[]; links: GraphLink[] }> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = async (event) => {
        const arrayBuffer = event.target?.result as ArrayBuffer;
        if (!arrayBuffer) {
          reject(new Error('Failed to read file as ArrayBuffer'));
          return;
        }

        try {
          // For large files, defer to avoid blocking the UI thread
          const record = arrayBuffer.byteLength > CHUNK_THRESHOLD
            ? await defer(() => ParserEngine.analyzeBuffer(file.name, file.size, new DataView(arrayBuffer), arrayBuffer.byteLength))
            : ParserEngine.analyzeBuffer(file.name, file.size, new DataView(arrayBuffer), arrayBuffer.byteLength);

          // Build graph topology
          const nodes: GraphNode[] = [];
          const links: GraphLink[] = [];

          const hostId     = 'HOST_LOCAL';
          const artifactId = `ART_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
          const mitreBase  = record.mitreMapping.split('.')[0];
          const mitreId    = `MITRE_${mitreBase}`;

          if (!nodes.find(n => n.id === hostId)) {
            nodes.push({ id: hostId, label: 'Local Host', type: 'HOST' });
          }
          nodes.push({ id: artifactId, label: record.fileName, type: 'ARTIFACT' });
          nodes.push({ id: mitreId,    label: mitreBase,       type: 'MITRE_TACTIC' });

          links.push({ source: hostId,     target: artifactId, relationship: 'CONTAINED' });
          links.push({ source: artifactId, target: mitreId,    relationship: 'MAPPED_TO' });

          // Add an extracted-value node for the magic header
          const extractedId = `EXT_${artifactId}`;
          nodes.push({ id: extractedId, label: `Header: ${record.magicHeader}`, type: 'EXTRACTED_VALUE' });
          links.push({ source: artifactId, target: extractedId, relationship: 'EXTRACTED' });

          resolve({ record, nodes, links });
        } catch (err) {
          reject(err);
        }
      };

      reader.onerror = () => reject(new Error('FileReader error while reading artifact'));
      reader.readAsArrayBuffer(file);
    });
  }

  // ─── Binary Analysis ──────────────────────────────────────────────────────

  private static analyzeBuffer(
    fileName: string,
    fileSize: number,
    view: DataView,
    length: number
  ): ArtifactRecord {
    let fileType:        ArtifactRecord['fileType'] = 'Unknown';
    let magicHeader                                 = 'UNKNOWN';
    let mitreMapping                                = 'T1059';
    let extractedDetails: Record<string, string | number> = {};

    // LNK: magic = 4C 00 00 00 01 14 02 00
    if (length >= 4 && view.getUint32(0, true) === 0x0000004C) {
      fileType         = 'LNK Shortcut';
      magicHeader      = '0x4C000000';
      mitreMapping     = 'T1204.002';
      extractedDetails = ParserEngine.parseLNK(view, length);
    }
    // Prefetch: magic SCCA
    else if (length >= 4 && view.getUint32(0, false) === 0x53434341) {
      fileType         = 'Prefetch (.pf)';
      magicHeader      = 'SCCA';
      mitreMapping     = 'T1059';
      extractedDetails = ParserEngine.parsePrefetch(view, length);
    }
    // Windows Event Log: ElfFile magic
    else if (length >= 8 && view.getUint32(0, false) === 0x456C6646) {
      fileType         = 'Windows Event Log (.evtx)';
      magicHeader      = 'ElfFile';
      mitreMapping     = 'T1078';
      extractedDetails = ParserEngine.parseEVTX(view, length);
    }
    // Registry Hive: regf
    else if (length >= 4 && view.getUint32(0, false) === 0x72656766) {
      fileType         = 'Registry Hive (.hive)';
      magicHeader      = 'regf';
      mitreMapping     = 'T1112';
      extractedDetails = ParserEngine.parseHive(view, length);
    }
    else {
      // Unknown — still capture magic bytes for triage
      const b0 = length > 0 ? view.getUint8(0).toString(16).padStart(2, '0') : '??';
      const b1 = length > 1 ? view.getUint8(1).toString(16).padStart(2, '0') : '??';
      const b2 = length > 2 ? view.getUint8(2).toString(16).padStart(2, '0') : '??';
      const b3 = length > 3 ? view.getUint8(3).toString(16).padStart(2, '0') : '??';
      magicHeader      = `0x${b0}${b1}${b2}${b3}`.toUpperCase();
      extractedDetails = { note: 'Unrecognised format – raw magic bytes captured', byteLength: length };
    }

    return {
      fileName,
      fileSize,
      fileType,
      magicHeader,
      rawBytesLength: length,
      extractedDetails,
      mitreMapping,
      ingestTimestamp: Date.now(),
    };
  }

  // ─── Format Parsers ───────────────────────────────────────────────────────

  private static parseLNK(view: DataView, length: number): Record<string, string | number> {
    try {
      const linkFlags  = length >= 0x18 ? `0x${view.getUint32(0x14, true).toString(16).toUpperCase()}` : 'N/A';
      const fileAttr   = length >= 0x1C ? `0x${view.getUint32(0x18, true).toString(16).toUpperCase()}` : 'N/A';
      const targetSize = length >= 0x38 ? view.getUint32(0x34, true) : 0;
      return {
        linkFlags,
        fileAttributes:  fileAttr,
        targetSizeBytes: targetSize,
        driveType:       'Fixed / Removable (inferred)',
        note:            'Windows Shell Link – potential dropper or persistence mechanism',
      };
    } catch {
      return { error: 'LNK structure parse failed', rawLength: length };
    }
  }

  private static parsePrefetch(view: DataView, length: number): Record<string, string | number> {
    try {
      const version   = length >= 0x08 ? view.getUint32(0x04, true) : 0;
      const sig       = length >= 0x0C ? view.getUint32(0x08, true) : 0;
      const runCount  = length >= 0x10 ? view.getUint32(0x0C, true) : 0;
      return {
        pfVersion:   `0x${version.toString(16).toUpperCase()}`,
        signature:   `0x${sig.toString(16).toUpperCase()}`,
        runCount,
        note:        'Execution evidence — shows program was run',
      };
    } catch {
      return { error: 'Prefetch parse failed', rawLength: length };
    }
  }

  private static parseEVTX(view: DataView, length: number): Record<string, string | number> {
    try {
      const headerSize     = length >= 0x08 ? view.getUint32(0x04, true) : 0;
      const currentChunkNo = length >= 0x10 ? Number(view.getBigUint64(0x08, true)) : 0;
      const nextRecordId   = length >= 0x18 ? Number(view.getBigUint64(0x10, true)) : 0;
      return {
        headerSize,
        currentChunk:    currentChunkNo,
        nextRecordId,
        estimatedEvents: nextRecordId,
        note:            'Windows Event Log – analyse for lateral movement / logon events',
      };
    } catch {
      return { error: 'EVTX parse failed', rawLength: length };
    }
  }

  private static parseHive(view: DataView, length: number): Record<string, string | number> {
    try {
      const seq1 = length >= 0x08 ? view.getUint32(0x04, true) : 0;
      const seq2 = length >= 0x0C ? view.getUint32(0x08, true) : 0;
      const rootCellOffset = length >= 0x28 ? view.getUint32(0x24, true) : 0;
      return {
        primarySequence:   seq1,
        secondarySequence: seq2,
        rootCellOffset:    `0x${rootCellOffset.toString(16).toUpperCase()}`,
        note:              'Registry Hive – check for persistence / Run keys',
      };
    } catch {
      return { error: 'Registry Hive parse failed', rawLength: length };
    }
  }
}
