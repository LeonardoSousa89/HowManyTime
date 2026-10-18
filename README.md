<h1>
  <svg xmlns="http://www.w3.org/2000/svg"
       width="32" height="32" viewBox="0 0 32 32"
       fill="none" aria-hidden="true"
       style="display:inline-block;vertical-align:middle;margin-right:8px;">
    <rect width="32" height="32" rx="10" fill="#193c32"/>
    <circle cx="16" cy="16" r="9"
            stroke="#d5f46b" stroke-width="1.7"/>
    <path d="M16 10v7l4 2"
          stroke="#d5f46b" stroke-width="1.7"
          stroke-linecap="round"/>
  </svg>
  HowManyTime
</h1>


**O preço está em reais. O custo está em tempo.**

Aplicação de página única que transforma o preço de uma compra em tempo equivalente de trabalho. A proposta é apoiar decisões de consumo com uma conta transparente, usando renda líquida e uma base de horas explicitamente escolhida.

Este pacote contém o código-fonte completo, os seis idiomas, os testes, a documentação e o build estático em `dist/`. As fórmulas deste README usam LaTeX compatível com a renderização matemática do GitHub. Os diagramas usam Mermaid.

## Sumário

- [Funcionalidades](#funcionalidades)
- [Tecnologias e decisões](#tecnologias-e-decisões)
- [Execução local](#execução-local)
- [Wireframe](#wireframe)
- [Arquitetura e arquivos](#arquitetura-e-arquivos)
- [Algoritmo escolhido](#algoritmo-escolhido)
- [Modelo matemático em LaTeX](#modelo-matemático-em-latex)
- [Exemplo completo](#exemplo-completo)
- [Precisão e validação](#precisão-e-validação)
- [SOLID e padrões](#solid-e-padrões)
- [Internacionalização](#internacionalização)
- [Privacidade e segurança](#privacidade-e-segurança)
- [Publicidade](#publicidade)
- [Testes e verificação](#testes-e-verificação)
- [GitHub e publicação](#github-e-publicação)
- [Limites do produto](#limites-do-produto)

## Funcionalidades

- Renda líquida mensal e custos para trabalhar.
- Jornada semanal e dias de trabalho.
- Três bases de horas: média anual, horas mensais informadas ou divisor de folha informado.
- Tempo de deslocamento e despesas fixas opcionais.
- Compra à vista, parcelada ou recorrente mensal.
- Resultado em horas, minutos, dias equivalentes e percentual da renda ajustada.
- Impacto de 12 meses para assinaturas.
- Exemplos rápidos, cópia do resultado e perfil local opcional.
- Português, inglês, espanhol, japonês, francês e alemão.
- Três áreas identificadas para publicidade, sem anúncios reais ativos por padrão.
- Avaliação voluntária com cinco estrelas e duas perguntas, enviada ao Firebase Cloud Firestore sem login; cada documento recebe um ID aleatório.

## Tecnologias e decisões

| Tecnologia | Uso e justificativa |
| --- | --- |
| HTML semântico | Estrutura de uma única página, formulários, navegação, detalhes e diálogos nativos. |
| Tailwind CSS 3.4.17 | Estilos responsivos compilados no build, sem dependência do CDN Tailwind em produção. |
| TypeScript 5.9.3 | Contratos, uniões discriminadas e validação estática em modo estrito. |
| ES Modules | Módulos nativos do navegador, sem framework ou bundler adicional. |
| `Intl` | Formatação regional e negociação de tags de idioma. |
| `localStorage` | Persistência opcional do perfil e preferência independente de idioma. |
| Node.js Test Runner | Testes de domínio e internacionalização, complementados pelos testes E2E do Cypress. |
| Cypress | Testes E2E dos campos, cálculo por botão, reset, convite de avaliação, respostas, erros, envio simulado e seis idiomas. |
| Firebase Web SDK | Inicialização da integração de avaliações sob demanda, com configuração via `.env`/Webpack; não utiliza Firebase Authentication. |
| Cloud Firestore | Banco NoSQL para avaliações; documentos com IDs aleatórios e campos validados por regras de segurança. |
| DM Sans e Manrope | Tipografia da interface, com fallback para fontes disponíveis no dispositivo. |

Os cálculos continuam locais, sem backend próprio. As avaliações são enviadas ao Cloud Firestore pelo Firebase Web SDK, sem login ou conta de usuário. Cypress e suas ferramentas de execução são dependências de desenvolvimento e não são incluídos no app publicado. As fontes são carregadas externamente pelo Google Fonts.

## Execução local

Requisitos: Node.js 22 ou superior e npm. Os comandos funcionam no PowerShell, CMD, macOS e Linux, sem Python, WSL ou comandos de cópia do sistema.

Na pasta extraída `HowManyTime`, instale e compile:

```bash
npm ci
npm run build
```

Escolha uma das três formas de execução:

| Opção | Como executar | Endereço |
| --- | --- | --- |
| Serve | `npx serve .` na raiz | URL exibida no terminal, normalmente `http://localhost:3000` |
| Webpack Dev Server | `npx webpack serve --mode development` ou `npm run dev` | `http://localhost:8080` |
| Live Server | No VS Code, clique com o botão direito no `index.html` da raiz e escolha **Open with Live Server** | URL exibida pela extensão, normalmente `http://127.0.0.1:5500` |

Serve e Live Server usam os arquivos compilados em `dist/`: após editar TypeScript ou CSS, execute `npm run build` novamente. Webpack Dev Server recompila e atualiza a página automaticamente. Não abra o HTML por `file://`.

| Comando | Efeito |
| --- | --- |
| `npm ci` | Instala as versões do `package-lock.json`. |
| `npm run check` | Verifica a tipagem TypeScript estrita. |
| `npm run build` | Compila os módulos para os testes e gera o bundle de produção com Webpack, JavaScript minificado por Terser e CSS compactado pelo Tailwind. |
| `npm run dev` / `npm start` | Inicia Webpack Dev Server em desenvolvimento, com source maps e atualização automática. |
| `npm test` | Executa o build de produção e os testes existentes. |
| `npm run test:rules` | Valida as regras e a gravação sem autenticação no emulador Firestore; requer Java 21+. |
| `npm run test:e2e` | Inicia o servidor de teste e executa os cenários Cypress com Firebase simulado. |
| `npm run test:e2e:open` | Inicia o servidor de teste e abre o Cypress interativo. |

O `webpack.config.cjs` concentra a entrada TypeScript, resolução de módulos, otimização e servidor. O HTML da raiz referencia `dist/main.js` e `dist/styles.css`; o build também gera `dist/index.html` com caminhos próprios para hospedagem estática. O ZIP inclui o build pronto. Layout, traduções, regras de negócio e cálculos permanecem preservados.

## Wireframe

```mermaid
flowchart TD
  Header["Header: marca, links e idioma"] --> Hero["Hero: proposta de valor"]
  Hero --> AdTop["Publicidade superior"]
  AdTop --> Form["Formulário: renda, jornada, ajustes e compra"]
  AdTop --> Result["Resultado: tempo, valor-hora e impacto"]
  Result --> Copy["Copiar resultado e publicidade complementar"]
  Form --> Method["Metodologia e premissas"]
  Copy --> Method
  Method --> AdBottom["Publicidade inferior"]
  AdBottom --> FAQ["FAQ, privacidade e termos"]
```

Desktop: formulário e resultado lado a lado; resultado acompanha a rolagem dentro da seção. Mobile: formulário antes do resultado em uma coluna. Valores iniciais são identificados como exemplo. O seletor usa os nomes nativos dos idiomas.

## Arquitetura e arquivos

A arquitetura separa regras matemáticas, coordenação de interface e integrações do navegador. É uma separação enxuta inspirada em portas e adaptadores; não há camadas de servidor simuladas ou infraestrutura distribuída.

```mermaid
flowchart TD
  Main["main.ts: composição"] --> Controller["Controller: eventos e apresentação"]
  Main --> Browser["Adaptadores do navegador"]
  Main --> I18n["i18n: mensagens e região"]
  Controller --> Domain["Domínio: cálculo e validação"]
  Controller --> Ports["Portas: persistência e cópia"]
  Browser --> Ports
  Controller --> Format["Formatadores regionais"]
  Format --> I18n
  Main --> Feedback["Controller de avaliação"]
  Feedback --> Repository["Adaptador Firebase Web SDK"]
  Repository --> Firestore["Cloud Firestore: avaliações"]
```

| Caminho | Responsabilidade |
| --- | --- |
| `index.html` | Estrutura semântica e conteúdo de referência em português. |
| `src/main.ts` | Composição dos adaptadores, controller, idioma, publicidade e diálogos. |
| `src/domain/calculator.ts` | Tipos financeiros, validação, estratégias de horas e cálculo puro. |
| `src/application/ports.ts` | Contratos `ProfileRepository` e `SharePort`. |
| `src/infrastructure/browser.ts` | Persistência local e cópia para a área de transferência. |
| `src/infrastructure/advertising.ts` | Configurações e adaptadores Google/patrocínio. |
| `src/ui/controller.ts` | Formulário, estado da compra, eventos e atualização dos resultados. |
| `src/ui/format.ts` | Moeda BRL, números, percentuais e duração. |
| `src/i18n/locale.ts` | Negociação e seleção do idioma/região. |
| `src/i18n/index.ts` | Tradução tipada, parâmetros e atualização de texto/atributos. |
| `src/i18n/errors.ts` | Tradução de erros sem alterar o domínio. |
| `src/i18n/{pt,en,es,ja,fr,de}.ts` | 191 mensagens por idioma. |
| `src/styles.css` | Tailwind e estilos complementares. |
| `public/favicon.svg` | Ícone vetorial. |
| `tests/calculator.test.mjs` | Testes de cálculo e precisão. |
| `tests/i18n.test.mjs` | Testes de idioma, região, catálogos e invariância financeira. |
| `src/domain/feedback.ts` | Contrato e validação dos dados de avaliação. |
| `src/application/feedback-prompt.ts` | Convite após o primeiro cálculo da visita e confirmação persistida de envio. |
| `src/ui/feedback-controller.ts` | Modal, cinco estrelas, perguntas e estados de envio. |
| `src/infrastructure/feedback-repository.ts` | Adaptador que carrega a integração Firebase sob demanda. |
| `src/infrastructure/firebase-config.ts` | Configuração pública do Firebase injetada pelo Webpack. |
| `src/infrastructure/firestore-operations.ts` | Grava avaliações diretamente no Firestore com ID aleatório, sem autenticação. |
| `firestore.rules` / `firebase.json` | Validação e autorização das gravações e configuração do emulador. |
| `tests/feedback.test.mjs` / `tests/feedback-ui.test.mjs` | Validação da avaliação, convite, envio e interação DOM. |
| `tests/rules/firestore.test.mjs` | Testes das regras e do adaptador real no emulador Firestore. |
| `cypress.config.cjs` | Configuração e localização da suíte E2E. |
| `tests/cypress/webpack.config.cjs` | Servidor E2E isolado com projeto Firebase fictício. |
| `tests/cypress/e2e/calculator.cy.js` | Campos, validações, cálculo explícito, tipos de compra e reset. |
| `tests/cypress/e2e/feedback.cy.js` | Modal, idiomas, validação, requisição Firestore sem Auth e confirmação de envio. |
| `docs/CALCULATIONS.md` | Contrato matemático e limites. |
| `docs/ADS.md` | Configuração e limites da integração publicitária. |
| `docs/GITHUB.md` | Instruções para versionamento e publicação. |
| `dist/` | Build estático pronto para servir. |

O fluxo de uma interação é: ler campos → construir entradas tipadas → validar e calcular → formatar segundo o idioma → atualizar o DOM. A persistência do perfil só acontece quando o usuário ativa essa opção. Separadamente, enviar a avaliação grava apenas seus dados específicos no Firestore. O domínio não conhece DOM, armazenamento, rede ou catálogos de tradução.

## Algoritmo escolhido

### Método

Usamos uma **conversão aritmética direta por proporcionalidade**: primeiro calculamos quanto vale uma hora da renda ajustada e, depois, quantas horas equivalem ao preço final. Não há modelo estatístico, aprendizado de máquina, busca ou aproximação iterativa.

A escolha atende a três objetivos:

1. **Explicabilidade:** cada resultado pode ser refeito manualmente a partir das entradas.
2. **Determinismo:** as mesmas entradas produzem os mesmos resultados, independentemente do idioma.
3. **Baixo custo:** o cálculo exige um número fixo de operações e funciona inteiramente no navegador.

A base de horas é selecionada pelo padrão Strategy. À vista e assinatura usam o preço informado; parcelamento multiplica o valor da parcela pela quantidade. Não inferimos juros ou regras trabalhistas a partir do idioma.

### Pseudocódigo

```text
validar entradas e limites
renda_ajustada = renda_liquida - custos_de_trabalho
se renda_disponivel_ativada:
    renda_ajustada -= despesas_fixas
rejeitar renda_ajustada <= 0
horas_base = estrategia_de_horas(perfil)
horas_totais = horas_base + deslocamento_opcional
valor_hora = renda_ajustada / horas_totais
preco_total = parcela * quantidade, se parcelado; senão, preco
tempo_minutos = preco_total / valor_hora * 60
calcular dias equivalentes e percentual
se assinatura mensal:
    calcular equivalentes de 12 meses
formatar somente para exibição
```

### Complexidade

Para uma compra e um perfil, o núcleo financeiro tem tempo e espaço auxiliares constantes:

$$
T(n)=O(1), \qquad S(n)=O(1)
$$

Isso se refere ao cálculo financeiro de tamanho fixo. A leitura de uma string monetária tem custo proporcional ao seu comprimento. A busca do idioma é linear no número de preferências do navegador; a atualização de traduções é linear no número de nós/atributos vinculados. Não se atribui complexidade constante à página inteira.

## Modelo matemático em LaTeX

### Variáveis e unidades

Nas fórmulas monetárias abaixo, todos os valores de dinheiro usam **a mesma unidade**, centavos de BRL. O exemplo posterior é expresso em reais para facilitar a leitura, preservando as razões.

| Símbolo | Significado | Unidade |
| --- | --- | --- |
| $R$ | Renda líquida mensal informada | centavos/mês |
| $C$ | Custos mensais para trabalhar | centavos/mês |
| $F$ | Outras despesas fixas mensais | centavos/mês |
| $b$ | Descontar despesas fixas: 0 ou 1 | adimensional |
| $A$ | Renda mensal ajustada | centavos/mês |
| $W$ | Jornada semanal | horas/semana |
| $D$ | Dias de trabalho por semana | dias/semana |
| $M$ | Tempo diário de deslocamento, ida + volta | minutos/dia |
| $c$ | Incluir deslocamento: 0 ou 1 | adimensional |
| $H_u$ | Horas mensais ou divisor informados | horas de referência/mês |
| $H$ | Horas mensais totais consideradas | horas/mês |
| $V$ | Valor de uma hora | centavos/hora |
| $P$ | Preço à vista, mensalidade ou valor de uma parcela | centavos |
| $N$ | Quantidade de parcelas | inteiro |
| $P_t$ | Preço considerado na comparação | centavos |

### 1. Renda ajustada

$$
A=R-C-bF, \qquad A>0
$$

A renda já deve ser líquida. Custos ou tributos previamente descontados não devem ser subtraídos novamente. Quando $b=1$, a medida passa a representar o custo em tempo do dinheiro que sobra após as despesas informadas.

### 2. Base de horas

$$
H_b=
\begin{cases}
W\dfrac{52}{12}, & \text{média anual simplificada} \\
H_u, & \text{horas mensais informadas} \\
H_u, & \text{divisor de folha informado}
\end{cases}
$$

As duas opções manuais usam a mesma operação, mas têm interpretações distintas. O divisor salarial não é a contagem de horas efetivamente trabalhadas. O app não escolhe automaticamente o divisor jurídico aplicável.

### 3. Deslocamento opcional

$$
H_c=c\cdot\frac{M}{60}\cdot D\cdot\frac{52}{12}
$$

$$
H=H_b+H_c
$$

O deslocamento continua uma média semanal anualizada mesmo quando a base de trabalho é manual. Ao combinar deslocamento com divisor de folha, o resultado é uma medida financeira personalizada de tempo comprometido, não um salário-hora oficial.

### 4. Valor da hora

$$
V=\frac{A}{H}
$$

### 5. Preço considerado

$$
P_t=
\begin{cases}
P, & \text{compra à vista} \\
P\cdot N, & \text{compra parcelada} \\
P, & \text{assinatura: comparação mensal}
\end{cases}
$$

No parcelamento, $P$ é o valor final de cada parcela, com os juros e taxas já incluídos pelo usuário.

### 6. Tempo equivalente

$$
T_h=\frac{P_t}{V}=\frac{P_tH}{A}
$$

$$
T_m=60T_h
$$

O resultado em horas mantém precisão interna. A apresentação normalmente arredonda para cima ao próximo minuto; valores positivos menores que um minuto são identificados como “menos de 1 min”. A implementação tolera resíduos mínimos de ponto flutuante antes do arredondamento.

### 7. Dias equivalentes

$$
J=\frac{W}{D}, \qquad T_d=\frac{T_h}{J}
$$

$J$ é a jornada diária média informada, sem adicionar deslocamento. Portanto, $T_d$ expressa dias equivalentes dessa jornada; não é prazo de calendário nem previsão de quando o usuário conseguirá pagar a compra.

### 8. Percentual da renda ajustada

$$
Q=100\cdot\frac{P_t}{A}
$$

Percentuais superiores a 100% são exibidos sem corte. Apenas a barra visual satura em 100%:

$$
Q_{\mathrm{barra}}=\min(Q,100)
$$

### 9. Assinaturas em 12 meses

$$
P_{12}=12P_t, \qquad T_{12}=12T_m
$$

A projeção presume 12 cobranças iguais e o mesmo valor-hora, sem reajustes, inflação ou variação da renda.

## Exemplo completo

Entradas: renda líquida de R$ 4.000, jornada de 40h por semana em cinco dias, compra à vista de R$ 350, sem custos adicionais, despesas fixas ou deslocamento.

$$
H=40\cdot\frac{52}{12}=\frac{520}{3}\approx173{,}333333\ \text{h/mês}
$$

$$
V=\frac{4000}{520/3}=\frac{300}{13}\approx23{,}076923\ \text{R\$/h}
$$

$$
T_h=\frac{350}{300/13}=\frac{91}{6}\ \text{h}
$$

$$
T_m=\frac{91}{6}\cdot60=910\ \text{min}=15\ \text{h}\ 10\ \text{min}
$$

$$
T_d=\frac{91/6}{40/5}=\frac{91}{48}\approx1{,}895833\ \text{dias equivalentes}
$$

$$
Q=100\cdot\frac{350}{4000}=8{,}75\%
$$

A interface pode exibir a hora como R$ 23,08, dias como 1,9 e percentual como 8,8%. O cálculo do tempo usa a taxa interna sem esse arredondamento.

## Precisão e validação

Entradas monetárias são decompostas em parte inteira e decimal e convertidas para centavos inteiros antes da aritmética. Exemplo: `999,99` torna-se `99999`. Aceitamos ponto ou vírgula decimal, sem separador de milhar.

A divisão do valor-hora e as durações usam `Number` de dupla precisão. Não afirmamos exatidão decimal ilimitada: as razões podem ter representação binária aproximada. O código mantém precisão interna e não reutiliza o valor-hora arredondado na tela. Uma tolerância pequena evita transformar resíduos como `60.00000000000001` em um minuto artificial adicional.

| Entrada ou regra | Limite atual |
| --- | --- |
| Dinheiro por campo | De zero a R$ 100 milhões, em centavos inteiros seguros. |
| Renda ajustada | Estritamente positiva. |
| Preço zero | Aceito. |
| Horas semanais | De 1 a 112. |
| Dias semanais | Inteiro de 1 a 7; jornada média de até 24h/dia. |
| Deslocamento diário | De 0 a 480 minutos. |
| Horas/divisor mensal | De 1 a 744. |
| Parcelas | Inteiro de 1 a 120. |
| Valores não finitos | Rejeitados. |

No limite monetário, até 120 parcelas permanecem dentro do intervalo seguro dos inteiros JavaScript. Isso justifica evitar dependência decimal adicional neste escopo; caso o produto passe a contabilizar juros, câmbio ou lançamentos financeiros, a política de precisão deverá ser reavaliada.

Quando os campos são inválidos, o resultado é invalidado e a cópia é desabilitada. Dados recuperados do armazenamento passam novamente pelas regras de domínio.

## SOLID e padrões

| Princípio | Aplicação concreta |
| --- | --- |
| S — responsabilidade única | Domínio calcula; formatadores apresentam; repositório persiste; adaptadores integram; controller coordena eventos e interface. |
| O — aberto/fechado | Estratégias e adaptadores isolam variações. Novas bases e provedores ainda exigem registro explícito e, quando necessário, extensão dos tipos. |
| L — substituição | Implementações das portas devem manter seus contratos, inclusive falhas não fatais. A versão atual contém uma implementação de cada porta do navegador. |
| I — segregação | `ProfileRepository`, `SharePort` e `AdProvider<T>` são contratos pequenos e específicos. |
| D — inversão de dependência | O controller recebe repositório e compartilhamento pelo construtor; o domínio não importa infraestrutura. |

| Padrão ou prática | Onde aparece |
| --- | --- |
| Strategy | Seleção da base de horas em `calculator.ts`. |
| Adapter | `LocalProfileRepository`, `BrowserShare` e provedores de publicidade. |
| Injeção de dependência manual | Composição em `main.ts`. |
| Funções puras | Cálculo financeiro e resolução de idioma. |
| Uniões discriminadas | Configuração de Google AdSense e patrocínio direto. |
| Contratos imutáveis | Interfaces financeiras com propriedades `readonly`. |
| Tipagem estrita | `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` e verificações de código não utilizado. |
| Interpolação tipada | As chaves e os parâmetros de mensagens são derivados do catálogo de referência. |

Não há contêiner DI, serviço remoto ou camada de repositório financeiro sem necessidade. A arquitetura mantém a complexidade proporcional a uma página.

## Internacionalização

| Idioma | Código | Região padrão na escolha manual |
| --- | --- | --- |
| Português | `pt` | `pt-BR` |
| English | `en` | `en-US` |
| Español | `es` | `es-ES` |
| 日本語 | `ja` | `ja-JP` |
| Français | `fr` | `fr-FR` |
| Deutsch | `de` | `de-DE` |

Ordem de seleção: parâmetro `?lang=` → escolha manual salva → primeira preferência suportada em `navigator.languages` → inglês.

Tags regionais, como `en-GB`, `pt-PT`, `fr-CA` e `es-MX`, preservam a região para formatação. Essa é uma preferência do navegador, não uma confirmação de localização física. Não usamos geolocalização por IP.

A troca traduz textos estáticos, resultados, erros, ajuda, metadados, rótulos acessíveis e diálogos. Nomes digitados pelo usuário são preservados; os nomes dos exemplos acompanham o idioma. Os links copiados incluem `?lang=`. A preferência de idioma é independente do perfil financeiro e tolera indisponibilidade do armazenamento.

`Intl.NumberFormat` localiza números, percentuais e moeda. **A moeda permanece BRL em todos os idiomas**, sem conversão. A tradução também não adapta a legislação a outro país: as referências de RH continuam brasileiras.

Para adicionar textos, mantenha as mesmas chaves e parâmetros nos seis catálogos. Novos textos estáticos devem ser vinculados ao catálogo de referência; a suíte confere a cobertura do HTML e a paridade dos catálogos.

## Privacidade e segurança

- Valores financeiros são calculados no navegador e não são enviados pela aplicação a um servidor.
- Perfil local é opcional; nome e preço da compra não são persistidos.
- “Recomeçar” ou desmarcar a opção do perfil remove o perfil salvo, preservando o idioma.
- Conteúdo do usuário é inserido com `textContent`, sem HTML arbitrário.
- A aplicação valida dados em tempo de execução; tipos TypeScript não substituem essa validação.
- Leitura de armazenamento e cópia tratam falhas sem derrubar o cálculo.
- Patrocínios aceitam HTTPS e usam `rel="sponsored noopener noreferrer"`.
- Sem analytics e sem anúncios reais na configuração entregue.
- Google Fonts e hospedagem podem receber dados técnicos da conexão, como IP.

Não há login ou backend próprio. O banco Cloud Firestore recebe somente avaliações enviadas voluntariamente, sem Firebase Authentication. A configuração Web do Firebase não é secreta; as regras permitem apenas criar avaliações válidas e negam leitura, alteração e exclusão. App Check está preparado para proteção adicional quando configurado e ativado no console. Esta descrição não representa auditoria ou certificação de segurança.

## Publicidade

As posições `leaderboard`, `rectangle` e `footer` estão separadas dos resultados. Há adaptadores para Google e links de patrocinadores. O array de configuração está vazio na entrega.

Leia [docs/ADS.md](docs/ADS.md) para configurar. A ativação real depende de conta/IDs do provedor e de consentimento e políticas adequados ao público. A confirmação de sessão implementada não é uma CMP certificada. Atualize os seis catálogos legais antes de ativar anúncios reais.

## Testes e verificação

A implementação inicial passou por **18 testes automatizados**, descritos nos grupos originais abaixo. A versão atual passou por `npm run check`, **26 testes Node/DOM e 5 testes Firestore no emulador**, incluindo gravação sem autenticação pelo adaptador real. A suíte Cypress contém **15 cenários E2E**, mas sua execução neste ambiente ficou bloqueada pela indisponibilidade do executável; não é apresentada como aprovada. Esta atualização altera somente o README.

| Grupo | Cobertura |
| --- | --- |
| Cálculo e precisão — 10 testes | Média anual, bases manuais, divisor, custos, deslocamento, renda disponível, parcelas, assinatura, zero, entradas inválidas, percentuais e resíduos de ponto flutuante. |
| Internacionalização — 8 testes | Paridade de chaves/parâmetros, seleção regional, prioridade, traduções dinâmicas, formatos, invariância financeira, erros e cobertura estática. |

A validação interativa em navegador e em dispositivos reais permanece pendente. Os testes de catálogo verificam estrutura e cobertura, não equivalência linguística por revisão humana nativa. A revisão visual e linguística deve complementar as verificações automatizadas.

## GitHub e publicação

Veja [docs/GITHUB.md](docs/GITHUB.md) para criar seu repositório e fazer o primeiro push. O pacote não inclui histórico Git, `node_modules`, credenciais ou identidade da hospedagem de demonstração. O build `dist/` está incluído para visualização, mas ignorado no Git por ser reproduzível.

Em uma hospedagem estática, execute `npm ci` e `npm run build` e publique `dist/`. Não envie somente o TypeScript ao navegador nem publique a raiz como substituto do build.

## Limites do produto

- Média de 52 semanas simplificada, sem desconto automático de férias, feriados ou afastamentos.
- Não calcula INSS, IRRF, FGTS, 13º, direitos de férias, rescisão ou salário bruto.
- Não infere divisor trabalhista a partir da jornada ou do país; o divisor é informado pelo usuário.
- Não calcula juros, CET, inflação, câmbio ou valor presente.
- Dias equivalentes não são dias corridos nem prazo de quitação.
- Para renda variável, use período representativo e inclua horas não faturadas.
- Para renda anual, mensalize receitas líquidas e use uma base de horas compatível.

O app é uma ferramenta educativa de equivalência de consumo em tempo. O detalhamento adicional está em [docs/CALCULATIONS.md](docs/CALCULATIONS.md).

## Atualização — avaliação após o primeiro cálculo e arquitetura atual

Esta seção complementa a documentação anterior, preservada integralmente. Em caso de divergência, **esta seção descreve o estado atual**: há Webpack com bundle minificado, moedas por idioma e uma integração opcional com Firebase Firestore. O núcleo de cálculo continua local e não envia dados financeiros. As referências anteriores a ausência de bundler/banco e BRL em todos os idiomas descrevem a versão inicial.

### Comportamento da avaliação

Após o primeiro envio **válido** do formulário pelo botão de calcular, um diálogo nativo abre após 650 ms. Preenchimento automático, digitação, seleção de exemplos, troca de idioma e cálculos inválidos não disparam o convite. O usuário escolhe de 1 a 5 estrelas, descreve sua experiência (até 1.000 caracteres) e responde se usaria um aplicativo móvel (`yes`, `no`, `maybe`). Todas as respostas são obrigatórias para enviar, mas participar é opcional: é possível fechar ou pressionar Escape.

O marcador `howmanytime.feedback.prompt.v1` é salvo quando o convite é acionado. Não se repete após fechar, recarregar, enviar ou usar Recomeçar. Esta preferência é independente de “Lembrar meu perfil”. Limpar o armazenamento ou usar outro navegador/dispositivo pode exibir novamente. Sem armazenamento disponível, a garantia é uma exibição por visita. Não se tenta reconhecer uma pessoa entre dispositivos.

O formulário usa rótulos, grupo de estrelas com radios nativos, teclado, foco nativo do diálogo, status acessível e traduções completas em seis idiomas. Uma falha de envio mantém as respostas e permite tentar novamente no diálogo aberto; o app só agradece depois da confirmação do Firestore. Não há envio ao fechar. Não foi acrescentado Analytics: a avaliação não exige rastreamento de navegação.

### Arquitetura final

```mermaid
flowchart TD
 UI["Página e calculadora"] --> Controller["CalculatorController"]
 Controller --> Domain["Domínio financeiro local"]
 Controller --> Event["Evento de cálculo confirmado"]
 Event --> Prompt["FeedbackController e convite único"]
 Prompt --> Contract["FeedbackRepository"]
 Contract --> Adapter["FirestoreFeedbackRepository"]
 Adapter --> Database["firestore-operations.ts"]
 Database --> Auth["Firebase Auth anônimo"]
 Database --> Rules["Firestore Rules e App Check"]
 Rules --> Feedback["feedback / UID"]
```

| Arquivo | Responsabilidade |
| --- | --- |
| `src/domain/feedback.ts` | Contratos tipados e validação; projeta apenas os campos aceitos, sem copiar dados financeiros. |
| `src/application/feedback-prompt.ts` | Evento de cálculo confirmado e controle do convite, com armazenamento injetável. |
| `src/ui/feedback-controller.ts` | Modal, estrelas, perguntas, validação, mensagens e controle de envio duplicado. |
| `src/ui/feedback-messages.ts` | Textos do modal em português, inglês, espanhol, japonês, francês e alemão. |
| `src/infrastructure/feedback-repository.ts` | Implementa o contrato e carrega a integração sob demanda. |
| `src/infrastructure/firestore-operations.ts` | Centraliza autenticação e a operação de escrita no banco. |
| `src/infrastructure/firebase-config.ts` | Configuração pública injetada pelo Webpack; nenhum segredo administrativo. |
| `firestore.rules` e `firebase.json` | Autorização, validação do documento e configuração do emulador. |
| `webpack.config.cjs` | Lê `.env`, injeta apenas identificadores permitidos e produz bundle principal e chunks sob demanda. |
| `netlify.toml`, `vercel.json`, `.github/workflows/` | Build e publicação estática em diferentes provedores. |

Mantêm-se domínio financeiro independente, Strategy das bases de horas, Adapter/Repository, injeção de dependência e separação entre interface, aplicação e infraestrutura. O Firebase SDK é carregado somente ao enviar a avaliação. A calculadora continua utilizável sem Firebase. O custo das contas financeiras permanece O(1); a gravação é uma operação assíncrona de rede, independente dos cálculos.

### Moedas atuais

Português → BRL (R$); inglês → USD ($); espanhol, francês e alemão → EUR (€); japonês → JPY (¥). Isso identifica a unidade dos valores informados, sem conversão cambial. A precisão interna e as duas casas na apresentação são preservadas.

### Firebase: configuração e segurança real

Os identificadores do Firebase Web SDK **não são segredos**. `.env` organiza os valores e evita registrá-los no código-fonte, mas o Webpack precisa inseri-los no JavaScript que o navegador recebe. Inspecionar o bundle ou a rede permite vê-los. Nenhuma configuração somente de frontend pode garantir que sejam inacessíveis a invasores.

O acesso aos dados é protegido por Firebase Authentication, regras do Firestore e, após configuração e ativação no console, Firebase App Check com reCAPTCHA Enterprise. Nunca use chave de conta de serviço, chave privada, credencial Firebase Admin ou token administrativo em `.env` de frontend, `DefinePlugin`, Git ou bundle. Esses segredos exigem um backend separado; não são necessários para esta implementação.

O código permite apenas uma criação em `feedback/{uid}` para uma identidade anônima autenticada. As regras entregues negam leitura/listagem, edição, exclusão, escrita sob outro UID, campos extras, notas inválidas, respostas fora do enum e timestamps de cliente. O documento contém exclusivamente:

```ts
{
  schemaVersion: 1,
  rating: 1 | 2 | 3 | 4 | 5,
  experience: string, // 1–1000 caracteres; aparado no cliente
  mobileInterest: 'yes' | 'no' | 'maybe',
  language: 'pt' | 'en' | 'es' | 'ja' | 'fr' | 'de',
  locale: string,
  createdAt: serverTimestamp()
}
```

Não há tela pública de avaliações nem API de leitura. O proprietário consulta os dados no console Firebase com suas permissões administrativas. Uma identidade anônima não equivale a uma pessoa única: limpar dados ou criar novas identidades pode contornar a limitação por UID. App Check reduz abuso, mas não promete impedir todos os ataques; configure também restrições de APIs/domínios e acompanhe quotas e faturamento.

### Ativação necessária no projeto Firebase

A configuração Web fornecida identifica `howmanytime-9d417`; ela **não concede acesso administrativo** para criar serviços ou publicar regras. Não considere a integração de produção validada antes das etapas abaixo:

1. Crie/ative o Cloud Firestore no projeto correto, em modo de produção (sem permissões públicas de teste).
2. Em Authentication → Sign-in method, habilite **Anonymous**. Inclua os domínios usados pelo preview, Netlify, Vercel ou GitHub Pages em Authorized domains, conforme a configuração do projeto.
3. Publique `firestore.rules`, revisando antes se o projeto já contém outras coleções: o arquivo entregue nega acesso a todas as demais coleções. Mescle regras necessárias em projetos compartilhados; permissões amplas preexistentes em matches sobrepostos podem invalidar a proteção pretendida.

```bash
npx firebase login
npx firebase deploy --only firestore:rules --project howmanytime-9d417
```

4. Para App Check, registre a aplicação Web com reCAPTCHA Enterprise, cadastre os domínios de hospedagem e preencha `FIREBASE_APP_CHECK_SITE_KEY` com a **site key pública**. Recompile, valide os tokens e habilite enforcement para Firestore no console. Uma variável vazia não ativa App Check. Ativar enforcement sem configurar os clientes bloqueará os envios.
5. Teste um envio real no navegador e confira o documento em `feedback`. Não compartilhe sua conta de serviço para isso.

Referências oficiais: [chaves Firebase](https://firebase.google.com/docs/projects/api-keys), [Auth anônimo](https://firebase.google.com/docs/auth/web/anonymous-auth), [validação de campos nas regras](https://firebase.google.com/docs/firestore/security/rules-fields) e [App Check Web](https://firebase.google.com/docs/app-check/web/recaptcha-enterprise-provider).

### Desenvolvimento atual — Node.js, TypeScript e Webpack

Requisitos: Node.js 22+ e npm. Java 21+ é necessário **apenas para testar regras no emulador**; a aplicação e o build continuam na stack JS/TS.

```bash
npm ci
```

Crie `.env` na raiz a partir de `.env.example`, usando seu editor. O arquivo está ignorado no Git. O pacote de download inclui a configuração Web fornecida em `.env`, para uso local; são identificadores públicos, sem credenciais administrativas. Hospedagens devem receber as variáveis pelo painel, sem publicar arquivos `.env`.

| Variável de build | Valor esperado |
| --- | --- |
| `FIREBASE_API_KEY` | API key pública do aplicativo Web. |
| `FIREBASE_AUTH_DOMAIN` | Domínio Firebase Auth. |
| `FIREBASE_PROJECT_ID` | ID do projeto. |
| `FIREBASE_STORAGE_BUCKET` | Bucket registrado no app; não é usado para salvar avaliações. |
| `FIREBASE_MESSAGING_SENDER_ID` | Identificador público do app. |
| `FIREBASE_APP_ID` | ID do aplicativo Web. |
| `FIREBASE_APP_CHECK_SITE_KEY` | Site key pública reCAPTCHA Enterprise; integração opcional até enforcement ser ativado. |

```bash
npm run check
npm test
```

As três formas de servir o app seguem disponíveis:

| Opção | Execução |
| --- | --- |
| Serve | `npm run build`, depois `npx serve .`, na raiz; abra a URL exibida. |
| Webpack Dev Server | `npm run dev` ou `npx webpack serve --mode development`; abra `http://localhost:8080`. |
| Live Server | `npm run build`, depois abra o `index.html` da raiz com **Open with Live Server** no VS Code. |

No Serve e Live Server, recompile após editar TS, CSS ou `.env`. No Webpack Dev Server, reinicie após alterar `.env`; mudanças de código recompilam automaticamente. A raiz é apenas para desenvolvimento local: publique exclusivamente `dist/`, que contém HTML, CSS, favicon, bundle e chunks Firebase. Copiar somente `main.js` quebra o carregamento sob demanda.

Para validar regras sem acessar o banco real:

```bash
npm run test:rules
```

O comando usa o projeto fictício `demo-howmanytime` e o emulador Firestore em `127.0.0.1:8085`. Os testes abortam sem `FIRESTORE_EMULATOR_HOST`; não há testes que escrevam no banco de produção.

### Deploy no Netlify

1. Envie o projeto ao GitHub sem `.env` e importe o repositório no Netlify.
2. Framework preset: nenhum. O `netlify.toml` define `npm run build`, Node 22 e diretório de publicação `dist`.
3. Em Environment variables, adicione as variáveis Firebase listadas acima com escopo de build. Não adicione segredos administrativos.
4. Execute o deploy e autorize o domínio final no Firebase/App Check. Para cada mudança de variável, gere um novo deploy.
5. Confirme cálculo, primeiro convite e envio real. O deploy estático não publica regras do Firestore.

### Deploy na Vercel

1. Importe o mesmo repositório e selecione **Other** como framework.
2. O `vercel.json` define instalação `npm ci`, build `npm run build` e saída `dist`.
3. Configure as mesmas variáveis para Production e, quando necessário, Preview. Recompile após alterações.
4. Cadastre os domínios finais no Firebase/App Check. Prefira um domínio de teste estável ao validar App Check; cada URL efêmera pode precisar de autorização.
5. Publique e confira o envio. Nenhuma credencial administrativa é enviada à Vercel e as regras são publicadas separadamente.

### GitHub Actions — validação e deploy no GitHub Pages

`ci.yml` roda em push e pull request: instala Node/Java, verifica TypeScript, executa testes, valida regras no emulador e disponibiliza `dist` como artefato. Esse workflow não publica o site nem altera Firebase.

Para configurar, crie em Settings → Secrets and variables → Actions → **Variables** as variáveis públicas Firebase listadas acima. Elas são valores de build e ficarão no bundle. A opção Secrets pode protegê-las nos logs, mas não as torna secretas no navegador.

Para publicar via Actions:

1. Em Settings → Pages, escolha **GitHub Actions** como fonte.
2. Abra Actions → **Deploy to GitHub Pages** → Run workflow.
3. `deploy-pages.yml` compila, testa e usa `upload-pages-artifact`/`deploy-pages` para publicar somente `dist`. A execução é manual; não muda branch, domínio ou deploys existentes.
4. Cadastre o domínio `seu-usuario.github.io` no Firebase/App Check e teste o envio.

Netlify e Vercel podem usar suas integrações Git para deploy após o CI; não é necessário fornecer tokens de hospedagem ao workflow entregue. Para publicar em outro provedor a partir de Actions, mantenha credenciais administrativas exclusivamente nos Secrets do GitHub e em jobs de servidor, nunca no bundle.

### Critérios de QA desta implementação

Os testes existentes preservam cálculos, reset, moedas e idiomas. Novos testes verificam validação de avaliações, convite único, fluxo do modal, falha/retry e bloqueio de ações não autorizadas nas regras. Testes locais com repositório simulado não comprovam gravação no Firebase real. A integração real depende das configurações administrativas descritas acima.

## Correção — cálculo explícito, convite por visita e diagnóstico Firebase

Esta atualização substitui **apenas** as descrições anteriores de cálculo automático, supressão do convite e erro genérico de envio. Os demais contratos, fórmulas, moedas, layout e instruções de deploy permanecem válidos.

### Cálculo somente por ação explícita

O cálculo financeiro agora ocorre exclusivamente no envio do formulário pelo botão **Calcular** (ou pela ação equivalente de teclado). Preencher campos, escolher exemplos, mudar parcelas, base de horas ou opções não calcula. Editar dados invalida o resultado anterior e desabilita seu compartilhamento até um novo cálculo. Mostrar/ocultar campos e atualizar rótulos continua imediato. Trocar o idioma apenas reapresenta o último resultado confirmado, sem executar novamente o algoritmo.

### Convite uma vez por abertura, até confirmar o envio

O controle de exibição por visita fica apenas na memória da página. Após o primeiro cálculo válido, o modal pode abrir uma vez naquela abertura. Fechar, pressionar Escape ou falhar no envio não registra participação permanente. Após esse primeiro uso, ao recarregar ou visitar novamente, o convite reaparece na abertura, sem exigir outro cálculo. O booleano local `howmanytime.feedback.eligible.v1` registra apenas que a calculadora já foi usada.

Somente após o Firestore confirmar a escrita é persistido `howmanytime.feedback.sent.v1 = sent`. A partir daí, esse navegador deixa de receber convites, inclusive após recarregar ou usar Recomeçar. O marcador antigo de convite exibido (`howmanytime.feedback.prompt.v1`) é tratado apenas como sinal de uso anterior: ter visto a versão anterior não equivale a ter avaliado, e o convite volta na abertura enquanto não houver confirmação de envio. Se o armazenamento estiver indisponível ou for apagado, essa continuidade não pode ser garantida.

### Identificação com coleta mínima

Não foi acrescentado cadastro, nome, e-mail, IP próprio, geolocalização, impressão digital de dispositivo ou identificador derivado do hardware. A confirmação local é uma flag, sem identificar nominalmente uma pessoa. Ao escolher enviar, o Firebase Authentication fornece um UID aleatório para a regra de uma avaliação por identidade anônima. O SDK pode persistir essa identidade para autenticar envios futuros; Firebase e hospedagem podem processar metadados técnicos de conexão.

Isso é uma identificação **pseudônima**, não uma promessa de anonimização irreversível nem de isenção da LGPD. O texto livre pode conter informações pessoais; o modal orienta evitá-las. O aviso de privacidade informa o tratamento voluntário. A avaliação continua separada dos dados financeiros e da opção de salvar perfil. Apagar dados locais ou trocar de dispositivo impede reconhecer a mesma pessoa sem uma coleta adicional, que não foi introduzida.

### Causa de envio identificada no projeto real

Em 17/10/2026, a requisição de autenticação anônima ao Firebase do projeto informado retornou HTTP 400 com **`CONFIGURATION_NOT_FOUND`**. A falha ocorre **antes** da escrita no Firestore. Não é correto apresentá-la como um problema de internet.

O tratamento agora distingue:

| Categoria | Códigos/exemplos | Comportamento |
| --- | --- | --- |
| Configuração | `auth/configuration-not-found`, `auth/operation-not-allowed`, configuração ausente ou API key inválida | Informa que o responsável precisa configurar Firebase Authentication. |
| Autorização | `permission-denied`, `unauthenticated`, falhas de App Check | Informa que regras/permissões ou App Check precisam ser revisados. |
| Conectividade | `auth/network-request-failed`, `unavailable`, `deadline-exceeded` | Informa falha de conexão ao serviço. |
| Outra falha | Código não reconhecido | Não afirma que a internet falhou e mantém as respostas para tentar novamente. |

Mensagens, confirmação e repetição são traduzidas nos seis idiomas. Nenhuma falha grava a flag `sent`; nenhuma mensagem de sucesso é mostrada antes da confirmação do banco.

**Correção administrativa ainda necessária:** abra [Authentication do projeto](https://console.firebase.google.com/project/howmanytime-9d417/authentication/providers), conclua a inicialização do serviço e ative o provedor **Anonymous**. Depois confirme a criação do Firestore, publique as regras entregues e revise App Check conforme as instruções anteriores. Uma API key de aplicativo Web não autoriza executar essas mudanças administrativas. A correção de mensagem/fluxo não substitui configurar o serviço remoto, e o erro não foi contornado abrindo permissões públicas no banco.

### Árvore arquitetural dos testes

```text
HowManyTime/
  src/
    application/
      feedback-prompt.ts       # convite por visita e confirmação persistida
      feedback-errors.ts       # classificação dos erros do provedor
    ui/
      controller.ts            # calcula somente ao enviar o formulário
      feedback-controller.ts   # só marca participação após confirmação
  tests/
    calculator.test.mjs        # regras matemáticas e precisão
    i18n.test.mjs              # seis idiomas e formatação
    currency.test.mjs          # moedas por idioma
    feedback.test.mjs          # validação, visitas e classificação de erros
    feedback-ui.test.mjs       # interação DOM, cálculo explícito e retry
    rules/
      firestore.test.mjs       # autorização no emulador
    cypress/
      webpack.config.cjs       # projeto fictício e configuração isolada
      e2e/
        calculator.cy.js       # campos, validações, clique, tipos e reset
        feedback.cy.js         # visitas, respostas, erros, envio e idiomas
      artifacts/               # capturas de falhas, ignoradas no Git
  cypress.config.cjs
  .github/workflows/ci.yml
```

`feedback-errors.ts` não substitui a camada de banco: `firestore-operations.ts` continua centralizando a escrita e o SDK permanece sob demanda. As fórmulas e as regras de autorização permanecem iguais.

### Cypress: executar e interpretar

```bash
npm ci
npm run test:e2e
```

O comando sobe Webpack Dev Server de teste na porta 4173, espera o HTTP responder, executa o Cypress e encerra o servidor. Para execução interativa:

```bash
npm run test:e2e:open
```

O ambiente de E2E usa identificadores fictícios (`demo-howmanytime`) e intercepta as chamadas Firebase. Ele verifica o contrato das requisições, os estados de erro e a confirmação **simulada**, sem escrever avaliações de teste no banco real. O caso de sucesso inspeciona os campos enviados, garantindo ausência de salário, despesas ou dados da compra. Os testes das regras no emulador continuam independentes e verificam a autorização real da regra, não um mock de permissões.

A suíte Cypress contém 15 cenários: campos vazios e placeholders, validação obrigatória e de limites, cálculo somente após ação explícita, invalidação ao editar, reset, refinamentos e tipos de compra, convite por visita, respostas obrigatórias, erro de configuração, erro de permissão, confirmação de envio e apresentação nos seis idiomas em viewport móvel.

`ci.yml` foi ampliado para executar E2E, guardar o cache do Cypress e disponibilizar capturas se houver falha. Em Linux, o aplicativo Cypress requer suas dependências de sistema, incluindo Xvfb. Se o executável não tiver sido baixado durante `npm ci`, use `npx cypress install` antes de executar. Isso não adiciona requisitos de Cypress ao app publicado, apenas ao ambiente de QA.

**Limite da verificação desta entrega:** TypeScript e os testes Node/DOM foram executados. O servidor de teste compilou, mas a execução Cypress ficou bloqueada neste ambiente: o endpoint de download devolveu HTML em vez do ZIP do aplicativo, deixando o executável ausente. Os testes Cypress foram incluídos e tiveram a sintaxe conferida; não devem ser considerados aprovados até rodarem em um ambiente com o executável disponível. O envio de produção também permanece bloqueado pela configuração administrativa Firebase descrita acima.

## Atualização — envio ao Firestore sem login e sem Firebase Authentication

**Esta seção substitui as orientações anteriores sobre autenticação das avaliações.** O app não usa mais `firebase/auth`, `signInAnonymously`, UID de usuário ou criação de conta. Não é necessário habilitar o provedor Anonymous nem configurar login para enviar avaliações.

A operação atual em `src/infrastructure/firestore-operations.ts` é:

```ts
const reference = doc(collection(database, 'feedback'));
await setDoc(reference, {
  ...validateFeedback(feedback),
  schemaVersion: 1,
  createdAt: serverTimestamp(),
});
```

O SDK cria um ID aleatório de documento com 20 caracteres. Esse ID identifica **a avaliação**, não uma pessoa. Os dados continuam limitados à nota, experiência, interesse no aplicativo, idioma, região de formatação, versão do esquema e data. Nenhum nome, e-mail, UID, dado financeiro ou impressão digital de dispositivo é incluído.

A flag local de envio confirmado continua evitando o convite depois que a avaliação é recebida. Ela é um controle da experiência naquele navegador, não uma identificação de pessoa entre dispositivos nem uma garantia contra duplicações por quem limpar o armazenamento. O modal continua aparecendo somente após o primeiro cálculo válido em cada abertura, até confirmação de envio.

### Regras atualizadas — configuração necessária no console

As regras antigas exigiam autenticação; as novas permitem **criar**, sem autenticação, somente documentos de avaliação com ID e campos válidos. Leitura, listagem, alteração, exclusão e operações em outras coleções permanecem negadas. Não há permissão genérica `allow read, write: if true`.

Para ativar esta versão no projeto real:

1. Abra Firestore Database no projeto `howmanytime-9d417` e confirme o banco `(default)`.
2. Em **Rules / Regras**, publique o conteúdo atualizado de `firestore.rules` deste pacote. Publicar o site não publica essas regras.
3. Recarregue o site, calcule e envie a avaliação. Confira o novo documento na coleção `feedback` pelo console administrativo.

**Não é necessário configurar Firebase Authentication.** Se ele já foi habilitado, não precisa ser removido: este app simplesmente não o chama. `CONFIGURATION_NOT_FOUND` da antiga etapa de Auth deixa de participar deste fluxo.

Como o envio é público e não autenticado, a validação de campos não impede spam por si só. A integração App Check continua disponível, sem identificar usuários: registre o aplicativo/domínios, informe a site key pública, recompile e depois habilite enforcement para Firestore conforme o procedimento anterior. Nenhum segredo administrativo deve ir ao frontend. Os dados de configuração Web continuam públicos por natureza.

### Verificação do fluxo sem conta

Os testes de regras agora usam visitantes **não autenticados** e verificam criação válida, rejeição de sobrescrita, bloqueio de leitura/listagem/exclusão, campos extras e dados inválidos. Um novo teste chama o **adaptador real Firestore Lite** contra o emulador e confirma a gravação de documentos com IDs aleatórios, sem inicializar Authentication ou criar uma identidade de usuário.

Os cenários Cypress foram ajustados para falhar se houver chamada a Firebase Authentication e verificar o pedido direto ao Firestore sem cabeçalho de autenticação. A limitação já documentada para executar Cypress neste ambiente permanece; os testes no emulador não comprovam que as novas regras já foram publicadas no projeto real.
