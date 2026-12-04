(() => {
  const today = new Date(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date()) + 'T12:00:00');
  const dateISO = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const daysAgo = (days) => { const d = new Date(today); d.setDate(d.getDate() - days); return dateISO(d); };
  const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
  const seed = {
    clients: [
      { id: 'c1', name: 'Camila Oliveira', phone: '(11) 98842-1730', birth: '1991-04-12', email: 'camila.oliveira@email.com', address: 'Rua das Acácias, 128 — Vila Mariana, São Paulo', notes: 'Prefere conversar sobre o corte antes de começar. Sensibilidade a produtos com perfume forte.', active: true, color: 'rose' },
      { id: 'c2', name: 'Juliana Mendes', phone: '(11) 97731-2084', birth: '1987-09-03', email: '', address: '', notes: '', active: true, color: 'green' },
      { id: 'c3', name: 'Beatriz Lima', phone: '(11) 99105-4627', birth: '1998-01-29', email: 'bia.lima@email.com', address: 'Av. Jabaquara, 840 — São Paulo', notes: 'Gosta de tons frios.', active: true, color: 'lilac' },
      { id: 'c4', name: 'Renata Alves', phone: '(11) 96520-7481', birth: '', email: '', address: '', notes: '', active: false, color: 'gold' },
      { id: 'c5', name: 'Larissa Souza', phone: '(11) 98214-6305', birth: '1994-06-18', email: 'larissa.s@email.com', address: '', notes: 'Cabelo cacheado, prefere finalização sem difusor.', active: true, color: 'rose' },
    ],
    attendances: [
      { id: 'a1', clientId: 'c1', date: dateISO(today), amount: 280, procedures: ['Corte', 'Escova'], products: ['Máscara nutritiva'], notes: 'Aparar pontas e manter o comprimento.', paymentStatus: 'paid', paymentMethod: 'Pix', paymentDate: dateISO(today), cancelled: false },
      { id: 'a2', clientId: 'c1', date: daysAgo(78), amount: 420, procedures: ['Coloração', 'Hidratação'], products: ['Protetor térmico'], notes: '', paymentStatus: 'paid', paymentMethod: 'Cartão de crédito', paymentDate: daysAgo(78), cancelled: false },
      { id: 'a3', clientId: 'c1', date: daysAgo(122), amount: 0, procedures: ['Ajuste de franja'], products: [], notes: 'Cortesia combinada com a cliente.', paymentStatus: 'paid', paymentMethod: '', paymentDate: '', cancelled: false },
      { id: 'a4', clientId: 'c2', date: dateISO(today), amount: 190, procedures: ['Escova', 'Tratamento capilar'], products: ['Sérum finalizador'], notes: '', paymentStatus: 'paid', paymentMethod: 'Pix', paymentDate: daysAgo(1), cancelled: false },
      { id: 'a5', clientId: 'c3', date: daysAgo(14), amount: 560, procedures: ['Mechas', 'Matização'], products: ['Máscara hidratante'], notes: 'Retorno para avaliar a cor em 30 dias.', paymentStatus: 'pending', paymentMethod: '', paymentDate: '', cancelled: false },
      { id: 'a6', clientId: 'c4', date: daysAgo(240), amount: 230, procedures: ['Corte', 'Escova'], products: [], notes: '', paymentStatus: 'paid', paymentMethod: 'Dinheiro', paymentDate: daysAgo(240), cancelled: false },
      { id: 'a7', clientId: 'c5', date: daysAgo(3), amount: 350, procedures: ['Corte em camadas', 'Finalização'], products: ['Creme para pentear'], notes: '', paymentStatus: 'paid', paymentMethod: 'Pix', paymentDate: daysAgo(8), cancelled: false },
      { id: 'a8', clientId: 'c2', date: daysAgo(21), amount: 155, procedures: ['Escova'], products: [], notes: '', paymentStatus: 'paid', paymentMethod: 'Pix', paymentDate: daysAgo(21), cancelled: true },
    ]
  };
  const state = { clients: seed.clients, attendances: seed.attendances, profile: { name: 'Marina Costa', phone: '(11) 98560-1234', email: 'marina@meusalao.com' }, profileOriginPage: 'clientes', profileOriginClientId: null, profileOriginTab: 'history', page: 'clientes', query: '', filter: 'active', selectedClientId: null, detailTab: 'history', expanded: new Set(), attendanceFilter: 'all', summaryMonth: dateISO(today).slice(0, 7) };
  const view = document.getElementById('view');
  const modalRoot = document.getElementById('modal-root');
  const toastRoot = document.getElementById('toast-root');
  const monthNames = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const dateLabel = (iso, year = true) => {
    if (!iso) return '—';
    const [y, m, d] = iso.split('-').map(Number);
    return year ? `${String(d).padStart(2, '0')} ${monthNames[m - 1]} ${y}` : `${String(d).padStart(2, '0')} ${monthNames[m - 1]}`;
  };
  const brl = (value) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(value) || 0);
  const escapeHTML = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() || '').join('');
  const normalize = (value) => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const clientById = (id) => state.clients.find((client) => client.id === id);
  const clientAttendances = (clientId) => state.attendances.filter((item) => item.clientId === clientId).sort((a, b) => b.date.localeCompare(a.date));
  const liveAttendances = () => state.attendances.filter((item) => !item.cancelled);
  const activeClientCount = () => state.clients.filter((client) => client.active).length;
  const visibleClients = () => state.clients.filter((client) => {
    const inFilter = state.filter === 'all' || (state.filter === 'active' && client.active) || (state.filter === 'inactive' && !client.active);
    const q = normalize(state.query.trim());
    const digitsQuery = q.replace(/\D/g, '');
    const phoneMatch = digitsQuery.length > 0 && client.phone.replace(/\D/g, '').includes(digitsQuery);
    const searchMatch = !q || normalize(`${client.name} ${client.phone}`).includes(q) || phoneMatch;
    return inFilter && searchMatch;
  }).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  const setPage = (page) => {
    state.page = page;
    state.selectedClientId = null;
    document.querySelectorAll('.nav-link').forEach((button) => button.classList.toggle('active', button.dataset.page === page));
    render();
  };
  const render = () => {
    document.getElementById('nav-client-count').textContent = activeClientCount();
    document.getElementById('profile-name').textContent = state.profile.name;
    document.getElementById('profile-avatar').textContent = initials(state.profile.name);
    document.getElementById('top-avatar').textContent = initials(state.profile.name);
    const title = state.selectedClientId ? 'Ficha da cliente' : ({ estoque: 'Produtos e vendas', agenda: 'Agenda', clientes: 'Clientes', atendimentos: 'Atendimentos', resumo: 'Visão geral', perfil: 'Meu perfil' }[state.page] || 'Clientes');
    document.getElementById('breadcrumb-current').textContent = title;
    if (state.selectedClientId) renderClientDetail();
    else if (state.page === 'agenda') drawAgenda(); else if (state.page === 'clientes') renderClients();
    else if (state.page === 'atendimentos') renderAttendances();
    else if (state.page === 'estoque') renderInventory();
    else if (state.page === 'perfil') renderProfile();
    else renderSummary();
  };
  const inventory = [];
  const movements = [];
  function updateStock(product, balance, reason) {
    movements.unshift({name: productLabel(product), previous: product.stock, balance, reason, time: new Date()});
    product.stock = balance;
  }
  const productLabel = p => [p.name, p.brand, p.size, p.code].filter(Boolean).join(' · ');

  function renderInventory() {
    const sales = state.attendances.filter(a => !a.cancelled && a.sold?.length)
      .slice().sort((a,b) => b.date.localeCompare(a.date))
      .flatMap(a => a.sold.map(line => ({ ...line, date: a.date, buyer: clientById(a.clientId)?.name || 'Cliente' })));
    const options = inventory.map(p => `<option value="${p.id}">${escapeHTML(productLabel(p))} · ${p.stock} un.</option>`).join('');
    const picker = `<label class="field">Produto<select required name="product"><option value="">Selecione</option>${options}</select></label>`;
    const units = (label, min) => `<label class="field">${label}<input name="units" type="number" required min="${min}" step="1"></label>`;
    const forms = [
      ['product', 'Cadastrar produto', `<div class="product-fields">
        <label class="field">Nome do produto<input name="name" required maxlength="120" placeholder="Shampoo hidratante"></label>
        <label class="field">Marca<input name="brand" maxlength="80"></label>
        <label class="field">Apresentação<input name="size" maxlength="60" placeholder="Ex.: frasco de 300 mL"></label>
        <label class="field">Código do produto<input name="code" maxlength="64" placeholder="Opcional"></label>
        <label class="field">Preço de venda (R$)<input name="retail" required type="number" min="0.01" step="0.01"></label>
        ${units('Estoque inicial (unidades)', 0)}
        <label class="field">Estoque mínimo (unidades)<input type="number" name="minimum" min="0" step="1" placeholder="Opcional"></label>
        </div>`, 'Cadastrar'],
    ];
    view.innerHTML = `<div class="page-heading"><h1>Produtos e vendas</h1><button class="button button-primary" data-action="new-attendance">Registrar atendimento</button></div><div class="inventory-forms">${forms.map(([id,title,fields,action]) => `<form class="panel info-panel" data-stock="${id}"><h2>${title}</h2>${fields}<button class="button button-primary" ${id !== 'product' && !inventory.length ? 'disabled' : ''}>${action}</button></form>`).join('')}</div>
      <section class="panel info-panel"><div class="section-title"><h2>Estoque atual</h2><button class="button button-secondary" id="adjust-stock" ${inventory.length ? '' : 'disabled'}>Ajustar estoque</button></div>${inventory.map(p => `<div class="recent-row"><div class="attendance-info"><strong>${escapeHTML(productLabel(p))}</strong><small>${brl(p.retail / 100)} por unidade${p.minimum !== null ? ' · Mínimo: ' + p.minimum + ' un.' : ''}</small></div><div><strong>${p.stock} un.</strong>${p.stock === 0 || (p.minimum !== null && p.stock <= p.minimum) ? '<small class="stock-warning">' + (p.stock === 0 ? 'Esgotado' : 'Repor estoque') + '</small>' : ''}</div></div>`).join('') || '<p>Nenhum produto cadastrado.</p>'}</section>
      <section class="panel info-panel"><h2>Extrato de estoque</h2>${movements.map(m => `<div class="recent-row"><div class="attendance-info"><strong>${escapeHTML(m.name)}</strong><small>${m.time.toLocaleString('pt-BR')} · ${escapeHTML(m.reason)}</small></div><span>${m.previous} → ${m.balance} un.</span></div>`).join('') || '<p>Nenhuma movimentação registrada.</p>'}</section>
      <section class="panel info-panel"><h2>Vendas registradas</h2>${sales.map(s => `<div class="recent-row"><div class="attendance-info"><strong>${escapeHTML(s.name)}</strong><small>${escapeHTML(s.buyer)} · ${dateLabel(s.date)} · ${s.units} × ${brl(s.cents / 100)}</small></div><strong>${brl(s.units * s.cents / 100)}</strong></div>`).join('') || '<p>Nenhuma venda registrada.</p>'}</section>`;
    view.querySelector('#adjust-stock').onclick = () => {
      openDrawer('Ajustar estoque', 'Informe o saldo contado e o motivo da alteração.',
        `<form id="stock-adjustment" class="field">${picker}${units('Novo saldo em unidades', 0)}
        <label class="field">Motivo do ajuste<textarea required maxlength="500" name="reason" placeholder="Ex.: reposição ou perda por avaria"></textarea></label></form>`,
        '<button class="button button-secondary" data-action="close-modal">Cancelar</button><button class="button button-primary" form="stock-adjustment">Salvar ajuste</button>', () => {
          const form = modalRoot.querySelector('#stock-adjustment');
          form.onsubmit = event => {
            event.preventDefault();
            const product = inventory.find(p => p.id === form.elements.product.value);
            const balance = Number(form.elements.units.value);
            const reason = form.elements.reason.value.trim();
            if (!reason || !product || !Number.isSafeInteger(balance) || balance < 0) return formError('Confira o saldo e informe o motivo.');
            if (balance === product.stock) return formError('O saldo informado já é o saldo atual.');
            updateStock(product, balance, reason);
            closeDrawer(); renderInventory(); showToast('Ajuste registrado.');
          };
        });
    };
    view.querySelectorAll('[data-stock]').forEach(form => form.addEventListener('submit', event => {
      event.preventDefault();
      const fields = new FormData(form);
      const units = Number(fields.get('units'));
      if (!Number.isSafeInteger(units) || units < 0) return showToast('Informe uma quantidade inteira válida.');
      const action = form.dataset.stock;
      if (action === 'product') {
        const name = fields.get('name').trim();
        if (!name) return showToast('Informe o nome do produto.');
        const code = fields.get('code').trim();
        if (code && inventory.some(p => p.code.toLowerCase() === code.toLowerCase())) return showToast('Este código já está em uso.');
        const retail = Math.round(Number(fields.get('retail')) * 100);
        const minimum = fields.get('minimum') === '' ? null : Number(fields.get('minimum'));
        if (!Number.isSafeInteger(retail) || retail <= 0) return showToast('Informe um preço de venda válido.');
        if (minimum !== null && (!Number.isSafeInteger(minimum) || minimum < 0)) return showToast('Confira o estoque mínimo.');
        const product = { id: uid(), name, code, brand: fields.get('brand').trim(), size: fields.get('size').trim(), stock: 0, retail, minimum };
        inventory.push(product);
        updateStock(product, units, 'Saldo inicial');

      }
      renderInventory();
      showToast({product:'Produto cadastrado.', sale:'Venda registrada.', adjust:'Saldo atualizado.'}[action]);
    }));
  }

  const renderClients = () => {
    const clients = visibleClients();
    const activeCount = activeClientCount();
    const inactiveCount = state.clients.length - activeCount;
    view.innerHTML = `
      <div class="page-heading">
        <div><div class="eyebrow">Seu relacionamento, em um só lugar</div><h1>Clientes</h1><p class="page-subtitle">Encontre uma cliente, abra a ficha e acompanhe cada visita.</p></div>
        <button class="button button-primary" data-action="new-client"><span class="plus">＋</span> Nova cliente</button>
      </div>
      <div class="summary-strip"><div class="summary-chip"><strong>${activeCount}</strong> clientes ativas</div><div class="summary-chip"><strong>${inactiveCount}</strong> inativas</div><div class="summary-chip"><strong>${liveAttendances().length}</strong> atendimentos registrados</div></div>
      <section class="directory-panel">
        <div class="directory-toolbar">
          <div class="search-wrap"><span class="search-icon">⌕</span><input class="search-input" id="client-search" type="search" value="${escapeHTML(state.query)}" placeholder="Buscar por nome ou telefone..." aria-label="Buscar cliente por nome ou telefone"><button class="search-clear" id="search-clear" aria-label="Limpar busca" style="${state.query ? '' : 'display:none'}">×</button></div>
          <div class="segmented" role="group" aria-label="Filtrar clientes">
            <button class="segment ${state.filter === 'active' ? 'active' : ''}" data-filter="active">Ativas</button><button class="segment ${state.filter === 'all' ? 'active' : ''}" data-filter="all">Todas</button><button class="segment ${state.filter === 'inactive' ? 'active' : ''}" data-filter="inactive">Inativas</button>
          </div>
        </div>
        ${clients.length ? `<div class="client-list"><div class="client-list-head"><span>CLIENTE</span><span>TELEFONE / WHATSAPP</span><span>ÚLTIMO ATENDIMENTO</span><span></span></div>${clients.map(clientRow).join('')}</div><div class="directory-foot">${clients.length} ${clients.length === 1 ? 'cliente encontrada' : 'clientes encontradas'}${state.query ? ` para “${escapeHTML(state.query)}”` : ''}</div>` : `<div class="list-empty"><div class="empty-icon">⌕</div><strong>${state.query ? 'Nenhuma cliente encontrada' : 'Nenhuma cliente nesta lista'}</strong><p>${state.query ? 'Tente buscar por outro nome ou telefone.' : 'Cadastre a primeira cliente para começar.'}</p></div>`}
      </section>`;
  };
  const clientRow = (client) => {
    const items = clientAttendances(client.id).filter((att) => !att.cancelled);
    const last = items[0];
    return `<div class="client-row"><div class="client-main"><span class="client-avatar ${client.color || 'green'}">${escapeHTML(initials(client.name))}</span><div><div class="client-name">${escapeHTML(client.name)}</div><div class="client-sub">${items.length} ${items.length === 1 ? 'atendimento' : 'atendimentos'}${client.active ? '' : ' · Inativa'}</div></div></div><div class="row-phone">${escapeHTML(client.phone)}</div><div class="row-last">${last ? dateLabel(last.date) : 'Ainda sem visita'}<small>${last ? last.procedures.map(escapeHTML).join(' · ') : '—'}</small></div><button class="button button-quiet row-action" data-action="open-client" data-id="${client.id}">Ver ficha <span aria-hidden="true">›</span></button></div>`;
  };
  const renderClientDetail = () => { drawClientDetail(); drawUpcoming(); }; const drawClientDetail = () => {
    const client = clientById(state.selectedClientId);
    if (!client) { state.selectedClientId = null; return renderClients(); }
    const items = clientAttendances(client.id);
    const currentItems = items.filter((a) => !a.cancelled);
    const totalPaid = currentItems.filter((a) => a.paymentStatus === 'paid').reduce((sum, a) => sum + Number(a.amount), 0);
    const pendingCount = currentItems.filter((a) => a.paymentStatus === 'pending').length;
    view.innerHTML = `
      <button class="back-link" data-action="back-clients"><span>←</span> Voltar para clientes</button>
      <section class="detail-hero">
        <div class="client-profile"><span class="client-avatar ${client.color || 'green'}">${escapeHTML(initials(client.name))}</span><div><div class="profile-title-row"><h1>${escapeHTML(client.name)}</h1><span class="status-pill ${client.active ? 'status-active' : 'status-inactive'}">${client.active ? 'Ativa' : 'Inativa'}</span></div><div class="profile-contact">${escapeHTML(client.phone)}${client.email ? ` · ${escapeHTML(client.email)}` : ''}</div></div></div>
        <div class="profile-actions"><button class="button button-secondary" data-action="edit-client" data-id="${client.id}">Editar dados</button><button class="button button-secondary" data-action="toggle-client" data-id="${client.id}">${client.active ? 'Desativar' : 'Reativar'}</button><button class="button button-primary" data-action="new-attendance" data-client="${client.id}"><span class="plus">＋</span> Novo atendimento</button></div>
        <div class="detail-metrics"><div class="detail-metric"><strong>${currentItems.length}</strong><small>atendimentos</small></div><div class="detail-metric"><strong>${brl(totalPaid)}</strong><small>total marcado como pago</small></div><div class="detail-metric"><strong>${pendingCount}</strong><small>pagamentos pendentes</small></div></div>
      </section>
      <div class="detail-tabs"><button class="detail-tab ${state.detailTab === 'history' ? 'active' : ''}" data-tab="history">Histórico</button><button class="detail-tab ${state.detailTab === 'data' ? 'active' : ''}" data-tab="data">Dados da cliente</button></div>
      ${state.detailTab === 'history' ? renderHistory(client, items) : renderClientInfo(client)}
      <div class="prototype-note"><span>✳</span><div>Dados demonstrativos para validar o fluxo. Atendimentos cancelados seguem visíveis no histórico e ficam fora dos indicadores.</div></div>`;
  };
  const renderHistory = (client, items) => {
    if (!items.length) return `<section class="panel list-empty"><div class="empty-icon">▤</div><strong>O histórico começa aqui</strong><p>Registre o primeiro atendimento de ${escapeHTML(client.name.split(' ')[0])}.</p></section>`;
    const cancelled = items.filter(item => item.cancelled);
    const onlyCancelled = state.cancelledHistoryClient === client.id;
    const visible = onlyCancelled ? cancelled : items;
    return `<div class="history-heading"><strong>Histórico de atendimentos</strong><label>Exibir <select class="select-compact" id="history-filter"><option value="all">Todos (${items.length})</option><option value="cancelled" ${onlyCancelled?'selected':''}>Cancelados (${cancelled.length})</option></select></label></div><div class="history-list">${visible.map(attendanceCard).join('') || '<p>Nenhum atendimento cancelado.</p>'}</div>`;
  };
  const attendanceCard = (item) => {
    const [year, month, day] = item.date.split('-').map(Number);
    const client = clientById(item.clientId);
    const status = item.cancelled ? '<span class="status-pill status-cancelled">Cancelado</span>' : item.paymentStatus === 'paid' ? '<span class="status-pill status-paid">Pago</span>' : '<span class="status-pill status-pending">Pendente</span>';
    const expanded = state.expanded.has(item.id);
    return `<article class="attendance-card ${expanded ? 'expanded' : ''}" data-attendance-card="${item.id}">
      <div class="attendance-summary" data-action="expand-attendance" data-id="${item.id}" role="button" tabindex="0" aria-expanded="${expanded}">
        <span class="date-block"><strong>${String(day).padStart(2, '0')}</strong><small>${monthNames[month - 1]}</small></span>
        <div class="attendance-info"><strong>${item.procedures.map(escapeHTML).join(' · ')}</strong><small>${client ? escapeHTML(client.name) : ''} · ${dateLabel(item.date)}</small></div>
        <div class="attendance-money"><strong>${brl(item.amount)}</strong>${status}</div><span class="expand-chevron">⌄</span>
      </div>
      <div class="attendance-detail"><div class="detail-grid">
        <div class="detail-field"><label>Procedimentos</label><p>${item.procedures.map(escapeHTML).join('<br>')}</p></div>
        <div class="detail-field"><label>Pagamento</label><p>${item.cancelled ? 'Registro cancelado' : item.amount === 0 ? 'Cortesia · marcado como pago, sem forma de pagamento' : item.paymentStatus === 'paid' ? `${escapeHTML(item.paymentMethod || 'Forma não informada')} · ${dateLabel(item.paymentDate)}` : 'Pendente'}</p></div>
        ${item.sold?.length ? `<div class="detail-field"><label>Produtos vendidos</label>${item.sold.map(line => `<p>${escapeHTML(line.name)} · ${line.units} × ${brl(line.cents / 100)}</p>`).join('')}</div>` : ''}<div class="detail-field"><label>Produtos utilizados</label><p>${item.products.length ? item.products.map(escapeHTML).join('<br>') : 'Nenhum produto informado'}</p></div>
        <div class="detail-field"><label>Observações</label><p>${item.notes ? escapeHTML(item.notes) : 'Sem observações'}</p></div>
      </div>
      ${item.cancelled ? '<p class="cancelled-message">Este registro foi cancelado e permanece no histórico para consulta.</p>' : `<div class="attendance-actions"><button class="button button-quiet" data-action="edit-attendance" data-id="${item.id}">Editar atendimento</button><button class="button button-quiet" data-action="cancel-attendance" data-id="${item.id}">Cancelar atendimento</button></div>`}
      </div></article>`;
  };
  const renderClientInfo = (client) => `<section class="panel info-panel"><h2>Dados da cliente</h2><div class="info-grid">
    <div class="info-item"><label>Nome completo</label><div>${escapeHTML(client.name)}</div></div><div class="info-item"><label>Telefone / WhatsApp</label><div>${escapeHTML(client.phone)}</div></div>
    <div class="info-item"><label>Data de nascimento</label><div>${client.birth ? dateLabel(client.birth) : 'Não informado'}</div></div><div class="info-item"><label>E-mail</label><div>${client.email ? escapeHTML(client.email) : 'Não informado'}</div></div>
    <div class="info-item full"><label>Endereço</label><div>${client.address ? escapeHTML(client.address) : 'Não informado'}</div></div><div class="info-item full"><label>Observações gerais</label><div>${client.notes ? escapeHTML(client.notes) : 'Nenhuma observação'}</div></div>
  </div></section>`;
  const renderAttendances = () => {
    const all = [...state.attendances].sort((a, b) => b.date.localeCompare(a.date));
    const filtered = all.filter((a) => state.attendanceFilter === 'all' || (state.attendanceFilter === 'cancelled' && a.cancelled) || (state.attendanceFilter === 'active' && !a.cancelled));
    view.innerHTML = `<div class="page-heading"><div><div class="eyebrow">Histórico do salão</div><h1>Atendimentos</h1><p class="page-subtitle">Consulte os registros, confira os pagamentos e mantenha o histórico completo.</p></div><button class="button button-primary" data-action="new-attendance"><span class="plus">＋</span> Novo atendimento</button></div>
      <div class="attend-toolbar"><div class="summary-strip" style="margin:0"><div class="summary-chip"><strong>${liveAttendances().length}</strong> atendimentos não cancelados</div></div><label class="attend-filter">Exibir <select class="select-compact" id="attendance-filter"><option value="all" ${state.attendanceFilter === 'all' ? 'selected' : ''}>Todos os registros</option><option value="active" ${state.attendanceFilter === 'active' ? 'selected' : ''}>Não cancelados</option><option value="cancelled" ${state.attendanceFilter === 'cancelled' ? 'selected' : ''}>Cancelados</option></select></label></div>
      ${filtered.length ? `<div class="all-attendances">${filtered.map((item) => {
        const [year, month, day] = item.date.split('-').map(Number); const client = clientById(item.clientId);
        const badge = item.cancelled ? '<span class="status-pill status-cancelled">Cancelado</span>' : item.paymentStatus === 'paid' ? '<span class="status-pill status-paid">Pago</span>' : '<span class="status-pill status-pending">Pendente</span>';
        return `<div class="all-attendance-row"><span class="date-block"><strong>${String(day).padStart(2,'0')}</strong><small>${monthNames[month - 1]}</small></span><div class="all-name">${client ? escapeHTML(client.name) : 'Cliente'}</div><div class="all-procedure">${item.procedures.map(escapeHTML).join(' · ')}</div><div><div class="all-price">${brl(item.amount)}</div><div style="margin-top:5px">${badge}</div></div><button class="button button-quiet all-actions" data-action="open-client" data-id="${item.clientId}">Ver ficha ›</button></div>`;
      }).join('')}</div>` : `<section class="panel list-empty"><div class="empty-icon">▤</div><strong>Nenhum atendimento nesta seleção</strong><p>Altere o filtro ou registre um atendimento.</p></section>`}
      <div class="prototype-note"><span>✳</span><div>Atendimentos cancelados aparecem no histórico, mas não entram nos indicadores ou relatórios do protótipo.</div></div>`;
  };
  const renderSummary = () => {
    const monthKey = state.summaryMonth || dateISO(today).slice(0, 7);
    const monthDate = new Date(`${monthKey}-15T12:00:00`);
    const monthTitle = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo' }).format(monthDate);
    const monthAttendances = liveAttendances().filter((a) => a.date.slice(0, 7) === monthKey);
    const billed = monthAttendances.reduce((sum, a) => sum + Number(a.amount), 0);
    const received = liveAttendances().filter((a) => a.paymentStatus === 'paid' && a.paymentDate && a.paymentDate.slice(0, 7) === monthKey).reduce((sum, a) => sum + Number(a.amount), 0);
    const scheduled = bookings.filter(b => b.status === 'Agendada' && b.date.startsWith(monthKey)).sort((a,b) => (a.date + a.time).localeCompare(b.date + b.time));
    const recent = [...monthAttendances].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
    view.innerHTML = `<div class="page-heading"><div><div class="eyebrow">Acompanhamento complementar</div><h1>Visão geral</h1><p class="page-subtitle">Selecione um mês para consultar atendimentos e valores. O foco continua nas fichas e no histórico.</p></div><div class="overview-controls"><label class="overview-month">Mês consultado<input id="summary-month" type="month" value="${escapeHTML(monthKey)}" aria-label="Selecionar mês da visão geral"></label><button class="button button-primary" data-action="new-attendance"><span class="plus">＋</span> Novo atendimento</button></div></div>
      <div class="stats-grid"><div class="stat-card"><div class="stat-head">Atendimentos em ${escapeHTML(monthTitle)} <span class="stat-icon">▤</span></div><strong>${monthAttendances.length}</strong><small>Por data do atendimento · sem cancelados</small></div><div class="stat-card"><div class="stat-head">Total cobrado <span class="stat-icon">R$</span></div><strong>${brl(billed)}</strong><small>Por data do atendimento · ${escapeHTML(monthTitle)}</small></div><button class="stat-card stat-card-button" data-action="show-month-receipts" aria-label="Ver recebimentos de ${escapeHTML(monthTitle)}"><span class="stat-head">Recebido no mês <span class="stat-icon">✓</span></span><strong>${brl(received)}</strong><small>Por data do pagamento · clique para ver os registros</small></button></div>
      <section class="panel info-panel"><div class="section-title"><h2>Atendimentos de ${escapeHTML(monthTitle)}</h2><button class="button button-quiet" data-action="go-attendances">Ver todos ›</button></div><div class="recent-list">${recent.map((item) => { const c = clientById(item.clientId); return `<div class="recent-row"><span class="client-avatar ${c?.color || 'green'}">${escapeHTML(initials(c?.name || '?'))}</span><div class="attendance-info"><button class="recent-client-link" data-action="open-client" data-id="${item.clientId}">${escapeHTML(c?.name || 'Cliente')}</button><small>${item.procedures.map(escapeHTML).join(' · ')} · ${dateLabel(item.date)}</small></div><strong style="color:#515951;font:700 12px Manrope">${brl(item.amount)}</strong></div>`; }).join('') || `<div class="list-empty"><strong>Nenhum atendimento em ${escapeHTML(monthTitle)}</strong><p>Escolha outro mês ou registre um novo atendimento.</p></div>`}</div></section>
      <section class="panel info-panel"><div class="section-title"><h2>Atendimentos agendados em ${escapeHTML(monthTitle)}</h2><button class="button button-quiet" data-page="agenda" data-action="go-agenda">Ver agenda</button></div>
      ${scheduled.map(b => `<div class="recent-row"><div class="attendance-info"><strong>${escapeHTML(clientById(b.client)?.name || 'Cliente')}</strong><small>${escapeHTML(b.service)}</small></div><span>${dateLabel(b.date)} · ${escapeHTML(b.time)}</span></div>`).join('') || '<p>Nenhum atendimento agendado neste mês.</p>'}</section>
      <div class="prototype-note"><span>✳</span><div>Atendimentos e total cobrado usam a data do atendimento; recebimentos usam a data do pagamento. Registros cancelados ficam fora dos indicadores. Os dados são exemplos para validação.</div></div>`;
  };

  const renderProfile = () => {
    view.innerHTML = `<button class="back-link" data-action="back-profile"><span>←</span> Voltar</button>
      <div class="page-heading"><div><div class="eyebrow">Conta do espaço</div><h1>Meu perfil</h1><p class="page-subtitle">Atualize seus dados de identificação e contato.</p></div></div>
      <section class="panel info-panel profile-panel"><div class="profile-form-heading"><span class="client-avatar green">${escapeHTML(initials(state.profile.name))}</span><div><h2>Dados pessoais</h2><p>Essas informações identificam a profissional no espaço.</p></div></div>
        <form id="profile-form" novalidate><div class="form-grid">
          <div class="field full"><label for="profile-full-name">Nome para exibição <span class="required">*</span></label><input id="profile-full-name" name="name" required value="${escapeHTML(state.profile.name)}" autocomplete="name"></div>
          <div class="field"><label for="profile-phone">Telefone / WhatsApp <span class="optional">opcional</span></label><input id="profile-phone" name="phone" value="${escapeHTML(state.profile.phone)}" placeholder="(11) 99999-9999" autocomplete="tel"></div>
          <div class="field"><label for="profile-email">E-mail <span class="optional">opcional</span></label><input id="profile-email" name="email" type="email" value="${escapeHTML(state.profile.email)}" placeholder="nome@email.com" autocomplete="email"></div>
        </div>
        <div class="profile-form-actions"><button class="button button-secondary" type="button" data-action="back-profile">Cancelar</button><button class="button button-primary" type="button" data-action="save-profile">Salvar dados</button></div>
        <div class="error-note" id="profile-error"></div></form>
      </section>
      <div class="prototype-note"><span>✳</span><div>Protótipo: estes dados são de exemplo e ficam somente nesta página aberta; não há integração com conta ou banco de dados.</div></div>`;
    view.querySelector('#profile-form').addEventListener('submit', (event) => { event.preventDefault(); saveProfile(); });
  };
  const saveProfile = () => {
    const form = view.querySelector('#profile-form');
    const data = Object.fromEntries(new FormData(form).entries());
    if (!data.name.trim()) {
      const error = view.querySelector('#profile-error'); error.textContent = 'Informe o nome para exibição.'; error.style.display = 'block'; return;
    }
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      const error = view.querySelector('#profile-error'); error.textContent = 'Confira o formato do e-mail.'; error.style.display = 'block'; return;
    }
    state.profile = { name: data.name.trim(), phone: data.phone.trim(), email: data.email.trim() };
    render(); showToast('Dados do perfil atualizados');
  };
  const returnFromProfile = () => {
    state.page = state.profileOriginPage || 'clientes';
    state.selectedClientId = state.profileOriginClientId;
    state.detailTab = state.profileOriginTab || 'history';
    document.querySelectorAll('.nav-link').forEach((button) => button.classList.toggle('active', button.dataset.page === state.page));
    render();
  };

  const showToast = (message) => {
    toastRoot.innerHTML = `<div class="toast">${escapeHTML(message)}</div>`;
    window.setTimeout(() => { toastRoot.innerHTML = ''; }, 2900);
  };
  const showMonthReceipts = () => {
    const monthKey = state.summaryMonth || dateISO(today).slice(0, 7);
    const monthDate = new Date(`${monthKey}-15T12:00:00`);
    const monthTitle = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo' }).format(monthDate);
    const receipts = liveAttendances().filter((a) => a.paymentStatus === 'paid' && Number(a.amount) > 0 && a.paymentDate && a.paymentDate.slice(0, 7) === monthKey).sort((a, b) => b.paymentDate.localeCompare(a.paymentDate));
    const total = receipts.reduce((sum, a) => sum + Number(a.amount), 0);
    const list = receipts.length ? `<div class="receipt-list">${receipts.map((item) => {
      const client = clientById(item.clientId);
      const [year, month, day] = item.paymentDate.split('-').map(Number);
      return `<button class="receipt-item" data-action="open-receipt" data-id="${item.id}" aria-label="Abrir atendimento de ${escapeHTML(client?.name || 'cliente')}, recebido em ${dateLabel(item.paymentDate)}">
        <span class="date-block"><strong>${String(day).padStart(2, '0')}</strong><small>${monthNames[month - 1]}</small></span>
        <span class="receipt-copy"><strong>${escapeHTML(client?.name || 'Cliente')}</strong><small>${item.procedures.map(escapeHTML).join(' · ')}</small><small>Atendimento em ${dateLabel(item.date)} · ${escapeHTML(item.paymentMethod || 'Forma não informada')}</small></span>
        <span class="receipt-value">${brl(item.amount)}<small>ver ficha ›</small></span>
      </button>`;
    }).join('')}</div>` : `<div class="list-empty"><div class="empty-icon">R$</div><strong>Nenhum recebimento em ${escapeHTML(monthTitle)}</strong><p>Atendimentos gratuitos não aparecem aqui, pois não têm valor ou data de pagamento.</p></div>`;
    const body = `<div class="form-section-title">${receipts.length} ${receipts.length === 1 ? 'recebimento' : 'recebimentos'} · ordenados pela data do pagamento</div>${list}<div class="receipt-total"><span>Total recebido em ${escapeHTML(monthTitle)}</span><strong>${brl(total)}</strong></div><div class="prototype-note"><span>✳</span><div>Somente atendimentos pagos, com valor maior que zero e não cancelados. A data do atendimento pode pertencer a outro mês.</div></div>`;
    const footer = `<div class="footer-left"></div><div class="footer-right"><button class="button button-secondary" data-action="close-modal">Fechar</button></div>`;
    openDrawer(`Recebido em ${monthTitle}`, 'Cada item usa a data do pagamento; confira também a data do atendimento.', body, footer);
  };
  const openDrawer = (title, subtitle, body, footer, onReady) => {
    modalRoot.innerHTML = `<div class="modal-backdrop" data-action="close-backdrop"><section class="drawer" role="dialog" aria-modal="true" aria-label="${escapeHTML(title)}"><header class="drawer-header"><div><h2>${escapeHTML(title)}</h2><p>${escapeHTML(subtitle)}</p></div><button class="close-button" data-action="close-modal" aria-label="Fechar">×</button></header><div class="drawer-body">${body}<div class="error-note" id="form-error"></div></div><footer class="drawer-footer">${footer}</footer></section></div>`;
    onReady?.();
    const focus = modalRoot.querySelector('input:not([type=hidden]), textarea, select');
    if (focus) setTimeout(() => focus.focus(), 30);
  };
  const closeDrawer = () => { delete modalRoot.dataset.booking; modalRoot.innerHTML = ''; };
  const clientForm = (client) => {
    const editing = Boolean(client);
    const body = `<form id="client-form" novalidate><div class="form-section-title">Informações principais</div><div class="form-grid">
      <div class="field full"><label for="client-name">Nome completo <span class="required">*</span></label><input id="client-name" name="name" required value="${escapeHTML(client?.name || '')}" placeholder="Ex.: Marina Costa" autocomplete="name"></div>
      <div class="field"><label for="client-phone">Telefone / WhatsApp <span class="required">*</span></label><input id="client-phone" name="phone" required value="${escapeHTML(client?.phone || '')}" placeholder="(11) 99999-9999" autocomplete="tel"></div>
      <div class="field"><label for="client-birth">Data de nascimento <span class="optional">opcional</span></label><input id="client-birth" name="birth" type="date" value="${escapeHTML(client?.birth || '')}"></div>
      <div class="field full"><label for="client-email">E-mail <span class="optional">opcional</span></label><input id="client-email" name="email" type="email" value="${escapeHTML(client?.email || '')}" placeholder="nome@email.com" autocomplete="email"></div>
      <div class="field full"><label for="client-address">Endereço <span class="optional">opcional</span></label><textarea id="client-address" name="address" placeholder="Rua, número, bairro e cidade">${escapeHTML(client?.address || '')}</textarea></div>
      <div class="field full"><label for="client-notes">Observações gerais <span class="optional">opcional</span></label><textarea id="client-notes" name="notes" placeholder="Preferências, alergias ou outras informações úteis">${escapeHTML(client?.notes || '')}</textarea></div>
    </div></form>`;
    const footer = `<div class="footer-left">${editing ? `<button class="button button-danger" data-action="toggle-client" data-id="${client.id}">${client.active ? 'Desativar cliente' : 'Reativar cliente'}</button>` : ''}</div><div class="footer-right"><button class="button button-secondary" data-action="close-modal">Cancelar</button><button class="button button-primary" data-action="save-client" data-id="${client?.id || ''}">${editing ? 'Salvar alterações' : 'Cadastrar cliente'}</button></div>`;
    openDrawer(editing ? 'Editar cliente' : 'Nova cliente', 'Os campos com * são obrigatórios.', body, footer, () => {
      modalRoot.querySelector('#client-form').addEventListener('submit', (e) => { e.preventDefault(); saveClient(client?.id); });
    });
  };
  const saveClient = (id) => {
    const form = modalRoot.querySelector('#client-form');
    const data = Object.fromEntries(new FormData(form).entries());
    if (!data.name.trim() || !data.phone.trim()) return formError('Preencha o nome completo e o telefone / WhatsApp.');
    const phoneDigits = data.phone.replace(/\D/g, '');
    if (phoneDigits.length < 10) return formError('Confira o telefone. Informe DDD e número.');
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return formError('Confira o formato do e-mail.');
    if (id) Object.assign(clientById(id), data);
    else state.clients.push({ id: uid(), ...data, active: true, color: ['rose', 'green', 'lilac', 'gold'][state.clients.length % 4] });
    closeDrawer(); render(); showToast(id ? 'Dados da cliente atualizados' : 'Cliente cadastrada com sucesso');
  };
  const formError = (message) => { const error = modalRoot.querySelector('#form-error'); error.textContent = message; error.style.display = 'block'; error.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
  function saleRow(line = {}) {
    const options = inventory.map(p => `<option value="${p.id}" ${p.id === line.productId ? 'selected' : ''}>${escapeHTML(productLabel(p))} · ${p.stock} un.</option>`).join('');
    return `<div class="product-fields sale-row"><label class="field">Produto<select data-product><option value="">Selecione</option>${options}</select></label>
      <label class="field">Quantidade<input type="number" data-units min="1" step="1" value="${line.units ?? 1}"></label>
      <label class="field">Preço unitário (R$)<input type="number" data-price min="0.01" step="0.01" value="${line.cents ? (line.cents / 100).toFixed(2) : ''}"></label>
      <button type="button" class="button button-secondary" data-remove-line>Remover produto</button></div>`;
  }

  function readSaleLines(form) {
    return [...form.querySelectorAll('.sale-row')].map(row => {
      const productId = row.querySelector('[data-product]').value;
      const units = Number(row.querySelector('[data-units]').value);
      const price = row.querySelector('[data-price]');
      const cents = price.validity.valid ? Math.round(Number(price.value) * 100) : 0;
      return { productId, units, cents };
    });
  }

  function saleQuantities(lines) {
    const totals = new Map();
    for (const {productId, units} of lines) totals.set(productId, (totals.get(productId) || 0) + units);
    return totals;
  }

  function attendanceTotal(form) {
    const service = Math.round(Number(form.elements.amount.value) * 100);
    return (service + readSaleLines(form).reduce((sum, line) => sum + line.units * line.cents, 0)) / 100;
  }
  const attendanceForm = (attendance, clientId) => {
    const editing = Boolean(attendance);
    const currentClientId = clientId || attendance?.clientId || '';
    const currentClient = clientById(currentClientId);
    const chosenStatus = attendance?.amount === 0 ? 'paid' : (attendance?.paymentStatus || '');
    const clientsOptions = state.clients.map((c) => `<option value="${c.id}" ${c.id === currentClientId ? 'selected' : ''}>${escapeHTML(c.name)}${c.active ? '' : ' (inativa)'}</option>`).join('');
    const clientField = editing
      ? `<div class="field full"><label>Cliente</label><div class="locked-client"><span class="client-avatar ${currentClient?.color || 'green'}">${escapeHTML(initials(currentClient?.name || '?'))}</span>${escapeHTML(currentClient?.name || 'Cliente')}</div><p class="helper-text">A cliente vinculada não pode ser alterada nesta ficha.</p></div>`
      : `<div class="field full"><label for="attendance-client">Cliente <span class="required">*</span></label><select id="attendance-client" name="clientId" required><option value="">Selecione a cliente</option>${clientsOptions}</select></div>`;
    const procedures = attendance?.procedures || [];
    const procedureChips = procedures.map((p) => `<span class="chip" data-procedure="${escapeHTML(p)}">${escapeHTML(p)}<button type="button" aria-label="Remover ${escapeHTML(p)}" data-action="remove-chip">×</button></span>`).join('');
    const body = `<form id="attendance-form" novalidate><div class="form-section-title">Dados do atendimento</div><div class="form-grid">
      ${clientField}
      <div class="field"><label for="attendance-date">Data do atendimento <span class="required">*</span></label><input id="attendance-date" name="date" type="date" required value="${escapeHTML(attendance?.date || dateISO(today))}"></div>
      <div class="field"><label for="attendance-amount">Valor dos serviços</label><input id="attendance-amount" name="amount" type="number" min="0" step="0.01" value="${attendance ? Number(attendance.serviceAmount ?? attendance.amount).toFixed(2) : ''}" placeholder="0,00"><p class="helper-text">Use zero para cortesia. Em uma venda sem serviço, deixe em branco.</p></div>
      <div class="field full"><label for="procedure-entry">Procedimentos</label><div class="procedure-input-row"><input id="procedure-entry" type="text" placeholder="Digite um procedimento e adicione"><button class="add-small" type="button" data-action="add-procedure">Adicionar</button></div><div class="chips" id="procedure-chips">${procedureChips}</div><p class="helper-text">Em vendas sem serviço, deixe os procedimentos em branco.</p></div>
      <div class="field full"><label for="attendance-products">Produtos utilizados <span class="optional">opcional</span></label><textarea id="attendance-products" name="products" placeholder="Somente para o histórico, um produto por linha">${escapeHTML((attendance?.products || []).join('\n'))}</textarea></div>
      <div class="field full"><label for="attendance-notes">Observações adicionais <span class="optional">opcional</span></label><textarea id="attendance-notes" name="notes" placeholder="Detalhes para lembrar sobre este atendimento">${escapeHTML(attendance?.notes || '')}</textarea></div>
    </div><div class="form-divider"></div><div class="form-section-title">Produtos vendidos</div>
      <div id="sale-lines">${(attendance?.sold || []).map(saleRow).join('')}</div>
      <button type="button" class="button button-secondary" id="add-sale-line" ${inventory.length ? '' : 'disabled'}>Adicionar produto à venda</button>
      ${inventory.length ? '' : '<p class="helper-text">Cadastre um produto em Produtos e vendas para incluí-lo aqui.</p>'}
      <div class="form-divider"></div><div class="form-section-title">Pagamento</div><p>Total do atendimento: <strong id="visit-total"></strong></p><div id="payment-area"></div></form>`;
    const footer = `<div class="footer-left">${editing && !attendance.cancelled ? `<button class="button button-danger" data-action="cancel-attendance" data-id="${attendance.id}">Cancelar atendimento</button>` : ''}</div><div class="footer-right"><button class="button button-secondary" data-action="close-modal">Cancelar</button><button class="button button-primary" data-action="save-attendance" data-id="${attendance?.id || ''}">${editing ? 'Salvar alterações' : 'Registrar atendimento'}</button></div>`;
    openDrawer(editing ? 'Editar atendimento' : 'Novo atendimento', 'Campos com * são obrigatórios. Datas de atendimento e pagamento são independentes.', body, footer, () => {
      const form = modalRoot.querySelector('#attendance-form');
      form.dataset.editId = attendance?.id || '';
      form.addEventListener('submit', (e) => { e.preventDefault(); saveAttendance(attendance?.id); });
      const lines = form.querySelector('#sale-lines');
      const refreshTotal = () => {
        const total = attendanceTotal(form);
        form.querySelector('#visit-total').textContent = brl(total);
        const free = String(total === 0 && form.elements.amount.value !== '');
        if (form.dataset.free !== free) {
          form.dataset.free = free;
          syncPaymentArea();
        }
      };
      form.querySelector('#add-sale-line').onclick = () => lines.insertAdjacentHTML('beforeend', saleRow());
      lines.onclick = e => {
        if (e.target.closest('[data-remove-line]')) { e.target.closest('.sale-row').remove(); refreshTotal(); }
      };
      lines.onchange = e => {
        if (e.target.matches('[data-product]')) {
          const product = inventory.find(p => p.id === e.target.value);
          e.target.closest('.sale-row').querySelector('[data-price]').value = product ? (product.retail / 100).toFixed(2) : '';
        }
        refreshTotal();
      };
      form.addEventListener('input', refreshTotal);
      refreshTotal();
      modalRoot.querySelector('#procedure-entry').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addProcedure(); } });
      modalRoot.querySelector('#payment-area').addEventListener('change', (e) => { if (e.target.name === 'paymentStatus') syncPaymentArea(e.target.value); });
      syncPaymentArea(chosenStatus);
    });
  };
  const syncPaymentArea = (forceStatus) => {
    const area = modalRoot.querySelector('#payment-area');
    if (!area) return;
    const rawAmount = modalRoot.querySelector('#attendance-amount').value;
    const amount = attendanceTotal(modalRoot.querySelector('#attendance-form'));
    if (rawAmount !== '' && amount === 0) { area.innerHTML = '<div class="auto-paid"><span>✓</span> Valor zero: atendimento marcado automaticamente como pago, sem forma de pagamento.</div>'; return; }
    const selected = forceStatus || modalRoot.querySelector('[name="paymentStatus"]:checked')?.value || '';
    const current = modalRoot.querySelector('#attendance-form')?.dataset.paymentStatus;
    const status = selected || current || '';
    const attendanceId = modalRoot.querySelector('#attendance-form')?.dataset.editId;
    const old = attendanceId ? state.attendances.find((a) => a.id === attendanceId) : null;
    const method = old?.paymentMethod || '';
    const paymentDate = old?.paymentDate || dateISO(today);
    area.innerHTML = `<div class="field"><label>Situação do pagamento <span class="required">*</span></label><div class="payment-choice"><label class="payment-option"><input type="radio" name="paymentStatus" value="pending" ${status === 'pending' ? 'checked' : ''}><span>Pendente</span></label><label class="payment-option"><input type="radio" name="paymentStatus" value="paid" ${status === 'paid' ? 'checked' : ''}><span>Pago</span></label></div></div>${status === 'paid' ? `<div class="payment-extra"><div class="field"><label for="payment-method">Forma de pagamento <span class="required">*</span></label><select id="payment-method"><option value="">Selecione</option>${['Pix', 'Dinheiro', 'Cartão de débito', 'Cartão de crédito', 'Transferência'].map((m) => `<option ${method === m ? 'selected' : ''}>${m}</option>`).join('')}</select></div><div class="field"><label for="payment-date">Data do pagamento <span class="required">*</span></label><input id="payment-date" type="date" value="${escapeHTML(paymentDate)}"></div></div><p class="helper-text">A data do pagamento pode ser anterior ou posterior à data do atendimento.</p>` : status === 'pending' ? '<p class="helper-text">Sem pagamento parcial. A forma e a data serão preenchidas quando o pagamento for registrado.</p>' : ''}`;
    const form = modalRoot.querySelector('#attendance-form');
    if (form) form.dataset.paymentStatus = status;
  };
  const addProcedure = () => {
    const input = modalRoot.querySelector('#procedure-entry'); const value = input.value.trim();
    if (!value) return;
    const duplicate = [...modalRoot.querySelectorAll('[data-procedure]')].some((chip) => normalize(chip.dataset.procedure) === normalize(value));
    if (duplicate) { input.value = ''; return showToast('Esse procedimento já está na lista'); }
    const chip = document.createElement('span'); chip.className = 'chip'; chip.dataset.procedure = value; chip.innerHTML = `${escapeHTML(value)}<button type="button" aria-label="Remover ${escapeHTML(value)}" data-action="remove-chip">×</button>`;
    modalRoot.querySelector('#procedure-chips').appendChild(chip); input.value = ''; input.focus();
  };
  const saveAttendance = (id) => {
    const form = modalRoot.querySelector('#attendance-form'); const formData = Object.fromEntries(new FormData(form).entries());
    const procedures = [...modalRoot.querySelectorAll('[data-procedure]')].map((chip) => chip.dataset.procedure.trim()).filter(Boolean);
    const serviceAmount = Number(formData.amount);
    const sold = readSaleLines(form);
    const amount = attendanceTotal(form);
    if (!id && !formData.clientId) return formError('Selecione uma cliente.');
    if (!formData.date) return formError('Informe a data do atendimento.');
    if ((!sold.length && formData.amount === '') || !form.elements.amount.validity.valid || serviceAmount < 0 || !Number.isSafeInteger(Math.round(amount * 100))) return formError('Informe um valor igual ou maior que zero.');
    if (!procedures.length && (!sold.length || serviceAmount > 0)) return formError('Adicione um procedimento para registrar o serviço.');
    const old = id ? state.attendances.find((a) => a.id === id) : null;
    const before = saleQuantities(old?.sold || []);
    const after = saleQuantities(sold);
    for (const line of sold) {
      const product = inventory.find(p => p.id === line.productId);
      if (!product || !Number.isSafeInteger(line.units) || line.units < 1 || !Number.isSafeInteger(line.cents) || line.cents < 1)
        return formError('Confira produto, quantidade e preço de cada item vendido.');
      if (after.get(product.id) > product.stock + (before.get(product.id) || 0))
        return formError('Estoque insuficiente para ' + productLabel(product) + '.');
      line.name = productLabel(product);
    }
    const paymentStatus = amount === 0 ? 'paid' : form.dataset.paymentStatus;
    if (!paymentStatus) return formError('Escolha se o pagamento está pago ou pendente.');
    const paymentMethod = amount === 0 || paymentStatus === 'pending' ? '' : modalRoot.querySelector('#payment-method')?.value;
    const paymentDate = amount === 0 || paymentStatus === 'pending' ? '' : modalRoot.querySelector('#payment-date')?.value;
    if (paymentStatus === 'paid' && amount > 0 && !paymentMethod) return formError('Selecione uma forma de pagamento.');
    if (paymentStatus === 'paid' && amount > 0 && !paymentDate) return formError('Informe a data do pagamento.');
    if (old?.paymentStatus === 'paid' && old.amount !== amount && !window.confirm(`O valor já está marcado como pago (${brl(old.amount)}). Confirmar a correção para ${brl(amount)}?`)) return;
    const clientId = id ? old.clientId : formData.clientId;
    if (!procedures.length && sold.length) procedures.push('Venda de produtos');
    const record = { id: old?.id || uid(), clientId, date: formData.date, amount, serviceAmount, sold, procedures, products: modalRoot.querySelector('#attendance-products').value.split(/\n|,/).map((v) => v.trim()).filter(Boolean), notes: modalRoot.querySelector('#attendance-notes').value.trim(), paymentStatus, paymentMethod: paymentMethod || '', paymentDate: paymentDate || '', cancelled: false };
    for (const product of inventory) {
      const delta = (before.get(product.id) || 0) - (after.get(product.id) || 0);
      if (delta) updateStock(product, product.stock + delta, (old ? 'Correção de venda · ' : 'Venda · ') + clientById(clientId).name);
    }
    const booking = bookings.find(b => b.id === modalRoot.dataset.booking); if (booking) { booking.visit = record.id; booking.status = "Atendida"; } if (old) Object.assign(old, record); else state.attendances.push(record);
    closeDrawer(); state.page = 'clientes'; state.selectedClientId = clientId; state.detailTab = 'history'; render(); showToast(id ? 'Atendimento atualizado' : 'Atendimento registrado');
  };
  const toggleClient = (id) => {
    const client = clientById(id); if (!client) return;
    const action = client.active ? 'desativar' : 'reativar';
    if (!window.confirm(`Deseja ${action} ${client.name}? ${client.active ? 'O histórico será preservado.' : 'A cliente voltará a aparecer entre as ativas.'}`)) return;
    client.active = !client.active; closeDrawer(); render(); showToast(client.active ? 'Cliente reativada' : 'Cliente desativada; histórico preservado');
  };
  const cancelAttendance = (id) => {
    const item = state.attendances.find((a) => a.id === id); if (!item || item.cancelled) return;
    if (!window.confirm('Cancelar este atendimento? O registro permanecerá no histórico e os produtos vendidos voltarão ao estoque.')) return;
    for (const [productId, units] of saleQuantities(item.sold || [])) {
      const product = inventory.find(p => p.id === productId);
      updateStock(product, product.stock + units, 'Cancelamento de venda · ' + clientById(item.clientId).name);
    }
    item.cancelled = true; closeDrawer(); render(); showToast('Atendimento cancelado e preservado no histórico');
  };

  document.addEventListener('click', (event) => {
    const profileMenu = document.querySelector('.profile-menu');
    if (profileMenu && !event.target.closest('.profile-mini')) {
      profileMenu.hidden = true;
      document.querySelector('[data-action="profile-menu"]')?.setAttribute('aria-expanded', 'false');
    }
    const nav = event.target.closest('.nav-link');
    if (nav) { setPage(nav.dataset.page); return; }
    const action = event.target.closest('[data-action]');
    if (action) {
      const id = action.dataset.id;
      switch (action.dataset.action) {
        case 'profile-menu': {
          const menu = document.querySelector('.profile-menu');
          menu.hidden = !menu.hidden;
          action.setAttribute('aria-expanded', String(!menu.hidden));
          break;
        }
        case 'edit-profile': {
          state.profileOriginPage = state.page;
          state.profileOriginClientId = state.selectedClientId;
          state.profileOriginTab = state.detailTab;
          document.querySelector('.profile-menu').hidden = true;
          document.querySelector('[data-action="profile-menu"]').setAttribute('aria-expanded', 'false');
          state.page = 'perfil'; state.selectedClientId = null;
          document.querySelectorAll('.nav-link').forEach((button) => button.classList.remove('active'));
          render();
          break;
        }
        case 'back-profile': returnFromProfile(); break;
        case 'save-profile': saveProfile(); break;
        case 'new-client': clientForm(); break;
        case 'open-client': state.selectedClientId = id; state.detailTab = 'history'; state.expanded.clear(); render(); break;
        case 'back-clients': state.selectedClientId = null; state.page = 'clientes'; render(); break;
        case 'edit-client': clientForm(clientById(id)); break;
        case 'toggle-client': toggleClient(action.dataset.id); break;
        case 'new-attendance': attendanceForm(null, action.dataset.client || null); break;
        case 'edit-attendance': attendanceForm(state.attendances.find((a) => a.id === id)); break;
        case 'cancel-attendance': cancelAttendance(id); break;
        case 'close-modal': closeDrawer(); break;
        case 'add-procedure': addProcedure(); break;
        case 'remove-chip': action.closest('.chip')?.remove(); break;
        case 'save-client': saveClient(action.dataset.id); break;
        case 'save-attendance': saveAttendance(action.dataset.id); break;
        case 'go-agenda': setPage('agenda'); break;
        case 'go-attendances': setPage('atendimentos'); break;
        case 'show-month-receipts': showMonthReceipts(); break;
        case 'open-receipt': {
          const receipt = state.attendances.find((item) => item.id === id && !item.cancelled);
          if (receipt) {
            closeDrawer(); state.page = 'clientes'; state.selectedClientId = receipt.clientId; state.detailTab = 'history'; state.expanded = new Set([receipt.id]); render();
          }
          break;
        }
        case 'expand-attendance': {
          const cardId = action.dataset.id;
          if (state.expanded.has(cardId)) state.expanded.delete(cardId); else state.expanded.add(cardId);
          render();
          break;
        }
      }
      if (action.dataset.action === 'close-backdrop' && event.target === action) closeDrawer();
      return;
    }
    const filter = event.target.closest('[data-filter]');
    if (filter) { state.filter = filter.dataset.filter; renderClients(); return; }
    const tab = event.target.closest('[data-tab]');
    if (tab) { state.detailTab = tab.dataset.tab; renderClientDetail(); return; }
  });
  document.addEventListener('input', (event) => {
    if (event.target.id === 'client-search') {
      state.query = event.target.value; const start = event.target.selectionStart; renderClients(); const input = document.getElementById('client-search'); input.focus(); input.setSelectionRange(start, start); document.getElementById('search-clear').style.display = state.query ? '' : 'none';
    }
  });
  document.addEventListener('change', (event) => {
    if (event.target.id === 'history-filter') { state.cancelledHistoryClient = event.target.value === 'cancelled' ? state.selectedClientId : null; renderClientDetail(); }
    if (event.target.id === 'attendance-filter') { state.attendanceFilter = event.target.value; renderAttendances(); }
    if (event.target.id === 'summary-month') { state.summaryMonth = event.target.value || dateISO(today).slice(0, 7); renderSummary(); }
  });
  document.addEventListener('keydown', (event) => {
    const summary = event.target.closest('[data-action="expand-attendance"]');
    if (summary && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); summary.click(); }
    if (event.key === 'Escape' && modalRoot.innerHTML) closeDrawer();
    if (event.key === 'Escape') {
      const menu = document.querySelector('.profile-menu');
      if (menu && !menu.hidden) { menu.hidden = true; document.querySelector('[data-action="profile-menu"]')?.setAttribute('aria-expanded', 'false'); }
    }
  });
  document.addEventListener('click', (event) => {
    if (event.target.id === 'search-clear') { state.query = ''; renderClients(); document.getElementById('client-search').focus(); }
    if (event.target.classList.contains('modal-backdrop') && event.target === event.target.closest('.modal-backdrop')) closeDrawer();
  });
  const bookings = [];
  let day = dateISO(today), calendarMode = 'day', cancelledVisible = false;
  const E = escapeHTML;
  const minute = t => Number(t.slice(0,2))*60 + Number(t.slice(3));
  const offsetDay = (d,n) => { const v=new Date(d+'T12:00'); v.setDate(v.getDate()+n); return dateISO(v); };
  const startAt = b => Date.parse(b.date+'T'+b.time)/60000;
  const overlaps = (a,b) => startAt(a)<startAt(b)+Math.max(1,+b.duration) && startAt(b)<startAt(a)+Math.max(1,+a.duration);
  const btn = (label,action,id='') => `<button type="button" class="button" data-cal="${action}" data-key="${E(id)}">${label}</button>`;
  const activeBooking = b => ['Agendada','Bloqueio'].includes(b.status);
  function row(b) {
    const name=b.client ? clientById(b.client)?.name : 'Bloqueio';
    return `<article class="cal-event"><strong>${b.time} · ${E(name)} · ${E(b.service)}</strong><small>${b.status}${b.duration?' · '+b.duration+' min':''}</small>${b.notes?'<p>'+E(b.notes)+'</p>':''}<div>${activeBooking(b)?btn('Remarcar','edit',b.id)+btn('Cancelar','cancel',b.id):''}${b.status==='Agendada'?btn('Não compareceu','absent',b.id)+btn('Registrar atendimento','visit',b.id):''}${b.visit?btn('Ver atendimento','visit',b.id):''}</div></article>`;
  }
  function drawUpcoming() {
    const items=bookings.filter(b=>b.client===state.selectedClientId && b.status==='Agendada' && startAt(b)>=Date.now()/60000).sort((a,b)=>startAt(a)-startAt(b));
    view.insertAdjacentHTML('beforeend','<section class="panel cal-panel"><h2>Próximos agendamentos</h2>'+ (items.map(b=>'<p>'+b.date.split('-').reverse().join('/')+'</p>'+row(b)).join('') || 'Nenhum agendamento futuro.')+'</section>');
  }
  function monthCalendar() {
    const first = new Date(day.slice(0,7)+'-01T12:00');
    const start = offsetDay(dateISO(first), -((first.getDay()+6)%7));
    const daysInMonth = new Date(first.getFullYear(), first.getMonth()+1, 0).getDate();
    const count = 7*Math.ceil((((first.getDay()+6)%7)+daysInMonth)/7);
    const weekdays = ['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'];
    const visible = bookings.filter(b => cancelledVisible || b.status !== 'Cancelada').sort((a,b)=>startAt(a)-startAt(b));
    const cells = Array.from({length:count}, (_,i)=>{
      const date = offsetDay(start,i);
      const entries = visible.filter(b=>b.date===date || (!b.client && overlaps(b,{date,time:'00:00',duration:1440})));
      const events = entries.map(b=>{
        const name = b.client ? clientById(b.client)?.name : 'Bloqueio';
        const label = E([b.time,name,b.service,b.status].join(' · '));
        return `<button class="month-event" data-status="${E(b.status)}" data-cal="details" data-key="${E(b.id)}" title="${label}" aria-label="${label}"><b>${b.time}</b> ${E(name)} · ${E(b.service)}</button>`;
      }).join('');
      return `<section class="month-cell" data-muted="${date.slice(0,7)!==day.slice(0,7)}"><button class="month-day" aria-label="Abrir dia ${date.split('-').reverse().join('/')}" data-today="${date===dateISO(today)}" data-cal="open-day" data-key="${date}">${Number(date.slice(-2))}</button>${events}</section>`;
    });
    return '<div class="month-scroll"><div class="month-grid">'+weekdays.map(w=>'<strong class="weekday">'+w+'</strong>').join('')+cells.join('')+'</div></div>';
  }
  function drawAgenda() {
    const weekly = calendarMode === 'week';
    const first=weekly?offsetDay(day,-((new Date(day+'T12:00').getDay()+6)%7)):day;
    const columns=Array.from({length:weekly?7:1},(_,i)=>offsetDay(first,i));
    const period = new Date(day+'T12:00').toLocaleDateString('pt-BR',{month:'long',year:'numeric'});
    const modes = Object.entries({day:'Dia',week:'Semana',month:'Mês'}).map(([key,label])=>`<button data-cal="mode" data-key="${key}" aria-pressed="${calendarMode===key}">${label}</button>`).join('');
    view.innerHTML=`<header class="agenda-head"><h1>Agenda</h1><div>${btn('Bloquear período','block')}${btn('+ Novo agendamento','new')}</div></header><div class="cal-tools"><h2>${E(period)}</h2><div class="mode-switch" aria-label="Visualização">${modes}</div>${btn('Anterior','prev')}${btn('Hoje','today')}${btn('Próximo','next')}<input type="date" aria-label="Dia da agenda" id="cal-date" value="${day}"><label><input type="checkbox" id="cal-cancel" ${cancelledVisible?'checked':''}> Mostrar cancelados</label></div>` + (calendarMode==='month' ? monthCalendar() : `<div class="cal-scroll"><div class="cal-grid" style="--days:${columns.length}">${columns.map(d=>`<section><h3>${new Date(d+'T12:00').toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'2-digit'})}</h3>${Array.from({length:48},(_,i)=>{
      const time=String(Math.floor(i/2)).padStart(2,'0')+':'+(i%2?'30':'00');
      const slot={date:d,time,duration:30};
      const entries=bookings.filter(b=>overlaps(slot,b) && (cancelledVisible || b.status!=='Cancelada')).sort((a,b)=>startAt(a)-startAt(b));
      return '<div class="cal-slot">'+btn(time,'slot',d+'T'+time)+entries.map(b=>startAt(b)>=startAt(slot)?row(b):activeBooking(b)?'<small>'+E(b.service)+' · em andamento</small>':'').join('')+'</div>';
    }).join('')}</section>`).join('')}</div></div>`);
    if(calendarMode==='day'){
      const scroll=view.querySelector('.cal-scroll');
      const seven=scroll.querySelectorAll('.cal-slot')[14];
      scroll.scrollTop=seven.getBoundingClientRect().top-scroll.getBoundingClientRect().top-scroll.querySelector('h3').offsetHeight;
    }
    view.querySelector('#cal-date').onchange=e=>{if(e.target.value){day=e.target.value;drawAgenda();}};
    view.querySelector('#cal-cancel').onchange=e=>{cancelledVisible=e.target.checked;drawAgenda();};
  }
  function bookingForm(b, block=false) {
    const field=(label,name,type,attrs='')=>`<label class="field">${label}<input name="${name}" type="${type}" value="${E(String(b[name]??''))}" ${attrs}></label>`;
    const options=state.clients.filter(c=>c.active || c.id===b.client).map(c=>`<option value="${c.id}" ${c.id===b.client?'selected':''}>${E(c.name)} · ${E(c.phone)}</option>`).join('');
    const blockOptions = '<label class="field">Tipo de bloqueio<select name="blockType"><option value="hours">Por horário</option><option value="day">Dia inteiro</option><option value="range">Vários dias inteiros</option></select></label>'+field('Último dia (inclusive)','endDate','date');
    const customer=block?blockOptions:`<label class="field">Cliente<select required name="client"><option value="">Selecione</option>${options}<option value="new">Cadastrar nova cliente</option></select></label><fieldset hidden id="quick-client">${field('Nome completo','name','text')}${field('Telefone','phone','tel')}</fieldset>`;
    openDrawer(block?'Bloquear período':b.id?'Remarcar':'Novo agendamento','',`<form id="cal-form" class="form-grid">${customer}${field('Data','date','date','required')}${field('Início','time','time','required')}${field(block?'Motivo':'Serviço','service','text','required')}${field('Duração (min)','duration','number','min="1" '+(block?'required':''))}${block?'':field('Valor combinado (R$)','amount','number','min="0" step=".01"')}${field('Observações','notes','text')}</form>`,'<button class="button button-primary" form="cal-form">Salvar</button>');
    const form=document.querySelector('#cal-form');
    if(block){
      const fields=form.elements;
      fields.blockType.value=b.blockType || 'hours';
      function updateBlockFields(){
        const hours=fields.blockType.value==='hours';
        for(const field of [fields.time,fields.duration,fields.endDate]){
          field.disabled=field===fields.endDate ? fields.blockType.value!=='range' : !hours;
          field.closest('label').style.display=field.disabled?'none':'';
          field.required=!field.disabled;
        }
        fields.endDate.min=fields.date.value;
      }
      fields.blockType.onchange=fields.date.onchange=updateBlockFields;
      updateBlockFields();
    }
    if(!block) form.elements.client.onchange=e=>{const quick=e.target.value==='new';form.querySelector('fieldset').hidden=!quick;for(const k of ['name','phone'])form.elements[k].required=quick;};
    form.onsubmit=e=>{
      e.preventDefault();
      const data=Object.fromEntries(new FormData(form));
      if(block && data.blockType!=='hours'){
        data.time='00:00';
        const last=data.blockType==='range'?data.endDate:data.date;
        data.duration=(Date.parse(offsetDay(last,1)+'T00:00')-Date.parse(data.date+'T00:00'))/60000;
      }
      data.service=data.service.trim();
      if(!data.service) return showToast('Informe o serviço ou motivo.');
      if(data.client==='new' && (!data.name.trim() || data.phone.replace(/\D/g,'').length<10)) return showToast('Informe nome e telefone com DDD.');
      if(bookings.some(x=>x.id!==b.id && activeBooking(x) && overlaps(x,data)) && !confirm('Há outro agendamento ou bloqueio nesse horário. Salvar mesmo assim?')) return;
      if(data.client==='new'){data.client=uid();state.clients.push({id:data.client,name:data.name.trim(),phone:data.phone.trim(),email:'',address:'',birth:'',notes:'',active:true,color:'rose'});}
      Object.assign(b,data);
      if(!b.id){b.id=uid();b.status=block?'Bloqueio':'Agendada';bookings.push(b);}
      day=b.date;closeDrawer();render();
    };
  }
  document.addEventListener('click',e=>{
    const el=e.target.closest('[data-cal]');if(!el)return;
    const action=el.dataset.cal,key=el.dataset.key,b=bookings.find(x=>x.id===key);
    if(action==='edit') return bookingForm(b,b.status==='Bloqueio');
    if(['new','slot','block'].includes(action))return bookingForm({date:key.slice(0,10)||day,time:key.slice(11)},action==='block');
    if(action==='visit'){
      if(b.visit)return attendanceForm(state.attendances.find(x=>x.id===b.visit));
      attendanceForm(null,b.client);modalRoot.dataset.booking=b.id; document.querySelectorAll('#attendance-client option').forEach(option => { option.disabled = option.value !== b.client; });
      for(const [id,value] of [['attendance-date',b.date],['attendance-amount',b.amount],['procedure-entry',b.service]]){const input=document.getElementById(id);input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}));}
      addProcedure();return;
    }
        if(action==='mode') calendarMode=key;
    if(action==='today') day=dateISO(today);
    if(action==='open-day'){day=key;calendarMode='day';}
    if(action==='details'){
      openDrawer(b.client ? clientById(b.client).name : 'Bloqueio',b.date.split('-').reverse().join('/'),row(b),btn('Abrir dia','open-day',b.date));
      return;
    }
    if(action==='open-day' || action==='absent' || action==='cancel') closeDrawer();
        if(action==='prev'||action==='next'){
      const step=action==='prev'?-1:1;
      if(calendarMode==='month'){
        const target=new Date(day.slice(0,7)+'-01T12:00');
        target.setMonth(target.getMonth()+step);
        day=dateISO(target);
      } else day=offsetDay(day,step*(calendarMode==='week'?7:1));
    }
    if(action==='cancel'||action==='absent'){if(!confirm(action==='cancel'?'Cancelar esta reserva?':'Registrar falta?'))return;b.status=action==='cancel'?'Cancelada':'Não compareceu';}
    render();
  });
  const currentDate = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Sao_Paulo' }).format(new Date());
  document.getElementById('today-label').textContent = currentDate;
  render();
})();
