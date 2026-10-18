# Publicidade

Três posições reservadas: `leaderboard`, `rectangle` e `footer`. Altura mínima reduz mudanças de layout; áreas identificadas como publicidade, sem sobreposição sobre formulários ou resultado.

## Google AdSense

Em `src/infrastructure/advertising.ts`, configure `advertising`:

```ts
export const advertising: readonly AdConfiguration[] = [
  { provider: 'google', placement: 'leaderboard', client: 'ca-pub-SEU_ID', slot: 'SEU_SLOT' },
];
```

Substitua pelos IDs numéricos reais. O adaptador valida os IDs; carrega o script uma vez e registra os slots. Não há credenciais secretas nestes IDs públicos. Use um único client por página. O script só é inserido após o visitante permitir o carregamento na posição. Sem aprovação/IDs não há anúncios reais.

Esta confirmação simples de sessão é um ponto inicial técnico, **não uma CMP certificada**. Antes de ativar AdSense para o público, implemente o gerenciamento de consentimento exigido pelo Google e pela região atendida, incluindo revogação e política específica. Atualize também os textos legais nos seis catálogos em `src/i18n/`, que atualmente declara ausência de anúncios reais. Identifique o operador e contato. Configure ads.txt na raiz quando o provedor exigir, usando a linha fornecida pelo painel. Aprovação de domínio e conta depende do Google. O endereço de revisão privada não constitui lançamento público.

## Patrocínio direto e outras redes

```ts
{ provider: 'sponsor', placement: 'footer', title: 'Conheça a marca', url: 'https://exemplo.com' }
```

O adaptador aceita apenas HTTPS e aplica `rel="sponsored noopener noreferrer"`. Não insere HTML recebido. Novas redes: crie um provedor tipado conforme `AdProvider<T>`, amplie a união discriminada e registre no inicializador. Não cole scripts arbitrários no formulário.

Os espaços vazios exibem rótulos neutros. Não simulam inventário entregue, cliques ou anúncios aprovados. Nunca transmita renda ou nome de compra à publicidade.
