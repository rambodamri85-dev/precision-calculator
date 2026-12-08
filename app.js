(function () {
  "use strict";

  var input = document.getElementById("number-input");
  var result = document.getElementById("result");
  var status = document.getElementById("status");
  var clearButton = document.getElementById("clear-button");
  var copyButton = document.getElementById("copy-button");
  var copyLabel = document.getElementById("copy-label");
  var lastResult = null;

  function normalizeDigits(value) {
    var persian = "۰۱۲۳۴۵۶۷۸۹";
    var arabic = "٠١٢٣٤٥٦٧٨٩";
    return value.replace(/[۰-۹]/g, function (d) { return String(persian.indexOf(d)); })
      .replace(/[٠-٩]/g, function (d) { return String(arabic.indexOf(d)); })
      .replace(/٫/g, ".").replace(/٬/g, "").replace(/,/g, ".");
  }

  function formatNumber(number) {
    if (number === 0) return "0";
    // Keep the full useful precision without displaying binary floating-point noise.
    return Number(number.toPrecision(12)).toString();
  }

  function update() {
    var raw = normalizeDigits(input.value.trim());
    lastResult = null;
    copyButton.disabled = true;
    copyLabel.textContent = "کپی نتیجه";

    if (raw === "") {
      result.textContent = "—";
      status.textContent = "منتظر ورود عدد";
      status.className = "status";
      return;
    }

    // Accept a single decimal point and non-negative finite values only.
    if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw)) {
      result.textContent = "—";
      status.textContent = "لطفاً یک عدد معتبر و مثبت وارد کنید.";
      status.className = "status error";
      return;
    }

    var value = Number(raw);
    if (!Number.isFinite(value) || value < 0) {
      result.textContent = "—";
      status.textContent = "این عدد قابل محاسبه نیست.";
      status.className = "status error";
      return;
    }

    var calculated = (value / 1.15) * 0.90;
    if (!Number.isFinite(calculated)) {
      result.textContent = "—";
      status.textContent = "عدد واردشده بیش از حد بزرگ است.";
      status.className = "status error";
      return;
    }

    lastResult = formatNumber(calculated);
    result.textContent = lastResult;
    status.textContent = "محاسبه با موفقیت انجام شد";
    status.className = "status";
    copyButton.disabled = false;
  }

  function clearInput() {
    input.value = "";
    update();
    input.focus();
  }

  function copyResult() {
    if (lastResult === null) return;
    var textToCopy = lastResult;
    function copied() {
      copyLabel.textContent = "کپی شد";
      window.setTimeout(function () { copyLabel.textContent = "کپی نتیجه"; }, 1400);
    }

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(textToCopy).then(copied).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }

    function fallbackCopy() {
      var temporary = document.createElement("textarea");
      temporary.value = textToCopy;
      temporary.setAttribute("readonly", "");
      temporary.style.position = "fixed";
      temporary.style.opacity = "0";
      document.body.appendChild(temporary);
      temporary.select();
      try {
        if (document.execCommand("copy")) copied();
        else copyLabel.textContent = "کپی انجام نشد";
      } catch (error) {
        copyLabel.textContent = "کپی انجام نشد";
      }
      document.body.removeChild(temporary);
    }
  }

  input.addEventListener("input", update);
  clearButton.addEventListener("click", clearInput);
  copyButton.addEventListener("click", copyResult);

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./service-worker.js").catch(function () {
        // The calculator remains fully usable if offline caching is unavailable.
      });
    });
  }

  update();
}());
