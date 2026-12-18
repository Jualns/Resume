# Currículo – João Victor da Silva

Site do currículo em **inglês** (`/`) e **português** (`/pt/`). Ele funciona de qualquer navegador e **imprime** (Ctrl+P → Salvar como PDF) um currículo clássico, preto no branco, em **2 páginas**.

- Online: https://jualns.github.io/Resume/
- Designs para comparar: https://jualns.github.io/Resume/designs/

## Como editar o conteúdo

Todo o texto fica em **dois arquivos**:

| Arquivo | O que tem |
|---------|-----------|
| `content/en.json` | currículo em inglês e os textos da interface |
| `content/pt.json` | currículo em português e os textos da interface |
| `content/site.json` | design padrão, URL do site, idiomas e nomes dos PDFs |

Depois de editar, gere as páginas:

```bash
python3 build.py          # reescreve index.html, pt/index.html e designs/*
python3 build.py --check  # só confere se as páginas estão atualizadas
```

Só precisa de Python 3. **Não edite os `index.html` à mão**: eles são sobrescritos pelo `build.py`. A verificação do GitHub Actions (`.github/workflows/build-check.yml`) acusa quando o JSON muda e as páginas não foram geradas de novo.

### Campos úteis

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

Para trocar o design da raiz do site, mude `default_theme` em `content/site.json` e rode `python3 build.py`. Para esconder o link "Other designs", use `"show_design_switcher": false`.

## PDFs

`João Victor da Silva - Data Analyst.pdf` e `pt/João Victor da Silva - Analista de Dados.pdf` são gerados a partir da impressão do site (A4). Para atualizar:

- **Manual:** abra a página → Ctrl+P → Salvar como PDF → papel A4 (ou Letter para vagas nos EUA), margens padrão.
- **Automático (opcional):** `npm install --no-save playwright && npx playwright install chromium && node tools/make-pdfs.js` (ou `node tools/make-pdfs.js Letter`).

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
tools/make-pdfs.js  gera os PDFs (opcional)
```
