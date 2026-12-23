# Currículo como código

Um currículo bilíngue (português e inglês) que você edita em um só lugar e publica de graça no GitHub Pages. O site e os PDFs são gerados do mesmo conteúdo, então nunca ficam diferentes.

**[Ver o site](https://jualns.github.io/Resume/)** · **[Ver o painel](https://jualns.github.io/Resume/painel/)**

![Página do currículo](docs/site.png)

## O que ele faz

- **Site** em dois idiomas, com três designs prontos.
- **PDF** clássico, em preto e branco e com texto em uma coluna, pensado para sistemas de triagem (ATS). Sai em 1 página, 2 páginas ou completo.
- **Painel** no navegador para editar o conteúdo, ver a prévia e gerar o PDF.
- **Automação** gratuita: a cada mudança, o GitHub Actions refaz o site e os PDFs.

Não usa banco de dados nem servidor. O gerador é um único arquivo Python, sem dependências.

## Índice

- [Usar no seu currículo (fork)](#usar-no-seu-currículo-fork)
- [Editar informações](#editar-informações)
- [Editar o layout](#editar-o-layout)
- [PDFs](#pdfs)
- [Rodar no computador](#rodar-no-computador)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Problemas comuns](#problemas-comuns)

## Usar no seu currículo (fork)

1. Clique em **Fork**, no topo desta página.
2. No seu fork, abra a aba **Actions** e ative os workflows. O GitHub os desativa em forks.
3. Em **Settings → Pages**, escolha *Deploy from a branch*, branch `main`, pasta `/ (root)`, e salve.
4. Edite `content/site.json` com os seus dados:

   | Campo | O que colocar |
   |-------|---------------|
   | `repository` | `seu-usuario/seu-repositorio` |
   | `online_url` | endereço do seu site, por exemplo `https://seu-usuario.github.io/seu-repositorio/` |
   | `languages.*.pdf` | nome dos PDFs. Mantenha o `pt/` no início do português |

5. Apague o que é do autor original: os PDFs (na raiz, em `pt/` e em `pdf/`), a pasta `notes/`, as capturas em `docs/` e as imagens em `images/project/`. Troque `images/favicon_novo.png` pelo seu ícone, com o mesmo nome.
6. Troque o conteúdo pelo seu, como explicado abaixo. Nos projetos, ajuste ou remova o campo `image`, que aponta para as imagens apagadas.

Alguns minutos depois, o site e os PDFs estarão no ar.

## Editar informações

### Pelo painel (mais fácil)

![Painel de edição](docs/painel.png)

1. Abra `/painel/` no endereço do seu site. O currículo público não tem link para ele.
2. Escolha o idioma e abra a seção que quer mudar. A prévia acompanha.
3. Para só gerar um PDF, clique em **Gerar PDF**. Ele já sai com as alterações.
4. Para atualizar o site, clique em **Publicar pt.json** (ou `en.json`). O texto é copiado e o editor do GitHub abre.
5. No GitHub, selecione tudo (Ctrl+A), cole (Ctrl+V) e clique em **Commit changes**.
6. Repita no outro idioma, se a informação também mudou nele.

O painel não tem senha: qualquer pessoa com o endereço consegue abri-lo, mas só quem tem acesso ao repositório consegue publicar. Ele não guarda senha nem token, e o rascunho fica só no seu navegador.

### Direto nos arquivos

1. Edite `content/pt.json` e `content/en.json`.
2. Faça o commit na `main`. A automação cuida do resto.
3. Se você trabalha no computador, rode `git pull` antes da próxima edição, porque a automação também faz commits.

Não edite `index.html` nem os PDFs: eles são gerados e a mudança seria perdida.

<details>
<summary>Campos que merecem explicação</summary>

| Campo | Uso |
|-------|-----|
| `points` | Bullets no modelo STAR: `**Tema:** situação e ação, resultado`. O texto entre `**` sai em negrito. |
| `one_page_points` | Quantos bullets do cargo, a partir do primeiro, entram na versão de 1 página. |
| `one_page` | Em projetos, `false` deixa o item fora da versão de 1 página. |
| `highlight` | Resultado em destaque no site. Não sai no PDF. |
| `kind` | `data` ou `software`. Define a cor do cargo no gráfico de carreira. |
| `start`, `end` | Formato `AAAA-MM`. `end: null` significa emprego atual. |
| `date_format` | `"year"` mostra só o ano. |
| `skill_aliases` (em `site.json`) | Liga uma competência às tecnologias dos cargos, para o filtro do design `query`. |

</details>

## Editar o layout

O visual do site e o do PDF são separados. Mudar um não afeta o outro.

### Trocar de design

No painel, abra **Site público** e escolha o design, ou mude `default_theme` em `content/site.json`:

| Design | Como é |
|--------|--------|
| `timeline` | Gráfico da carreira no topo e barra lateral com contato. |
| `editorial` | Documento tipográfico, com as datas na margem. |
| `query` | Consulta SQL com a carreira em tabela. As competências filtram os cargos. Tem modo escuro. |

### Ajustar um design

1. Abra `assets/css/theme-<design>.css`.
2. Mude as cores nas variáveis do topo do arquivo, ou qualquer outra regra.
3. Faça o commit na `main`.

O PDF fica em `assets/css/print.css`.

### Criar um design novo

O exemplo cria o design `novo` a partir do `editorial`.

1. **CSS:** copie `assets/css/theme-editorial.css` para `assets/css/theme-novo.css`. No arquivo novo, troque todos os `theme-editorial` por `theme-novo` e ajuste o visual.
2. **Fonte:** em `build.py`, adicione o design à lista `FONTS`, com a fonte do Google Fonts:
   ```python
   "novo": "family=Inter:wght@400;700&display=swap",
   ```
   Use a mesma fonte no `font-family` do seu CSS.
3. **Estrutura:** ainda em `build.py`, na função `page()`, reaproveite a estrutura do design que você copiou:
   ```python
   elif theme in ("editorial", "novo"):
   ```
   Para uma estrutura própria, crie um novo bloco `elif` com o HTML.
4. **Painel:** em `assets/js/painel.js`, adicione o nome à lista `DESIGNS`:
   ```js
   novo: "Meu design"
   ```
5. **Ativar:** mude `default_theme` para `novo`.

Se faltar algum passo no `build.py` ou o arquivo CSS, a geração para com uma mensagem que diz o que falta, e o site continua na versão anterior.

## PDFs

| Versão | Conteúdo | Onde fica |
|--------|----------|-----------|
| Completa | Tudo, letra de 11 pt, sem limite de páginas | raiz (inglês) e `pt/` (português) |
| 2 páginas | Tudo, letra menor | `pdf/2-pages/` |
| 1 página | Resumo, principais resultados, formação e competências | `pdf/1-page/` |

O tamanho da letra das versões de 1 e 2 páginas é calculado para o texto caber em A4 e Letter. Se não couber, a execução em **Actions** mostra um aviso.

## Rodar no computador

Para gerar e ver o site, basta o Python 3:

```bash
python3 build.py
python3 -m http.server 8000   # abra http://localhost:8000
```

Para gerar também os PDFs, você precisa do Node.js:

```bash
npm install --no-save playwright
npx playwright install chromium
node tools/make-pdfs.js
```

O resultado é HTML estático com caminhos relativos, então funciona em qualquer servidor web, inclusive em uma subpasta.

## Estrutura do projeto

```
content/            textos (pt.json, en.json) e configuração (site.json)
build.py            gera as páginas
assets/css/         base, impressão, um arquivo por design e o painel
assets/js/          filtro de competências e painel
assets/fonts/       fonte do PDF (Caladea, licença OFL)
images/             ícone e imagens dos projetos
painel/             painel de edição
tools/make-pdfs.js  calcula o tamanho da letra e gera os PDFs
.github/workflows/  automação

index.html, pt/, pdf/   gerados, não edite
```

## Problemas comuns

| Problema | Solução |
|----------|---------|
| O site não atualizou | Veja a última execução na aba **Actions**. O erro aparece no passo *Build pages and PDFs*. |
| `unknown design` | O nome em `default_theme` não está cadastrado. Veja [Criar um design novo](#criar-um-design-novo). |
| O PDF saiu com data e endereço nas bordas | Desmarque **Cabeçalhos e rodapés** na janela de impressão. |
| O painel avisa que o site mudou depois do rascunho | Se você já publicou o que queria, clique em **Descartar alterações**. |
| O botão *Publicar* abre outro repositório | Corrija `repository` e `branch` em `content/site.json`. |
