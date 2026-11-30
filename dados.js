/* Chave Certa · dados da demonstração.
   Tudo é FICTÍCIO e fica só no navegador de quem está vendo (localStorage).
   As datas são calculadas a partir de hoje, então sempre há retornos para fazer, visitas hoje e comissões a receber.
   Nomes de pessoas, telefones, documentos e imóveis são inventados; os bairros são só referência de cidade. */
(function (root) {
  'use strict';
  const CHAVE = 'cc.db', VERSAO = 3;

  /* ---------- datas ---------- */
  const pad = (n) => String(n).padStart(2, '0');
  const hoje = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Manaus', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const dia = (n, base) => { const d = new Date((base || hoje()) + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const difDias = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);
  const rid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);

  /* ---------- semente ---------- */
  function semente() {
    const H = hoje();
    const perfil = { nome: 'Rafael Andrade', creci: '00000-F', uf: 'AM', imobiliaria: 'Imobiliária Exemplo', telefone: '(92) 90000-1000', email: 'rafael@chavecerta.demo', cidade: 'Manaus', pctPadrao: 6, pctImobiliaria: 40 };

    const I = (id, o) => Object.assign({ id, cidade: 'Manaus', uf: 'AM', status: 'disponivel', fotos: 3, captado: dia(-60), obs: '' }, o);
    const imoveis = [
      I('i1', { titulo: 'Apartamento com varanda gourmet', tipo: 'apartamento', finalidade: 'venda', preco: 620000, bairro: 'Adrianópolis', end: 'Rua das Mangueiras, 210, apto 802', quartos: 3, suites: 1, vagas: 2, area: 98, condominio: 850, iptu: 1900, exclusivo: dia(40), proprietario: { nome: 'Sérgio Lopes Viana', tel: '(92) 90000-2001' }, captado: dia(-50), desc: 'Andar alto, sol da manhã, varanda gourmet com churrasqueira. Lazer completo e portaria 24 h.', cor: 0 }),
      I('i2', { titulo: 'Casa em condomínio fechado', tipo: 'casa', finalidade: 'venda', preco: 1450000, bairro: 'Ponta Negra', end: 'Condomínio Jardim das Águas, casa 14', quartos: 4, suites: 3, vagas: 4, area: 280, condominio: 1200, iptu: 4200, exclusivo: dia(5), proprietario: { nome: 'Helena Prado Siqueira', tel: '(92) 90000-2002' }, captado: dia(-85), desc: 'Piscina, área gourmet e quintal. Rua tranquila, a 5 minutos da orla.', cor: 1 }),
      I('i3', { titulo: 'Apartamento perto do Parque 10', tipo: 'apartamento', finalidade: 'venda', preco: 340000, bairro: 'Parque 10 de Novembro', end: 'Av. das Acácias, 1500, bloco B, apto 304', quartos: 2, suites: 1, vagas: 1, area: 64, condominio: 520, iptu: 780, exclusivo: '', proprietario: { nome: 'Otávio Ribeiro Lima', tel: '(92) 90000-2003' }, captado: dia(-20), desc: 'Reformado, armários planejados. Aceita financiamento.', cor: 2 }),
      I('i4', { titulo: 'Apartamento mobiliado para alugar', tipo: 'apartamento', finalidade: 'aluguel', preco: 2800, bairro: 'Vieiralves', end: 'Rua Pará, 400, apto 1103', quartos: 2, suites: 1, vagas: 1, area: 70, condominio: 650, iptu: 90, exclusivo: '', proprietario: { nome: 'Lúcia Fernandes Costa', tel: '(92) 90000-2004' }, captado: dia(-12), desc: 'Mobiliado, pronto para morar. Aceita pet.', cor: 3 }),
      I('i5', { titulo: 'Casa térrea com quintal', tipo: 'casa', finalidade: 'venda', preco: 480000, bairro: 'Flores', end: 'Rua Ipê Roxo, 77', quartos: 3, suites: 1, vagas: 2, area: 150, condominio: 0, iptu: 1100, exclusivo: dia(25), status: 'reservado', proprietario: { nome: 'Joaquim Batista Neto', tel: '(92) 90000-2005' }, captado: dia(-70), desc: 'Quintal amplo com árvores frutíferas. Documentação em dia.', cor: 4 }),
      I('i6', { titulo: 'Studio no Centro', tipo: 'studio', finalidade: 'aluguel', preco: 1500, bairro: 'Centro', end: 'Rua Exemplo, 55, apto 205', quartos: 1, suites: 0, vagas: 0, area: 32, condominio: 300, iptu: 40, exclusivo: '', proprietario: { nome: 'Marta Souza Rocha', tel: '(92) 90000-2006' }, captado: dia(-8), desc: 'Perto de tudo, ideal para estudante ou investidor.', cor: 5 }),
      I('i7', { titulo: 'Apartamento vista rio', tipo: 'apartamento', finalidade: 'venda', preco: 890000, bairro: 'Ponta Negra', end: 'Av. do Rio, 3000, apto 1501', quartos: 3, suites: 3, vagas: 2, area: 120, condominio: 1300, iptu: 2600, exclusivo: dia(70), proprietario: { nome: 'Fábio Teixeira Duarte', tel: '(92) 90000-2007' }, captado: dia(-15), desc: 'Vista para o rio, três suítes, andar alto.', cor: 6 }),
      I('i8', { titulo: 'Terreno plano', tipo: 'terreno', finalidade: 'venda', preco: 260000, bairro: 'Tarumã', end: 'Ramal Exemplo, lote 9', quartos: 0, suites: 0, vagas: 0, area: 450, condominio: 0, iptu: 300, exclusivo: '', proprietario: { nome: 'Renato Alves Pinto', tel: '(92) 90000-2008' }, captado: dia(-40), desc: 'Escritura em dia, pronto para construir.', cor: 7 }),
      I('i9', { titulo: 'Sala comercial', tipo: 'comercial', finalidade: 'aluguel', preco: 3200, bairro: 'Aleixo', end: 'Av. Exemplo, 900, sala 504', quartos: 0, suites: 0, vagas: 1, area: 45, condominio: 700, iptu: 150, exclusivo: '', proprietario: { nome: 'Cláudia Menezes Rocha', tel: '(92) 90000-2009' }, captado: dia(-30), desc: 'Sala com banheiro e copa, prédio com recepção.', cor: 8 }),
      I('i10', { titulo: 'Apartamento compacto', tipo: 'apartamento', finalidade: 'venda', preco: 295000, bairro: 'Dom Pedro', end: 'Rua Exemplo, 120, apto 402', quartos: 2, suites: 0, vagas: 1, area: 58, condominio: 420, iptu: 600, exclusivo: '', status: 'vendido', proprietario: { nome: 'Paulo César Aguiar', tel: '(92) 90000-2010' }, captado: dia(-120), desc: 'Vendido em parceria.', cor: 9 })
    ];

    const hist = (lista) => lista.map((h) => ({ id: rid(), data: dia(h[0]), txt: h[1], tipo: h[2] || 'nota' }));
    const L = (id, o) => Object.assign({ id, criado: dia(-30), perdido: false, motivo: '', hist: [] }, o);
    const leads = [
      L('l1', { nome: 'Camila Rocha Santos', tel: '(92) 90000-3001', origem: 'Instagram', etapa: 'novo', criado: dia(0), ultimo: dia(0), retorno: dia(0), busca: { finalidade: 'venda', tipos: ['apartamento'], bairros: ['Adrianópolis', 'Vieiralves'], precoMax: 650000, quartos: 3 }, hist: hist([[0, 'Chegou pelo anúncio do apartamento de Adrianópolis no Instagram.', 'entrada']]) }),
      L('l2', { nome: 'Bruno Henrique Lima', tel: '(92) 90000-3002', origem: 'Portal', etapa: 'novo', criado: dia(-1), ultimo: dia(-1), retorno: dia(-1), busca: { finalidade: 'aluguel', tipos: ['apartamento', 'studio'], bairros: ['Centro', 'Vieiralves'], precoMax: 3000, quartos: 1 }, hist: hist([[-1, 'Pediu fotos do studio no Centro pelo portal.', 'entrada']]) }),
      L('l3', { nome: 'Patrícia Gomes Ferreira', tel: '(92) 90000-3003', origem: 'Indicação', etapa: 'contato', criado: dia(-6), ultimo: dia(-6), retorno: dia(-2), busca: { finalidade: 'venda', tipos: ['casa'], bairros: ['Ponta Negra', 'Flores'], precoMax: 1500000, quartos: 4 }, obs: 'Indicada pelo Sérgio (proprietário do i1). Quer casa com piscina.', hist: hist([[-6, 'Primeira conversa por telefone. Família com 3 filhos.', 'ligacao'], [-6, 'Combinei de mandar opções de casas em condomínio.']]) }),
      L('l4', { nome: 'Diego Martins Alves', tel: '(92) 90000-3004', origem: 'Site', etapa: 'contato', criado: dia(-10), ultimo: dia(-9), retorno: dia(1), busca: { finalidade: 'venda', tipos: ['apartamento'], bairros: ['Parque 10 de Novembro', 'Aleixo', 'Dom Pedro'], precoMax: 380000, quartos: 2 }, obs: 'Primeiro imóvel, vai usar FGTS.', hist: hist([[-10, 'Preencheu o formulário do site.', 'entrada'], [-9, 'Simulação de financiamento enviada.', 'whatsapp']]) }),
      L('l5', { nome: 'Fernanda Oliveira Cruz', tel: '(92) 90000-3005', origem: 'Placa', etapa: 'visita', criado: dia(-12), ultimo: dia(-2), retorno: dia(0), busca: { finalidade: 'venda', tipos: ['apartamento'], bairros: ['Ponta Negra'], precoMax: 950000, quartos: 3 }, hist: hist([[-12, 'Ligou pela placa na frente do prédio.', 'ligacao'], [-2, 'Visita marcada para hoje à tarde.', 'whatsapp']]) }),
      L('l6', { nome: 'Gustavo Pereira Nunes', tel: '(92) 90000-3006', origem: 'Indicação', etapa: 'visita', criado: dia(-15), ultimo: dia(-11), retorno: dia(-3), busca: { finalidade: 'venda', tipos: ['apartamento'], bairros: ['Adrianópolis', 'Parque 10 de Novembro'], precoMax: 700000, quartos: 3 }, hist: hist([[-15, 'Indicação de cliente antigo.', 'entrada'], [-11, 'Visitou o apto de Adrianópolis. Gostou, vai conversar com a esposa.', 'visita']]) }),
      L('l7', { nome: 'Larissa Moura Campos', tel: '(92) 90000-3007', origem: 'Instagram', etapa: 'proposta', criado: dia(-25), ultimo: dia(-1), retorno: dia(1), busca: { finalidade: 'venda', tipos: ['apartamento'], bairros: ['Parque 10 de Novembro'], precoMax: 350000, quartos: 2 }, proposta: { imovel: 'i3', valor: 325000, pagamento: 'Financiamento + FGTS, R$ 65.000 de entrada' }, hist: hist([[-25, 'Veio pelo Instagram.', 'entrada'], [-18, 'Visitou o apto do Parque 10.', 'visita'], [-1, 'Proposta de R$ 325 mil enviada ao proprietário.', 'proposta']]) }),
      L('l8', { nome: 'Rodrigo Teixeira Brandão', tel: '(92) 90000-3008', origem: 'Portal', etapa: 'documentacao', criado: dia(-40), ultimo: dia(-3), retorno: dia(2), busca: { finalidade: 'venda', tipos: ['casa'], bairros: ['Flores'], precoMax: 500000, quartos: 3 }, proposta: { imovel: 'i5', valor: 470000, pagamento: 'À vista, sinal de R$ 47.000' }, hist: hist([[-40, 'Contato pelo portal.', 'entrada'], [-30, 'Visitou a casa de Flores.', 'visita'], [-10, 'Proposta aceita por R$ 470 mil.', 'proposta'], [-3, 'Aguardando certidões do vendedor.']]) }),
      L('l9', { nome: 'Aline Barros Freitas', tel: '(92) 90000-3009', origem: 'Indicação', etapa: 'fechado', criado: dia(-90), ultimo: dia(-20), retorno: '', busca: { finalidade: 'venda', tipos: ['apartamento'], bairros: ['Dom Pedro'], precoMax: 300000, quartos: 2 }, hist: hist([[-60, 'Comprou o apto do Dom Pedro.', 'fechado']]) }),
      L('l10', { nome: 'Marcelo Costa Ribeiro', tel: '(92) 90000-3010', origem: 'Site', etapa: 'contato', criado: dia(-20), ultimo: dia(-14), retorno: dia(-7), busca: { finalidade: 'aluguel', tipos: ['comercial'], bairros: ['Aleixo', 'Adrianópolis'], precoMax: 3500, quartos: 0 }, obs: 'Abrindo um consultório.', hist: hist([[-20, 'Pediu salas comerciais.', 'entrada'], [-14, 'Mandei 2 opções, sem resposta.', 'whatsapp']]) }),
      L('l11', { nome: 'Juliana Araújo Mendes', tel: '(92) 90000-3011', origem: 'Instagram', etapa: 'novo', criado: dia(-3), ultimo: dia(-3), retorno: dia(-2), busca: { finalidade: 'aluguel', tipos: ['apartamento'], bairros: ['Vieiralves', 'Adrianópolis'], precoMax: 3000, quartos: 2 }, hist: hist([[-3, 'Comentou no post do apto mobiliado.', 'entrada']]) }),
      L('l12', { nome: 'Thiago Lopes Andrade', tel: '(92) 90000-3012', origem: 'Placa', etapa: 'visita', criado: dia(-8), ultimo: dia(-1), retorno: dia(3), busca: { finalidade: 'venda', tipos: ['terreno'], bairros: ['Tarumã'], precoMax: 300000, quartos: 0 }, hist: hist([[-8, 'Viu a placa no terreno.', 'ligacao'], [-1, 'Visita marcada para quinta.', 'whatsapp']]) }),
      L('l13', { nome: 'Renata Dias Moreira', tel: '(92) 90000-3013', origem: 'Portal', etapa: 'contato', criado: dia(-35), ultimo: dia(-30), retorno: dia(-25), perdido: true, motivo: 'Comprou com outro corretor', busca: { finalidade: 'venda', tipos: ['apartamento'], bairros: ['Ponta Negra'], precoMax: 800000, quartos: 3 }, hist: hist([[-35, 'Contato pelo portal.', 'entrada'], [-30, 'Não respondeu mais.']]) }),
      L('l14', { nome: 'Eduardo Farias Santos', tel: '(92) 90000-3014', origem: 'Indicação', etapa: 'fechado', criado: dia(-75), ultimo: dia(-35), retorno: '', busca: { finalidade: 'aluguel', tipos: ['apartamento'], bairros: ['Vieiralves'], precoMax: 3000, quartos: 2 }, hist: hist([[-40, 'Alugou apartamento no Vieiralves (fora da carteira atual).', 'fechado']]) })
    ];

    const V = (id, o) => Object.assign({ id, status: 'agendada', feedback: '' }, o);
    const visitas = [
      V('v1', { lead: 'l5', imovel: 'i7', data: dia(0), hora: '15:30' }),
      V('v2', { lead: 'l3', imovel: 'i2', data: dia(0), hora: '18:00' }),
      V('v3', { lead: 'l12', imovel: 'i8', data: dia(3), hora: '09:00' }),
      V('v4', { lead: 'l4', imovel: 'i3', data: dia(2), hora: '17:00' }),
      V('v5', { lead: 'l6', imovel: 'i1', data: dia(-11), hora: '10:00', status: 'realizada', feedback: 'Gostou da varanda, achou o condomínio caro.' }),
      V('v6', { lead: 'l7', imovel: 'i3', data: dia(-18), hora: '16:00', status: 'realizada', feedback: 'Adorou. Quer fazer proposta.' }),
      V('v7', { lead: 'l8', imovel: 'i5', data: dia(-30), hora: '11:00', status: 'realizada', feedback: 'Fechou proposta na hora.' }),
      V('v8', { lead: 'l10', imovel: 'i9', data: dia(-9), hora: '14:00', status: 'faltou', feedback: 'Não apareceu e não avisou.' })
    ];

    /* Negócios e comissões. divisao: partes da comissão; "eu" marca o que é do corretor. parcelas: recebimentos. */
    const N = (id, o) => Object.assign({ id }, o);
    const negocios = [
      N('n1', { imovel: 'i10', lead: 'l9', tipo: 'venda', valor: 295000, pct: 6, fechado: dia(-60), divisao: [{ quem: 'Imobiliária Exemplo', pct: 40 }, { quem: 'Você · captação', pct: 30, eu: true }, { quem: 'Você · venda', pct: 30, eu: true }], parcelas: [{ id: 'p1', valor: 17700, data: dia(-45), recebido: dia(-44) }] }),
      N('n2', { imovel: '', descricao: 'Aluguel · apto no Vieiralves (fora da carteira)', lead: 'l14', tipo: 'aluguel', valor: 2600, pct: 100, fechado: dia(-35), divisao: [{ quem: 'Imobiliária Exemplo', pct: 40 }, { quem: 'Você', pct: 60, eu: true }], parcelas: [{ id: 'p2', valor: 2600, data: dia(-30), recebido: dia(-30) }] }),
      N('n3', { imovel: 'i5', lead: 'l8', tipo: 'venda', valor: 470000, pct: 6, fechado: '', previsto: dia(15), divisao: [{ quem: 'Imobiliária Exemplo', pct: 40 }, { quem: 'Você · venda', pct: 30, eu: true }, { quem: 'Juliana Matos (parceira, captação)', pct: 30 }], parcelas: [{ id: 'p3', valor: 14100, data: dia(15), recebido: '' }, { id: 'p4', valor: 14100, data: dia(45), recebido: '' }] }),
      N('n4', { imovel: '', descricao: 'Venda · casa no Aleixo (carteira antiga)', lead: '', tipo: 'venda', valor: 720000, pct: 5, fechado: dia(-100), divisao: [{ quem: 'Imobiliária Exemplo', pct: 40 }, { quem: 'Você · venda', pct: 60, eu: true }], parcelas: [{ id: 'p5', valor: 12000, data: dia(-90), recebido: dia(-88) }, { id: 'p6', valor: 12000, data: dia(-60), recebido: dia(-58) }, { id: 'p7', valor: 12000, data: dia(-10), recebido: '' }] }),
      N('n5', { imovel: '', descricao: 'Venda · apto no Flores (carteira antiga)', lead: '', tipo: 'venda', valor: 410000, pct: 6, fechado: dia(-140), divisao: [{ quem: 'Imobiliária Exemplo', pct: 40 }, { quem: 'Você · captação', pct: 30, eu: true }, { quem: 'Marcos Lima (parceiro, venda)', pct: 30 }], parcelas: [{ id: 'p8', valor: 24600, data: dia(-125), recebido: dia(-124) }] })
    ];
    return { versao: VERSAO, perfil, imoveis, leads, visitas, negocios };
  }

  /* ---------- armazenamento ---------- */
  let db = null; const ouvintes = [];
  function carregar() {
    try { db = JSON.parse(localStorage.getItem(CHAVE) || 'null'); } catch (e) { db = null; }
    if (!db || db.versao !== VERSAO) { db = semente(); salvar(); }
    return db;
  }
  function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(db)); } catch (e) { /* sem armazenamento: segue só em memória */ } ouvintes.forEach((f) => f()); }
  function restaurar() { db = semente(); salvar(); }

  /* ---------- regras ---------- */
  const ETAPAS = [
    { k: 'novo', nome: 'Novos', cor: '#5B6BB5' },
    { k: 'contato', nome: 'Em contato', cor: '#2F86C9' },
    { k: 'visita', nome: 'Visita', cor: '#14A3A3' },
    { k: 'proposta', nome: 'Proposta', cor: '#E0A21B' },
    { k: 'documentacao', nome: 'Documentação', cor: '#E8734A' },
    { k: 'fechado', nome: 'Fechado', cor: '#2E9E5B' }
  ];
  /* comissão total, partes e o que é do corretor */
  function comissao(n) {
    const total = n.tipo === 'aluguel' && n.pct === 100 ? n.valor : n.valor * n.pct / 100;
    const partes = n.divisao.map((d) => Object.assign({}, d, { valor: total * d.pct / 100 }));
    const meu = partes.filter((p) => p.eu).reduce((s, p) => s + p.valor, 0);
    const parcelas = n.parcelas.map((p) => {
      const minha = total ? p.valor * meu / total : 0;
      const st = p.recebido ? 'recebida' : (p.data < hoje() ? 'atrasada' : 'a receber');
      return Object.assign({}, p, { minha, status: st });
    });
    return { total, partes, meu, parcelas };
  }
  /* compatibilidade imóvel × busca do cliente, de 0 a 100, com os motivos */
  function compat(im, b) {
    if (!b || im.status === 'vendido') return { nota: 0, motivos: [] };
    if (b.finalidade && im.finalidade !== b.finalidade) return { nota: 0, motivos: [] };
    let nota = 0; const ok = [], falta = [];
    if (!b.tipos || !b.tipos.length || b.tipos.indexOf(im.tipo) >= 0) { nota += 30; ok.push('tipo'); } else falta.push('outro tipo');
    if (!b.precoMax || im.preco <= b.precoMax) { nota += 30; ok.push('no orçamento'); }
    else if (im.preco <= b.precoMax * 1.1) { nota += 15; falta.push('até 10% acima do orçamento'); } else falta.push('acima do orçamento');
    if (!b.bairros || !b.bairros.length || b.bairros.indexOf(im.bairro) >= 0) { nota += 25; ok.push('bairro'); } else falta.push('outro bairro');
    if (!b.quartos || im.quartos >= b.quartos) { nota += 15; if (b.quartos) ok.push(b.quartos + '+ quartos'); } else falta.push('menos quartos');
    return { nota, ok, falta };
  }

  root.Dados = { carregar, salvar, restaurar, get db() { return db; }, ouvir: (f) => ouvintes.push(f), hoje, dia, difDias, rid, ETAPAS, comissao, compat, pad };
})(window);
