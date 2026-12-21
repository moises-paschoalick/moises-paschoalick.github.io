Game.register('drag-drop', (container) => {
  const blocks = [
    { id: 'TaxController',   label: 'TaxController',   role: 'client' },
    { id: 'TaxCalculator',   label: 'TaxCalculator',   role: 'context' },
    { id: 'TaxTypeStrategy', label: 'TaxTypeStrategy', role: 'strategy' },
    { id: 'ISS',             label: 'ISS',             role: 'concrete' },
    { id: 'ICMS',            label: 'ICMS',            role: 'concrete' },
    { id: 'IPI',             label: 'IPI',             role: 'concrete' },
  ];

  const zones = [
    { id: 'client',   label: 'Client' },
    { id: 'context',  label: 'Context' },
    { id: 'strategy', label: 'Strategy' },
    { id: 'concrete', label: 'Concrete Strategy' },
  ];

  const placed = {}; // blockId → zoneId

  function render() {
    const shuffled = [...blocks].sort(() => Math.random() - 0.5);
    const blocksHtml = shuffled.map(b => `
      <div class="drag-block" draggable="true" data-id="${b.id}">${b.label}</div>`).join('');

    const zonesHtml = zones.map(z => `
      <div class="drop-zone" data-zone="${z.id}">
        <div class="drop-zone-label">${z.label}</div>
      </div>`).join('');

    container.innerHTML = `
      <h1>🖱️ Arrastar e Soltar</h1>
      <h2>Arraste cada classe para seu papel GoF correto</h2>
      <div class="drag-blocks" id="dragBlocks">${blocksHtml}</div>
      <div class="drop-zones">${zonesHtml}</div>
      <div class="btn-row mt-2">
        <button class="btn btn-primary" onclick="ddCheck()">Verificar</button>
        <button class="btn btn-outline" onclick="Game.navigate('drag-drop')">Reiniciar</button>
      </div>
      <div class="reveal-box" id="ddResult"></div>`;

    // Drag events
    container.querySelectorAll('.drag-block').forEach(el => {
      el.addEventListener('dragstart', e => {
        e.dataTransfer.setData('text/plain', el.dataset.id);
        el.classList.add('dragging');
      });
      el.addEventListener('dragend', () => el.classList.remove('dragging'));
    });

    container.querySelectorAll('.drop-zone').forEach(zone => {
      zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('dragover'); });
      zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));
      zone.addEventListener('drop', e => {
        e.preventDefault();
        zone.classList.remove('dragover');
        const blockId = e.dataTransfer.getData('text/plain');
        const block = document.querySelector(`[data-id="${blockId}"]`);
        if (block) {
          zone.appendChild(block);
          placed[blockId] = zone.dataset.zone;
        }
      });
    });
  }

  window.ddCheck = () => {
    let correct = 0;
    const total = blocks.length;
    const results = blocks.map(b => {
      const ok = placed[b.id] === b.role;
      if (ok) correct++;
      const el = document.querySelector(`[data-id="${b.id}"]`);
      if (el) el.style.border = `2px solid ${ok ? 'var(--green)' : 'var(--red)'}`;
      return ok ? null : `<span class="text-red">${b.label}</span> pertence a <strong>${zones.find(z=>z.id===b.role).label}</strong>`;
    }).filter(Boolean);

    const res = document.getElementById('ddResult');
    res.classList.add('visible');
    if (correct === total) {
      res.innerHTML = '<div class="answer-line answer-ok">Perfeito! Todos os papéis corretos.</div>';
      Game.markDone('drag-drop');
    } else {
      res.innerHTML = `<div class="answer-line answer-warn">${correct}/${total} corretos.</div>${results.map(r=>`<div class="answer-line answer-bad">${r}</div>`).join('')}`;
    }
  };

  render();
});
