# Optional placements

The `leaderboard`, `rectangle`, and `footer` placements and their styles have been preserved. The `advertising` array in `src/infrastructure/advertising.ts` is empty. Presentation is handled by the React `AdSlot` component, without sharing financial inputs.

## Configuration

Examples with dummy identifiers:

```ts
export const advertising: readonly AdConfiguration[] = [
  { provider: 'google', placement: 'leaderboard', client: 'ca-pub-YOUR_ID', slot: 'YOUR_SLOT' },
  { provider: 'sponsor', placement: 'footer', title: 'Discover the brand', url: 'https://example.com' },
];
```

The Google provider requires valid numeric IDs and account/domain approval. Its script is loaded only after an explicit action in the slot. The decision is held in that component's state and does not constitute a consent management platform. Sponsorships accept HTTPS and use `rel="sponsored noopener noreferrer"`.

Do not include arbitrary code in the form. To add a provider, extend the discriminated union and implement its presentation in the appropriate component. Configure the policies and consent required for the audience before enabling real integrations. When necessary, place the provider-supplied `ads.txt` content in `public/ads.txt` for export at the root.

The placeholders do not simulate approved ads, impressions, or clicks. Do not forward income, expenses, or the purchase name to external providers.