export type ClaimStatus = "verified" | "legacy-retained" | "expired";

export interface ClaimRecord {
  statement: string;
  definition: string;
  measurementPeriod: string;
  source: string;
  owner: string;
  verifiedAt: string;
  expiresAt: string;
  displayQualification: string;
  schemaAllowed: boolean;
  status: ClaimStatus;
  riskAcceptedAt?: string;
}

export interface PublicClaim {
  statement: string;
  displayQualification: string;
}

/**
 * Client-safe display fields for verified, unexpired claims.
 * Keep this map aligned with toPublicClaims() in scripts/lib/public-claims.mjs.
 * Never import src/content/claims.json from client modules.
 */
export const claims: Record<string, PublicClaim> = {
  "lender-network-50": {
    statement: "Access to over 50 lenders",
    displayQualification: "Availability and lender appetite vary by transaction.",
  },
};

export function getClaim(id: string): PublicClaim {
  const claim = claims[id];
  if (!claim) throw new Error(`Unknown claim id: ${id}`);
  return claim;
}

export function claimCanBeAddedToSchema(id: string) {
  getClaim(id);
  return false;
}
