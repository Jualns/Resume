// Small enhancements; every page works without JavaScript.
(function () {
    "use strict";

    var root = document.documentElement;

    // Color scheme toggle (used by the "query" design). Remembers the choice.
    var STORE = "resume-scheme";
    try {
        var saved = localStorage.getItem(STORE);
        if (saved === "dark" || saved === "light") root.setAttribute("data-scheme", saved);
    } catch (e) { /* storage blocked: follow the system setting */ }

    function currentScheme() {
        var set = root.getAttribute("data-scheme");
        if (set) return set;
        return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }

    document.addEventListener("DOMContentLoaded", function () {
        // Print buttons
        document.querySelectorAll('[data-action="print"]').forEach(function (btn) {
            btn.addEventListener("click", function () { window.print(); });
        });

        // Scheme toggle
        document.querySelectorAll('[data-action="scheme"]').forEach(function (btn) {
            var sync = function () { btn.setAttribute("aria-pressed", currentScheme() === "dark" ? "true" : "false"); };
            sync();
            btn.addEventListener("click", function () {
                var next = currentScheme() === "dark" ? "light" : "dark";
                root.setAttribute("data-scheme", next);
                try { localStorage.setItem(STORE, next); } catch (e) { /* ignore */ }
                sync();
            });
        });

        // Skill filter: highlight the roles that used a skill.
        var filter = document.querySelector(".r-filter");
        if (!filter) return;
        var status = filter.querySelector(".r-filter__status");
        var clear = filter.querySelector(".r-filter__clear");
        var hint = status.textContent;
        var template = filter.getAttribute("data-template");
        var buttons = Array.prototype.slice.call(document.querySelectorAll(".r-skill--filter"));
        var jobs = Array.prototype.slice.call(document.querySelectorAll(".r-job"));

        function reset() {
            buttons.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
            jobs.forEach(function (j) { j.classList.remove("is-match", "is-dimmed"); });
            root.classList.remove("is-filtering");
            status.textContent = hint;
            clear.hidden = true;
        }

        buttons.forEach(function (btn) {
            btn.addEventListener("click", function () {
                if (btn.getAttribute("aria-pressed") === "true") { reset(); return; }
                reset();
                var ids = btn.getAttribute("data-jobs").split(" ");
                btn.setAttribute("aria-pressed", "true");
                jobs.forEach(function (j) {
                    var hit = ids.indexOf(j.id) !== -1;
                    j.classList.toggle("is-match", hit);
                    j.classList.toggle("is-dimmed", !hit);
                });
                root.classList.add("is-filtering");
                status.textContent = template
                    .replace("{skill}", btn.getAttribute("data-skill"))
                    .replace("{count}", String(ids.length));
                clear.hidden = false;
            });
        });
        clear.addEventListener("click", function () {
            reset();
            if (buttons[0]) buttons[0].focus();
        });
        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && root.classList.contains("is-filtering")) reset();
        });
    });
})();
