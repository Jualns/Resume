// Editing panel: edits content/*.json in memory, previews with the same
// build.py that generates the site (running in the browser through Pyodide)
// and prints to PDF. It holds no password or token: publishing opens the
// GitHub editor, where only someone with access to the repository can save.
(function () {
    "use strict";

    var ROOT = new URL("../", location.href).href;
    var FILES = ["content/pt.json", "content/en.json", "content/site.json"];
    var DRAFT = "painel-rascunho";
    var MIN = 8.5, MAX = 11.5, STEP = 0.1; // same limits as tools/make-pdfs.js
    var MM = 96 / 25.4;
    var PAPER = { A4: [210, 297], Letter: [215.9, 279.4] };
    var MARGIN = [12, 14]; // @page margin in print.css, in mm
    var DESIGNS = { timeline: "Linha do tempo", editorial: "Editorial", query: "Consulta SQL" };

    var $ = function (id) { return document.getElementById(id); };
    var frame = $("preview");
    var published = {}, data = {}, printCss = "", py = null, view = "print", timer = 0, run = 0;

    // ------------------------------------------------------------ form definition
    // Field: [key, label, type, options]. Types: text, long, lines, points, month, end, count, check, select
    var month = function () { return new Date().toISOString().slice(0, 7); };
    var SECTIONS = [
        { title: "Cabeçalho e contato", at: "person", fields: [
            ["name", "Nome"], ["title", "Título"], ["tagline", "Linha de tecnologias"], ["location", "Local"]
        ], list: { key: "contacts", name: "label", fixed: true, fields: [["label", "Texto"], ["href", "Link"]] } },
        { title: "Resumo", fields: [["summary", "Resumo", "long"]] },
        { title: "Experiência", list: { key: "experience", name: "role", sub: "company", add: "Adicionar experiência",
            make: function () { return { role: "Novo cargo", company: "Empresa", location: "", start: month(), end: null, kind: "data", one_page_points: 1, points: ["**Tema:** ação e contexto, resultado."], tech: [] }; },
            fields: [["role", "Cargo"], ["company", "Empresa"], ["company_note", "Observação da empresa", "text", { optional: true, help: "Sai entre parênteses. Ex.: via Pantheon Inc." }],
                ["contract", "Tipo de contrato", "text", { optional: true }], ["location", "Local"],
                ["start", "Início", "month"], ["end", "Fim", "end", { label: "Emprego atual" }],
                ["points", "Bullets (STAR)", "points", { help: "**Tema:** situação e ação, resultado. O que fica entre ** sai em negrito." }],
                ["one_page_points", "Quantos bullets entram na versão de 1 página", "count"],
                ["tech", "Tecnologias", "lines", { help: "Uma por linha." }],
                ["highlight", "Destaque no site", "text", { optional: true, help: "Resultado em número. Não sai no PDF." }],
                ["kind", "Cor no gráfico", "select", { values: { data: "Dados", software: "Software" } }]] } },
        { title: "Formação e estudos", list: { key: "education", name: "degree", sub: "school_short", add: "Adicionar formação",
            make: function () { return { degree: "Novo curso", school: "", location: "", start: month(), end: null, date_format: "year", kind: "education" }; },
            fields: [["degree", "Curso"], ["school", "Instituição"], ["school_short", "Sigla", "text", { optional: true, help: "Usada no gráfico do site." }], ["location", "Local"],
                ["start", "Início", "month"], ["end", "Fim", "end", { label: "Em andamento" }],
                ["description", "Descrição", "long", { optional: true, help: "Não entra na versão de 1 página." }]] } },
        { title: "Competências", list: { key: "skills", name: "group", add: "Adicionar grupo",
            make: function () { return { group: "Novo grupo", items: [] }; },
            fields: [["group", "Grupo"], ["items", "Itens", "lines", { help: "Um por linha." }]] } },
        { title: "Idiomas", list: { key: "languages", name: "name", sub: "level", add: "Adicionar idioma",
            make: function () { return { name: "Novo idioma", level: "" }; }, fields: [["name", "Idioma"], ["level", "Nível"]] } },
        { title: "Projetos", list: { key: "projects", name: "name", add: "Adicionar projeto",
            make: function () { return { name: "Novo projeto", description: "", tech: [] }; },
            fields: [["name", "Nome"], ["url", "Link", "text", { optional: true }], ["url_label", "Texto do link", "text", { optional: true }],
                ["description", "Descrição", "long"], ["tech", "Tecnologias", "lines", { help: "Uma por linha." }],
                ["highlight", "Destaque no site", "text", { optional: true, help: "Não sai no PDF." }],
                ["one_page", "Incluir na versão de 1 página", "check", { byDefault: true }]] } },
        { title: "Título e descrição no Google", at: "meta", fields: [["title", "Título da página"], ["description", "Descrição", "long"]] },
        { title: "Site público", file: "content/site.json", fields: [
            ["default_theme", "Design que os visitantes veem", "select", { values: DESIGNS }],
            ["default_pages", "Tamanho quando um visitante imprime", "select", { values: { "1": "1 página", "2": "2 páginas", full: "Completo" } }]] }
    ];

    // ------------------------------------------------------------ small helpers
    function el(tag, props, children) {
        var node = Object.assign(document.createElement(tag), props || {});
        (children || []).forEach(function (c) { if (c) node.append(c); });
        return node;
    }
    function lang() { return $("lang").value; }
    function same(a, b) { return JSON.stringify(sorted(a)) === JSON.stringify(sorted(b)); }
    function sorted(v) {
        if (Array.isArray(v)) return v.map(sorted);
        if (!v || typeof v !== "object") return v;
        return Object.keys(v).sort().reduce(function (o, k) { o[k] = sorted(v[k]); return o; }, {});
    }
    function clone(v) { return JSON.parse(JSON.stringify(v)); }
    function status(text, error) { $("status").textContent = text; $("status").classList.toggle("is-error", !!error); }
    function changedFiles() { return FILES.filter(function (f) { return !same(published[f], data[f]); }); }

    // ------------------------------------------------------------ form
    function changed() {
        var files = changedFiles();
        try {
            if (files.length) localStorage.setItem(DRAFT, JSON.stringify({ base: published, data: data }));
            else localStorage.removeItem(DRAFT);
        } catch (e) { /* storage blocked: the draft lives until the tab closes */ }
        showPublish(files);
        clearTimeout(timer);
        timer = setTimeout(render, 350);
    }

    function field(obj, def) {
        var key = def[0], type = def[2] || "text", opt = def[3] || {};
        var set = function (v) {
            if (opt.optional && v === "") delete obj[key]; else obj[key] = v;
            changed();
        };
        var wrap = function (input) {
            return el("label", { className: "p-field" }, [el("span", { textContent: def[1] }), input, opt.help && el("small", { textContent: opt.help })]);
        };
        if (type === "text" || type === "long" || type === "lines") {
            var input = el(type === "text" ? "input" : "textarea", { value: type === "lines" ? obj[key].join("\n") : obj[key] || "" });
            input.addEventListener("input", function () {
                set(type === "lines" ? input.value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean) : input.value);
            });
            return wrap(input);
        }
        if (type === "month") return wrap(monthInput(obj[key], set));
        if (type === "end") {
            var end = monthInput(obj[key], set), now = el("input", { type: "checkbox", checked: !obj[key] });
            end.disabled = now.checked;
            now.addEventListener("change", function () {
                end.disabled = now.checked;
                if (!now.checked) end.value = month();
                set(now.checked ? null : end.value);
            });
            return el("div", {}, [wrap(end), el("label", { className: "p-check" }, [now, opt.label])]);
        }
        if (type === "count") {
            var n = el("input", { type: "number", min: 0, max: 20, value: obj[key] == null ? obj.points.length : obj[key] });
            n.addEventListener("input", function () { if (n.value !== "") set(Math.max(0, parseInt(n.value, 10) || 0)); });
            return wrap(n);
        }
        if (type === "check") {
            var c = el("input", { type: "checkbox", checked: obj[key] == null ? opt.byDefault : obj[key] });
            c.addEventListener("change", function () { if (c.checked === opt.byDefault) delete obj[key]; else obj[key] = c.checked; changed(); });
            return el("label", { className: "p-check" }, [c, def[1]]);
        }
        if (type === "select") {
            var s = el("select", {}, Object.keys(opt.values).map(function (v) { return el("option", { value: v, textContent: opt.values[v] }); }));
            s.value = obj[key];
            s.addEventListener("change", function () { set(s.value); });
            return wrap(s);
        }
        return points(obj, key, def[1], opt);
    }

    function monthInput(value, set) {
        var m = el("input", { type: "month", value: value || "", placeholder: "AAAA-MM", pattern: "\\d{4}-\\d{2}" });
        m.addEventListener("input", function () { if (/^\d{4}-(0[1-9]|1[0-2])$/.test(m.value)) set(m.value); });
        return m;
    }

    function tools(list, i, redraw, what) {
        var move = function (d) { list.splice(i + d, 0, list.splice(i, 1)[0]); redraw(); changed(); };
        var up = el("button", { type: "button", textContent: "↑", title: "Subir", disabled: i === 0, onclick: function () { move(-1); } });
        var down = el("button", { type: "button", textContent: "↓", title: "Descer", disabled: i === list.length - 1, onclick: function () { move(1); } });
        var del = el("button", { type: "button", textContent: "Remover", onclick: function () {
            if (confirm("Remover " + what + "?")) { list.splice(i, 1); redraw(); changed(); }
        } });
        up.setAttribute("aria-label", "Subir"); down.setAttribute("aria-label", "Descer");
        return el("div", { className: "p-tools" }, [up, down, del]);
    }

    function points(obj, key, label, opt) {
        var box = el("div", { className: "p-field" });
        var draw = function () {
            box.replaceChildren(el("span", { textContent: label }), el("small", { textContent: opt.help }));
            obj[key].forEach(function (text, i) {
                var t = el("textarea", { value: text, rows: 3 });
                t.setAttribute("aria-label", "Bullet " + (i + 1));
                t.addEventListener("input", function () { obj[key][i] = t.value; changed(); });
                box.append(el("div", { className: "p-point" }, [t, tools(obj[key], i, draw, "este bullet")]));
            });
            box.append(el("button", { type: "button", className: "p-add", textContent: "Adicionar bullet", onclick: function () {
                obj[key].push(""); draw(); changed();
                box.querySelectorAll("textarea")[obj[key].length - 1].focus();
            } }));
        };
        draw();
        return box;
    }

    function listEditor(obj, def) {
        var box = el("div");
        var draw = function (open) {
            box.replaceChildren();
            obj[def.key].forEach(function (item, i) {
                var name = el("summary");
                var title = function () { name.textContent = [item[def.name], def.sub && item[def.sub]].filter(Boolean).join(" · ") || "(sem nome)"; };
                title();
                var body = el("div", { oninput: title }, def.fields.map(function (f) { return field(item, f); }));
                if (!def.fixed) body.append(tools(obj[def.key], i, draw, "“" + name.textContent + "”"));
                box.append(el("details", { className: "p-item", open: open === i }, [name, body]));
            });
            if (def.add) box.append(el("button", { type: "button", className: "p-add", textContent: def.add, onclick: function () {
                obj[def.key].unshift(def.make()); draw(0); changed();
            } }));
        };
        draw();
        return box;
    }

    function drawForm() {
        var openTitles = Array.from($("form").children).filter(function (d) { return d.open; }).map(function (d) { return d.dataset.title; });
        $("form").replaceChildren.apply($("form"), SECTIONS.map(function (s) {
            var file = data[s.file || "content/" + lang() + ".json"], obj = s.at ? file[s.at] : file;
            var body = el("div", {}, (s.fields || []).map(function (f) { return field(obj, f); }));
            if (s.list) body.append(listEditor(obj, s.list));
            var d = el("details", { open: openTitles.indexOf(s.title) > -1 }, [el("summary", { textContent: s.title }), body]);
            d.dataset.title = s.title;
            return d;
        }));
    }

    // ------------------------------------------------------------ publish
    function showPublish(files) {
        $("publish").hidden = !files.length;
        if (!files.length) return;
        $("publish-status").textContent = "Alterações ainda não publicadas. O PDF já sai com elas.";
        var one = files.indexOf("content/pt.json") > -1 !== files.indexOf("content/en.json") > -1 && files.some(function (f) { return f !== "content/site.json"; });
        var site = data["content/site.json"];
        $("files").replaceChildren.apply($("files"), files.map(function (f) {
            return el("button", { type: "button", textContent: "Publicar " + f.split("/")[1], onclick: function () {
                var url = "https://github.com/" + site.repository + "/edit/" + site.branch + "/" + f;
                var tab = window.open("about:blank", "_blank");
                var go = function () { if (tab) { tab.opener = null; tab.location = url; } else location.href = url; };
                navigator.clipboard.writeText(JSON.stringify(data[f], null, 2) + "\n").then(go, function () {
                    if (tab) tab.close();
                    alert("O navegador bloqueou a cópia. Permita o acesso à área de transferência e tente de novo.");
                });
            } });
        }));
        if (one) $("files").append(el("small", { className: "p-help", textContent: "Só um idioma mudou. Se a informação é nova, atualize o outro também." }));
    }

    // ------------------------------------------------------------ preview
    function build() {
        FILES.forEach(function (f) { py.FS.writeFile("/r/" + f, JSON.stringify(data[f])); });
        py.globals.set("code", lang());
        return py.runPython("render(code)");
    }

    // Lays the printed page out as columns: the browser breaks columns with the
    // same rules it uses for pages, so column count = page count.
    function pageCss(paper) {
        var w = PAPER[paper][0], h = PAPER[paper][1], gap = 8;
        return "@media screen{html{overflow:auto;padding:0;background:repeating-linear-gradient(90deg,#fff 0 " + w + "mm,#dfe4e9 " + w + "mm " + (w + gap) + "mm) 0 0/100% " + h + "mm no-repeat #dfe4e9!important}" +
            "html,body{width:max-content}" +
            "body{margin:" + MARGIN[0] + "mm " + MARGIN[1] + "mm!important;height:" + (h - 2 * MARGIN[0]) + "mm;width:" + (w - 2 * MARGIN[1]) + "mm!important;" +
            "column-width:" + (w - 2 * MARGIN[1]) + "mm;column-gap:" + (2 * MARGIN[1] + gap) + "mm;column-fill:auto;background:none!important}}";
    }

    function countPages(doc, paper) {
        doc.getElementById("paper").textContent = pageCss(paper);
        var step = (PAPER[paper][0] + 8) * MM;
        return Math.round((doc.body.scrollWidth - (PAPER[paper][0] - 2 * MARGIN[1]) * MM) / step) + 1;
    }

    function fit(doc) {
        var pages = $("pages").value, chosen = $("size").value, root = doc.documentElement;
        var set = function (s) { root.style.setProperty("--print-size", s + "pt"); };
        var longest = function (s) { set(s); return Math.max(countPages(doc, "A4"), countPages(doc, "Letter")); };
        var size = Number(chosen);
        if (!size && pages === "full") size = data["content/site.json"].full_font_size_pt;
        if (!size) {
            var lo = 0, hi = Math.round((MAX - MIN) / STEP), at = function (i) { return Number((MIN + i * STEP).toFixed(1)); };
            while (lo < hi) {
                var mid = Math.ceil((lo + hi) / 2);
                if (longest(at(mid)) <= Number(pages)) lo = mid; else hi = mid - 1;
            }
            size = at(Math.max(lo - 1, 0));
        }
        set(size);
        var n = countPages(doc, "A4"), over = pages !== "full" && n > Number(pages);
        doc.getElementById("paper").textContent += "@media screen{html{min-width:" + (n * (PAPER.A4[0] + 8) - 8) + "mm}}";
        var text = (n === 1 ? "1 página" : n + " páginas") + " A4, letra de " + String(size).replace(".", ",") + " pt.";
        if (over) text += " Não coube em " + pages + ": " + (pages === "1" ? "diminua os bullets da versão de 1 página." : "encurte o texto ou diminua a letra.");
        status(text, over);
    }

    function render() {
        if (!py) return;
        var html;
        try { html = build(); } catch (e) {
            status("Não consegui montar a prévia. Confira a última alteração (datas e campos vazios).", true);
            $("print").disabled = true;
            return;
        }
        var id = ++run, dir = data["content/site.json"].languages[lang()].dir;
        var base = ROOT + (dir ? dir + "/" : "");
        html = html.replace("<head>", '<head><base href="' + base + '">')
            .replace(/data-pages="[^"]*"/, 'data-pages="' + $("pages").value + '"');
        if (view === "print") {
            // Screen preview of print.css; the theme is dropped so it cannot interfere.
            html = html.replace(/<link rel="stylesheet" href="[^"]*theme-[^"]*">/, "")
                .replace(/<script defer[^>]*><\/script>/, "")
                .replace("</head>", "<style>" + printCss + '</style><style id="paper"></style></head>');
        }
        var old = frame.contentWindow, pos = old ? [old.scrollX, old.scrollY] : [0, 0];
        frame.onload = function () {
            if (id !== run) return;
            var doc = frame.contentDocument;
            doc.addEventListener("click", onFrameClick);
            doc.addEventListener("keydown", onKey);
            Promise.all(["", "bold ", "italic "].map(function (s) { return doc.fonts.load(s + '12px "Resume Print"'); })).then(function () {
                if (id !== run) return;
                if (view === "print") fit(doc); else status("Como os visitantes veem o site.");
                frame.contentWindow.scrollTo(pos[0], pos[1]);
                $("print").disabled = false;
            });
        };
        $("print").disabled = true;
        frame.srcdoc = html;
    }

    function onFrameClick(e) {
        var a = e.target.closest && e.target.closest("a");
        if (!a) return;
        e.preventDefault();
        var href = a.getAttribute("href");
        if (href.charAt(0) === "#") { var t = frame.contentDocument.getElementById(href.slice(1)); if (t) t.scrollIntoView(); }
        else if (/^https?:/.test(href)) window.open(href, "_blank", "noopener");
    }

    // ------------------------------------------------------------ print
    function print() {
        if ($("print").disabled) return;
        if (view !== "print") { setView("print"); waitReady(print); return; }
        // Browsers suggest the page title as the PDF file name.
        var name = data["content/site.json"].languages[lang()].pdf.split("/").pop().replace(/\.pdf$/, "");
        var title = document.title, win = frame.contentWindow;
        document.title = win.document.title = name;
        win.addEventListener("afterprint", function () { document.title = title; }, { once: true });
        win.focus();
        win.print();
    }
    function waitReady(fn) { var t = setInterval(function () { if (!$("print").disabled) { clearInterval(t); fn(); } }, 50); }
    function onKey(e) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "p") { e.preventDefault(); print(); } }

    function setView(v) {
        view = v;
        document.querySelectorAll("[data-view]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.view === v)); });
        render();
    }

    // ------------------------------------------------------------ start
    function get(path) {
        return fetch(ROOT + path, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(path + ": " + r.status); return r.text(); });
    }

    function loadDraft() {
        var draft = null;
        try { draft = JSON.parse(localStorage.getItem(DRAFT)); } catch (e) { /* ignore */ }
        if (!draft) return;
        var conflict = false;
        FILES.forEach(function (f) {
            if (same(draft.data[f], draft.base[f])) return; // not edited: keep what is published now
            data[f] = draft.data[f];
            if (!same(draft.base[f], published[f]) && !same(data[f], published[f])) conflict = true;
        });
        if (!changedFiles().length) { localStorage.removeItem(DRAFT); return; }
        // From here on the draft is compared with what is live now, unless it conflicts.
        if (conflict) {
            $("publish-warning").textContent = "O site foi atualizado depois deste rascunho. Publicar agora apaga essa atualização. Se já publicou o que queria, descarte o rascunho.";
            $("publish-warning").hidden = false;
        }
    }

    document.addEventListener("DOMContentLoaded", function () {
        $("size").append(el("option", { value: "", textContent: "Automática" }));
        for (var s = MIN; s <= MAX + 0.01; s += 0.5) $("size").append(el("option", { value: s.toFixed(1), textContent: s.toFixed(1).replace(".", ",") + " pt" }));

        $("lang").addEventListener("change", function () { drawForm(); render(); });
        $("pages").addEventListener("change", function () { if (view !== "print") setView("print"); else render(); });
        $("size").addEventListener("change", function () { if (view !== "print") setView("print"); else render(); });
        $("print").addEventListener("click", print);
        $("form").addEventListener("submit", function (e) { e.preventDefault(); });
        $("discard").addEventListener("click", function () {
            if (!confirm("Descartar as alterações e voltar ao que está publicado?")) return;
            data = clone(published);
            $("publish-warning").hidden = true;
            drawForm(); changed();
        });
        document.querySelectorAll("[data-view]").forEach(function (b) { b.addEventListener("click", function () { setView(b.dataset.view); }); });
        document.addEventListener("keydown", onKey);

        Promise.all(FILES.concat(["build.py", "assets/css/print.css"]).map(get)).then(function (texts) {
            FILES.forEach(function (f, i) { published[f] = JSON.parse(texts[i]); });
            data = clone(published);
            printCss = texts[4].replace("@media print", "@media screen").replace(/@page \{[^}]*\}/, "")
                .replace(/url\("\.\.\//g, 'url("' + ROOT + "assets/");
            $("pages").value = published["content/site.json"].default_pages;
            loadDraft();
            drawForm();
            showPublish(changedFiles());
            if (typeof loadPyodide === "undefined") throw new Error("pyodide");
            return loadPyodide().then(function (p) {
                p.FS.mkdirTree("/r/content");
                p.FS.writeFile("/r/build.py", texts[3]);
                p.runPython("import sys, datetime\nsys.path.insert(0, '/r')\nimport build\n" +
                    "def render(code):\n" +
                    "    site = build.json.loads((build.CONTENT / 'site.json').read_text(encoding='utf-8'))\n" +
                    "    pages = build.outputs(datetime.date.today().replace(day=1))\n" +
                    "    return pages[build.ROOT / site['languages'][code]['dir'] / 'index.html']\n");
                py = p;
                render();
            });
        }).catch(function (e) {
            console.error(e);
            status("Não consegui carregar o painel. Verifique a internet e recarregue a página.", true);
        });
    });
})();
