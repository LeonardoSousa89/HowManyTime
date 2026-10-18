# Publicar o código no GitHub

## 1. Preparar

Extraia o ZIP e abra a pasta `HowManyTime`. O pacote contém código, documentação, testes e build pré-gerado. Não contém `.git`, dependências instaladas, credenciais ou vínculo com a hospedagem da demonstração.

Use Node.js 22+ e npm. Para executar os scripts de build no Windows, use WSL ou configure um shell com suporte ao comando `cp`; o build atual foi verificado em Linux.

```bash
npm ci
npm run check
npm test
```

## 2. Criar um repositório vazio

Crie seu repositório no GitHub. Para o fluxo abaixo, não inicialize esse repositório remoto com README ou outros arquivos.

```bash
git init
git add .
git commit -m "feat: create multilingual HowManyTime calculator"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/HowManyTime.git
git push -u origin main
```

Substitua a URL pela URL real do seu repositório. Os comandos não são executados automaticamente por este pacote. A branch `main` é uma sugestão para este repositório novo; adapte se você definir outra convenção.

## 3. Conferir

O Git deve incluir `src/`, `tests/`, `docs/`, `public/`, `index.html`, `README.md` e os arquivos de configuração/lock. O `.gitignore` exclui dependências, build reproduzível, arquivos de ambiente e arquivos locais do sistema operacional.

O projeto não fornece uma licença de código aberto. Se quiser permitir reutilização pública, escolha e adicione uma licença apropriada ao seu objetivo.

## 4. Hospedar

Configure sua hospedagem estática com:

- Instalação: `npm ci`.
- Build: `npm run build` em ambiente compatível com os scripts atuais.
- Diretório publicado: `dist`.

Não é necessário servidor de aplicação, banco ou segredo de API para a calculadora. IDs de anúncios só são necessários se você decidir ativar publicidade real.
