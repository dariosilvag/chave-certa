/* Chave Certa · app do corretor (demonstração).
   Telas: Hoje, Leads (funil), Imóveis, Agenda, Documentos, Comissões e Ajustes.
   Tudo em uma página; os dados vêm de dados.js (localStorage). */
(function () {
  'use strict';
  const Dd = window.Dados; Dd.carregar();
  const db = () => Dd.db;
  const S = { tab: 'hoje', det: null, leadsModo: 'funil', busca: '', filtroIm: 'todos', perdidos: false, galeria: 0 };
  try { const t = sessionStorage.getItem('cc.tab'); if (t) S.tab = t; } catch (e) { /* ok */ }

  /* ---------------- utilitários ---------------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const money = (v, curto) => {
    v = Number(v) || 0;
    if (curto && v >= 1e6) return 'R$ ' + (v / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' mi';
    if (curto && v >= 1e4) return 'R$ ' + Math.round(v / 1e3).toLocaleString('pt-BR') + ' mil';
    return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: v % 1 ? 2 : 0 });
  };
  const hoje = Dd.hoje;
  const br = (iso) => (iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) : '');
  const DSEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const MES3 = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  function rel(iso) {
    if (!iso) return '';
    const d = Dd.difDias(hoje(), iso);
    if (d === 0) return 'hoje'; if (d === 1) return 'amanhã'; if (d === -1) return 'ontem';
    if (d < 0) return 'há ' + (-d) + ' dias'; if (d < 7) return 'em ' + d + ' dias';
    return br(iso);
  }
  const primeiro = (n) => String(n || '').split(' ')[0];
  const digitos = (t) => String(t || '').replace(/\D/g, '');
  const wa = (tel, txt) => 'https://wa.me/' + (digitos(tel).length <= 11 ? '55' : '') + digitos(tel) + '?text=' + encodeURIComponent(txt);
  const lead = (id) => db().leads.find((x) => x.id === id);
  const imovel = (id) => db().imoveis.find((x) => x.id === id);
  const etapa = (k) => Dd.ETAPAS.find((e) => e.k === k) || Dd.ETAPAS[0];
  const ativos = () => db().leads.filter((l) => !l.perdido && l.etapa !== 'fechado');
  const TIPO = { apartamento: 'Apartamento', casa: 'Casa', studio: 'Studio', terreno: 'Terreno', comercial: 'Comercial' };
  const TIPO_C = { apartamento: 'Apto', casa: 'Casa', studio: 'Studio', terreno: 'Terreno', comercial: 'Sala' };
  const preco = (im) => money(im.preco, true) + (im.finalidade === 'aluguel' ? '/mês' : '');
  function buscaTxt(b) {
    if (!b) return '';
    const t = (b.tipos || []).map((x) => TIPO_C[x] || x).join('/') || 'Imóvel';
    return t + (b.finalidade === 'aluguel' ? ' p/ alugar' : '') + (b.precoMax ? ' · até ' + money(b.precoMax, true) : '') + (b.bairros && b.bairros.length ? ' · ' + b.bairros.slice(0, 2).join(', ') + (b.bairros.length > 2 ? '…' : '') : '');
  }
  function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2600); }
  function salvar(msg) { Dd.salvar(); if (msg) toast(msg); }

  /* ---------------- ícones ---------------- */
  const P = {
    hoje: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    leads: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-3.4 3-5 6-5s5.4 1.6 6 5"/><circle cx="17.5" cy="9" r="2.4"/><path d="M16 14.6c2.6.1 4.3 1.6 4.8 4.4"/>',
    imoveis: '<path d="M4 21V8l8-5 8 5v13"/><path d="M9 21v-5h6v5"/><path d="M9 10h1M14 10h1"/>',
    agenda: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    docs: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    comissoes: '<circle cx="12" cy="12" r="8.5"/><path d="M14.8 9.2c-.5-1-1.6-1.5-2.8-1.5-1.6 0-2.8.8-2.8 2.1 0 3 5.8 1.4 5.8 4.4 0 1.3-1.3 2.2-3 2.2-1.4 0-2.6-.6-3-1.7M12 6v1.7M12 16.4V18"/>',
    ajustes: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    wa: '<path d="M4 20l1.3-3.8A8 8 0 1 1 8 19z"/><path d="M9.2 8.6c.2-.5.5-.6.8-.6h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.6l-.5.6c.4.9 1.2 1.8 2.2 2.3l.6-.6c.2-.2.4-.2.6-.1l1.6.7c.3.1.4.3.4.6 0 1-.8 1.8-1.9 1.8-3 0-5.6-2.6-5.6-5.6 0-.3.1-.5.2-.7z"/>',
    tel: '<path d="M5 4h3.5l1.7 4.3-2.2 1.4a11 11 0 0 0 6.3 6.3l1.4-2.2L20 15.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    mais: '<path d="M12 5v14M5 12h14"/>', voltar: '<path d="M15 5l-7 7 7 7"/>', prox: '<path d="M9 5l7 7-7 7"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    busca: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>', pdf: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M8.5 15.5h1.2a1.3 1.3 0 0 0 0-2.6H8.5v4M13 12.9v4h1a2 2 0 0 0 0-4zM17.5 12.9H16v4M16 14.9h1.3"/>',
    relogio: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', fogo: '<path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.4 2.6-5.3 3.6-8.3.8 1.8 2 2.6 2.9 3.1-.1-2.3.6-4.6 2.3-6.6.6 3 4.2 5.5 4.2 10 0 4.6-2.7 8-6.5 8z"/>',
    compart: '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1"/>',
    chave: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l2.5 2.5M14 9l2 2"/>', alvo: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
    nota: '<path d="M5 19h4l10-10-4-4L5 15z"/><path d="M13.5 6.5l4 4"/>', lixo: '<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/>'
  };
  const ic = (n, cls) => '<svg class="i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (P[n] || '') + '</svg>';

  /* ---------------- cabeçalho e navegação ---------------- */
  const TABS = [['hoje', 'Hoje'], ['leads', 'Leads'], ['imoveis', 'Imóveis'], ['agenda', 'Agenda'], ['docs', 'Documentos'], ['comissoes', 'Comissões']];
  function cabecalho() {
    const p = db().perfil, h = hoje(), dt = new Date(h + 'T12:00:00');
    return '<header class="hdr"><div class="in"><div class="marca">' + window.CC_LOGO + '<div><div class="nm">Chave Certa</div><div class="sb">' + esc(p.nome) + ' · CRECI ' + esc(p.creci) + '</div></div></div>' +
      '<div class="hd-dir"><span class="dt">' + DSEM[dt.getDay()] + ', ' + br(h) + '</span><button class="hbtn" data-act="tab" data-t="ajustes" aria-label="Ajustes">' + ic('ajustes') + '</button></div></div></header>';
  }
  function nav() {
    const n = { hoje: retornosHoje().length, leads: db().leads.filter((l) => l.etapa === 'novo' && !l.perdido).length };
    return '<nav class="nav" aria-label="Seções">' + TABS.map((t) => '<button data-act="tab" data-t="' + t[0] + '"' + (S.tab === t[0] ? ' aria-current="page"' : '') + '>' + ic(t[0]) + '<span>' + t[1] + '</span>' + (n[t[0]] ? '<b class="bdg">' + n[t[0]] + '</b>' : '') + '</button>').join('') + '</nav>';
  }

  /* ---------------- HOJE ---------------- */
  function retornosHoje() { return ativos().filter((l) => l.retorno && l.retorno <= hoje()).sort((a, b) => (a.retorno < b.retorno ? -1 : 1)); }
  function aReceber(dias) {
    const lim = Dd.dia(dias || 30); let v = 0;
    db().negocios.forEach((n) => Dd.comissao(n).parcelas.forEach((p) => { if (!p.recebido && p.data <= lim) v += p.minha; }));
    return v;
  }
  function viewHoje() {
    const p = db().perfil, hr = new Date().getHours(), ret = retornosHoje(), vis = db().visitas.filter((v) => v.data === hoje()).sort((a, b) => (a.hora < b.hora ? -1 : 1));
    const neg = ativos().filter((l) => l.etapa === 'proposta' || l.etapa === 'documentacao');
    const valorNeg = neg.reduce((s, l) => s + ((l.proposta && l.proposta.valor) || 0), 0);
    const semPasso = ativos().filter((l) => !(l.retorno && l.retorno <= hoje()) && (!l.retorno || Dd.difDias(l.ultimo, hoje()) > 7));
    const excl = db().imoveis.filter((i) => i.exclusivo && i.status !== 'vendido' && Dd.difDias(hoje(), i.exclusivo) <= 15 && Dd.difDias(hoje(), i.exclusivo) >= 0);
    let h = '<div class="tit"><div class="kicker">' + (hr < 12 ? 'Bom dia' : hr < 18 ? 'Boa tarde' : 'Boa noite') + ', ' + esc(primeiro(p.nome)) + '</div><h1>Seu dia</h1></div>';
    h += '<div class="kpis">' +
      kpi('Retornos', ret.length, ret.filter((l) => l.retorno < hoje()).length ? ret.filter((l) => l.retorno < hoje()).length + ' atrasados' : 'tudo em dia', ret.length ? 'warn' : 'ok', 'leads') +
      kpi('Visitas hoje', vis.length, vis.length ? 'a próxima às ' + vis[0].hora : 'agenda livre', '', 'agenda') +
      kpi('Em negociação', neg.length, money(valorNeg, true) + ' em propostas', '', 'leads') +
      kpi('Sua comissão', money(aReceber(30), true), 'a receber em 30 dias', 'ok', 'comissoes') + '</div>';

    h += '<section class="card"><div class="ch"><h2>' + ic('fogo') + 'Retornos para fazer</h2><span class="note">' + ret.length + '</span></div>';
    h += ret.length ? ret.map((l) => linhaRetorno(l)).join('') : '<p class="vazio">Nenhum retorno pendente. Bom momento para prospectar.</p>';
    h += '</section>';

    h += '<section class="card"><div class="ch"><h2>' + ic('agenda') + 'Visitas de hoje</h2><button class="lk" data-act="nova-visita">' + ic('mais') + 'Agendar</button></div>';
    h += vis.length ? vis.map((v) => linhaVisita(v)).join('') : '<p class="vazio">Nenhuma visita hoje.</p>';
    h += '</section>';

    if (excl.length) h += '<section class="card"><div class="ch"><h2>' + ic('chave') + 'Exclusividades vencendo</h2></div>' + excl.map((i) => '<button class="row" data-act="abrir-imovel" data-id="' + i.id + '"><div class="thumb">' + Casa.svg(i, 0) + '</div><div class="rb"><b>' + esc(i.titulo) + '</b><small>' + esc(i.bairro) + ' · ' + esc(i.proprietario.nome) + '</small></div><span class="tag ' + (Dd.difDias(hoje(), i.exclusivo) <= 7 ? 'bad' : 'warn') + '">vence ' + rel(i.exclusivo) + '</span></button>').join('') + '<p class="note pad">Renove a autorização antes de vencer, ou o proprietário pode vender com outro corretor sem te pagar.</p></section>';
    if (semPasso.length) h += '<section class="card"><div class="ch"><h2>' + ic('relogio') + 'Esfriando (sem contato há 7+ dias)</h2></div>' + semPasso.map((l) => linhaLead(l)).join('') + '</section>';
    return h;
  }
  function kpi(r, v, d, tom, ir) { return '<button class="kpi' + (tom ? ' ' + tom : '') + '" data-act="tab" data-t="' + ir + '"><span>' + r + '</span><b>' + v + '</b><small>' + d + '</small></button>'; }
  function badgeRetorno(l) {
    if (!l.retorno) return '<span class="tag">sem retorno</span>';
    const d = Dd.difDias(hoje(), l.retorno);
    return '<span class="tag ' + (d < 0 ? 'bad' : d === 0 ? 'warn' : '') + '">' + (d < 0 ? 'atrasado ' + (-d) + 'd' : d === 0 ? 'hoje' : rel(l.retorno)) + '</span>';
  }
  function linhaRetorno(l) {
    const e = etapa(l.etapa), ult = l.hist.length ? l.hist[l.hist.length - 1] : null;
    return '<div class="ret"><button class="rb" data-act="abrir-lead" data-id="' + l.id + '"><b>' + esc(l.nome) + '</b><small><i class="dot" style="background:' + e.cor + '"></i>' + e.nome + ' · ' + esc(buscaTxt(l.busca)) + '</small>' + (ult ? '<small class="ult">Último: ' + esc(ult.txt) + ' (' + rel(ult.data) + ')</small>' : '') + '</button>' +
      '<div class="ret-a">' + badgeRetorno(l) + '<div class="bts"><a class="btn wa sm" href="' + wa(l.tel, msgEtapa(l)) + '" target="_blank" rel="noopener" data-act="wa-lead" data-id="' + l.id + '">' + ic('wa') + 'WhatsApp</a><button class="btn sm" data-act="feito" data-id="' + l.id + '">' + ic('ok') + 'Feito</button></div></div></div>';
  }
  function linhaLead(l) {
    const e = etapa(l.etapa);
    return '<button class="row" data-act="abrir-lead" data-id="' + l.id + '"><div class="av" style="background:' + e.cor + '">' + esc(l.nome.split(' ').map((x) => x[0]).slice(0, 2).join('')) + '</div><div class="rb"><b>' + esc(l.nome) + '</b><small>' + e.nome + ' · ' + esc(buscaTxt(l.busca)) + '</small></div>' + badgeRetorno(l) + '</button>';
  }
  function msgEtapa(l) {
    const p = db().perfil, n = primeiro(l.nome), b = l.busca || {};
    const tipo = ((b.tipos || [])[0] ? (TIPO[(b.tipos || [])[0]] || '').toLowerCase() : 'imóvel') + (b.bairros && b.bairros[0] ? ' no ' + b.bairros[0] : '');
    return ({
      novo: 'Olá, ' + n + '! Aqui é o ' + primeiro(p.nome) + ', corretor de imóveis. Vi seu interesse em ' + tipo + '. Separei algumas opções no seu perfil, posso te mandar?',
      contato: 'Oi, ' + n + '! Tudo bem? Entraram novas opções de ' + tipo + ' no perfil que você me passou. Quer que eu envie as fotos?',
      visita: 'Oi, ' + n + '! Passando para saber o que achou do imóvel que visitamos. Ficou alguma dúvida? Posso tentar uma condição com o proprietário.',
      proposta: 'Oi, ' + n + '! Tenho novidades sobre a sua proposta. Podemos falar rapidinho?',
      documentacao: 'Oi, ' + n + '! Como está a separação dos documentos? Se precisar, te ajudo com a lista.'
    })[l.etapa] || 'Oi, ' + n + '! Tudo bem?';
  }
  function linhaVisita(v, comData) {
    const l = lead(v.lead), im = imovel(v.imovel); if (!l || !im) return '';
    const st = { agendada: ['', 'agendada'], realizada: ['ok', 'realizada'], faltou: ['bad', 'não compareceu'] }[v.status] || ['', v.status];
    const conf = 'Oi, ' + primeiro(l.nome) + '! Confirmando nossa visita ' + (v.data === hoje() ? 'hoje' : 'dia ' + br(v.data)) + ' às ' + v.hora + ' no ' + im.titulo.toLowerCase() + ' (' + im.end + ', ' + im.bairro + '). Te espero lá!';
    return '<div class="vis"><div class="hora"><b>' + esc(v.hora) + '</b>' + (comData ? '<small>' + DSEM[new Date(v.data + 'T12:00:00').getDay()] + ' ' + br(v.data) + '</small>' : '') + '</div>' +
      '<div class="thumb sm">' + Casa.svg(im, 0) + '</div><div class="rb"><button class="lnk" data-act="abrir-lead" data-id="' + l.id + '"><b>' + esc(l.nome) + '</b></button><button class="lnk" data-act="abrir-imovel" data-id="' + im.id + '"><small>' + esc(im.titulo) + ' · ' + esc(im.bairro) + '</small></button>' + (v.feedback ? '<small class="ult">“' + esc(v.feedback) + '”</small>' : '') + '</div>' +
      '<div class="vis-a"><span class="tag ' + st[0] + '">' + st[1] + '</span><div class="bts">' + (v.status === 'agendada' ? '<a class="btn wa sm ico" href="' + wa(l.tel, conf) + '" target="_blank" rel="noopener" title="Confirmar no WhatsApp" aria-label="Confirmar no WhatsApp">' + ic('wa') + '</a>' : '') +
      '<button class="btn sm ico" data-act="doc" data-tipo="visita" data-visita="' + v.id + '" title="Ficha de visita (PDF)" aria-label="Ficha de visita em PDF">' + ic('pdf') + '</button>' + (v.status === 'agendada' && v.data <= hoje() ? '<button class="btn sm primary" data-act="como-foi" data-id="' + v.id + '">Como foi?</button>' : '') + '</div></div></div>';
  }

  /* ---------------- LEADS ---------------- */
  function viewLeads() {
    if (S.det && S.det.t === 'lead') return viewLead(lead(S.det.id));
    const q = S.busca.trim().toLowerCase();
    const base = db().leads.filter((l) => !!l.perdido === S.perdidos && (!q || (l.nome + ' ' + l.tel + ' ' + buscaTxt(l.busca)).toLowerCase().indexOf(q) >= 0));
    const nPerd = db().leads.filter((l) => l.perdido).length;
    let h = '<div class="tit row2"><div><div class="kicker">Funil de vendas</div><h1>Leads</h1></div><button class="btn primary" data-act="novo-lead">' + ic('mais') + 'Novo lead</button></div>';
    h += '<div class="barra"><label class="busca">' + ic('busca') + '<input id="busca" type="search" placeholder="Buscar por nome, telefone ou bairro" value="' + esc(S.busca) + '"></label>' +
      '<div class="seg"><button data-act="leads-modo" data-v="funil"' + (S.leadsModo === 'funil' ? ' class="on"' : '') + '>Funil</button><button data-act="leads-modo" data-v="lista"' + (S.leadsModo === 'lista' ? ' class="on"' : '') + '>Lista</button></div></div>';
    if (S.perdidos) h += '<div class="aviso">Mostrando ' + base.length + ' leads perdidos. <button class="lk" data-act="perdidos">Voltar ao funil</button></div>';
    if (S.leadsModo === 'funil' && !S.perdidos) {
      h += '<div class="funil">' + Dd.ETAPAS.map((e) => {
        const ls = base.filter((l) => l.etapa === e.k).sort((a, b) => ((a.retorno || '9') < (b.retorno || '9') ? -1 : 1));
        return '<section class="col" data-etapa="' + e.k + '"><div class="col-h"><i class="dot" style="background:' + e.cor + '"></i><b>' + e.nome + '</b><span>' + ls.length + '</span></div>' +
          ls.map((l) => '<button class="kc" data-act="abrir-lead" data-id="' + l.id + '" draggable="true" data-drag="' + l.id + '"><b>' + esc(l.nome) + '</b><small>' + esc(buscaTxt(l.busca)) + '</small><div class="kc-f"><span class="org">' + esc(l.origem) + '</span>' + (l.etapa === 'fechado' ? '' : badgeRetorno(l)) + '</div>' + (l.proposta ? '<div class="kc-v">' + money(l.proposta.valor, true) + '</div>' : '') + '</button>').join('') +
          (ls.length ? '' : '<p class="col-v">Arraste um lead para cá</p>') + '</section>';
      }).join('') + '</div><p class="note">Toque em um lead para ver os detalhes. No computador, dá para arrastar entre as colunas.</p>';
    } else {
      h += '<section class="card">' + (base.length ? base.sort((a, b) => ((a.retorno || '9') < (b.retorno || '9') ? -1 : 1)).map((l) => linhaLead(l)).join('') : '<p class="vazio">Nenhum lead encontrado.</p>') + '</section>';
    }
    if (!S.perdidos && nPerd) h += '<button class="lk centro" data-act="perdidos">Ver ' + nPerd + ' lead' + (nPerd > 1 ? 's' : '') + ' perdido' + (nPerd > 1 ? 's' : '') + '</button>';
    return h;
  }
  function viewLead(l) {
    if (!l) { S.det = null; return viewLeads(); }
    const e = etapa(l.etapa);
    const comp = db().imoveis.map((im) => ({ im, c: Dd.compat(im, l.busca) })).filter((x) => x.c.nota >= 55).sort((a, b) => b.c.nota - a.c.nota).slice(0, 5);
    const vis = db().visitas.filter((v) => v.lead === l.id).sort((a, b) => (a.data < b.data ? 1 : -1));
    let h = '<button class="voltar" data-act="voltar">' + ic('voltar') + 'Leads</button>';
    h += '<section class="card pad lead-cab"><div class="av g" style="background:' + e.cor + '">' + esc(l.nome.split(' ').map((x) => x[0]).slice(0, 2).join('')) + '</div><div class="rb"><h1 class="h-nm">' + esc(l.nome) + '</h1><small>' + esc(l.tel) + ' · veio por ' + esc(l.origem) + ' · ' + rel(l.criado) + '</small></div></section>';
    h += '<div class="acoes"><a class="btn wa" href="' + wa(l.tel, msgEtapa(l)) + '" target="_blank" rel="noopener" data-act="wa-lead" data-id="' + l.id + '">' + ic('wa') + 'WhatsApp</a><a class="btn" href="tel:' + digitos(l.tel) + '">' + ic('tel') + 'Ligar</a><button class="btn" data-act="nova-visita" data-lead="' + l.id + '">' + ic('agenda') + 'Visita</button><button class="btn" data-act="feito" data-id="' + l.id + '">' + ic('nota') + 'Registrar</button></div>';
    if (l.perdido) h += '<div class="aviso bad">Lead perdido: ' + esc(l.motivo || 'sem motivo') + ' <button class="lk" data-act="reativar" data-id="' + l.id + '">Reativar</button></div>';
    h += '<section class="card pad"><div class="ch0"><h2>Etapa</h2>' + (l.perdido ? '' : '<button class="lk" data-act="perder" data-id="' + l.id + '">Marcar como perdido</button>') + '</div><div class="etapas">' + Dd.ETAPAS.map((x, i) => '<button data-act="mover" data-id="' + l.id + '" data-v="' + x.k + '" class="' + (x.k === l.etapa ? 'on' : Dd.ETAPAS.findIndex((y) => y.k === l.etapa) > i ? 'feita' : '') + '" style="--c:' + x.cor + '">' + x.nome + '</button>').join('') + '</div>' +
      '<div class="lin"><span>Próximo retorno</span><input type="date" data-campo="retorno" data-id="' + l.id + '" value="' + esc(l.retorno || '') + '">' + badgeRetorno(l) + '</div>' +
      (l.proposta ? '<div class="lin"><span>Proposta</span><b>' + money(l.proposta.valor) + '</b><small>' + esc(l.proposta.pagamento) + (imovel(l.proposta.imovel) ? ' · ' + esc(imovel(l.proposta.imovel).titulo) : '') + '</small></div>' : '') +
      (l.obs ? '<p class="obs">' + esc(l.obs) + '</p>' : '') + '</section>';
    const b = l.busca || {};
    h += '<section class="card pad"><div class="ch0"><h2>O que procura</h2><button class="lk" data-act="editar-lead" data-id="' + l.id + '">Editar</button></div><div class="chips">' +
      ['<b>' + (b.finalidade === 'aluguel' ? 'Alugar' : 'Comprar') + '</b>'].concat((b.tipos || []).map((t) => TIPO[t])).concat(b.precoMax ? ['até ' + money(b.precoMax)] : []).concat(b.quartos ? [b.quartos + '+ quartos'] : []).concat(b.bairros || []).map((x) => '<span class="chip">' + x + '</span>').join('') + '</div></section>';
    h += '<section class="card"><div class="ch"><h2>' + ic('alvo') + 'Imóveis compatíveis</h2><span class="note">' + comp.length + '</span></div>' +
      (comp.length ? comp.map((x) => '<div class="match"><button class="row" data-act="abrir-imovel" data-id="' + x.im.id + '"><div class="thumb">' + Casa.svg(x.im, 0) + '</div><div class="rb"><b>' + esc(x.im.titulo) + '</b><small>' + preco(x.im) + ' · ' + esc(x.im.bairro) + ' · ' + x.im.quartos + 'q · ' + x.im.area + ' m²</small><small class="ult">' + (x.c.falta.length ? 'Atenção: ' + x.c.falta.join(', ') : 'Bate com tudo o que procura') + '</small></div><span class="pct" style="--p:' + x.c.nota + '">' + x.c.nota + '%</span></button>' +
        '<a class="btn wa sm" href="' + wa(l.tel, textoImovel(x.im, l)) + '" target="_blank" rel="noopener" data-act="enviou" data-lead="' + l.id + '" data-im="' + x.im.id + '">' + ic('wa') + 'Enviar</a></div>').join('') : '<p class="vazio">Nenhum imóvel da carteira combina com esse perfil. Que tal captar um?</p>') + '</section>';
    if (vis.length) h += '<section class="card"><div class="ch"><h2>' + ic('agenda') + 'Visitas</h2></div>' + vis.map((v) => linhaVisita(v, true)).join('') + '</section>';
    h += '<section class="card pad"><div class="ch0"><h2>Histórico</h2></div><form class="nota-f" data-form="nota" data-id="' + l.id + '"><input name="txt" placeholder="Anotar uma conversa, objeção, combinado…" autocomplete="off"><button class="btn primary sm">Anotar</button></form><ol class="hist">' +
      l.hist.slice().reverse().map((x) => '<li><i></i><div><small>' + br(x.data) + ' · ' + rel(x.data) + '</small><p>' + esc(x.txt) + '</p></div></li>').join('') + '</ol></section>';
    h += '<button class="lk centro perigo" data-act="apagar-lead" data-id="' + l.id + '">' + ic('lixo') + 'Apagar lead</button>';
    return h;
  }
  function textoImovel(im, l) {
    return (l ? 'Oi, ' + primeiro(l.nome) + '! Separei este imóvel para você:\n\n' : '') + '*' + im.titulo + '*\n' + im.bairro + ' · ' + (im.quartos ? im.quartos + ' quartos · ' : '') + im.area + ' m²' + (im.vagas ? ' · ' + im.vagas + ' vaga' + (im.vagas > 1 ? 's' : '') : '') + '\n*' + money(im.preco) + (im.finalidade === 'aluguel' ? '/mês' : '') + '*' + (im.condominio ? ' + condomínio ' + money(im.condominio) : '') + '\n\n' + im.desc + '\n\nQuer agendar uma visita? — ' + db().perfil.nome + ', CRECI ' + db().perfil.creci;
  }

  /* ---------------- IMÓVEIS ---------------- */
  function viewImoveis() {
    if (S.det && S.det.t === 'imovel') return viewImovel(imovel(S.det.id));
    const q = S.busca.trim().toLowerCase(), f = S.filtroIm;
    const lista = db().imoveis.filter((i) => (f === 'todos' || (f === 'venda' || f === 'aluguel' ? i.finalidade === f : f === 'exclusivos' ? !!i.exclusivo && i.status !== 'vendido' : i.status === 'disponivel')) && (!q || (i.titulo + ' ' + i.bairro + ' ' + i.end).toLowerCase().indexOf(q) >= 0));
    let h = '<div class="tit row2"><div><div class="kicker">Carteira</div><h1>Imóveis</h1></div><button class="btn primary" data-act="novo-imovel">' + ic('mais') + 'Captar imóvel</button></div>';
    h += '<div class="barra"><label class="busca">' + ic('busca') + '<input id="busca" type="search" placeholder="Buscar por bairro, rua ou título" value="' + esc(S.busca) + '"></label></div>';
    h += '<div class="filtros">' + [['todos', 'Todos'], ['disponiveis', 'Disponíveis'], ['venda', 'Venda'], ['aluguel', 'Aluguel'], ['exclusivos', 'Exclusivos']].map((x) => '<button data-act="filtro-im" data-v="' + x[0] + '"' + (f === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>').join('') + '</div>';
    h += '<div class="grade">' + lista.map((i) => {
      const interessados = ativos().filter((l) => Dd.compat(i, l.busca).nota >= 70).length;
      return '<button class="imc" data-act="abrir-imovel" data-id="' + i.id + '"><div class="foto">' + Casa.svg(i, 0) + '<span class="st ' + i.status + '">' + ({ disponivel: i.finalidade === 'aluguel' ? 'Para alugar' : 'À venda', reservado: 'Reservado', vendido: 'Vendido', alugado: 'Alugado' }[i.status] || i.status) + '</span>' + (i.exclusivo && i.status !== 'vendido' ? '<span class="excl">' + ic('chave') + 'Exclusivo</span>' : '') + '</div>' +
        '<div class="imc-b"><b class="pr">' + preco(i) + '</b><span>' + esc(i.titulo) + '</span><small>' + esc(i.bairro) + ' · ' + (i.quartos ? i.quartos + 'q · ' : '') + i.area + ' m²' + (i.vagas ? ' · ' + i.vagas + 'v' : '') + '</small>' + (interessados && i.status !== 'vendido' ? '<small class="int">' + ic('alvo') + interessados + ' lead' + (interessados > 1 ? 's' : '') + ' com perfil</small>' : '') + '</div></button>';
    }).join('') + '</div>' + (lista.length ? '' : '<p class="vazio">Nenhum imóvel nesse filtro.</p>');
    return h;
  }
  function viewImovel(im) {
    if (!im) { S.det = null; return viewImoveis(); }
    const nViews = im.tipo === 'terreno' ? 1 : 3;
    const comp = ativos().map((l) => ({ l, c: Dd.compat(im, l.busca) })).filter((x) => x.c.nota >= 55).sort((a, b) => b.c.nota - a.c.nota);
    const vis = db().visitas.filter((v) => v.imovel === im.id);
    let h = '<button class="voltar" data-act="voltar">' + ic('voltar') + 'Imóveis</button>';
    h += '<div class="gal">' + Array.from({ length: nViews }, (_, k) => '<div class="g-it">' + Casa.svg(im, k) + '</div>').join('') + '</div>' + (nViews > 1 ? '<p class="note centro">Deslize para ver mais · ilustrações de demonstração</p>' : '');
    h += '<section class="card pad"><div class="pr g">' + preco(im) + '</div><h1 class="h-nm">' + esc(im.titulo) + '</h1><small>' + esc(im.end) + ' · ' + esc(im.bairro) + ', ' + esc(im.cidade) + '/' + esc(im.uf) + '</small>' +
      '<div class="specs">' + [['Área', im.area + ' m²'], ['Quartos', im.quartos || '—'], ['Suítes', im.suites || '—'], ['Vagas', im.vagas || '—'], ['Condomínio', im.condominio ? money(im.condominio) : '—'], ['IPTU/ano', im.iptu ? money(im.iptu) : '—']].map((x) => '<div><small>' + x[0] + '</small><b>' + x[1] + '</b></div>').join('') + '</div><p class="obs">' + esc(im.desc) + '</p>' +
      '<div class="lin"><span>Situação</span><select data-campo="status" data-id="' + im.id + '">' + [['disponivel', 'Disponível'], ['reservado', 'Reservado'], ['vendido', 'Vendido'], ['alugado', 'Alugado']].map((x) => '<option value="' + x[0] + '"' + (im.status === x[0] ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select></div></section>';
    h += '<div class="acoes"><a class="btn wa" href="https://wa.me/?text=' + encodeURIComponent(textoImovel(im)) + '" target="_blank" rel="noopener">' + ic('compart') + 'Divulgar</a><button class="btn" data-act="doc" data-tipo="ficha" data-imovel="' + im.id + '">' + ic('pdf') + 'Ficha PDF</button><button class="btn" data-act="nova-visita" data-imovel="' + im.id + '">' + ic('agenda') + 'Visita</button></div>';
    const diasEx = im.exclusivo ? Dd.difDias(hoje(), im.exclusivo) : null;
    h += '<section class="card pad"><div class="ch0"><h2>Captação</h2></div>' +
      '<div class="lin"><span>Proprietário</span><b>' + esc(im.proprietario.nome) + '</b><a class="btn wa sm ico" href="' + wa(im.proprietario.tel, 'Olá, ' + primeiro(im.proprietario.nome) + '! Aqui é o ' + primeiro(db().perfil.nome) + '. Passando para atualizar sobre o seu imóvel: ' + vis.length + ' visita' + (vis.length === 1 ? '' : 's') + ' até agora.') + '" target="_blank" rel="noopener" aria-label="WhatsApp do proprietário">' + ic('wa') + '</a></div>' +
      '<div class="lin"><span>Captado</span><b>' + br(im.captado) + '</b><small>' + rel(im.captado) + '</small></div>' +
      '<div class="lin"><span>Exclusividade</span>' + (im.exclusivo ? '<b>até ' + br(im.exclusivo) + '</b><span class="tag ' + (diasEx < 0 ? 'bad' : diasEx <= 15 ? 'warn' : 'ok') + '">' + (diasEx < 0 ? 'vencida' : 'faltam ' + diasEx + ' dias') + '</span>' : '<b>sem exclusividade</b>') + '</div>' +
      '<div class="acts"><button class="btn sm" data-act="doc" data-tipo="autorizacao" data-imovel="' + im.id + '">' + ic('pdf') + 'Autorização de venda</button></div></section>';
    h += '<section class="card"><div class="ch"><h2>' + ic('alvo') + 'Leads com esse perfil</h2><span class="note">' + comp.length + '</span></div>' + (comp.length ? comp.map((x) => '<div class="match"><button class="row" data-act="abrir-lead" data-id="' + x.l.id + '"><div class="av" style="background:' + etapa(x.l.etapa).cor + '">' + esc(x.l.nome.split(' ').map((y) => y[0]).slice(0, 2).join('')) + '</div><div class="rb"><b>' + esc(x.l.nome) + '</b><small>' + etapa(x.l.etapa).nome + ' · ' + esc(buscaTxt(x.l.busca)) + '</small></div><span class="pct" style="--p:' + x.c.nota + '">' + x.c.nota + '%</span></button><a class="btn wa sm" href="' + wa(x.l.tel, textoImovel(im, x.l)) + '" target="_blank" rel="noopener" data-act="enviou" data-lead="' + x.l.id + '" data-im="' + im.id + '">' + ic('wa') + 'Enviar</a></div>').join('') : '<p class="vazio">Nenhum lead ativo com esse perfil ainda.</p>') + '</section>';
    if (vis.length) h += '<section class="card"><div class="ch"><h2>' + ic('agenda') + 'Visitas neste imóvel</h2></div>' + vis.sort((a, b) => (a.data < b.data ? 1 : -1)).map((v) => linhaVisita(v, true)).join('') + '</section>';
    return h;
  }

  /* ---------------- AGENDA ---------------- */
  function viewAgenda() {
    const hj = hoje(), vs = db().visitas.slice().sort((a, b) => (a.data + a.hora < b.data + b.hora ? -1 : 1));
    const prox = vs.filter((v) => v.data >= hj), ant = vs.filter((v) => v.data < hj).reverse();
    const dias = Array.from({ length: 14 }, (_, i) => Dd.dia(i));
    let h = '<div class="tit row2"><div><div class="kicker">Visitas</div><h1>Agenda</h1></div><button class="btn primary" data-act="nova-visita">' + ic('mais') + 'Agendar visita</button></div>';
    h += '<div class="semana">' + dias.map((d) => { const n = vs.filter((v) => v.data === d).length, dt = new Date(d + 'T12:00:00'); return '<a href="#d' + d + '" class="dia' + (d === hj ? ' hj' : '') + (n ? ' tem' : '') + '"><small>' + DSEM[dt.getDay()] + '</small><b>' + dt.getDate() + '</b>' + (n ? '<i>' + n + '</i>' : '<i></i>') + '</a>'; }).join('') + '</div>';
    const porDia = {}; prox.forEach((v) => (porDia[v.data] = porDia[v.data] || []).push(v));
    h += Object.keys(porDia).length ? Object.keys(porDia).map((d) => { const dt = new Date(d + 'T12:00:00'); return '<section class="card" id="d' + d + '"><div class="ch"><h2>' + (d === hj ? 'Hoje' : d === Dd.dia(1) ? 'Amanhã' : DSEM[dt.getDay()] + ', ' + dt.getDate() + ' de ' + MES3[dt.getMonth()]) + '</h2><span class="note">' + porDia[d].length + '</span></div>' + porDia[d].map((v) => linhaVisita(v)).join('') + '</section>'; }).join('') : '<section class="card"><p class="vazio">Nenhuma visita marcada.</p></section>';
    const faltas = ant.filter((v) => v.status === 'faltou').length, feitas = ant.filter((v) => v.status === 'realizada').length;
    if (ant.length) h += '<section class="card"><div class="ch"><h2>Anteriores</h2><span class="note">' + feitas + ' realizadas · ' + faltas + ' faltas</span></div>' + ant.map((v) => linhaVisita(v, true)).join('') + '</section>';
    return h;
  }

  /* ---------------- DOCUMENTOS ---------------- */
  function viewDocs() {
    let h = '<div class="tit"><div class="kicker">Modelos prontos</div><h1>Documentos</h1><p class="note">Escolha o modelo, confira os dados e gere o PDF para imprimir ou mandar ao cliente.</p></div>';
    h += '<div class="docs">' + Object.keys(Pdf.MODELOS).map((k) => { const m = Pdf.MODELOS[k]; return '<button class="doc" data-act="doc" data-tipo="' + k + '"><span class="doc-i">' + ic('pdf') + '</span><span><b>' + m.nome + '</b><small>' + m.desc + '</small></span>' + ic('prox', 'seta') + '</button>'; }).join('') + '</div>';
    h += '<p class="note pad">Modelos de demonstração. Antes de usar com clientes reais, revise os textos com o jurídico da sua imobiliária ou com o CRECI.</p>';
    return h;
  }

  /* ---------------- COMISSÕES ---------------- */
  function viewComissoes() {
    const ano = hoje().slice(0, 4), cs = db().negocios.map((n) => ({ n, c: Dd.comissao(n) }));
    let receb = 0, aRec = 0, atr = 0, nAtr = 0;
    cs.forEach((x) => x.c.parcelas.forEach((p) => { if (p.recebido) { if (p.recebido.slice(0, 4) === ano) receb += p.minha; } else if (p.status === 'atrasada') { atr += p.minha; nAtr++; } else aRec += p.minha; }));
    const meses = Array.from({ length: 8 }, (_, i) => { const d = new Date(hoje() + 'T12:00:00'); d.setUTCMonth(d.getUTCMonth() - 5 + i, 1); return d.toISOString().slice(0, 7); });
    const ser = meses.map((m) => { let r = 0, p = 0; cs.forEach((x) => x.c.parcelas.forEach((q) => { if (q.recebido && q.recebido.slice(0, 7) === m) r += q.minha; else if (!q.recebido && q.data.slice(0, 7) === m) p += q.minha; })); return { m, r, p }; });
    let h = '<div class="tit row2"><div><div class="kicker">Financeiro</div><h1>Comissões</h1></div><button class="btn primary" data-act="novo-negocio">' + ic('mais') + 'Registrar negócio</button></div>';
    h += '<div class="kpis">' + kpi('Recebido em ' + ano, money(receb, true), 'sua parte', 'ok', 'comissoes') + kpi('A receber', money(aRec, true), 'parcelas futuras', '', 'comissoes') + kpi('Atrasado', money(atr, true), nAtr + ' parcela' + (nAtr === 1 ? '' : 's'), atr ? 'bad' : 'ok', 'comissoes') + kpi('Negócios', db().negocios.length, 'registrados', '', 'comissoes') + '</div>';
    h += '<section class="card pad"><div class="ch0"><h2>Sua comissão por mês</h2><span class="leg"><i class="r"></i>recebida <i class="p"></i>prevista</span></div>' + grafico(ser) + '</section>';
    h += cs.sort((a, b) => ((a.n.fechado || a.n.previsto || '') < (b.n.fechado || b.n.previsto || '') ? 1 : -1)).map((x) => cardNegocio(x.n, x.c)).join('');
    return h;
  }
  function grafico(ser) {
    const W = 640, H = 200, max = Math.max(1, ...ser.map((s) => s.r + s.p)), bw = W / ser.length, top = 20, base = H - 26, alt = base - top;
    const mesAtual = hoje().slice(0, 7);
    return '<svg class="graf" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Comissão recebida e prevista por mês">' +
      [0, .5, 1].map((f) => '<line x1="0" x2="' + W + '" y1="' + (base - alt * f) + '" y2="' + (base - alt * f) + '" class="gl"/>').join('') +
      ser.map((s, i) => {
        const x = i * bw + bw * .22, w = bw * .56, hr = alt * s.r / max, hp = alt * s.p / max, [a, m] = s.m.split('-');
        return '<rect x="' + x + '" y="' + (base - hr) + '" width="' + w + '" height="' + Math.max(hr, s.r ? 2 : 0) + '" rx="3" class="br"/>' +
          '<rect x="' + x + '" y="' + (base - hr - hp) + '" width="' + w + '" height="' + Math.max(hp, s.p ? 2 : 0) + '" rx="3" class="bp"/>' +
          (s.r + s.p ? '<text x="' + (x + w / 2) + '" y="' + (base - hr - hp - 6) + '" class="gv">' + money(s.r + s.p, true).replace('R$ ', '') + '</text>' : '') +
          '<text x="' + (x + w / 2) + '" y="' + (H - 8) + '" class="gm' + (s.m === mesAtual ? ' at' : '') + '">' + MES3[Number(m) - 1] + '</text>';
      }).join('') + '</svg>';
  }
  function cardNegocio(n, c) {
    const im = imovel(n.imovel), l = lead(n.lead);
    const tit = im ? im.titulo + ' · ' + im.bairro : n.descricao;
    return '<section class="card neg"><div class="neg-h"><div><span class="tag ' + (n.fechado ? 'ok' : 'warn') + '">' + (n.fechado ? 'fechado ' + br(n.fechado) : 'em andamento') + '</span><b>' + esc(tit) + '</b><small>' + (n.tipo === 'aluguel' ? 'Aluguel de ' + money(n.valor) + '/mês · comissão = 1º aluguel' : 'Venda de ' + money(n.valor) + ' · ' + n.pct + '% = ' + money(c.total)) + (l ? ' · ' + esc(l.nome) : '') + '</small></div><div class="meu"><small>Sua parte</small><b>' + money(c.meu) + '</b></div></div>' +
      '<div class="div">' + c.partes.map((p) => '<span class="dv' + (p.eu ? ' eu' : '') + '" style="flex:' + p.pct + '" title="' + esc(p.quem) + '"></span>').join('') + '</div>' +
      '<ul class="partes">' + c.partes.map((p) => '<li' + (p.eu ? ' class="eu"' : '') + '><span>' + esc(p.quem) + ' · ' + p.pct + '%</span><b>' + money(p.valor) + '</b></li>').join('') + '</ul>' +
      '<div class="parc">' + c.parcelas.map((p) => '<div class="pc ' + p.status.replace(' ', '-') + '"><div><b>' + money(p.minha) + '</b><small>' + (p.recebido ? 'recebida em ' + br(p.recebido) : (p.status === 'atrasada' ? 'venceu ' : 'vence ') + br(p.data) + ' · ' + rel(p.data)) + '</small></div>' + (p.recebido ? '<span class="tag ok">' + ic('ok') + 'recebida</span>' : '<button class="btn sm' + (p.status === 'atrasada' ? ' primary' : '') + '" data-act="receber" data-n="' + n.id + '" data-p="' + p.id + '">Marcar recebida</button>') + '</div>').join('') + '</div></section>';
  }

  /* ---------------- AJUSTES ---------------- */
  function viewAjustes() {
    const p = db().perfil;
    let h = '<div class="tit"><div class="kicker">Configurações</div><h1>Ajustes</h1></div>';
    h += '<form class="card pad" data-form="perfil"><h2>Seu perfil</h2><p class="note">Aparece nos documentos e nas mensagens.</p><div class="fg">' +
      campo('nome', 'Nome', p.nome, 12) + campo('creci', 'CRECI', p.creci, 6) + campo('uf', 'UF', p.uf, 6) + campo('imobiliaria', 'Imobiliária (opcional)', p.imobiliaria, 12) + campo('telefone', 'Telefone', p.telefone, 6) + campo('email', 'E-mail', p.email, 6) +
      campo('pctPadrao', 'Comissão padrão de venda (%)', p.pctPadrao, 6, 'number') + campo('pctImobiliaria', 'Parte da imobiliária (%)', p.pctImobiliaria, 6, 'number') + '</div><div class="acts"><button class="btn primary">Salvar perfil</button></div></form>';
    h += '<section class="card pad demo"><h2>Demonstração</h2><p class="note">Todos os leads, imóveis, proprietários e valores são fictícios e ficam só neste aparelho. Mexa à vontade.</p><div class="acts"><button class="btn" data-act="restaurar">Restaurar dados fictícios</button></div></section>';
    return h;
  }
  function campo(k, l, v, w, t, extra) { return '<label class="f w' + (w || 12) + '"><span>' + l + '</span><input name="' + k + '" type="' + (t || 'text') + '" value="' + esc(v == null ? '' : v) + '"' + (extra || '') + '></label>'; }

  /* ---------------- folhas (formulários) ---------------- */
  function folha(html) {
    fecharFolha();
    const o = document.createElement('div'); o.className = 'sheet-bg'; o.innerHTML = '<div class="sheet" role="dialog" aria-modal="true"><button class="sh-x" data-act="fechar" aria-label="Fechar">' + ic('x') + '</button>' + html + '</div>';
    document.body.appendChild(o); requestAnimationFrame(() => o.classList.add('on'));
    const i = o.querySelector('input:not([type=hidden]):not([type=date]), textarea'); if (i && window.innerWidth > 700) setTimeout(() => i.focus(), 120);
  }
  function fecharFolha() { const o = $('.sheet-bg'); if (o) o.remove(); }
  const sel = (name, opts, v, l, w) => '<label class="f w' + (w || 12) + '"><span>' + l + '</span><select name="' + name + '">' + opts.map((o) => '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(v) ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select></label>';
  const optsLeads = () => [['', '— escolha o cliente —']].concat(db().leads.filter((l) => !l.perdido).map((l) => [l.id, l.nome]));
  const optsImoveis = () => [['', '— escolha o imóvel —']].concat(db().imoveis.filter((i) => i.status !== 'vendido').map((i) => [i.id, i.titulo + ' · ' + i.bairro]));
  const BAIRROS = ['Adrianópolis', 'Aleixo', 'Centro', 'Dom Pedro', 'Flores', 'Parque 10 de Novembro', 'Ponta Negra', 'Tarumã', 'Vieiralves'];

  function folhaFeito(l) {
    folha('<h2>Contato com ' + esc(primeiro(l.nome)) + '</h2><p class="note">Registre o que aconteceu e já deixe o próximo passo marcado. Lead sem próximo passo esfria.</p><form data-form="feito" data-id="' + l.id + '">' +
      '<label class="f"><span>O que aconteceu?</span><textarea name="txt" rows="3" placeholder="Ex.: mandei 3 opções, pediu para ver no sábado"></textarea></label>' +
      '<div class="f"><span>Próximo retorno</span><div class="seg wrap">' + [[1, 'Amanhã'], [3, 'Em 3 dias'], [7, 'Em 1 semana'], [15, 'Em 15 dias']].map((x, i) => '<label><input type="radio" name="em" value="' + x[0] + '"' + (i === 1 ? ' checked' : '') + '><span>' + x[1] + '</span></label>').join('') + '</div></div>' +
      '<label class="f"><span>ou numa data</span><input type="date" name="data" min="' + hoje() + '"></label>' +
      '<div class="acts"><button class="btn primary block">Salvar</button></div></form>');
  }
  function folhaLead(l) {
    const b = (l && l.busca) || { finalidade: 'venda', tipos: ['apartamento'], bairros: [], precoMax: '', quartos: 2 };
    folha('<h2>' + (l ? 'Editar lead' : 'Novo lead') + '</h2><form data-form="lead"' + (l ? ' data-id="' + l.id + '"' : '') + '><div class="fg">' +
      campo('nome', 'Nome', l ? l.nome : '', 12, 'text', ' required') + campo('tel', 'WhatsApp', l ? l.tel : '', 6, 'tel', ' placeholder="(92) 90000-0000"') +
      sel('origem', ['Instagram', 'Portal', 'Indicação', 'Placa', 'Site', 'Outro'].map((x) => [x, x]), l ? l.origem : 'Instagram', 'Veio por', 6) +
      sel('finalidade', [['venda', 'Comprar'], ['aluguel', 'Alugar']], b.finalidade, 'Quer', 6) + campo('precoMax', 'Até quanto (R$)', b.precoMax, 6, 'number', ' inputmode="numeric"') +
      '<div class="f w12"><span>Tipo de imóvel</span><div class="seg wrap">' + Object.keys(TIPO).map((t) => '<label><input type="checkbox" name="tipos" value="' + t + '"' + ((b.tipos || []).indexOf(t) >= 0 ? ' checked' : '') + '><span>' + TIPO[t] + '</span></label>').join('') + '</div></div>' +
      campo('quartos', 'Quartos (mínimo)', b.quartos, 6, 'number') + '<div class="f w12"><span>Bairros</span><div class="seg wrap">' + BAIRROS.map((t) => '<label><input type="checkbox" name="bairros" value="' + t + '"' + ((b.bairros || []).indexOf(t) >= 0 ? ' checked' : '') + '><span>' + t + '</span></label>').join('') + '</div></div>' +
      '<label class="f w12"><span>Observações</span><textarea name="obs" rows="2">' + esc(l ? l.obs || '' : '') + '</textarea></label>' +
      '</div><div class="acts"><button class="btn primary block">' + (l ? 'Salvar' : 'Criar lead e marcar retorno para hoje') + '</button></div></form>');
  }
  function folhaImovel() {
    folha('<h2>Captar imóvel</h2><form data-form="imovel"><div class="fg">' + campo('titulo', 'Título do anúncio', '', 12, 'text', ' required placeholder="Ex.: Apartamento com varanda"') +
      sel('tipo', Object.keys(TIPO).map((t) => [t, TIPO[t]]), 'apartamento', 'Tipo', 6) + sel('finalidade', [['venda', 'Venda'], ['aluguel', 'Aluguel']], 'venda', 'Finalidade', 6) +
      campo('preco', 'Preço (R$)', '', 6, 'number', ' required') + sel('bairro', BAIRROS.map((x) => [x, x]), 'Adrianópolis', 'Bairro', 6) + campo('end', 'Endereço', '', 12) +
      campo('quartos', 'Quartos', 2, 4, 'number') + campo('vagas', 'Vagas', 1, 4, 'number') + campo('area', 'Área (m²)', '', 4, 'number') +
      campo('prop', 'Proprietário', '', 6) + campo('proptel', 'WhatsApp do proprietário', '', 6, 'tel') + campo('exclusivo', 'Exclusividade até (opcional)', '', 12, 'date') +
      '<label class="f w12"><span>Descrição</span><textarea name="desc" rows="2"></textarea></label></div><div class="acts"><button class="btn primary block">Salvar imóvel</button></div></form>');
  }
  function folhaVisita(pre) {
    folha('<h2>Agendar visita</h2><form data-form="visita"><div class="fg">' + sel('lead', optsLeads(), pre.lead || '', 'Cliente') + sel('imovel', optsImoveis(), pre.imovel || '', 'Imóvel') +
      campo('data', 'Data', Dd.dia(1), 6, 'date') + campo('hora', 'Hora', '10:00', 6, 'time') + '</div><p class="note">Depois de salvar, mande a confirmação pelo WhatsApp e leve a ficha de visita para o cliente assinar.</p><div class="acts"><button class="btn primary block">Agendar</button></div></form>');
  }
  function folhaComoFoi(v) {
    const l = lead(v.lead);
    folha('<h2>Como foi a visita?</h2><p class="note">' + esc(l ? l.nome : '') + ' · ' + esc((imovel(v.imovel) || {}).titulo || '') + '</p><form data-form="comofoi" data-id="' + v.id + '">' +
      '<div class="f"><span>Aconteceu?</span><div class="seg wrap"><label><input type="radio" name="st" value="realizada" checked><span>Sim, visitou</span></label><label><input type="radio" name="st" value="faltou"><span>Não compareceu</span></label></div></div>' +
      '<label class="f"><span>O que o cliente achou?</span><textarea name="fb" rows="3" placeholder="Pontos positivos, objeções, quem decide…"></textarea></label>' +
      '<div class="f"><span>Próximo passo</span><div class="seg wrap"><label><input type="radio" name="passo" value="retorno" checked><span>Retornar amanhã</span></label><label><input type="radio" name="passo" value="proposta"><span>Vai fazer proposta</span></label><label><input type="radio" name="passo" value="outras"><span>Mostrar outras opções</span></label></div></div>' +
      '<div class="acts"><button class="btn primary block">Salvar</button></div></form>');
  }
  function folhaDoc(tipo, pre) {
    const m = Pdf.MODELOS[tipo], c = m.campos, l = pre.lead ? lead(pre.lead) : null;
    let h = '<h2>' + m.nome + '</h2><p class="note">' + m.desc + '</p><form data-form="doc" data-tipo="' + tipo + '"><div class="fg">';
    if (c.indexOf('lead') >= 0) h += sel('lead', optsLeads(), pre.lead || '', 'Cliente');
    if (c.indexOf('imovel') >= 0) h += sel('imovel', [['', '— escolha o imóvel —']].concat(db().imoveis.map((i) => [i.id, i.titulo + ' · ' + i.bairro])), pre.imovel || (l && l.proposta ? l.proposta.imovel : ''), 'Imóvel');
    if (c.indexOf('data') >= 0) h += campo('data', 'Data', pre.data || hoje(), 6, 'date');
    if (c.indexOf('hora') >= 0) h += campo('hora', 'Hora', pre.hora || '', 6, 'time');
    if (c.indexOf('valor') >= 0) h += campo('valor', tipo === 'sinal' ? 'Valor do sinal (R$)' : 'Valor ofertado (R$)', l && l.proposta ? (tipo === 'sinal' ? Math.round(l.proposta.valor * .1) : l.proposta.valor) : '', 6, 'number');
    if (c.indexOf('pagamento') >= 0) h += campo('pagamento', tipo === 'sinal' ? 'Pago por' : 'Forma de pagamento', tipo === 'sinal' ? 'PIX' : (l && l.proposta ? l.proposta.pagamento : ''), 6);
    if (c.indexOf('validade') >= 0) h += campo('validade', tipo === 'autorizacao' ? 'Exclusividade até' : 'Proposta válida até', Dd.dia(tipo === 'autorizacao' ? 90 : 5), 6, 'date');
    if (c.indexOf('pct') >= 0) h += campo('pct', 'Comissão (%)', db().perfil.pctPadrao, 6, 'number');
    h += '</div><div class="acts"><button class="btn primary block">' + ic('pdf') + 'Gerar PDF</button></div><div id="doc-res"></div></form>';
    folha(h);
  }
  function folhaNegocio() {
    const p = db().perfil;
    folha('<h2>Registrar negócio</h2><p class="note">Calcule a comissão e a divisão antes de fechar. Tudo combinado por escrito evita briga depois.</p><form data-form="negocio"><div class="fg">' +
      sel('tipo', [['venda', 'Venda'], ['aluguel', 'Aluguel']], 'venda', 'Tipo', 6) + sel('imovel', [['', '— imóvel fora da carteira —']].concat(db().imoveis.filter((i) => i.status !== 'vendido').map((i) => [i.id, i.titulo + ' · ' + i.bairro])), '', 'Imóvel', 6) +
      sel('lead', [['', '— sem lead —']].concat(db().leads.map((l) => [l.id, l.nome])), '', 'Cliente', 6) + campo('valor', 'Valor do negócio (R$)', '', 6, 'number', ' required') +
      campo('pct', 'Comissão (%)', p.pctPadrao, 4, 'number', ' step="0.5"') + campo('parcelas', 'Recebe em quantas vezes', 1, 4, 'number', ' min="1" max="12"') + campo('primeira', '1º recebimento', Dd.dia(15), 4, 'date') +
      '<div class="f w12"><span>Divisão</span><div class="seg wrap">' + [['sozinho', 'Só eu + imobiliária'], ['capt', 'Captei e vendi'], ['parceria', 'Parceria 50/50'], ['autonomo', 'Autônomo (100%)']].map((x, i) => '<label><input type="radio" name="div" value="' + x[0] + '"' + (i === 1 ? ' checked' : '') + '><span>' + x[1] + '</span></label>').join('') + '</div></div>' +
      campo('parceiro', 'Nome do parceiro (se houver)', '', 12) + '</div><div class="calc" id="calc"></div><div class="acts"><button class="btn primary block">Salvar negócio</button></div></form>');
    calcNegocio();
  }
  function divisaoDe(tipoDiv, parceiro) {
    const imob = db().perfil.pctImobiliaria, resto = 100 - imob, nomeImob = db().perfil.imobiliaria || 'Imobiliária';
    if (tipoDiv === 'autonomo') return [{ quem: 'Você', pct: 100, eu: true }];
    if (tipoDiv === 'sozinho') return [{ quem: nomeImob, pct: imob }, { quem: 'Você', pct: resto, eu: true }];
    if (tipoDiv === 'parceria') return [{ quem: nomeImob, pct: imob }, { quem: 'Você', pct: resto / 2, eu: true }, { quem: (parceiro || 'Parceiro') + ' (parceria)', pct: resto / 2 }];
    return [{ quem: nomeImob, pct: imob }, { quem: 'Você · captação', pct: resto / 2, eu: true }, { quem: 'Você · venda', pct: resto / 2, eu: true }];
  }
  function calcNegocio() {
    const f = $('form[data-form="negocio"]'); if (!f) return;
    const tipo = f.tipo.value, valor = Number(f.valor.value) || 0, pct = tipo === 'aluguel' ? 100 : Number(f.pct.value) || 0;
    f.pct.closest('label').style.display = tipo === 'aluguel' ? 'none' : '';
    const n = { tipo, valor, pct, divisao: divisaoDe(f.div.value, f.parceiro.value), parcelas: [] }, c = Dd.comissao(n);
    $('#calc').innerHTML = valor ? '<div class="calc-t"><span>Comissão total</span><b>' + money(c.total) + '</b></div>' + c.partes.map((p) => '<div class="calc-l' + (p.eu ? ' eu' : '') + '"><span>' + esc(p.quem) + ' · ' + p.pct + '%</span><b>' + money(p.valor) + '</b></div>').join('') + '<div class="calc-t eu"><span>Sua parte</span><b>' + money(c.meu) + '</b></div>' : '<p class="note">Digite o valor para ver a divisão.</p>';
  }

  /* ---------------- PDF ---------------- */
  async function gerarDoc(tipo, f, alvo) {
    alvo.innerHTML = '<p class="note">Gerando o PDF…</p>';
    try {
      const blob = await Pdf.gerar(tipo, f), url = URL.createObjectURL(blob), nome = Pdf.MODELOS[tipo].nome + (f.lead ? ' - ' + f.lead.nome : f.imovel ? ' - ' + f.imovel.titulo : '') + '.pdf';
      const file = typeof File !== 'undefined' ? new File([blob], nome, { type: 'application/pdf' }) : null;
      const podeCompart = file && navigator.canShare && navigator.canShare({ files: [file] });
      alvo.innerHTML = '<div class="pronto">' + ic('ok') + '<div><b>PDF pronto</b><small>' + esc(nome) + '</small></div></div><div class="acts"><a class="btn primary" href="' + url + '" target="_blank" rel="noopener">Abrir</a><a class="btn" href="' + url + '" download="' + esc(nome) + '">Baixar</a>' + (podeCompart ? '<button class="btn wa" type="button" data-act="compartilhar">' + ic('compart') + 'Enviar</button>' : '') + '</div>';
      gerarDoc.ult = file;
    } catch (e) { console.error(e); alvo.innerHTML = '<p class="err">Não consegui gerar o PDF. ' + esc(e.message || '') + '</p>'; }
  }

  /* ---------------- desenho ---------------- */
  function render() {
    const v = { hoje: viewHoje, leads: viewLeads, imoveis: viewImoveis, agenda: viewAgenda, docs: viewDocs, comissoes: viewComissoes, ajustes: viewAjustes }[S.tab] || viewHoje;
    const y = window.scrollY;
    $('#app').innerHTML = cabecalho() + '<main class="in main tab-' + S.tab + '">' + v() + '</main>' + nav();
    if (render.manter) window.scrollTo(0, y); render.manter = false;
    try { sessionStorage.setItem('cc.tab', S.tab); } catch (e) { /* ok */ }
  }
  function ir(tab, det) { S.tab = tab; S.det = det || null; S.busca = ''; render(); window.scrollTo(0, 0); }
  function anotar(l, txt, tipo) { l.hist.push({ id: Dd.rid(), data: hoje(), txt, tipo: tipo || 'nota' }); l.ultimo = hoje(); }

  /* ---------------- eventos ---------------- */
  document.addEventListener('click', (ev) => {
    const a = ev.target.closest('[data-act]'); if (!a) { if (ev.target.classList.contains('sheet-bg')) fecharFolha(); return; }
    const k = a.dataset.act, id = a.dataset.id;
    switch (k) {
      case 'tab': ir(a.dataset.t); break;
      case 'voltar': S.det = null; render(); window.scrollTo(0, 0); break;
      case 'abrir-lead': ir('leads', { t: 'lead', id }); break;
      case 'abrir-imovel': ir('imoveis', { t: 'imovel', id }); break;
      case 'leads-modo': S.leadsModo = a.dataset.v; render(); break;
      case 'perdidos': S.perdidos = !S.perdidos; render(); break;
      case 'filtro-im': S.filtroIm = a.dataset.v; render(); break;
      case 'fechar': fecharFolha(); break;
      case 'feito': folhaFeito(lead(id)); break;
      case 'novo-lead': folhaLead(null); break;
      case 'editar-lead': folhaLead(lead(id)); break;
      case 'novo-imovel': folhaImovel(); break;
      case 'nova-visita': folhaVisita({ lead: a.dataset.lead, imovel: a.dataset.imovel }); break;
      case 'como-foi': folhaComoFoi(db().visitas.find((v) => v.id === id)); break;
      case 'novo-negocio': folhaNegocio(); break;
      case 'wa-lead': { const l = lead(id); if (l) { anotar(l, 'Mensagem enviada pelo WhatsApp.', 'whatsapp'); salvar(); setTimeout(() => { render.manter = true; render(); }, 300); } break; }
      case 'enviou': { const l = lead(a.dataset.lead), im = imovel(a.dataset.im); if (l && im) { anotar(l, 'Enviei o imóvel “' + im.titulo + '” (' + im.bairro + ').', 'whatsapp'); if (l.etapa === 'novo') l.etapa = 'contato'; salvar(); setTimeout(() => { render.manter = true; render(); }, 300); } break; }
      case 'mover': {
        const l = lead(id), e = etapa(a.dataset.v); if (!l || l.etapa === e.k) break;
        l.etapa = e.k; anotar(l, 'Movido para ' + e.nome + '.', 'etapa'); salvar(e.k === 'fechado' ? 'Parabéns! Registre a comissão em Comissões.' : 'Movido para ' + e.nome); render.manter = true; render(); break;
      }
      case 'perder': { const m = prompt('Por que o lead foi perdido? (ex.: comprou com outro, sem crédito, desistiu)'); if (m === null) break; const l = lead(id); l.perdido = true; l.motivo = m || 'Sem motivo'; anotar(l, 'Marcado como perdido: ' + l.motivo, 'etapa'); salvar('Lead marcado como perdido'); render(); break; }
      case 'reativar': { const l = lead(id); l.perdido = false; l.retorno = hoje(); anotar(l, 'Lead reativado.', 'etapa'); salvar('Lead reativado'); render(); break; }
      case 'apagar-lead': if (confirm('Apagar este lead e o histórico dele?')) { db().leads = db().leads.filter((l) => l.id !== id); db().visitas = db().visitas.filter((v) => v.lead !== id); salvar('Lead apagado'); S.det = null; render(); } break;
      case 'receber': { const n = db().negocios.find((x) => x.id === a.dataset.n), p = n && n.parcelas.find((x) => x.id === a.dataset.p); if (p) { p.recebido = hoje(); salvar('Comissão marcada como recebida'); render.manter = true; render(); } break; }
      case 'doc': {
        const v = a.dataset.visita ? db().visitas.find((x) => x.id === a.dataset.visita) : null;
        folhaDoc(a.dataset.tipo, v ? { lead: v.lead, imovel: v.imovel, data: v.data, hora: v.hora } : { imovel: a.dataset.imovel, lead: S.det && S.det.t === 'lead' ? S.det.id : '' });
        if (v || a.dataset.imovel && a.dataset.tipo === 'ficha') { const f = $('form[data-form="doc"]'); if (f) f.requestSubmit(); }
        break;
      }
      case 'compartilhar': if (gerarDoc.ult) navigator.share({ files: [gerarDoc.ult], title: gerarDoc.ult.name }).catch(() => {}); break;
      case 'restaurar': if (confirm('Voltar todos os dados fictícios ao início? O que você mudou será apagado.')) { Dd.restaurar(); S.det = null; toast('Dados restaurados'); ir('hoje'); } break;
    }
  });
  document.addEventListener('submit', (ev) => {
    const f = ev.target, k = f.dataset.form; if (!k) return; ev.preventDefault();
    const fd = new FormData(f), g = (n) => String(fd.get(n) || '').trim();
    if (k === 'feito') {
      const l = lead(f.dataset.id), em = Number(g('em')) || 3;
      anotar(l, g('txt') || 'Contato feito.', 'nota'); l.retorno = g('data') || Dd.dia(em);
      if (l.etapa === 'novo') l.etapa = 'contato';
      salvar('Próximo retorno: ' + rel(l.retorno)); fecharFolha(); render.manter = true; render();
    } else if (k === 'nota') {
      const l = lead(f.dataset.id); if (!g('txt')) return; anotar(l, g('txt')); salvar(); render.manter = true; render();
    } else if (k === 'lead') {
      const busca = { finalidade: g('finalidade'), tipos: fd.getAll('tipos'), bairros: fd.getAll('bairros'), precoMax: Number(g('precoMax')) || 0, quartos: Number(g('quartos')) || 0 };
      if (f.dataset.id) { const l = lead(f.dataset.id); Object.assign(l, { nome: g('nome'), tel: g('tel'), origem: g('origem'), obs: g('obs'), busca }); salvar('Lead atualizado'); }
      else { const l = { id: Dd.rid(), nome: g('nome'), tel: g('tel'), origem: g('origem'), obs: g('obs'), busca, etapa: 'novo', criado: hoje(), ultimo: hoje(), retorno: hoje(), perdido: false, motivo: '', hist: [] }; anotar(l, 'Lead cadastrado (veio por ' + l.origem + ').', 'entrada'); db().leads.unshift(l); salvar('Lead criado. Retorno marcado para hoje.'); S.tab = 'leads'; S.det = { t: 'lead', id: l.id }; }
      fecharFolha(); render(); window.scrollTo(0, 0);
    } else if (k === 'imovel') {
      const im = { id: Dd.rid(), titulo: g('titulo'), tipo: g('tipo'), finalidade: g('finalidade'), preco: Number(g('preco')) || 0, bairro: g('bairro'), end: g('end') || 'Endereço a completar', cidade: db().perfil.cidade || 'Manaus', uf: db().perfil.uf, quartos: Number(g('quartos')) || 0, suites: 0, vagas: Number(g('vagas')) || 0, area: Number(g('area')) || 0, condominio: 0, iptu: 0, exclusivo: g('exclusivo'), status: 'disponivel', captado: hoje(), proprietario: { nome: g('prop') || 'Proprietário', tel: g('proptel') }, desc: g('desc') || '', cor: db().imoveis.length, fotos: 3 };
      db().imoveis.unshift(im); const n = ativos().filter((l) => Dd.compat(im, l.busca).nota >= 70).length;
      salvar(n ? 'Imóvel salvo. ' + n + ' lead' + (n > 1 ? 's têm' : ' tem') + ' esse perfil!' : 'Imóvel salvo'); fecharFolha(); ir('imoveis', { t: 'imovel', id: im.id });
    } else if (k === 'visita') {
      if (!g('lead') || !g('imovel')) { toast('Escolha o cliente e o imóvel.'); return; }
      const v = { id: Dd.rid(), lead: g('lead'), imovel: g('imovel'), data: g('data'), hora: g('hora'), status: 'agendada', feedback: '' }; db().visitas.push(v);
      const l = lead(v.lead), im = imovel(v.imovel); if (['novo', 'contato'].indexOf(l.etapa) >= 0) l.etapa = 'visita'; anotar(l, 'Visita agendada: ' + im.titulo + ' em ' + br(v.data) + ' às ' + v.hora + '.', 'visita'); l.retorno = v.data;
      salvar('Visita agendada'); fecharFolha(); render.manter = true; render();
    } else if (k === 'comofoi') {
      const v = db().visitas.find((x) => x.id === f.dataset.id), l = lead(v.lead), im = imovel(v.imovel);
      v.status = g('st'); v.feedback = g('fb');
      anotar(l, (v.status === 'realizada' ? 'Visitou ' : 'Não compareceu à visita de ') + im.titulo + (v.feedback ? ': ' + v.feedback : '.'), 'visita');
      const passo = g('passo'); l.retorno = Dd.dia(1); if (passo === 'proposta' && v.status === 'realizada') { l.etapa = 'proposta'; l.proposta = l.proposta || { imovel: im.id, valor: im.preco, pagamento: 'a definir' }; }
      salvar(v.status === 'realizada' ? 'Visita registrada. Retorno marcado para amanhã.' : 'Falta registrada. Retorno marcado para amanhã.'); fecharFolha(); render.manter = true; render();
    } else if (k === 'perfil') {
      const p = db().perfil; ['nome', 'creci', 'uf', 'imobiliaria', 'telefone', 'email'].forEach((x) => (p[x] = g(x))); p.pctPadrao = Number(g('pctPadrao')) || 6; p.pctImobiliaria = Number(g('pctImobiliaria')) || 0;
      salvar('Perfil salvo'); render();
    } else if (k === 'doc') {
      const tipo = f.dataset.tipo, dados = { lead: lead(g('lead')), imovel: imovel(g('imovel')), data: g('data'), hora: g('hora'), valor: Number(g('valor')) || 0, pagamento: g('pagamento'), validade: g('validade'), pct: Number(g('pct')) || 0 };
      gerarDoc(tipo, dados, $('#doc-res'));
    } else if (k === 'negocio') {
      const tipo = g('tipo'), nParc = Math.max(1, Math.min(12, Number(g('parcelas')) || 1));
      const n = { id: Dd.rid(), tipo, imovel: g('imovel'), lead: g('lead'), descricao: g('imovel') ? '' : (tipo === 'aluguel' ? 'Aluguel' : 'Venda') + ' · imóvel fora da carteira', valor: Number(g('valor')) || 0, pct: tipo === 'aluguel' ? 100 : Number(g('pct')) || 0, fechado: hoje(), divisao: divisaoDe(g('div'), g('parceiro')), parcelas: [] };
      const total = Dd.comissao(n).total;
      for (let i = 0; i < nParc; i++) { const d = new Date(g('primeira') + 'T12:00:00Z'); d.setUTCMonth(d.getUTCMonth() + i); n.parcelas.push({ id: Dd.rid(), valor: Math.round(total / nParc * 100) / 100, data: d.toISOString().slice(0, 10), recebido: '' }); }
      db().negocios.push(n); const im = imovel(n.imovel); if (im) im.status = tipo === 'aluguel' ? 'alugado' : 'vendido';
      const l = lead(n.lead); if (l) { l.etapa = 'fechado'; anotar(l, 'Negócio fechado: ' + money(n.valor) + '.', 'fechado'); }
      salvar('Negócio registrado. Sua parte: ' + money(Dd.comissao(n).meu)); fecharFolha(); render();
    }
  });
  document.addEventListener('input', (ev) => {
    const t = ev.target;
    if (t.id === 'busca') { S.busca = t.value; const pos = t.selectionStart; render(); const b = $('#busca'); if (b) { b.focus(); b.setSelectionRange(pos, pos); } }
    else if (t.closest('form[data-form="negocio"]')) calcNegocio();
  });
  document.addEventListener('change', (ev) => {
    const t = ev.target;
    if (t.dataset.campo === 'retorno') { const l = lead(t.dataset.id); l.retorno = t.value; salvar('Retorno: ' + (rel(t.value) || 'sem data')); render.manter = true; render(); }
    else if (t.dataset.campo === 'status') { const im = imovel(t.dataset.id); im.status = t.value; salvar('Situação atualizada'); render.manter = true; render(); }
    else if (t.closest('form[data-form="negocio"]')) calcNegocio();
  });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') fecharFolha(); });
  /* arrastar e soltar no funil (computador) */
  document.addEventListener('dragstart', (ev) => { const c = ev.target.closest && ev.target.closest('[data-drag]'); if (c) { ev.dataTransfer.setData('text/plain', c.dataset.drag); c.classList.add('arr'); } });
  document.addEventListener('dragover', (ev) => { const col = ev.target.closest && ev.target.closest('.col'); if (col) { ev.preventDefault(); col.classList.add('alvo'); } });
  document.addEventListener('dragleave', (ev) => { const col = ev.target.closest && ev.target.closest('.col'); if (col) col.classList.remove('alvo'); });
  document.addEventListener('drop', (ev) => {
    const col = ev.target.closest && ev.target.closest('.col'); if (!col) return; ev.preventDefault();
    const l = lead(ev.dataTransfer.getData('text/plain')), e = etapa(col.dataset.etapa); if (!l || l.etapa === e.k) { render(); return; }
    l.etapa = e.k; anotar(l, 'Movido para ' + e.nome + '.', 'etapa'); salvar('Movido para ' + e.nome); render.manter = true; render();
  });

  render();
  if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
})();
