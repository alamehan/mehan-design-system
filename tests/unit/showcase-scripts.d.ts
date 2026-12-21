declare module '*scripts/showcase/kit.mjs' {
  export function generateShowcaseByoaiKit(options?: {quiet?: boolean; fullRepo?: boolean}): Promise<{
    kitVersion: number;
    baseCommit: string;
    builtCount: number;
    openCount: number;
    claimedSignatures: Record<string, string>;
    packs: ReadonlyArray<{packId: string; slots: ReadonlyArray<{id: string; suggestedSignature: string}>}>;
    expansionPacks: ReadonlyArray<{packId: string; items: ReadonlyArray<{slotTag: string; suggestedSignature: string}>}>;
    fullRepoZipPath?: string;
    fullRepoReceipt?: {
      filesIncluded: number;
      sizeBytes: number;
      excludedCounts: {binaries: number; buildAndNoise: number; sensitiveOrHandoff: number};
      secretScanHits: number;
    };
  }>;
}

declare module '*scripts/showcase/import.mjs' {
  export function buildRepairPrompt(
    allErrors: ReadonlyArray<{id: string; source: string; errors: ReadonlyArray<string>}>,
  ): string;
  export function importShowcaseCapsules(options?: {
    targets?: string[];
    dryRun?: boolean;
    keepInbox?: boolean;
  }): Promise<{imported: string[]; count: number; dryRun?: boolean}>;
}

declare module '*scripts/showcase/validate-capsule.mjs' {
  export function parseCapsulesFromText(text: string, sourceLabel?: string): Array<Record<string, unknown>>;
  export function validateCapsule(
    capsule: Record<string, unknown>,
    registryState?: unknown,
    batchContext?: unknown,
  ): {
    ok: boolean;
    id: string;
    errors: string[];
    warnings: string[];
    assembledTsx: string;
    signature: string;
  };
}
