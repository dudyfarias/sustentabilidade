/* =========================================================================
   Glossário: busca, filtro por material e por letra inicial, com
   agrupamento alfabético.
   ========================================================================= */

const termGrid = document.querySelector('#term-grid');
if (termGrid) {
  const grupos = [...termGrid.querySelectorAll('.letra-grupo')];
  const terms = [...termGrid.querySelectorAll('.termo-card')];
  const empty = document.querySelector('#term-empty');
  const countEl = document.querySelector('#term-count');
  const searchField = document.querySelector('#glossario-search');
  const form = document.querySelector('#glossario-form');
  const clearBtn = document.querySelector('#glossario-clear');
  const chips = [...document.querySelectorAll('[data-term-material-filter]')];
  const alphas = [...document.querySelectorAll('.alpha-btn')];
  const countLabel = document.querySelector('#term-count-label');

  const state = { q: '', material: '', inicial: '' };
  const normalize = (text) => text.toLowerCase().normalize('NFD')
    .replace(/\p{Diacritic}/gu, '').replace(/\s+/g, ' ').trim();
  const searchable = new Map(terms.map(card => {
    const parts = [card.querySelector('h3'), card.querySelector('.termo-definicao'), ...card.querySelectorAll('.termo-fonte dd')];
    return [card, normalize(parts.map(part => part.textContent).join(' '))];
  }));

  function setActive(buttons, selected) {
    buttons.forEach(button => {
      const active = button === selected;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  function apply() {
    let visiveis = 0;
    const query = normalize(state.q).split(' ').filter(Boolean);

    terms.forEach((card) => {
      const okMaterial = !state.material || card.dataset.termMaterial.split(' ').includes(state.material);
      const okIni = !state.inicial || card.dataset.termInitial === state.inicial;
      const okBusca = query.every(word => searchable.get(card).includes(word));
      const ok = okMaterial && okIni && okBusca;
      card.hidden = !ok;
      if (ok) visiveis += 1;
    });

    // A faixa da letra some junto quando nenhum termo dela permanece visível
    grupos.forEach((grupo) => {
      const total = grupo.querySelectorAll('.termo-card:not([hidden])').length;
      grupo.hidden = total === 0;
      grupo.querySelector('.letra-contagem').textContent = total === 1 ? '1 termo' : `${total} termos`;
    });

    if (empty) empty.classList.toggle('show', visiveis === 0);
    if (countEl) countEl.textContent = String(visiveis);
    if (countLabel) {
      countLabel.textContent = state.q || state.material || state.inicial
        ? (visiveis === 1 ? 'termo encontrado' : 'termos encontrados')
        : 'termos no glossário';
    }
  }

  if (searchField) {
    searchField.addEventListener('input', () => {
      state.q = searchField.value.trim();
      apply();
    });
  }
  if (form) form.addEventListener('submit', (event) => event.preventDefault());

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      setActive(chips, chip);
      const value = chip.dataset.termMaterialFilter;
      state.material = value === 'todos' ? '' : value;
      apply();
    });
  });

  alphas.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      setActive(alphas, btn);
      const value = btn.dataset.alpha;
      state.inicial = value === 'todas' ? '' : value;
      apply();

      // Ao escolher uma letra, leva a leitura até a faixa correspondente
      if (state.inicial) {
        const alvo = document.querySelector('#letra-' + state.inicial);
        if (alvo && !alvo.hidden) alvo.scrollIntoView({ block: 'start' });
      }
    });
  });

  function reset() {
    state.q = '';
    state.material = '';
    state.inicial = '';
    if (searchField) searchField.value = '';
    setActive(chips, chips.find(chip => chip.dataset.termMaterialFilter === 'todos'));
    setActive(alphas, alphas.find(button => button.dataset.alpha === 'todas'));
    apply();
  }

  clearBtn?.addEventListener('click', reset);
  window.addEventListener('hashchange', () => {
    const target = document.getElementById(location.hash.slice(1));
    const card = target?.closest('.termo-card');
    if (card?.hidden) {
      reset();
      target.scrollIntoView();
    }
  });

  apply();
}
