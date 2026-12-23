// Small enhancements; every page works without JavaScript.
(function () {
    "use strict";

    var root = document.documentElement;

    document.addEventListener("DOMContentLoaded", function () {
        // Load the print font up front, so Ctrl+P never prints a fallback font.
        if (document.fonts && document.fonts.load) {
            ["", "bold ", "italic "].forEach(function (s) { document.fonts.load(s + '12px "Resume Print"'); });
        }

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
