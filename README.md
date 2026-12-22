# Currículo – João Victor da Silva

Site do currículo em **inglês** (`/`) e **português** (`/pt/`). Funciona em qualquer navegador e **imprime** (Ctrl+P → Salvar como PDF) um currículo clássico, preto no branco, com **1 página, 2 páginas ou completo**.

- Online: https://jualns.github.io/Resume/
- Designs para comparar: https://jualns.github.io/Resume/designs/

## Como editar o conteúdo

Todo o texto fica em **dois arquivos**:

| Arquivo | O que tem |
|---------|-----------|
| `content/en.json` | currículo em inglês e os textos da interface |
| `content/pt.json` | currículo em português e os textos da interface |
| `content/site.json` | design padrão, URL do site, idiomas e nomes dos PDFs |

**Só isso.** Ao enviar a mudança para a `new-version` (pode ser pelo próprio site do GitHub, editando o arquivo e clicando em *Commit*), o GitHub Actions refaz as páginas e os PDFs, salva tudo no repositório e republica o site. Leva alguns minutos e é gratuito em repositório público. Se você trabalha no seu computador, rode `git pull` antes da próxima edição, porque a automação cria um commit.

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
| **Timeline** (padrão) | Gráfico de Gantt da carreira no topo; barra lateral fixa com contato. A cor de cada cargo é a mesma no gráfico e na experiência. | `assets/css/theme-timeline.css` |
| **Editorial** | Documento tipográfico: datas na margem esquerda, resultados (números) na margem direita. | `assets/css/theme-editorial.css` |
| **Query** | Abre com uma consulta SQL e a tabela de resultado (resumo da carreira). Clicar numa competência destaca os cargos em que ela foi usada. Modo claro e escuro. | `assets/css/theme-query.css` |

O seletor **Design** na página troca entre eles. Para mudar o que abre na raiz do site, altere `default_theme` em `content/site.json`. Para esconder os seletores dos visitantes, use `"show_selectors": false`.

## Impressão e PDFs

O seletor **Páginas na impressão** define o tamanho. Ele vale para o Ctrl+P, para o botão *Imprimir / salvar PDF* e para o *Baixar PDF*, e fica salvo no navegador. Também dá para usar no link: `?pages=1`, `?pages=2` ou `?pages=full`.

| Opção | Conteúdo | PDF em inglês | PDF em português |
|-------|----------|---------------|------------------|
| Completo (padrão) | tudo, letra de 11 pt, sem limite de páginas | `João Victor da Silva - Data Analyst.pdf` | `pt/João Victor da Silva - Analista de Dados.pdf` |
| 2 páginas | tudo, letra menor | `pdf/2-pages/` | `pdf/2-pages/` |
| 1 página | resumo, principais resultados, formação e competências | `pdf/1-page/` | `pdf/1-page/` |

- O tamanho da letra de cada opção é recalculado quando o texto muda (`content/print-sizes.json`). Se o texto não couber mais em 1 ou 2 páginas, a execução em *Actions* mostra um aviso e os PDFs são gerados mesmo assim.
- O padrão fica em `default_pages`, no `content/site.json`.
- Se o navegador colocar data e endereço nas bordas, desmarque **Cabeçalhos e rodapés** na janela de impressão. Os PDFs prontos não têm isso.
- Para gerar no seu computador: `npm install --no-save playwright && npx playwright install chromium && node tools/make-pdfs.js`.

## Hospedagem

O resultado é **HTML estático**, com todos os caminhos relativos. Funciona em:

- **GitHub Pages:** como hoje, servindo a raiz da branch publicada.
- **Domínio próprio ou subpasta do portfólio:** copie a pasta inteira (sem `content/`, `tools/` e `.github/`, se quiser) para dentro do site, por exemplo `/curriculo/`.
- **VM:** qualquer servidor estático. Exemplo com Docker:
  ```bash
  docker run -d -p 8080:80 -v "$PWD":/usr/share/nginx/html:ro nginx:alpine
  ```
  Se o endereço público mudar, atualize `online_url` em `content/site.json`. Ele aparece na nota "versão interativa" da impressão.

## Estrutura

```
content/            texto (EN, PT) e configuração  ← edite aqui
build.py            gera as páginas
assets/css/         base.css, print.css, theme-*.css, gallery.css
assets/js/resume.js imprimir, modo escuro, filtro de competências
images/             favicon e imagens dos projetos
designs/            páginas de cada design + prévias (geradas)
notes/              anotações e a revisão do conteúdo (revisao-curriculo.md)
assets/fonts/       fonte da impressão (Caladea, licença OFL)
pdf/                PDFs de 1 e 2 páginas (gerados)
tools/make-pdfs.js  mede o tamanho da letra e gera os PDFs
.github/workflows/  automação que roda a cada mudança
```
