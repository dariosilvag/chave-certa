/* Documentos em PDF (pdfmake, carregado só quando precisa).
   Modelos de demonstração: o corretor deve revisar os textos com seu jurídico/CRECI antes de usar de verdade. */
(function (root) {
  'use strict';
  const D = () => root.Dados.db;
  const money = (v) => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const extenso = (iso) => { if (!iso) return '____ de __________ de ______'; const [a, m, d] = iso.split('-'); return Number(d) + ' de ' + MES[Number(m) - 1] + ' de ' + a; };
  const br = (iso) => (iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4) : '___/___/______');
  const linha = (t) => (t && String(t).trim() ? String(t) : '______________________________');

  let carregando = null;
  function carregar() {
    if (root.pdfMake && root.pdfMake.vfs) return Promise.resolve();
    if (carregando) return carregando;
    const js = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Não consegui carregar ' + src)); document.head.appendChild(s); });
    carregando = js('/vendor/pdfmake.min.js').then(() => js('/vendor/vfs_ebg.js'));
    return carregando;
  }
  function cabecalho() {
    const p = D().perfil;
    return [
      { columns: [
        { stack: [{ text: p.nome.toUpperCase(), style: 'nome' }, { text: 'Corretor de imóveis · CRECI ' + p.creci + '/' + p.uf + (p.imobiliaria ? ' · ' + p.imobiliaria : ''), style: 'sub' }] },
        { stack: [{ text: p.telefone, alignment: 'right', style: 'sub' }, { text: p.email, alignment: 'right', style: 'sub' }], width: 170 }
      ] },
      { canvas: [{ type: 'line', x1: 0, y1: 6, x2: 515, y2: 6, lineWidth: 1.2, lineColor: '#1C2752' }, { type: 'line', x1: 0, y1: 9, x2: 515, y2: 9, lineWidth: .5, lineColor: '#E8734A' }], margin: [0, 0, 0, 18] }
    ];
  }
  function assinaturas(lista) {
    return { margin: [0, 34, 0, 0], columns: lista.map((a) => ({ stack: [{ canvas: [{ type: 'line', x1: 10, y1: 0, x2: 230, y2: 0, lineWidth: .7 }] }, { text: a[0], alignment: 'center', bold: true, margin: [0, 4, 0, 0] }, { text: a[1], alignment: 'center', style: 'sub' }] })) };
  }
  function doc(titulo, corpo) {
    return {
      pageSize: 'A4', pageMargins: [40, 40, 40, 56], defaultStyle: { font: 'EBG', fontSize: 11.5, lineHeight: 1.3 },
      info: { title: titulo },
      footer: (pg, tot) => ({ columns: [{ text: 'Modelo de demonstração · Chave Certa · dados fictícios', style: 'rod' }, { text: pg + '/' + tot, alignment: 'right', style: 'rod' }], margin: [40, 18, 40, 0] }),
      content: cabecalho().concat([{ text: titulo.toUpperCase(), style: 'tit' }]).concat(corpo),
      styles: { nome: { fontSize: 17, bold: true, color: '#1C2752', characterSpacing: 1 }, sub: { fontSize: 9.5, color: '#5B6670' }, tit: { fontSize: 16, bold: true, alignment: 'center', color: '#1C2752', characterSpacing: 1.5, margin: [0, 4, 0, 16] }, h: { fontSize: 10, bold: true, color: '#E8734A', characterSpacing: 1.2, margin: [0, 12, 0, 4] }, rod: { fontSize: 8.5, color: '#8A949E' } }
    };
  }
  const tabela = (pares) => ({ table: { widths: [130, '*'], body: pares.map((p) => [{ text: p[0], color: '#5B6670' }, { text: linha(p[1]) }]) }, layout: { hLineColor: '#E2DDD0', vLineWidth: () => 0, hLineWidth: (i) => (i === 0 ? 0 : .5), paddingTop: () => 4, paddingBottom: () => 4 } });
  const descImovel = (im) => im ? im.titulo + ' · ' + im.end + ', ' + im.bairro + ', ' + im.cidade + '/' + im.uf : '';

  /* ---------- modelos ---------- */
  const MODELOS = {
    visita: {
      nome: 'Ficha de visita', desc: 'O cliente assina que conheceu o imóvel por você. Protege sua comissão se ele tentar comprar direto com o dono.',
      campos: ['lead', 'imovel', 'data', 'hora'],
      montar: (f) => doc('Ficha de visita', [
        { text: 'Declaro, para os devidos fins, que visitei o imóvel abaixo, que me foi apresentado pelo corretor identificado no cabeçalho, e que tomei conhecimento das suas características, valor e condições por meio dele.' },
        { text: 'VISITANTE', style: 'h' }, tabela([['Nome', f.lead && f.lead.nome], ['CPF', ''], ['Telefone', f.lead && f.lead.tel]]),
        { text: 'IMÓVEL VISITADO', style: 'h' }, tabela([['Imóvel', descImovel(f.imovel)], ['Valor anunciado', f.imovel && (money(f.imovel.preco) + (f.imovel.finalidade === 'aluguel' ? '/mês' : ''))], ['Data e hora', br(f.data) + ' às ' + (f.hora || '____')]]),
        { text: 'Comprometo-me a tratar qualquer negociação deste imóvel, pelo prazo de 12 (doze) meses, por intermédio do corretor que o apresentou, sob pena de pagamento da comissão devida (art. 727 do Código Civil).', margin: [0, 14, 0, 0] },
        { text: 'Impressões do visitante (opcional): ______________________________________________________________', margin: [0, 12, 0, 0] },
        assinaturas([[f.lead ? f.lead.nome : 'Visitante', 'Visitante'], [D().perfil.nome, 'Corretor · CRECI ' + D().perfil.creci]])
      ])
    },
    proposta: {
      nome: 'Proposta de compra', desc: 'Formaliza o valor e a forma de pagamento oferecidos ao proprietário.',
      campos: ['lead', 'imovel', 'valor', 'pagamento', 'validade'],
      montar: (f) => doc('Proposta de compra', [
        { text: 'Pela presente, o proponente abaixo apresenta ao proprietário, por intermédio do corretor identificado no cabeçalho, proposta para a compra do imóvel descrito, nas seguintes condições:' },
        { text: 'PROPONENTE', style: 'h' }, tabela([['Nome', f.lead && f.lead.nome], ['CPF', ''], ['Telefone', f.lead && f.lead.tel]]),
        { text: 'IMÓVEL', style: 'h' }, tabela([['Imóvel', descImovel(f.imovel)], ['Proprietário', f.imovel && f.imovel.proprietario.nome], ['Valor anunciado', f.imovel && money(f.imovel.preco)]]),
        { text: 'CONDIÇÕES PROPOSTAS', style: 'h' }, tabela([['Valor ofertado', f.valor ? money(f.valor) : ''], ['Forma de pagamento', f.pagamento], ['Validade da proposta', f.validade ? 'até ' + br(f.validade) : '']]),
        { text: 'A aceitação desta proposta deverá ser feita por escrito pelo proprietário dentro do prazo de validade. Aceita a proposta, as partes formalizarão o compromisso de compra e venda e o sinal (arras).', margin: [0, 14, 0, 0] },
        { text: 'Manaus, ' + extenso(root.Dados.hoje()) + '.', margin: [0, 14, 0, 0] },
        assinaturas([[f.lead ? f.lead.nome : 'Proponente', 'Proponente'], [f.imovel ? f.imovel.proprietario.nome : 'Proprietário', 'Ciente / aceite do proprietário']])
      ])
    },
    sinal: {
      nome: 'Recibo de sinal (arras)', desc: 'Comprova o pagamento do sinal pelo comprador ao vendedor.',
      campos: ['lead', 'imovel', 'valor', 'pagamento', 'data'],
      montar: (f) => doc('Recibo de sinal e princípio de pagamento', [
        { text: [ 'Recebi de ', { text: linha(f.lead && f.lead.nome), bold: true }, ' a importância de ', { text: f.valor ? money(f.valor) : '________', bold: true }, ', paga em ' + br(f.data) + ' por ' + linha(f.pagamento) + ', a título de sinal e princípio de pagamento (arras confirmatórias, arts. 417 a 420 do Código Civil) pela compra do imóvel abaixo.' ] },
        { text: 'IMÓVEL', style: 'h' }, tabela([['Imóvel', descImovel(f.imovel)], ['Preço total ajustado', f.lead && f.lead.proposta ? money(f.lead.proposta.valor) : '']]),
        { text: 'O valor do sinal será abatido do preço total. O saldo será pago conforme o compromisso de compra e venda a ser assinado pelas partes.', margin: [0, 14, 0, 0] },
        { text: 'Manaus, ' + extenso(f.data || root.Dados.hoje()) + '.', margin: [0, 14, 0, 0] },
        assinaturas([[f.imovel ? f.imovel.proprietario.nome : 'Vendedor', 'Vendedor (recebedor)'], [D().perfil.nome, 'Corretor interveniente']])
      ])
    },
    autorizacao: {
      nome: 'Autorização de venda', desc: 'O proprietário autoriza você a anunciar e vender, com ou sem exclusividade.',
      campos: ['imovel', 'pct', 'validade'],
      montar: (f) => doc('Autorização de venda', [
        { text: [ 'Pelo presente instrumento, o proprietário abaixo autoriza o corretor identificado no cabeçalho a promover, ', { text: 'com exclusividade', bold: true }, ', a venda do imóvel descrito, podendo anunciá-lo, apresentá-lo a interessados e receber propostas.' ] },
        { text: 'PROPRIETÁRIO', style: 'h' }, tabela([['Nome', f.imovel && f.imovel.proprietario.nome], ['CPF', ''], ['Telefone', f.imovel && f.imovel.proprietario.tel]]),
        { text: 'IMÓVEL E CONDIÇÕES', style: 'h' }, tabela([['Imóvel', descImovel(f.imovel)], ['Valor de venda', f.imovel && money(f.imovel.preco)], ['Comissão', (f.pct || D().perfil.pctPadrao) + '% sobre o valor da venda, paga pelo vendedor na assinatura da escritura ou do compromisso'], ['Prazo da exclusividade', f.validade ? 'até ' + br(f.validade) : '']]),
        { text: 'Durante o prazo de exclusividade, a comissão será devida ainda que o negócio seja realizado diretamente pelo proprietário ou por outro intermediário (art. 726 do Código Civil).', margin: [0, 14, 0, 0] },
        { text: 'Manaus, ' + extenso(root.Dados.hoje()) + '.', margin: [0, 14, 0, 0] },
        assinaturas([[f.imovel ? f.imovel.proprietario.nome : 'Proprietário', 'Proprietário'], [D().perfil.nome, 'Corretor · CRECI ' + D().perfil.creci]])
      ])
    },
    ficha: {
      nome: 'Ficha do imóvel', desc: 'Apresentação do imóvel com imagem e características para enviar ao cliente.',
      campos: ['imovel'],
      montar: (f, img) => doc(f.imovel ? f.imovel.titulo : 'Ficha do imóvel', [
        img ? { image: img, width: 515, margin: [0, 0, 0, 12] } : { text: '' },
        { columns: [{ text: f.imovel ? money(f.imovel.preco) + (f.imovel.finalidade === 'aluguel' ? '/mês' : '') : '', fontSize: 22, bold: true, color: '#E8734A' }, { text: f.imovel ? f.imovel.bairro + ' · ' + f.imovel.cidade + '/' + f.imovel.uf : '', alignment: 'right', margin: [0, 8, 0, 0], color: '#5B6670' }] },
        { text: f.imovel ? f.imovel.desc : '', margin: [0, 10, 0, 6] },
        f.imovel ? tabela([['Área', f.imovel.area + ' m²'], ['Quartos', f.imovel.quartos ? f.imovel.quartos + (f.imovel.suites ? ' (' + f.imovel.suites + ' suíte' + (f.imovel.suites > 1 ? 's' : '') + ')' : '') : '—'], ['Vagas', String(f.imovel.vagas || '—')], ['Condomínio', f.imovel.condominio ? money(f.imovel.condominio) + '/mês' : '—'], ['IPTU', f.imovel.iptu ? money(f.imovel.iptu) + '/ano' : '—']]) : { text: '' },
        { text: 'Imagem ilustrativa. Agende uma visita: ' + D().perfil.telefone, style: 'sub', margin: [0, 12, 0, 0] }
      ])
    }
  };

  async function gerar(tipo, f) {
    await carregar();
    const m = MODELOS[tipo]; let img = null;
    if (tipo === 'ficha' && f.imovel) img = await root.Casa.png(f.imovel, 0, 1000);
    const def = m.montar(f, img);
    return new Promise((ok) => root.pdfMake.createPdf(def).getBlob(ok));
  }
  root.Pdf = { MODELOS, gerar };
})(window);
