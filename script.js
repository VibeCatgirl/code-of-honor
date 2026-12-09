(function () {
  "use strict";

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
        resolve();
      } catch (err) {
        reject(err);
      } finally {
        document.body.removeChild(area);
      }
    });
  }

  var clauses = document.querySelectorAll(".clause");
  clauses.forEach(function (clause) {
    var numEl = clause.querySelector(".clause-num");
    var bodyEl = clause.children[1];
    if (!numEl || !bodyEl) return;

    var rawNum = numEl.textContent.trim();
    var slug = "c-" + rawNum.replace(/\.$/, "").replace(/\./g, "-");
    clause.id = slug;

    numEl.setAttribute("role", "button");
    numEl.setAttribute("tabindex", "0");
    numEl.setAttribute("title", "Скопировать пункт " + rawNum);

    var resetTimer = null;

    function handleCopy() {
      var cleanBody = bodyEl.textContent.replace(/\s+/g, " ").trim();
      var payload = rawNum + " " + cleanBody;
      copyText(payload).then(function () {
        if (history.replaceState) {
          history.replaceState(null, "", "#" + slug);
        }
        numEl.textContent = "✓";
        numEl.classList.add("is-copied");
        if (resetTimer) clearTimeout(resetTimer);
        resetTimer = setTimeout(function () {
          numEl.textContent = rawNum;
          numEl.classList.remove("is-copied");
        }, 1200);
      });
    }

    numEl.addEventListener("click", handleCopy);
    numEl.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleCopy();
      }
    });
  });

  if (location.hash) {
    var target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
  }
})();
