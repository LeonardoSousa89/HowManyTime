/** Deployment configuration only; no financial inputs are passed to these providers. */
export type AdPlacement = "leaderboard" | "rectangle" | "footer";
export interface GoogleAd {
  readonly provider: "google";
  readonly placement: AdPlacement;
  readonly client: `ca-pub-${string}`;
  readonly slot: string;
}
export interface SponsorAd {
  readonly provider: "sponsor";
  readonly placement: AdPlacement;
  readonly title: string;
  readonly url: `https://${string}`;
}
export type AdConfiguration = GoogleAd | SponsorAd;
export const advertising: readonly AdConfiguration[] = [];
