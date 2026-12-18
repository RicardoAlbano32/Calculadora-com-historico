// Calculadora com histórico de operações
// Não usa eval(): a expressão é lida por um pequeno parser que respeita a precedência.

const exprEl = document.getElementById("expression");
const resultEl = document.getElementById("result");
const listEl = document.getElementById("historyList");
const emptyEl = document.getElementById("historyEmpty");
const clearHistoryBtn = document.getElementById("clearHistory");

const STORAGE_KEY = "calc-history";
const MAX_HISTORY = 50;

let expr = "";
let justEvaluated = false;
let history = loadHistory();

/* ---------- Parser ---------- */

function tokenize(text) {
  const tokens = text.match(/\d+\.?\d*|\.\d+|[+\-×÷%]/g);
  return tokens || [];
}

function evaluate(text) {
  const tokens = tokenize(text);
  let pos = 0;

  const peek = () => tokens[pos];
  const next = () => tokens[pos++];

  // expressão := termo (('+' | '-') termo)*
  function parseExpression() {
    let value = parseTerm();
    while (peek() === "+" || peek() === "-") {
      const op = next();
      const right = parseTerm();
      value = op === "+" ? value + right : value - right;
    }
    return value;
  }

  // termo := unário (('×' | '÷') unário)*
  function parseTerm() {
    let value = parseUnary();
    while (peek() === "×" || peek() === "÷") {
      const op = next();
      const right = parseUnary();
      if (op === "÷" && right === 0) throw new Error("Divisão por zero");
      value = op === "×" ? value * right : value / right;
    }
    return value;
  }

  // unário := '-' unário | número '%'*
  function parseUnary() {
    if (peek() === "-") {
      next();
      return -parseUnary();
    }
    const token = next();
    if (token === undefined || isNaN(Number(token))) {
      throw new Error("Expressão inválida");
    }
    let value = Number(token);
    while (peek() === "%") {
      next();
      value /= 100;
    }
    return value;
  }

  const result = parseExpression();
  if (pos < tokens.length) throw new Error("Expressão inválida");
  return result;
}

function format(n) {
  if (!isFinite(n)) throw new Error("Resultado inválido");
  const rounded = Number(n.toPrecision(12)); // evita 0.1 + 0.2 = 0.30000000000000004
  return String(rounded).replace(".", ",");
}

/* ---------- Estado e ecrã ---------- */

const isOperator = (ch) => ["+", "-", "×", "÷"].includes(ch);

function stripTrailingOperator(text) {
  return isOperator(text.slice(-1)) ? text.slice(0, -1) : text;
}

function render() {
  exprEl.textContent = expr.replace(".", ",").replace(/\./g, ",");
  const clean = stripTrailingOperator(expr);

  if (justEvaluated) return; // o resultado final já está no ecrã

  if (clean === "") {
    resultEl.textContent = "0";
    return;
  }
  try {
    resultEl.textContent = format(evaluate(clean));
  } catch {
    resultEl.textContent = "…";
  }
}

function currentNumber() {
  const parts = expr.split(/[+\-×÷]/);
  return parts[parts.length - 1];
}

function pressDigit(d) {
  if (justEvaluated) {
    expr = "";
    justEvaluated = false;
  }
  if (currentNumber() === "0" && d !== ".") {
    expr = expr.slice(0, -1); // evita 007
  }
  expr += d;
  render();
}

function pressDecimal() {
  if (justEvaluated) {
    expr = "";
    justEvaluated = false;
  }
  const num = currentNumber();
  if (num.includes(".")) return;
  expr += num === "" || num.endsWith("%") ? "0." : ".";
  render();
}

function pressOperator(op) {
  if (justEvaluated) {
    expr = resultEl.textContent.replace(",", ".");
    justEvaluated = false;
  }
  if (expr === "") {
    if (op === "-") expr = "-"; // permite começar com número negativo
    render();
    return;
  }
  if (expr === "-") return;
  if (isOperator(expr.slice(-1))) {
    expr = expr.slice(0, -1); // troca o operador
  }
  expr += op;
  render();
}

function pressPercent() {
  if (justEvaluated) {
    expr = resultEl.textContent.replace(",", ".");
    justEvaluated = false;
  }
  const last = expr.slice(-1);
  if (/\d|%/.test(last)) {
    expr += "%";
    render();
  }
}

function pressBackspace() {
  if (justEvaluated) {
    clearAll();
    return;
  }
  expr = expr.slice(0, -1);
  render();
}

function clearAll() {
  expr = "";
  justEvaluated = false;
  exprEl.textContent = "";
  resultEl.textContent = "0";
}

function pressEquals() {
  const clean = stripTrailingOperator(expr);
  if (clean === "" || justEvaluated) return;
  try {
    const result = format(evaluate(clean));
    addToHistory(clean, result);
    exprEl.textContent = clean.replace(/\./g, ",") + " =";
    resultEl.textContent = result;
    expr = result.replace(",", ".");
    justEvaluated = true;
  } catch (err) {
    resultEl.textContent = err.message === "Divisão por zero" ? "Não dá para dividir por zero" : "Erro";
    expr = "";
    justEvaluated = true;
  }
}

/* ---------- Histórico ---------- */

function loadHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveHistory() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch {
    // sem localStorage (modo privado, por exemplo): o histórico fica só em memória
  }
}

function addToHistory(expression, result) {
  history.unshift({ expression, result });
  history = history.slice(0, MAX_HISTORY);
  saveHistory();
  renderHistory();
}

function renderHistory() {
  listEl.innerHTML = "";
  emptyEl.hidden = history.length > 0;
  clearHistoryBtn.hidden = history.length === 0;

  history.forEach((item) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "history-item";
    btn.title = "Usar este resultado";

    const e = document.createElement("span");
    e.className = "h-expr";
    e.textContent = item.expression.replace(/\./g, ",") + " =";

    const r = document.createElement("span");
    r.className = "h-res";
    r.textContent = item.result;

    btn.append(e, r);
    btn.addEventListener("click", () => {
      expr = item.result.replace(",", ".");
      justEvaluated = false;
      render();
    });

    li.appendChild(btn);
    listEl.appendChild(li);
  });
}

clearHistoryBtn.addEventListener("click", () => {
  history = [];
  saveHistory();
  renderHistory();
});

/* ---------- Eventos ---------- */

document.querySelector(".keys").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const { value, action } = btn.dataset;
  if (action === "clear") return clearAll();
  if (action === "backspace") return pressBackspace();
  if (action === "equals") return pressEquals();

  if (value === ".") return pressDecimal();
  if (value === "%") return pressPercent();
  if (isOperator(value)) return pressOperator(value);
  pressDigit(value);
});

document.addEventListener("keydown", (e) => {
  const k = e.key;
  if (/^\d$/.test(k)) pressDigit(k);
  else if (k === "." || k === ",") pressDecimal();
  else if (k === "+" || k === "-") pressOperator(k);
  else if (k === "*" || k === "x") pressOperator("×");
  else if (k === "/") { e.preventDefault(); pressOperator("÷"); }
  else if (k === "%") pressPercent();
  else if (k === "Enter" || k === "=") { e.preventDefault(); pressEquals(); }
  else if (k === "Backspace") pressBackspace();
  else if (k === "Escape") clearAll();
});

renderHistory();
render();
