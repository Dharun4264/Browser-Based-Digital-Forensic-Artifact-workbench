export interface ArtifactRecord {
  fileName:         string;
  fileSize:         number;
  fileType:         'LNK Shortcut' | 'Prefetch (.pf)' | 'Windows Event Log (.evtx)' | 'Registry Hive (.hive)' | 'Unknown';
  magicHeader:      string;
  rawBytesLength:   number;
  extractedDetails: Record<string, string | number>;
  mitreMapping:     string;
  ingestTimestamp:  number; // Unix ms — set at parse time
}

export const MitreTactics: Record<string, string> = {
  T1204: 'User Execution',
  T1059: 'Command & Scripting Interpreter',
  T1027: 'Obfuscated Files or Information',
  T1112: 'Modify Registry',
  T1078: 'Valid Accounts',
  T1003: 'OS Credential Dumping',
};

export const MitreDescriptions: Record<string, string> = {
  T1204: 'Adversaries may rely on specific user actions to execute malicious code (e.g., opening a malicious LNK file).',
  T1059: 'Adversaries may abuse command and script interpreters (cmd.exe, PowerShell, WScript) to execute commands.',
  T1027: 'Adversaries may encode, encrypt, or otherwise obfuscate malware or scripts to evade detection.',
  T1112: 'Adversaries may modify Windows Registry keys to conceal configuration information or persist on a system.',
  T1078: 'Adversaries may obtain and abuse credentials of existing accounts as a means of gaining access.',
  T1003: 'Adversaries may attempt to dump credentials to obtain account login information.',
};

export interface GraphNode {
  id:           string;
  label:        string;
  type:         'HOST' | 'ARTIFACT' | 'EXTRACTED_VALUE' | 'MITRE_TACTIC';
  threatScore?: number;
}

export interface GraphLink {
  source:       string;
  target:       string;
  relationship: string;
}

export interface GraphData {
  nodes:         GraphNode[];
  links:         GraphLink[];
  viewportState: { zoom: number; isFullscreen: boolean };
}
