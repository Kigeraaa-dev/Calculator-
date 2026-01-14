// Kigeraaa Calculator Logic
(() => {
  const displayEl = document.getElementById('display');
  const buttons = Array.from(document.querySelectorAll('.btn'));
  let expr = ''; // expression shown/stored as plain string

  function updateDisplay() {
    displayEl.textContent = expr === '' ? '0' : expr;
  }

  // sanitize and evaluate expression safely
  function safeEvaluate(input) {
    // Replace visually-friendly operators with JS equivalents
    input = input.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');

    // Convert percentages like "50%" to "(50/100)"
    input = input.replace(/(\d+(\.\d+)?)%/g, '($1/100)');

    // Only allow digits, operators, parentheses, decimal point, and spaces
    if (!/^[0-9+\-*/().\s%]+$/.test(input)) {
      throw new Error('Invalid characters in expression');
    }

    // Avoid accidental leading zeros causing octal (not needed in modern JS, but keep safe)
    // Use Function to evaluate; it's similar to eval but slightly cleaner here
    // The regex above prevents injection of identifiers or function calls.
    // Still: don't evaluate untrusted input on a server — this is client-side UI.
    // Evaluate
    // eslint-disable-next-line no-new-func
    const result = Function('"use strict"; return (' + input + ')')();
    if (typeof result === 'number' && !isFinite(result)) throw new Error('Result not finite');
    return result;
  }

  function pressValue(val) {
    // prevent multiple decimals in a single number segment
    if (val === '.') {
      const parts = expr.split(/[\+\-\*\/\(\)\s]/);
      const last = parts[parts.length - 1];
      if (last.includes('.')) return;
      if (last === '') expr += '0'; // start decimal with 0
    }

    // Replace leading zero when typing number (e.g. "0" then "5" -> "5", unless "0.")
    if (/^\d$/.test(val)) {
      if (expr === '0') expr = val;
      else expr += val;
      updateDisplay();
      return;
    }

    expr += val;
    updateDisplay();
  }

  function pressOperator(op) {
    if (expr === '' && (op === '+' || op === '-' )) {
      // allow starting with +/-
      expr = op;
      updateDisplay();
      return;
    }
    // prevent consecutive operators (except minus after operator for negative numbers)
    if (/[+\-*/]$/.test(expr) && /[+\-*/]/.test(op)) {
      // replace last operator with new one (except allow negative sign)
      expr = expr.replace(/[+\-*/]+$/, op);
    } else {
      expr += op;
    }
    updateDisplay();
  }

  function clearAll() {
    expr = '';
    updateDisplay();
  }

  function backspace() {
    if (expr.length > 0) expr = expr.slice(0, -1);
    updateDisplay();
  }

  function compute() {
    if (expr.trim() === '') return;
    try {
      const result = safeEvaluate(expr);
      expr = String(result);
      updateDisplay();
    } catch (err) {
      displayEl.textContent = 'Error';
      console.error(err);
      setTimeout(() => updateDisplay(), 800);
    }
  }

  buttons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const action = btn.dataset.action;
      const value = btn.dataset.value;

      if (action === 'clear') { clearAll(); return; }
      if (action === 'back') { backspace(); return; }
      if (action === 'equals') { compute(); return; }

      if (value) {
        // Decide type by value
        if (/[0-9.]/.test(value)) pressValue(value);
        else if (/[+\-*/%()]/.test(value)) {
          // treat % like value (safeEvaluate handles it), operators via pressOperator
          if (value === '%') pressValue('%');
          else pressOperator(value);
        }
      }
    });
  });

  // Keyboard support
  window.addEventListener('keydown', (ev) => {
    const key = ev.key;
    if ((/^[0-9]$/).test(key)) { pressValue(key); ev.preventDefault(); }
    else if (key === '.') { pressValue('.'); ev.preventDefault(); }
    else if (key === 'Enter' || key === '=') { compute(); ev.preventDefault(); }
    else if (key === 'Backspace') { backspace(); ev.preventDefault(); }
    else if (key === 'Escape') { clearAll(); ev.preventDefault(); }
    else if (key === '%') { pressValue('%'); ev.preventDefault(); }
    else if (key === '+' || key === '-' || key === '*' || key === '/') {
      pressOperator(key);
      ev.preventDefault();
    } else if (key === '(' || key === ')') {
      pressValue(key);
      ev.preventDefault();
    }
  });

  // Initialize
  updateDisplay();
})();
