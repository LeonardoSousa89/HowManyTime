# Contrato matemático

## Objetivo

Equivalência de poder de compra em horas de trabalho; não é apuração de folha, tributos, rescisão ou direitos trabalhistas. A base é o líquido informado pelo usuário. Tributos já descontados não são subtraídos novamente.

## Fórmulas

- `renda ajustada = renda líquida − custos para trabalhar − despesas fixas (somente quando ativadas)`.
- `horas médias = horas semanais × 52 / 12`.
- `deslocamento mensal = minutos ida+volta / 60 × dias semanais × 52 / 12` (opcional).
- `horas totais = base de horas escolhida + deslocamento mensal`.
- `valor-hora = renda ajustada em centavos / horas totais`.
- `preço total = preço informado` para à vista e mensalidade; `parcela × quantidade` para parcelamento.
- `tempo em minutos = preço total / valor-hora × 60`.
- `dias equivalentes = tempo em horas / (horas semanais / dias semanais)`.
- `percentual = preço total / renda ajustada × 100`, sem limitar o número exibido a 100. A barra visual satura a 100%.
- Assinatura: preço e tempo mensal multiplicados por 12, mantendo taxa horária e cobrança constantes.

### Exemplo de referência

R$ 4.000 líquidos, 40h/semana, cinco dias, compra R$ 350, sem ajustes: 173,333...h/mês; R$ 23,076923.../h; 910 minutos = 15h10min. A hora exibida é R$ 23,08, mas o cálculo não usa esse arredondamento.

## Bases diferentes

1. **Média anual:** aproximação de 52 semanas, sem excluir férias, feriados e afastamentos. Não confundir com 220h de folha.
2. **Horas do mês:** valor informado manualmente, compatível com renda do mesmo período. Deslocamento opcional continua anualizado e é identificado como estimativa.
3. **Divisor de folha:** valor manual, não inferido automaticamente da jornada. Interpretação financeira; não determina divisor juridicamente aplicável. Normas coletivas e situações específicas podem alterar a regra.

Referência oficial consultada em 15/10/2026: [TST — Norma coletiva que mudou cálculo de horas extras na Novacap é válida](https://www.tst.jus.br/-/norma-coletiva-que-mudou-c%C3%A1lculo-de-horas-extras-na-novacap-df-%C3%A9-v%C3%A1lida).

## Precisão e validação

Entradas monetárias convertidas por decomposição decimal para centavos inteiros. Aceita ponto ou vírgula decimal, sem agrupador de milhar. Dinheiro até R$ 100 milhões por campo, dentro do intervalo seguro de inteiros inclusive após 120 parcelas. Taxas e durações usam Number de dupla precisão; preservam precisão interna e arredondam só na apresentação. Duração para cima ao próximo minuto, tolerando ruído de ponto flutuante. Não é necessário BigInt ou biblioteca decimal para estas operações limitadas de razão; nenhuma taxa arredondada é reaproveitada.

Renda ajustada precisa ser positiva. Preço zero é aceito. Não finitos, dinheiro fracionário em centavos, jornadas impossíveis pelos limites dos campos e parcelas não inteiras são rejeitados. Dados lidos do armazenamento voltam a passar pela validação de domínio.

## Limites conscientes

Não considera inflação, rendimentos de investimentos, valor presente, reajustes, juros implícitos, CET, 13º, FGTS, férias ou benefícios automaticamente. Informe parcelas finais já com taxas. Para autônomos, use média após tributos e inclua horas administrativas. Para descontar custos, evite duplicação com o valor líquido já informado. Comparar renda anual exige mensalizar receitas líquidas e usar horas de período compatível.
