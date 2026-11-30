/* Ilustrações dos imóveis (no lugar de fotos, na demonstração): fachada, sala e quarto/planta, em SVG.
   Cores variam por imóvel. Nenhuma foto real é usada. */
(function (root) {
  'use strict';
  const PAL = [
    ['#F6D7B0', '#E8734A', '#2F4A7A'], ['#D9EAD3', '#3F8F6B', '#24405F'], ['#E6DDF4', '#7B5EA7', '#2E2A55'], ['#FBE3D6', '#C65D3B', '#3A3A3A'],
    ['#DCEBF6', '#2F86C9', '#1C2752'], ['#F4E7C5', '#B98B2E', '#4A3A20'], ['#D6EFEF', '#14A3A3', '#1F3B4D'], ['#E3EED8', '#6E9B3D', '#38451F'],
    ['#E9E4F2', '#5B6BB5', '#26304F'], ['#F2E0E0', '#B44C5A', '#3B2329']
  ];
  const ceu = (id, a, b) => '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient></defs>';
  function janelas(x, y, cols, rows, w, h, gx, gy, cor) {
    let s = ''; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) s += '<rect x="' + (x + c * (w + gx)) + '" y="' + (y + r * (h + gy)) + '" width="' + w + '" height="' + h + '" rx="2" fill="' + cor + '" opacity="' + (((r * 7 + c * 3) % 5) ? .85 : .45) + '"/>';
    return s;
  }
  function fachada(tipo, p, uid) {
    const [claro, forte, escuro] = p;
    let s = ceu('c' + uid, '#BFE3F5', '#F3FAFD') + '<rect width="400" height="260" fill="url(#c' + uid + ')"/>' +
      '<circle cx="335" cy="52" r="22" fill="#FFD66B" opacity=".9"/><ellipse cx="90" cy="50" rx="38" ry="12" fill="#fff" opacity=".85"/><ellipse cx="120" cy="44" rx="26" ry="10" fill="#fff" opacity=".85"/>' +
      '<rect y="215" width="400" height="45" fill="#9CCB7E"/><rect y="215" width="400" height="6" fill="#86B868"/>';
    const arvore = (x, k) => '<rect x="' + (x - 3) + '" y="' + (180 * k + 20) + '" width="6" height="' + (40 - 20 * (k - 1)) + '" fill="#7A5A3A"/><circle cx="' + x + '" cy="' + (175 * k + 12) + '" r="' + (22 * k) + '" fill="#4F9A5A"/><circle cx="' + (x + 10) + '" cy="' + (170 * k + 8) + '" r="' + (14 * k) + '" fill="#5FB06A"/>';
    if (tipo === 'apartamento' || tipo === 'studio') {
      const alto = tipo === 'studio' ? 120 : 175;
      s += '<rect x="130" y="' + (215 - alto) + '" width="140" height="' + alto + '" fill="' + claro + '" stroke="' + escuro + '" stroke-opacity=".15"/>' +
        '<rect x="130" y="' + (215 - alto) + '" width="140" height="10" fill="' + forte + '"/>' +
        janelas(146, 215 - alto + 22, 4, Math.floor((alto - 50) / 26), 22, 16, 9, 10, '#8EC5E8') +
        '<rect x="185" y="185" width="30" height="30" fill="' + escuro + '"/><rect x="60" y="150" width="60" height="65" fill="' + claro + '" opacity=".6"/><rect x="285" y="130" width="70" height="85" fill="' + claro + '" opacity=".55"/>' + arvore(345, 1) + arvore(70, 1);
    } else if (tipo === 'casa') {
      s += '<rect x="105" y="130" width="190" height="85" fill="' + claro + '"/><polygon points="92,134 200,70 308,134" fill="' + forte + '"/>' +
        '<rect x="185" y="160" width="32" height="55" rx="2" fill="' + escuro + '"/><circle cx="210" cy="190" r="2" fill="#FFD66B"/>' +
        '<rect x="125" y="150" width="42" height="32" rx="2" fill="#8EC5E8"/><rect x="235" y="150" width="42" height="32" rx="2" fill="#8EC5E8"/>' +
        '<path d="M146 150v32M125 166h42M256 150v32M235 166h42" stroke="#fff" stroke-width="2"/><rect x="240" y="88" width="16" height="28" fill="' + escuro + '"/>' + arvore(60, 1) + arvore(345, 1) +
        '<rect x="0" y="205" width="100" height="10" fill="#fff" opacity=".8"/><rect x="300" y="205" width="100" height="10" fill="#fff" opacity=".8"/>';
    } else if (tipo === 'terreno') {
      s += '<rect y="170" width="400" height="90" fill="#B9D88F"/>' + [20, 70, 120, 170, 220, 270, 320, 370].map((x) => '<rect x="' + x + '" y="165" width="4" height="40" fill="#8A6A44"/>').join('') +
        '<rect x="0" y="175" width="400" height="3" fill="#8A6A44"/><rect x="0" y="190" width="400" height="3" fill="#8A6A44"/>' +
        '<rect x="196" y="110" width="6" height="70" fill="#5A4630"/><rect x="160" y="95" width="80" height="34" rx="3" fill="' + forte + '"/><text x="200" y="117" text-anchor="middle" font-family="Inter,Arial" font-weight="700" font-size="13" fill="#fff">VENDE-SE</text>' + arvore(330, 1) + arvore(60, 1);
    } else {
      s += '<rect x="110" y="70" width="180" height="145" fill="' + claro + '"/><rect x="110" y="70" width="180" height="12" fill="' + escuro + '"/>' + janelas(124, 92, 5, 3, 26, 18, 6, 10, '#8EC5E8') +
        '<rect x="110" y="170" width="180" height="45" fill="' + forte + '"/><rect x="125" y="178" width="70" height="37" fill="#BFE3F5"/><rect x="210" y="178" width="65" height="37" fill="#BFE3F5"/>' + arvore(60, 1) + arvore(345, 1);
    }
    return s;
  }
  function sala(p, uid) {
    const [claro, forte, escuro] = p;
    return '<rect width="400" height="260" fill="' + claro + '"/><rect y="200" width="400" height="60" fill="#D9C2A3"/><rect y="200" width="400" height="4" fill="#C4A985"/>' +
      '<rect x="40" y="40" width="120" height="100" rx="4" fill="#BFE3F5" stroke="#fff" stroke-width="6"/><path d="M100 40v100M40 90h120" stroke="#fff" stroke-width="4"/>' +
      '<rect x="190" y="150" width="170" height="40" rx="10" fill="' + forte + '"/><rect x="180" y="130" width="22" height="62" rx="8" fill="' + forte + '"/><rect x="348" y="130" width="22" height="62" rx="8" fill="' + forte + '"/><rect x="200" y="120" width="150" height="40" rx="10" fill="' + forte + '" opacity=".85"/>' +
      '<rect x="210" y="190" width="6" height="14" fill="' + escuro + '"/><rect x="335" y="190" width="6" height="14" fill="' + escuro + '"/>' +
      '<rect x="230" y="60" width="90" height="50" rx="2" fill="#fff" stroke="' + escuro + '" stroke-opacity=".2"/><path d="M240 100l20-22 16 14 14-10 20 18z" fill="' + forte + '" opacity=".6"/>' +
      '<rect x="60" y="175" width="40" height="28" rx="4" fill="' + escuro + '" opacity=".75"/><circle cx="80" cy="160" r="18" fill="#5FB06A"/><circle cx="70" cy="150" r="12" fill="#4F9A5A"/>' +
      '<ellipse cx="270" cy="230" rx="90" ry="12" fill="' + escuro + '" opacity=".12"/>';
  }
  function quarto(p, uid) {
    const [claro, forte, escuro] = p;
    return '<rect width="400" height="260" fill="#F7F3EE"/><rect y="205" width="400" height="55" fill="#CDB394"/>' +
      '<rect x="250" y="35" width="110" height="95" rx="4" fill="#BFE3F5" stroke="#fff" stroke-width="6"/><path d="M305 35v95" stroke="#fff" stroke-width="4"/>' +
      '<rect x="60" y="110" width="20" height="100" rx="4" fill="' + escuro + '"/><rect x="60" y="150" width="190" height="45" rx="6" fill="#fff"/><rect x="60" y="165" width="190" height="40" rx="6" fill="' + forte + '"/>' +
      '<rect x="88" y="135" width="50" height="22" rx="8" fill="' + claro + '"/><rect x="145" y="135" width="50" height="22" rx="8" fill="' + claro + '"/>' +
      '<rect x="265" y="160" width="40" height="45" rx="3" fill="' + escuro + '" opacity=".8"/><rect x="278" y="138" width="14" height="22" fill="#FFD66B" opacity=".9"/><polygon points="270,140 300,140 292,122 278,122" fill="' + claro + '"/>';
  }
  /* imagem (0 = fachada, 1 = sala, 2 = quarto) de um imóvel, como SVG */
  function svg(im, vista) {
    const p = PAL[(im.cor || 0) % PAL.length], uid = im.id + '_' + (vista || 0);
    const v = im.tipo === 'terreno' ? 0 : (vista || 0) % 3;
    const corpo = v === 0 ? fachada(im.tipo, p, uid) : v === 1 ? sala(p, uid) : quarto(p, uid);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Ilustração de ' + (v === 0 ? 'fachada' : v === 1 ? 'sala' : 'quarto') + '">' + corpo + '</svg>';
  }
  /* data URL (para o PDF, que só aceita imagens): SVG → PNG via canvas */
  function png(im, vista, w) {
    return new Promise((ok) => {
      const img = new Image(), url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(im, vista));
      img.onload = () => { const c = document.createElement('canvas'); c.width = w || 800; c.height = Math.round((w || 800) * 260 / 400); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', 0.86)); };
      img.onerror = () => ok(null); img.src = url;
    });
  }
  root.Casa = { svg, png };
})(window);
