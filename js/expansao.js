'use strict';
(() => {
  // Cálculos ilustrativos baseados em mensalidades, alunos e despesas informadas.
  // Referências fixas de 2026, sem apuração completa de DRE.
  const form = document.getElementById('sim-form');
  if (!form) return;
  const fields = {
    fee: document.getElementById('sim-fee'),
    students: document.getElementById('sim-students'),
    expenses: document.getElementById('sim-expenses')
  };
  const revenue = document.getElementById('sim-revenue');
  const cost = document.getElementById('sim-cost');
  const profit = document.getElementById('sim-profit');
  const error = document.getElementById('sim-error');
  const currency = new Intl.NumberFormat('pt-BR', {style: 'currency', currency: 'BRL'});
  const royalty = 1621;
  const marketing = 486.30;
  let tracked = false;
  const update = (isUserInput = false) => {
    const fee = Number(fields.fee.value);
    const students = Number(fields.students.value);
    const expenses = Number(fields.expenses.value);
    const valid = Object.values(fields).every(input => input.value.trim() !== '') &&
      Number.isFinite(fee) && fee >= 0 && fee <= 100000 &&
      Number.isSafeInteger(students) && students >= 0 && students <= 10000 &&
      Number.isFinite(expenses) && expenses >= 0 && expenses <= 100000000;
    error.hidden = valid;
    if (!valid) {
      revenue.textContent = '—'; cost.textContent = '—'; profit.textContent = '—';
      return;
    }
    const monthlyRevenue = students * fee;
    const monthlyCost = expenses + royalty + marketing;
    const monthlyBalance = monthlyRevenue - monthlyCost;
    revenue.textContent = currency.format(monthlyRevenue);
    cost.textContent = currency.format(monthlyCost);
    profit.textContent = currency.format(monthlyBalance);
    profit.classList.toggle('is-negative', monthlyBalance < 0);
    if (isUserInput && !tracked) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({event:'simulator_calculated', component:'simulador_alfabetizei_v14'});
      tracked = true;
    }
  };
  form.addEventListener('input', () => update(true));
  form.addEventListener('change', () => update(true));
  form.addEventListener('submit', event => event.preventDefault());
  update();
})();
