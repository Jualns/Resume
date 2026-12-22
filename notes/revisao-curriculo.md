# Revisão do currículo: conteúdo, escrita e apresentação

Base analisada: branch `new-version` (commit `a59435d`, "Update pt version", 07/12/2026), que é a que tem o commit mais recente. Não existe uma branch `new-version-ai`; a `new-ai-version` é anterior (junho/2026) e contém o experimento `tailor_resume.py`. Nenhuma das duas foi alterada.

Fontes usadas: `index.html`, `pt/index.html`, os dois PDFs, `notes/notes.md` e versões antigas do próprio repositório (histórico do git). O LinkedIn bloqueia leitura automatizada (HTTP 999), então **nenhuma informação foi tirada de lá**. Também não inventei nenhum fato novo: tudo o que entrou e não estava na versão atual veio das suas versões antigas e está marcado na seção 3 para você confirmar.

> **Atualização de 22/12/2026.** Parte das decisões abaixo mudou:
> - Os bullets voltaram ao modelo **STAR**, com o tema em negrito, e recuperaram contexto e resultado que eu tinha cortado. O formato "Rótulo: texto" da MD Integrations agora vale para todas as experiências.
> - O currículo **não fica mais preso a 2 páginas**: há 1 página, 2 páginas e completo (padrão).
> - Parte das soft skills voltou, como "Colaboração e Liderança", porque um ATS pode procurar esses termos.
> - "Power Query" e "DAX" saíram das tecnologias do projeto de peso: eu os tinha deduzido, não estavam nas suas fontes.
> - Na impressão, empresa, contrato, data e local ficam numa linha só, para o ATS ler na ordem certa.

---

## 1. Diagnóstico da versão atual

### Problemas críticos (afetam quem recebe o currículo)

| # | Problema | Por que importa |
|---|----------|-----------------|
| 1 | **Na impressão, o contato só aparece no fim da 3ª página.** Os ícones do cabeçalho são escondidos no print e a seção "Contact" fica no final. | Recrutador que recebe o PDF procura e-mail e telefone no topo. |
| 2 | **A impressão tem 3 páginas.** | Para ~5 anos de experiência o padrão é 1 a 2 páginas. A 3ª página tinha só os projetos e o contato. |
| 3 | **Os PDFs do repositório estão desatualizados**: não têm a ExxonMobil. | Quem baixar o PDF vê um currículo antigo. |
| 4 | **"Sobre mim" genérico**: "data-driven problem solver passionate about…". | Não diz anos de experiência, áreas, ferramentas nem resultados. É a parte mais lida e a mais fraca. |
| 5 | **Título longo e misturado**: "Business Intelligence (BI) & Data Analyst \| Analytics Engineer \| Power BI (DAX) · Advanced SQL · …". | Mistura cargo e stack numa linha só; "BI & Data Analyst" soa estranho. |

### Inconsistências de forma

- Tipo de contrato escrito de 3 jeitos: "Contract", "(Contractor)" no cargo, "Contrato"/"Contractor" no PT.
- Rótulo das tecnologias muda: "Skills/Technologies", e no PT "Competências/Tecnologias" e "Habilidades/Tecnologias".
- Duplicatas: "Databricks" e "DataBricks" na mesma lista (GPC BI e Tereos).
- Datas: "February 2018 - November 2024" (mês por extenso e hífen) e "Aug 2024 – Mar 2026" (abreviado e travessão).
- Os bullets da MD Integrations usam o formato "Rótulo: texto"; os das outras experiências não.
- Os links de troca de idioma apontavam para `https://jualns.github.io/...` fixo, o que quebra se o site for hospedado no seu domínio ou na VM.

### Escrita (EN)

- "Conduct UAT testing": o T de UAT já é *testing*.
- Frases longas com várias orações ("…models that improved prediction accuracy and reduced preparation time for business reviews"). Agora cada bullet segue o padrão **verbo de ação + o quê + resultado**.
- Projeto de Power BI: "resulting in faster operational decision-making" não combina com um projeto pessoal de acompanhamento de peso. Recrutador técnico percebe. Reescrevi descrevendo o que o relatório de fato faz (vi pela imagem).

### Escrita (PT)

- "Contractor" ficou em inglês.
- "Project Ownership" virou "Gestão de Projetos" (são coisas diferentes).
- "Experimental Design" virou "Pesquisa Experimental"; o termo certo é **Planejamento de Experimentos (DoE)**.
- Redundâncias e anglicismos: "solucionando e resolvendo", "Fiz parceria com", "Sou um profissional… Sou especializado…".

### Competências

- "Artificial Intelligence (AI)" e "AI Integration" são vagos e se sobrepõem.
- "Applied Mathematics" aparece como skill, mas é a sua formação.
- A categoria "Statistical, Math and Engineering" mistura coisas sem relação.
- A lista de **soft skills** ("Proactive", "Detail-Oriented"…) é autodeclarada e não pesa para recrutador. O que conta são as evidências nos bullets ("Led the migration…", "Partnered with cross-functional leaders…").
- Na impressão, as competências saíam como "pílulas" com sombra, que não combina com o currículo impresso tradicional.

### Possível erro factual

- **Brick Abode: "PySpark"**. O projeto era Epic Cash, em Rust. As suas versões antigas citam **Cucumber** para os testes automatizados, e PySpark não aparece em nenhuma. Troquei PySpark por Cucumber (confirme).

---

## 2. O que foi mudado

### Estrutura

1. **Cabeçalho**: nome, cargo (curto), linha de stack e **linha de contato** (cidade, e-mail, telefone, LinkedIn, GitHub), visível também na impressão.
2. **Summary/Resumo** no lugar de About me/Sobre mim (termo mais comum em currículos).
3. Ordem: Resumo → Experiência → Formação → Competências → Idiomas → Projetos. Igual à anterior, que já estava boa.
4. A seção "Contact/Contato" continua no site, mas **sai da impressão** porque o contato já está no topo.
5. A imagem do projeto de Power BI **sai da impressão**. No lugar fica o link para a versão online.
6. Na impressão: fonte serifada, preto no branco, títulos de seção em caixa alta com filete, data alinhada à direita do cargo, competências em linhas de texto corrido. **Resultado: 2 páginas em A4 e em Letter, nos dois idiomas** (testado no Chromium).

### Texto: resumo

**Antes:** "I'm a data-driven problem solver passionate about turning complex information into actionable insights…"

**Depois:** "Data Analyst and Analytics Engineer with 5 years of experience turning raw data into reliable data models, dashboards and automated pipelines for finance, operations, R&D and HR. I currently support executive reporting for ExxonMobil with Snowflake, Databricks, Power BI and Tableau. Before that, I built the annual budget model and board-meeting dashboards at GPC Química and worked as a remote contractor for U.S. companies. With a degree in Applied Mathematics, I focus on measurable automation results, such as a 98% cut in lab-analysis processing time and two days of manual work saved every week."

Agora o resumo responde às perguntas que o recrutador faz: o que você é, há quanto tempo, onde trabalha, com o quê e que resultado entrega.

### Texto: experiências

- Os bullets foram reescritos como **verbo de ação + o quê + resultado**, mais curtos e sem jargão duplicado.
- Na GPC (BI), o bullet do **orçamento anual** passou para o primeiro lugar, porque é a entrega de maior escopo.
- MD Integrations: tirei o formato "Rótulo: texto".
- Tempo verbal: presente no emprego atual (EN: "Build…", PT: "Desenvolvo…") e passado nos anteriores, nos dois idiomas.
- Rótulo único "Technologies/Tecnologias", listas sem duplicatas e em ordem de relevância.
- Tipo de contrato padronizado: "· Contract" / "· Contrato" na linha da empresa, e não no cargo.

### Competências

Reorganizadas em 4 grupos que o recrutador de dados reconhece:

- **BI & Visualização**: Power BI (DAX, Power Query), Tableau, Power Apps, Streamlit, Excel, data storytelling, KPIs
- **Engenharia de Dados**: SQL (SQL Server, PostgreSQL), Snowflake, Databricks, PySpark, ETL/ELT, modelagem (star schema), qualidade de dados, Git
- **Programação**: Python (pandas, scikit-learn), R, Scala, Rust
- **Estatística & ML**: análise estatística, EDA, forecasting, testes A/B, DoE, ML (TensorFlow, XGBoost), integração de IA

"Power Query", "star schema", "pandas/scikit-learn" vieram do seu texto do LinkedIn (`notes/notes.md`). Power Apps e Scala já estavam nas experiências.

### Projetos

- **Power BI: Personal Weight Analysis**: descrição fiel ao que o relatório mostra (variação entre períodos, boxplots antes/depois do treino, filtros por horário de treino, período do dia e dia da semana).
- **Breast cancer**: texto mais direto. O link aparece por extenso para funcionar no papel.

---

## 3. Para você confirmar (fatos que só você sabe)

- [ ] **Localização**: coloquei "Curitiba, Brazil · Open to remote" / "Curitiba, PR · Aberto a trabalho remoto", deduzido pelo DDD 41, pela UFPR e por Araucária. Ajuste se for outra cidade.
- [ ] **GitHub** (`github.com/Jualns`) adicionado ao contato.
- [ ] **"5 years of experience"**: de ago/2021 até hoje, somando os empregos (incluindo o período da GPC como Data Scientist), dá ~5 anos. As suas notas dizem "4+". Escolha um número e use o mesmo no LinkedIn.
- [ ] **Cargo "Data Scientist" na GPC (out/2023 – ago/2024)**: nas versões antigas ele aparece como **"Data Science Intern"**. Se o cargo formal era estágio, recomendo **"Data Scientist (Internship)"** / "Cientista de Dados (Estágio)". Checagem de referência confirma o cargo formal, e a divergência pode pesar contra. Mantive como está porque é decisão sua.
- [ ] **Brick Abode**: troquei "PySpark" por "test automation (Cucumber)", que vem da sua versão de jan/2025. Também usei "coins lost from wallets during software upgrades" e "multithreaded wallet operations", da mesma versão.
- [ ] **Tereos**: "with email alerts" veio da versão antiga.
- [ ] **NIR**: "with statistical methods" veio da versão antiga ("Applied statistical methods to optimize data analysis from NIR").
- [ ] **Número do projeto de câncer de mama**: a versão de 2025 dizia "**20% faster diagnosis**" (grupo CiDAMO), e a atual diz "**nearly 50%**". Escolha um e saiba explicar como foi medido.
- [ ] **ExxonMobil: "Apply AI models…"** continua vago. Se puder, diga **o quê** (ex.: geração de SQL/DAX com LLM, detecção de anomalias, sumarização de relatórios).
- [ ] **Faltam números na ExxonMobil e na MD Integrations**: quantidade de dashboards, usuários, volume de dados, tempo de atualização reduzido etc. Um número por experiência já ajuda muito.
- [ ] **Snowflake/Databricks na GPC e Databricks/Scala na Tereos (2021)**: estão na versão atual e mantive, mas esteja pronto para falar deles em entrevista.

## 4. Informações que existiam em versões antigas e saíram

Não recoloquei porque você pode ter tirado de propósito, mas vale considerar:

1. **Gestão Inteligente: Data Analyst (mai/2023 – ago/2023)**. Cobre o intervalo entre Brick Abode (mar/2023) e GPC (out/2023) e tem bons números: macro de 30 min para segundos (−98%), otimização de 40% em consultas e DAX.
2. **Grupo de pesquisa CiDAMO (UFPR), AI Researcher (ago/2019 – dez/2024)**: ML e otimização, imagens médicas, previsão financeira, **mentoria de 5+ pesquisadores**. Daria credibilidade ao projeto de câncer de mama e a "IA" (pode entrar como uma linha na Formação).
3. **GPC (BI)**: "reporting directly to the Director", "reduced pricing itemization workload by 15%", "migration of Tableau dashboards to **Power BI Embedded**".
4. **Formação**: transferência de Matemática (2018–2022) para Matemática Aplicada (2022–2024). Hoje está como 2018 – 2024, o que é aceitável.
5. **Seu LinkedIn (`notes/notes.md`) cita resultados que o currículo não tem**: "**20% reduction in operational/R&D expenses**" e "**spearheaded the creation of an internal AI-focused research group**". Recrutador compara os dois. Ou esses resultados entram no currículo (na experiência certa), ou saem do LinkedIn.

## 5. Guia rápido de escrita (para as próximas edições)

- **Bullet = verbo de ação + o quê + resultado (número, se houver)**. Uma linha e meia no máximo.
- **Inglês**: sem "I" nos bullets; presente no emprego atual e passado nos anteriores.
- **Português**: 1ª pessoa ("Construí", "Desenvolvi"); presente no emprego atual ("Desenvolvo").
- **De 3 a 5 bullets** no emprego atual, **2 a 3** nos antigos.
- **Tecnologias**: só as que você usou de fato naquele emprego, da mais para a menos relevante.
- Mantenha os **mesmos números** no currículo, no LinkedIn e na conversa.
- Antes de enviar: **Ctrl+P → Salvar como PDF** e confira se ficou em 2 páginas. Para vagas nos EUA, escolha papel **Letter**; no Brasil, **A4**. As duas opções estão testadas.
