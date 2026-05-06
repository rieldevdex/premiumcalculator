(() => {
  "use strict";

  /* ===== VALID PROMO CODES ===== */
  const VALID_PROMOS = ["KATISDUMB"];

  /* ===== DOM refs ===== */
  const paywall     = document.getElementById("paywall");
  const calcScreen  = document.getElementById("calculator");
  const payBtn      = document.getElementById("payBtn");
  const promoToggle = document.getElementById("promoToggle");
  const promoField  = document.getElementById("promoField");
  const promoCode   = document.getElementById("promoCode");
  const promoApply  = document.getElementById("promoApply");
  const promoMsg    = document.getElementById("promoMsg");
  const exprEl      = document.getElementById("expression");
  const resultEl    = document.getElementById("result");

  let promoUnlocked = false;
  let resultPromoUnlocked = false;
  let pendingResult = null;

  /* ===== PROMO CODE LOGIC ===== */
  promoToggle.addEventListener("click", () => {
    promoField.classList.toggle("hidden");
  });

  promoApply.addEventListener("click", () => {
    const code = promoCode.value.trim().toUpperCase();
    promoMsg.classList.remove("hidden", "success", "error");

    if (VALID_PROMOS.includes(code)) {
      promoUnlocked = true;
      promoMsg.textContent = "✓ Promo applied — calculator is free!";
      promoMsg.classList.add("success");
      payBtn.textContent = "Open Calculator — FREE";
    } else {
      promoUnlocked = false;
      promoMsg.textContent = "✗ Invalid promo code";
      promoMsg.classList.add("error");
      payBtn.textContent = "Pay $0.99 & Unlock";
    }
  });

  /* ===== PAY / UNLOCK ===== */
  payBtn.addEventListener("click", () => {
    if (!promoUnlocked) {
      const card   = document.getElementById("cardNumber").value.trim();
      const expiry = document.getElementById("cardExpiry").value.trim();
      const cvc    = document.getElementById("cardCvc").value.trim();

      if (!card || !expiry || !cvc) {
        shakeButton(payBtn);
        return;
      }
    }

    payBtn.classList.add("processing");
    payBtn.textContent = promoUnlocked ? "Unlocking…" : "Processing payment…";

    setTimeout(() => {
      paywall.classList.add("hidden");
      calcScreen.classList.remove("hidden");
    }, promoUnlocked ? 600 : 1800);
  });

  function shakeButton(el) {
    el.style.animation = "none";
    void el.offsetWidth;
    el.style.animation = "shake 0.4s ease";
    setTimeout(() => (el.style.animation = "none"), 400);
  }

  /* Add shake keyframes dynamically */
  const style = document.createElement("style");
  style.textContent = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20%  { transform: translateX(-8px); }
      40%  { transform: translateX(8px); }
      60%  { transform: translateX(-6px); }
      80%  { transform: translateX(6px); }
    }
  `;
  document.head.appendChild(style);

  /* ===== RESULT PAYWALL ($12.99) ===== */
  const resultPaywall     = document.getElementById("resultPaywall");
  const resultPayBtn      = document.getElementById("resultPayBtn");
  const resultCancelBtn   = document.getElementById("resultCancelBtn");
  const resultPromoToggle = document.getElementById("resultPromoToggle");
  const resultPromoField  = document.getElementById("resultPromoField");
  const resultPromoCodeEl = document.getElementById("resultPromoCode");
  const resultPromoApply  = document.getElementById("resultPromoApply");
  const resultPromoMsg    = document.getElementById("resultPromoMsg");

  resultPromoToggle.addEventListener("click", () => {
    resultPromoField.classList.toggle("hidden");
  });

  resultPromoApply.addEventListener("click", () => {
    const code = resultPromoCodeEl.value.trim().toUpperCase();
    resultPromoMsg.classList.remove("hidden", "success", "error");

    if (VALID_PROMOS.includes(code)) {
      resultPromoUnlocked = true;
      resultPromoMsg.textContent = "\u2713 Promo applied \u2014 result is free!";
      resultPromoMsg.classList.add("success");
      resultPayBtn.textContent = "Reveal Result \u2014 FREE";
    } else {
      resultPromoUnlocked = false;
      resultPromoMsg.textContent = "\u2717 Invalid promo code";
      resultPromoMsg.classList.add("error");
      resultPayBtn.textContent = "Pay $12.99 & Reveal";
    }
  });

  resultPayBtn.addEventListener("click", () => {
    if (!resultPromoUnlocked) {
      const card   = document.getElementById("resultCardNumber").value.trim();
      const expiry = document.getElementById("resultCardExpiry").value.trim();
      const cvc    = document.getElementById("resultCardCvc").value.trim();

      if (!card || !expiry || !cvc) {
        shakeButton(resultPayBtn);
        return;
      }
    }

    resultPayBtn.classList.add("processing");
    resultPayBtn.textContent = resultPromoUnlocked ? "Revealing\u2026" : "Processing payment\u2026";

    setTimeout(() => {
      revealResult();
    }, resultPromoUnlocked ? 500 : 1800);
  });

  resultCancelBtn.addEventListener("click", () => {
    resultPaywall.classList.add("hidden");
    resultEl.textContent = "Brokie";
    resultEl.classList.remove("blurred");
    resetResultPaywall();
  });

  function showResultPaywall() {
    resultPaywall.classList.remove("hidden");
    resultEl.classList.add("blurred");
  }

  function revealResult() {
    resultPaywall.classList.add("hidden");
    resultEl.classList.remove("blurred");
    if (pendingResult !== null) {
      resultEl.textContent = pendingResult;
      currentInput = pendingResult;
      pendingResult = null;
    }
    resetResultPaywall();
  }

  function resetResultPaywall() {
    resultPromoUnlocked = false;
    resultPayBtn.classList.remove("processing");
    resultPayBtn.textContent = "Pay $12.99 & Reveal";
    resultPromoMsg.classList.add("hidden");
    resultPromoField.classList.add("hidden");
    resultPromoCodeEl.value = "";
    document.getElementById("resultCardNumber").value = "";
    document.getElementById("resultCardExpiry").value = "";
    document.getElementById("resultCardCvc").value = "";
  }

  /* ===== CALCULATOR ENGINE ===== */
  let currentInput  = "0";
  let previousInput = "";
  let operator      = null;
  let resetNext     = false;

  function updateDisplay() {
    resultEl.textContent = currentInput;
    if (operator && previousInput) {
      const opSymbol = { "/": "÷", "*": "×", "-": "−", "+": "+" }[operator];
      exprEl.textContent = `${previousInput} ${opSymbol}`;
    } else {
      exprEl.textContent = "";
    }
  }

  function handleNumber(value) {
    if (resetNext) {
      currentInput = value;
      resetNext = false;
    } else {
      currentInput = currentInput === "0" ? value : currentInput + value;
    }
    if (currentInput.length > 15) currentInput = currentInput.slice(0, 15);
    updateDisplay();
  }

  function handleDecimal() {
    if (resetNext) {
      currentInput = "0.";
      resetNext = false;
    } else if (!currentInput.includes(".")) {
      currentInput += ".";
    }
    updateDisplay();
  }

  function handleOperator(op) {
    if (operator && !resetNext) {
      calculate();
    }
    previousInput = currentInput;
    operator = op;
    resetNext = true;
    updateDisplay();
    highlightOperator(op);
  }

  function calculate() {
    if (!operator || !previousInput) return;

    const a = parseFloat(previousInput);
    const b = parseFloat(currentInput);
    let res;

    switch (operator) {
      case "+": res = a + b; break;
      case "-": res = a - b; break;
      case "*": res = a * b; break;
      case "/": res = b === 0 ? "Error" : a / b; break;
    }

    if (typeof res === "number") {
      res = parseFloat(res.toPrecision(12));
      currentInput = String(res);
    } else {
      currentInput = res;
    }

    exprEl.textContent = `${previousInput} ${{ "/": "÷", "*": "×", "-": "−", "+": "+" }[operator]} ${b} =`;
    pendingResult = currentInput;
    previousInput = "";
    operator = null;
    resetNext = true;
    resultEl.textContent = currentInput;
    clearOperatorHighlight();

    showResultPaywall();
  }

  function handleClear() {
    currentInput = "0";
    previousInput = "";
    operator = null;
    resetNext = false;
    updateDisplay();
    clearOperatorHighlight();
  }

  function handleToggleSign() {
    if (currentInput !== "0" && currentInput !== "Error") {
      currentInput = currentInput.startsWith("-")
        ? currentInput.slice(1)
        : "-" + currentInput;
      updateDisplay();
    }
  }

  function handlePercent() {
    if (currentInput !== "Error") {
      currentInput = String(parseFloat(currentInput) / 100);
      updateDisplay();
    }
  }

  function highlightOperator(op) {
    clearOperatorHighlight();
    document.querySelectorAll('.btn.op').forEach(btn => {
      if (btn.dataset.value === op) btn.classList.add("active");
    });
  }

  function clearOperatorHighlight() {
    document.querySelectorAll('.btn.op').forEach(btn => btn.classList.remove("active"));
  }

  /* ===== BUTTON EVENTS ===== */
  document.querySelectorAll(".btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const action = btn.dataset.action;
      switch (action) {
        case "number":      handleNumber(btn.dataset.value); break;
        case "decimal":     handleDecimal(); break;
        case "operator":    handleOperator(btn.dataset.value); break;
        case "equals":      calculate(); break;
        case "clear":       handleClear(); break;
        case "toggle-sign": handleToggleSign(); break;
        case "percent":     handlePercent(); break;
      }
    });
  });

  /* ===== KEYBOARD SUPPORT ===== */
  document.addEventListener("keydown", (e) => {
    if (calcScreen.classList.contains("hidden")) return;

    if (e.key >= "0" && e.key <= "9") handleNumber(e.key);
    else if (e.key === ".") handleDecimal();
    else if (e.key === "+") handleOperator("+");
    else if (e.key === "-") handleOperator("-");
    else if (e.key === "*") handleOperator("*");
    else if (e.key === "/") { e.preventDefault(); handleOperator("/"); }
    else if (e.key === "Enter" || e.key === "=") calculate();
    else if (e.key === "Escape") handleClear();
    else if (e.key === "Backspace") {
      if (currentInput.length > 1) {
        currentInput = currentInput.slice(0, -1);
      } else {
        currentInput = "0";
      }
      updateDisplay();
    }
  });
})();
