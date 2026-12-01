'use strict';
(() => {
  // Checklist de qualificação: o bloqueio se aplica exclusivamente ao botão deste bloco.
  const qualification = document.getElementById('qualificacao');
  if (qualification) {
    const checkboxes = [...qualification.querySelectorAll('.qualification-item input[type="checkbox"]')];
    const button = document.getElementById('qualification-continue');
    const counter = document.getElementById('qualification-count');
    const update = () => {
      const count = checkboxes.filter(box => box.checked).length;
      const ready = count === checkboxes.length;
      button.disabled = !ready;
      button.setAttribute('aria-disabled', String(!ready));
      counter.textContent = `${count} de ${checkboxes.length} confirmações marcadas`;
    };
    checkboxes.forEach(box => box.addEventListener('change', update));
    button.addEventListener('click', () => {
      if (button.disabled) return;
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({event: 'qualification_confirmed', form_name: 'franquia_alfabetizei'});
      const target = document.getElementById('conhecer');
      if (!target) return;
      target.scrollIntoView({behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'});
    });
    update();
  }

  // Simulador: parâmetros comerciais não oficiais são editáveis; nenhum dado é enviado ao Make.
  const simulator = document.getElementById('sim-form');
  if (!simulator) return;
  const money = new Intl.NumberFormat('pt-BR', {style: 'currency', currency: 'BRL', maximumFractionDigits: 2});
  const fields = ['students','fee','rent','staff','other','material','tax','minimum','investment'];
  const read = key => {
    const input = document.getElementById(`sim-${key}`);
    const parsed = Number(input.value);
    return Number.isFinite(parsed) && input.value.trim() !== '' ? parsed : NaN;
  };
  const display = (name, value) => {
    const el = document.getElementById(`sim-${name}`);
    if (el) el.textContent = value;
  };
  const calc = () => {
    const values = Object.fromEntries(fields.map(key => [key, read(key)]));
    const invalid = fields.some(key => !Number.isFinite(values[key]) || values[key] < 0) || values.tax > 100 || values.students % 1 !== 0 || values.minimum === 0;
    if (invalid) {
      ['revenue','expenses','balance','breakeven','reserve','payback','fees'].forEach(key => display(key, 'Confira os valores'));
      return;
    }
    const {students,fee,rent,staff,other,material,tax,minimum,investment} = values;
    const royalty = minimum;
    const marketing = minimum * 0.3;
    const fixed = rent + staff + other + royalty + marketing;
    const revenue = students * fee;
    const materialMonthlyPerStudent = material / 10;
    const variable = students * materialMonthlyPerStudent + revenue * tax / 100;
    const expenses = fixed + variable;
    const operatingBalance = revenue - expenses;
    const unitContribution = fee * (1 - tax / 100) - materialMonthlyPerStudent;
    const breakEven = unitContribution > 0 ? Math.ceil(fixed / unitContribution) : null;
    const months = operatingBalance > 0 && investment > 0 ? investment / operatingBalance : null;
    display('revenue', money.format(revenue));
    display('expenses', money.format(expenses));
    display('balance', money.format(operatingBalance));
    display('breakeven', breakEven === null ? 'Não atingível' : `${breakEven.toLocaleString('pt-BR')} alunos`);
    display('reserve', money.format(expenses * 6));
    display('payback', investment === 0 ? '—' : (months === null ? 'Não estimável' : `${months.toLocaleString('pt-BR', {maximumFractionDigits: 1})} meses`));
    display('fees', money.format(royalty + marketing));
  };
  const recalc = document.getElementById('sim-recalculate');
  recalc.addEventListener('click', () => {
    calc();
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({event: 'simulator_calculated', component: 'retorno_alfabetizei'});
  });
  simulator.addEventListener('input', calc);
  simulator.addEventListener('change', calc);
  simulator.addEventListener('reset', () => requestAnimationFrame(calc));
  simulator.addEventListener('submit', evt => {evt.preventDefault();calc();});
  calc();
})();
