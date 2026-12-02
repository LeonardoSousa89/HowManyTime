# Versionamento e publicação

Extraia `howmanytime.zip`, abra a pasta `howmanytime` e use Node.js 22+.

```bash
npm install
npm run check
npm test
npm run build
```

Os comandos de desenvolvimento e build utilizam a stack Node.js/TypeScript. Não exigem Python, WSL nem comandos de cópia específicos de um shell. Java 21+ é necessário somente para `npm run test:rules`.

## Repositório existente

Preserve o histórico e confira o remoto antes de publicar. Exemplo de commit da migração:

```bash
git add .
git commit -m "refactor: migrate HowManyTime to Next.js and layered Flux architecture"
git push origin main
```

Adapte a branch ao seu fluxo. Não reescreva histórico para aplicar esta refatoração.

## Repositório novo

```bash
git init
git add .
git commit -m "feat: introduce HowManyTime with Next.js and Flux"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/HowManyTime.git
git push -u origin main
```

Os comandos são exemplos; este pacote não executa operações no seu GitHub.

## Arquivos

Versione `src/`, `tests/`, `docs/`, `public/`, README e as configurações. Não publique `.env.local`, dependências instaladas, `.next/`, `out/`, capturas de falha ou credenciais administrativas. `.env.example` contém somente nomes e valores vazios de configuração.

## Hospedagem

- Instalação: `npm install`.
- Build: `npm run build`.
- Saída Next.js: `.next/`; use `npm start` no servidor Node.
- Exportação estática opcional: `npm run build:static`, saída `out/`.
- Variáveis: `NEXT_PUBLIC_*`, configuradas no painel antes do build.

Netlify, Vercel e GitHub Actions são descritos no README. A calculadora não necessita de servidor próprio. O envio voluntário depende da configuração remota e das regras publicadas separadamente. Para GitHub Pages em subdiretório, configure `basePath` antes de compilar. O projeto não inclui licença de código aberto; escolha uma licença se desejar autorizar reutilização pública.
