# Currículo – João Victor da Silva

Site do currículo em **inglês** (`/`) e **português** (`/pt/`). Funciona em qualquer navegador e **imprime** (Ctrl+P → Salvar como PDF) um currículo clássico, preto no branco, com **1 página, 2 páginas ou completo**.

- Online: https://jualns.github.io/Resume/
- Painel de edição: https://jualns.github.io/Resume/painel/

O público vê só o currículo e um botão de idioma. Edição, escolha de páginas e PDFs ficam no painel.

## Painel

Abra https://jualns.github.io/Resume/painel/ (salve nos favoritos; o site não tem link para ele).

- **Editar:** textos, experiências, bullets, formação, competências, projetos e o design do site. A prévia muda na hora.
- **Gerar PDF:** escolha idioma e páginas (1, 2 ou completo) e clique em *Gerar PDF* ou use Ctrl+P. O PDF já sai com as alterações, mesmo sem publicar. Serve também para adaptar o currículo a uma vaga e depois clicar em *Descartar alterações*.
- **Publicar:** o botão *Publicar pt.json* copia o texto novo e abre o editor do GitHub. Lá: Ctrl+A, Ctrl+V e *Commit changes*.

**Quem pode usar:** a página abre para qualquer pessoa que souber o endereço, mas só quem tem acesso ao repositório no GitHub consegue publicar. Ela não guarda senha nem token. O rascunho fica só no seu navegador.

## Automação

Ao publicar na `new-version`, o GitHub Actions refaz as páginas e os PDFs, salva tudo no repositório e republica o site. Leva alguns minutos e é gratuito em repositório público. Se você trabalha no seu computador, rode `git pull` antes da próxima edição, porque a automação cria um commit.

## Editar sem o painel

| Arquivo | O que tem |
|---------|-----------|
| `content/pt.json` | currículo em português e os textos da interface |
| `content/en.json` | currículo em inglês e os textos da interface |
| `content/site.json` | design, tamanho padrão da impressão, idiomas e nomes dos PDFs |

Os `index.html` e os PDFs são gerados: não edite à mão. Para ver o resultado antes de enviar, rode `python3 build.py` (só precisa de Python 3).

### Campos úteis

- `points`: bullets no modelo STAR, `**Tema:** ação e contexto, resultado`. O texto entre `**` sai em negrito.
- `one_page_points`: quantos bullets do cargo entram na versão de 1 página (os primeiros da lista). Em projetos, `"one_page": false` deixa o projeto fora dela.
- `experience[].highlight`: resultado em número, mostrado em destaque no site (não aparece na impressão).
- `experience[].kind`: `data` ou `software`. Define a cor no gráfico de carreira.
- `experience[].end: null` = emprego atual ("Present" / "Atual").
- `education[].date_format: "year"` mostra só o ano.
- `skill_aliases` em `site.json`: liga uma competência às tecnologias dos cargos (usado pelo filtro do design *Query*).

## Designs

O mesmo conteúdo em três designs online. **A impressão é a mesma nos três** (`assets/css/print.css`).

| Design | Ideia | Arquivo |
|--------|-------|---------|
| **Linha do tempo** `timeline` (padrão) | Gráfico de Gantt da carreira no topo; barra lateral fixa com contato. A cor de cada cargo é a mesma no gráfico e na experiência. | `assets/css/theme-timeline.css` |
| **Editorial** `editorial` | Documento tipográfico: datas na margem esquerda, resultados (números) na margem direita. | `assets/css/theme-editorial.css` |
| **Consulta SQL** `query` | Abre com uma consulta SQL e a tabela de resultado (resumo da carreira). Clicar numa competência destaca os cargos em que ela foi usada. O modo escuro segue o do sistema. | `assets/css/theme-query.css` |

Para trocar: painel → *Site público*, ou `default_theme` em `content/site.json`.

## Impressão e PDFs

No painel você escolhe o tamanho. Os PDFs prontos ficam no repositório:

| Opção | Conteúdo | PDF em inglês | PDF em português |
|-------|----------|---------------|------------------|
| Completo (padrão) | tudo, letra de 11 pt, sem limite de páginas | `João Victor da Silva - Data Analyst.pdf` | `pt/João Victor da Silva - Analista de Dados.pdf` |
| 2 páginas | tudo, letra menor | `pdf/2-pages/` | `pdf/2-pages/` |
| 1 página | resumo, principais resultados, formação e competências | `pdf/1-page/` | `pdf/1-page/` |

- O tamanho da letra de cada opção é recalculado quando o texto muda (`content/print-sizes.json`). Se o texto não couber mais em 1 ou 2 páginas, a execução em *Actions* mostra um aviso e os PDFs são gerados mesmo assim.
- Se um visitante der Ctrl+P no site, sai o tamanho definido em `default_pages` (`content/site.json`).
- Se o navegador colocar data e endereço nas bordas, desmarque **Cabeçalhos e rodapés** na janela de impressão. Os PDFs prontos não têm isso.
- Para gerar no seu computador: `npm install --no-save playwright && npx playwright install chromium && node tools/make-pdfs.js`.

## Hospedagem

O resultado é **HTML estático**, com todos os caminhos relativos. Funciona em:

- **GitHub Pages:** como hoje, servindo a raiz da branch publicada.
- **Domínio próprio ou subpasta do portfólio:** copie a pasta inteira (sem `painel/`, `content/`, `build.py`, `tools/` e `.github/`, se não quiser o painel lá) para dentro do site, por exemplo `/curriculo/`.
- **VM:** qualquer servidor estático. Exemplo com Docker:
  ```bash
  docker run -d -p 8080:80 -v "$PWD":/usr/share/nginx/html:ro nginx:alpine
  ```
  Se o endereço público mudar, atualize `online_url` em `content/site.json`. Ele aparece na nota "versão interativa" da impressão.

## Estrutura

```
content/            texto (EN, PT) e configuração  ← edite aqui
build.py            gera as páginas
assets/css/         base.css, print.css, theme-*.css, painel.css
assets/js/          resume.js (filtro de competências) e painel.js
images/             favicon e imagens dos projetos
painel/             painel de edição (usa o build.py no navegador, via Pyodide)
notes/              anotações e a revisão do conteúdo (revisao-curriculo.md)
assets/fonts/       fonte da impressão (Caladea, licença OFL)
pdf/                PDFs de 1 e 2 páginas (gerados)
tools/make-pdfs.js  mede o tamanho da letra e gera os PDFs
.github/workflows/  automação que roda a cada mudança
```
