# Posições opcionais

As posições `leaderboard`, `rectangle` e `footer` e seus estilos foram preservados. O array `advertising` em `src/infrastructure/advertising.ts` está vazio. A apresentação é feita pelo componente React `AdSlot`, sem compartilhar entradas financeiras.

## Configuração

Exemplos com identificadores fictícios:

```ts
export const advertising: readonly AdConfiguration[] = [
  { provider: 'google', placement: 'leaderboard', client: 'ca-pub-SEU_ID', slot: 'SEU_SLOT' },
  { provider: 'sponsor', placement: 'footer', title: 'Conheça a marca', url: 'https://example.com' },
];
```

O provedor Google exige IDs numéricos válidos e aprovação da conta/domínio. Seu script só é carregado após ação explícita no slot. A decisão fica no estado daquele componente e não representa uma plataforma de gerenciamento de consentimento. Patrocínios aceitam HTTPS e usam `rel="sponsored noopener noreferrer"`.

Não inclua código arbitrário no formulário. Para acrescentar um provedor, estenda a união discriminada e implemente sua apresentação no componente apropriado. Configure as políticas e o consentimento exigidos para o público antes de ativar integrações reais. Quando necessário, coloque o conteúdo de `ads.txt` fornecido pelo provedor em `public/ads.txt`, para exportação na raiz.

Os placeholders não simulam anúncios aprovados, impressões ou cliques. Não encaminhe renda, despesas ou nome da compra a provedores externos.
