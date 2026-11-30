/**
 * High-jewellery SVG vector artwork generators for products,
 * inspiration gallery plates, and coloured diamond spectrum icons.
 */

let svgUidCounter = 0;
function nextUid(prefix) {
  svgUidCounter += 1;
  return `${prefix}_${svgUidCounter}`;
}

export function getProductArtwork(productId, viewKey = 'default') {
  switch (productId) {
    case 'horseshoe': {
      const isPlat = viewKey === 'Platinum';
      const isWorn = viewKey === 'Worn view';
      const gradId = nextUid('hsMetal');
      const metalGrad = isPlat
        ? '<stop offset="0%" stop-color="#F5F7FA"/><stop offset="50%" stop-color="#C8CED6"/><stop offset="100%" stop-color="#8E96A0"/>'
        : '<stop offset="0%" stop-color="#F7E2A8"/><stop offset="50%" stop-color="#D4AF6A"/><stop offset="100%" stop-color="#9E7938"/>';
      const bg = isWorn
        ? '<rect width="300" height="300" fill="#EFE4DC"/><path d="M35,0 Q150,210 265,0 Z" fill="#E3CFC3"/>'
        : '<rect width="300" height="300" fill="#FAF9F7"/>';
      const diamonds = [
        [128, 118], [121, 132], [118, 148], [120, 165], [127, 181], [138, 193], [150, 197],
        [172, 118], [179, 132], [182, 148], [180, 165], [173, 181], [162, 193]
      ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="#FFFFFF" stroke="#B0B8C4" stroke-width="0.6"/>`)
        .join('');
      return `
        <svg viewBox="0 0 300 300" width="100%" height="100%" aria-label="Gold horseshoe pendant set with natural diamonds on a fine chain">
          <defs>
            <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">${metalGrad}</linearGradient>
          </defs>
          ${bg}
          <path d="M88,0 L132,114 M212,0 L168,114" stroke="url(#${gradId})" stroke-width="1.3" fill="none"/>
          <path d="M132,112 C110,136 110,196 150,204 C190,196 190,136 168,112 L159,119 C175,138 175,184 150,190 C125,184 125,138 141,119 Z" fill="url(#${gradId})" stroke="#8C7452" stroke-width="0.6"/>
          ${diamonds}
        </svg>`;
    }

    case 'love-arabic': {
      const isPlat = viewKey === 'Platinum';
      const metal = isPlat ? '#C5CCD4' : '#D5B068';
      const metalDark = isPlat ? '#868F99' : '#9B7532';
      return `
        <svg viewBox="0 0 300 300" width="100%" height="100%" aria-label="Gold necklace spelling Love in Arabic calligraphy, set with natural diamonds">
          <rect width="300" height="300" fill="#FAF9F7"/>
          <path d="M35,45 Q90,135 118,154 M265,45 Q210,135 182,154" stroke="${metal}" stroke-width="1.4" fill="none"/>
          <circle cx="88" cy="118" r="5" fill="#FFFFFF" stroke="${metalDark}" stroke-width="1.4"/>
          <circle cx="212" cy="118" r="5" fill="#FFFFFF" stroke="${metalDark}" stroke-width="1.4"/>
          <path d="M184,154 C172,143 158,144 150,156 C144,165 130,165 122,158 C113,150 105,163 114,174 C124,185 144,184 154,172 C164,162 178,162 186,156" fill="none" stroke="${metal}" stroke-width="6.5" stroke-linecap="round"/>
          <circle cx="132" cy="187" r="3.4" fill="${metal}"/>
          <g fill="#FFFFFF" stroke="#B7BEC7" stroke-width="0.5">
            <circle cx="177" cy="151" r="2.2"/><circle cx="168" cy="148" r="2.2"/><circle cx="159" cy="150" r="2.2"/>
            <circle cx="151" cy="156" r="2.2"/><circle cx="142" cy="162" r="2.2"/><circle cx="132" cy="162" r="2.2"/>
            <circle cx="122" cy="158" r="2.2"/><circle cx="114" cy="165" r="2.2"/><circle cx="121" cy="176" r="2.2"/>
            <circle cx="133" cy="179" r="2.2"/><circle cx="145" cy="177" r="2.2"/>
          </g>
        </svg>`;
    }

    case 'turquoise-hand': {
      const turqId = nextUid('turqStone');
      const rubyId = nextUid('rubyPear');
      return `
        <svg viewBox="0 0 300 300" width="100%" height="100%" aria-label="Carved turquoise hand pendant with a pear-shaped ruby on a 14-karat gold bail set with diamonds">
          <defs>
            <radialGradient id="${turqId}" cx="42%" cy="38%" r="60%">
              <stop offset="0%" stop-color="#64E9EE"/>
              <stop offset="65%" stop-color="#14B8C4"/>
              <stop offset="100%" stop-color="#0B7B86"/>
            </radialGradient>
            <radialGradient id="${rubyId}" cx="40%" cy="35%" r="60%">
              <stop offset="0%" stop-color="#FF6F91"/>
              <stop offset="55%" stop-color="#C8104E"/>
              <stop offset="100%" stop-color="#6E0426"/>
            </radialGradient>
          </defs>
          <rect width="300" height="300" fill="#FAF9F7"/>
          <rect x="143" y="42" width="14" height="32" rx="7" fill="#D8B36A" stroke="#9B7532" stroke-width="0.8"/>
          <circle cx="150" cy="50" r="2.5" fill="#FFF"/>
          <circle cx="150" cy="58" r="2.5" fill="#FFF"/>
          <circle cx="150" cy="66" r="2.5" fill="#FFF"/>
          <path d="M150,74 C156,74 159,82 159,98 L159,126 L165,126 L165,86 C165,78 175,78 175,86 L175,130 L180,130 L180,98 C180,91 189,91 189,98 L189,156 C189,188 172,214 150,214 C128,214 111,188 111,156 L111,98 C111,91 120,91 120,98 L120,130 L125,130 L125,86 C125,78 135,78 135,86 L135,126 L141,126 L141,98 C141,82 144,74 150,74 Z" fill="url(#${turqId})" stroke="#0A6E78" stroke-width="0.8"/>
          <path d="M150,135 C158,147 163,156 163,164 A13,13 0 0 1 137,164 C137,156 142,147 150,135 Z" fill="#D8B36A"/>
          <path d="M150,138 C156,148 160,156 160,163 A10,10 0 0 1 140,163 C140,156 144,148 150,138 Z" fill="url(#${rubyId})"/>
          <circle cx="147" cy="156" r="2" fill="rgba(255,255,255,0.75)"/>
        </svg>`;
    }

    case 'silk-bracelet': {
      const silkColors = {
        Turquoise: { main: '#1DB5C0', dark: '#107D87' },
        Ivory: { main: '#EDE5D8', dark: '#C7BBA8' },
        Red: { main: '#B82937', dark: '#7C1620' }
      };
      const sc = silkColors[viewKey] || silkColors.Turquoise;
      return `
        <svg viewBox="0 0 300 300" width="100%" height="100%" aria-label="Diamond bracelet on ${viewKey || 'turquoise'} silk cord with pearls and violet gemstones">
          <rect width="300" height="300" fill="#FAF9F7"/>
          <path d="M128,84 Q150,62 172,84" fill="none" stroke="#C5CCD4" stroke-width="3"/>
          <circle cx="150" cy="73" r="5" fill="#FFFFFF" stroke="#9AA3AE" stroke-width="1"/>
          <ellipse cx="150" cy="156" rx="96" ry="58" fill="none" stroke="${sc.main}" stroke-width="26"/>
          <ellipse cx="150" cy="156" rx="96" ry="58" fill="none" stroke="${sc.dark}" stroke-width="1.2" stroke-dasharray="5 6"/>
          <rect x="64" y="138" width="172" height="36" rx="14" fill="rgba(255,255,255,0.88)" stroke="#B8C0CA" stroke-width="2"/>
          <ellipse cx="96" cy="156" rx="7" ry="10" fill="#8E44AD" stroke="#D7BDE2" stroke-width="1"/>
          <ellipse cx="150" cy="156" rx="8" ry="11" fill="#7D3C98" stroke="#E8DAEF" stroke-width="1"/>
          <ellipse cx="204" cy="156" rx="7" ry="10" fill="#8E44AD" stroke="#D7BDE2" stroke-width="1"/>
          <circle cx="123" cy="156" r="7.5" fill="#FDFBF7" stroke="#D5CEC4" stroke-width="1"/>
          <circle cx="177" cy="156" r="7.5" fill="#FDFBF7" stroke="#D5CEC4" stroke-width="1"/>
          <g fill="#FFFFFF" stroke="#9AA3AE" stroke-width="0.6">
            <circle cx="78" cy="147" r="2.4"/><circle cx="78" cy="165" r="2.4"/>
            <circle cx="110" cy="145" r="2.2"/><circle cx="110" cy="167" r="2.2"/>
            <circle cx="136" cy="145" r="2.2"/><circle cx="136" cy="167" r="2.2"/>
            <circle cx="164" cy="145" r="2.2"/><circle cx="164" cy="167" r="2.2"/>
            <circle cx="190" cy="145" r="2.2"/><circle cx="190" cy="167" r="2.2"/>
            <circle cx="222" cy="147" r="2.4"/><circle cx="222" cy="165" r="2.4"/>
          </g>
        </svg>`;
    }

    case 'colour-pendant': {
      const violetId = nextUid('violetCore');
      const haloDots = Array.from({ length: 14 }, (_, i) => {
        const angle = (i / 14) * Math.PI * 2;
        const x = 150 + Math.cos(angle) * 29;
        const y = 166 + Math.sin(angle) * 29;
        return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.6" fill="#F48FB1" stroke="#C2185B" stroke-width="0.7"/>`;
      }).join('');
      return `
        <svg viewBox="0 0 300 300" width="100%" height="100%" aria-label="Rose gold pendant with a round violet-purple gemstone framed by a halo of pink stones on a fine chain">
          <defs>
            <radialGradient id="${violetId}" cx="40%" cy="35%" r="60%">
              <stop offset="0%" stop-color="#E1BEE7"/>
              <stop offset="50%" stop-color="#8E24AA"/>
              <stop offset="100%" stop-color="#4A148C"/>
            </radialGradient>
          </defs>
          <rect width="300" height="300" fill="#FAF9F7"/>
          <path d="M98,0 L146,122 M202,0 L154,122" stroke="#D89B8C" stroke-width="1.3" fill="none"/>
          <circle cx="150" cy="126" r="5" fill="#FFFFFF" stroke="#B58478" stroke-width="1"/>
          ${haloDots}
          <circle cx="150" cy="166" r="21" fill="url(#${violetId})" stroke="#D89B8C" stroke-width="1.2"/>
          <polygon points="150,148 164,166 150,184 136,166" fill="rgba(255,255,255,0.24)"/>
          <circle cx="144" cy="159" r="3" fill="#FFFFFF" opacity="0.85"/>
        </svg>`;
    }

    case 'pink-solitaire': {
      const pinkId = nextUid('solPink');
      return `
        <svg viewBox="0 0 300 300" width="100%" height="100%" aria-label="Rose gold solitaire pendant with a round pink stone in a four-prong setting on a fine chain">
          <defs>
            <radialGradient id="${pinkId}" cx="40%" cy="35%" r="60%">
              <stop offset="0%" stop-color="#FCE4EC"/>
              <stop offset="55%" stop-color="#F06292"/>
              <stop offset="100%" stop-color="#AD1457"/>
            </radialGradient>
          </defs>
          <rect width="300" height="300" fill="#FAF9F7"/>
          <path d="M104,0 L147,138 M196,0 L153,138" stroke="#D89B8C" stroke-width="1.3" fill="none"/>
          <circle cx="150" cy="164" r="20" fill="url(#${pinkId})" stroke="#C98A7B" stroke-width="1.2"/>
          <polygon points="150,147 165,164 150,181 135,164" fill="rgba(255,255,255,0.28)"/>
          <circle cx="136" cy="150" r="2.7" fill="#D89B8C"/>
          <circle cx="164" cy="150" r="2.7" fill="#D89B8C"/>
          <circle cx="136" cy="178" r="2.7" fill="#D89B8C"/>
          <circle cx="164" cy="178" r="2.7" fill="#D89B8C"/>
          <circle cx="144" cy="157" r="2.6" fill="#FFFFFF" opacity="0.9"/>
        </svg>`;
    }

    case 'eternity-ring': {
      const stones = Array.from({ length: 11 }, (_, i) => {
        const x = 66 + i * 15.5;
        return `
          <rect x="${x}" y="143" width="13.5" height="22" rx="1.5" fill="#F06292" stroke="#AD1457" stroke-width="0.7"/>
          <rect x="${x + 3}" y="147" width="7.5" height="14" fill="rgba(255,255,255,0.32)"/>
          <circle cx="${x + 3.5}" cy="139.5" r="2.1" fill="#FFFFFF" stroke="#B0B7C0" stroke-width="0.5"/>
          <circle cx="${x + 10}" cy="139.5" r="2.1" fill="#FFFFFF" stroke="#B0B7C0" stroke-width="0.5"/>
          <circle cx="${x + 3.5}" cy="168.5" r="2.1" fill="#FFFFFF" stroke="#B0B7C0" stroke-width="0.5"/>
          <circle cx="${x + 10}" cy="168.5" r="2.1" fill="#FFFFFF" stroke="#B0B7C0" stroke-width="0.5"/>
        `;
      }).join('');
      return `
        <svg viewBox="0 0 300 300" width="100%" height="100%" aria-label="Rose gold eternity ring set all around with emerald-cut pink stones and diamond-set edges">
          <rect width="300" height="300" fill="#FAF9F7"/>
          <ellipse cx="150" cy="154" rx="88" ry="34" fill="none" stroke="#D89B8C" stroke-width="26"/>
          <rect x="62" y="136" width="176" height="36" rx="14" fill="#E3A596" stroke="#B97B6C" stroke-width="1"/>
          ${stones}
        </svg>`;
    }

    case 'vault-argyle-pink': {
      const gId = nextUid('vaultPink');
      const isRing = viewKey === 'Bespoke Ring';
      return `
        <svg viewBox="0 0 300 300" width="100%" height="100%" aria-label="Fancy Intense Pink Pear Diamond">
          <defs>
            <radialGradient id="${gId}" cx="42%" cy="38%" r="60%">
              <stop offset="0%" stop-color="#FFE4EE"/>
              <stop offset="45%" stop-color="#F178A1"/>
              <stop offset="85%" stop-color="#C2316A"/>
              <stop offset="100%" stop-color="#7F1440"/>
            </radialGradient>
          </defs>
          <rect width="300" height="300" fill="#F6F1EC"/>
          ${
            isRing
              ? '<ellipse cx="150" cy="186" rx="74" ry="30" fill="none" stroke="#D8A79A" stroke-width="10"/><ellipse cx="150" cy="186" rx="74" ry="30" fill="none" stroke="#F6E2DC" stroke-width="2"/>'
              : '<circle cx="150" cy="154" r="82" fill="none" stroke="#E2D5C8" stroke-width="1" stroke-dasharray="3 5"/>'
          }
          <path d="M150,74 C178,120 198,148 198,176 C198,205 176,226 150,226 C124,226 102,205 102,176 C102,148 122,120 150,74 Z" fill="url(#${gId})" stroke="#8C224E" stroke-width="1.2"/>
          <polygon points="150,92 178,162 150,208 122,162" fill="rgba(255,255,255,0.22)"/>
          <polygon points="150,118 166,162 150,192 134,162" fill="rgba(255,255,255,0.25)"/>
          <circle cx="139" cy="148" r="4" fill="#FFFFFF" opacity="0.85"/>
        </svg>`;
    }

    case 'vault-kashmir-sapphire': {
      const gId = nextUid('vaultBlue');
      const isPendant = viewKey === 'Pendant Setting';
      return `
        <svg viewBox="0 0 300 300" width="100%" height="100%" aria-label="Velvet Blue Cushion Sapphire">
          <defs>
            <radialGradient id="${gId}" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stop-color="#8AB4F8"/>
              <stop offset="45%" stop-color="#2855A8"/>
              <stop offset="85%" stop-color="#14326E"/>
              <stop offset="100%" stop-color="#0B1D42"/>
            </radialGradient>
          </defs>
          <rect width="300" height="300" fill="#F6F1EC"/>
          ${
            isPendant
              ? '<path d="M102,0 L146,96 M198,0 L154,96" stroke="#C5CCD4" stroke-width="1.4" fill="none"/><circle cx="150" cy="96" r="5" fill="#FFFFFF" stroke="#8E96A0" stroke-width="1"/>'
              : ''
          }
          <rect x="96" y="102" width="108" height="108" rx="28" fill="url(#${gId})" stroke="#10295B" stroke-width="1.5"/>
          <rect x="114" y="120" width="72" height="72" rx="16" fill="none" stroke="rgba(255,255,255,0.34)" stroke-width="1.2"/>
          <polygon points="150,114 186,156 150,198 114,156" fill="rgba(255,255,255,0.14)"/>
          <circle cx="132" cy="136" r="4.5" fill="#FFFFFF" opacity="0.82"/>
        </svg>`;
    }

    case 'vault-colombian-emerald': {
      const gId = nextUid('vaultEm');
      const isGold = viewKey === '18k Gold';
      const metal = isGold ? '#D4AF6A' : '#C5CCD4';
      const metalStroke = isGold ? '#9B7532' : '#8A939E';
      return `
        <svg viewBox="0 0 300 300" width="100%" height="100%" aria-label="Colombian Emerald and Diamond High Ring">
          <defs>
            <linearGradient id="${gId}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#69D99B"/>
              <stop offset="45%" stop-color="#1E8E57"/>
              <stop offset="100%" stop-color="#0B4F2E"/>
            </linearGradient>
          </defs>
          <rect width="300" height="300" fill="#F6F1EC"/>
          <ellipse cx="150" cy="176" rx="78" ry="34" fill="none" stroke="${metal}" stroke-width="11"/>
          <polygon points="84,132 108,122 108,166 84,156" fill="#FFFFFF" stroke="${metalStroke}" stroke-width="1.2"/>
          <polygon points="216,132 192,122 192,166 216,156" fill="#FFFFFF" stroke="${metalStroke}" stroke-width="1.2"/>
          <polygon points="122,94 178,94 192,108 192,182 178,196 122,196 108,182 108,108" fill="url(#${gId})" stroke="${metalStroke}" stroke-width="2"/>
          <polygon points="130,108 170,108 178,116 178,174 170,182 130,182 122,174 122,116" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="1.2"/>
          <rect x="135" y="122" width="30" height="46" fill="rgba(255,255,255,0.16)"/>
        </svg>`;
    }

    case 'vault-canary-radiant': {
      const gId = nextUid('vaultYel');
      const isRing = viewKey === 'Solitaire Ring';
      return `
        <svg viewBox="0 0 300 300" width="100%" height="100%" aria-label="Fancy Vivid Yellow Radiant Diamond">
          <defs>
            <linearGradient id="${gId}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FFF7B2"/>
              <stop offset="48%" stop-color="#F4C430"/>
              <stop offset="100%" stop-color="#C68A12"/>
            </linearGradient>
          </defs>
          <rect width="300" height="300" fill="#F6F1EC"/>
          ${
            isRing
              ? '<ellipse cx="150" cy="184" rx="74" ry="30" fill="none" stroke="#D4AF6A" stroke-width="10"/>'
              : '<circle cx="150" cy="150" r="82" fill="none" stroke="#E2D5C8" stroke-width="1" stroke-dasharray="3 5"/>'
          }
          <polygon points="118,92 182,92 198,108 198,192 182,208 118,208 102,192 102,108" fill="url(#${gId})" stroke="#A67410" stroke-width="1.5"/>
          <polygon points="126,108 174,108 184,118 184,182 174,192 126,192 116,182 116,118" fill="rgba(255,255,255,0.22)"/>
          <line x1="102" y1="108" x2="198" y2="192" stroke="rgba(255,255,255,0.35)" stroke-width="1"/>
          <line x1="198" y1="108" x2="102" y2="192" stroke="rgba(255,255,255,0.35)" stroke-width="1"/>
          <circle cx="136" cy="134" r="4" fill="#FFFFFF" opacity="0.9"/>
        </svg>`;
    }

    default:
      return '';
  }
}

export function getInspirationArtwork(type) {
  const svgs = {
    'toi-et-moi': `
      <svg viewBox="0 0 260 260" width="100%" height="100%">
        <rect width="260" height="260" fill="#ECEAE6"/>
        <ellipse cx="130" cy="148" rx="68" ry="52" fill="none" stroke="#C6CCD4" stroke-width="10"/>
        <circle cx="88" cy="116" r="10" fill="#81C784" stroke="#388E3C" stroke-width="1"/>
        <circle cx="174" cy="154" r="11" fill="#66BB6A" stroke="#2E7D32" stroke-width="1"/>
        <circle cx="102" cy="166" r="8" fill="#A5D6A7" stroke="#388E3C" stroke-width="0.8"/>
        <rect x="96" y="88" width="32" height="44" rx="3" transform="rotate(-14 112 110)" fill="#FFFFFF" stroke="#8E96A0" stroke-width="1.3"/>
        <rect x="102" y="95" width="20" height="30" transform="rotate(-14 112 110)" fill="#E3E8EE" stroke="#9AA2AC" stroke-width="0.8"/>
        <ellipse cx="150" cy="118" rx="19" ry="27" transform="rotate(14 150 118)" fill="#FFFFFF" stroke="#8E96A0" stroke-width="1.3"/>
        <polygon points="150,94 164,118 150,142 136,118" transform="rotate(14 150 118)" fill="#DCE3EC"/>
      </svg>`,
    chandelier: `
      <svg viewBox="0 0 260 260" width="100%" height="100%">
        <rect width="260" height="260" fill="#F7F6F4"/>
        ${[86, 174]
          .map(
            (cx) => `
          <g transform="translate(${cx}, 48)">
            <rect x="-12" y="0" width="24" height="30" rx="2" fill="#FFFFFF" stroke="#8E96A0" stroke-width="1.2"/>
            <rect x="-7" y="5" width="14" height="20" fill="#E3E8EE"/>
            <path d="M0,30 L-22,74 L22,74 Z" fill="none" stroke="#B6BEC8" stroke-width="1.4"/>
            <circle cx="-18" cy="76" r="7" fill="#81C784" stroke="#388E3C" stroke-width="0.8"/>
            <circle cx="0" cy="76" r="8" fill="#FFFFFF" stroke="#8E96A0" stroke-width="1"/>
            <circle cx="18" cy="76" r="7" fill="#A5D6A7" stroke="#388E3C" stroke-width="0.8"/>
            <line x1="0" y1="84" x2="0" y2="112" stroke="#B6BEC8" stroke-width="1.2"/>
            <ellipse cx="0" cy="128" rx="11" ry="17" fill="#FFFFFF" stroke="#8E96A0" stroke-width="1.2"/>
            <polygon points="0,113 8,128 0,143 -8,128" fill="#DDE4ED"/>
          </g>`
          )
          .join('')}
      </svg>`,
    chalcedony: `
      <svg viewBox="0 0 260 260" width="100%" height="100%">
        <rect width="260" height="260" fill="#E8ECEF"/>
        <path d="M68,0 Q95,125 130,130 Q165,125 192,0" fill="none" stroke="#6C8EB8" stroke-width="11" stroke-dasharray="1 13" stroke-linecap="round"/>
        <path d="M52,0 Q82,135 130,134 Q178,135 208,0" fill="none" stroke="#587BA8" stroke-width="12" stroke-dasharray="1 14" stroke-linecap="round"/>
        <rect x="108" y="114" width="44" height="30" rx="12" transform="rotate(-12 130 129)" fill="#FFFFFF" stroke="#8E96A0" stroke-width="1.5"/>
        <rect x="108" y="114" width="44" height="30" rx="12" transform="rotate(16 130 129)" fill="#F4F7FA" stroke="#8E96A0" stroke-width="1.5"/>
        <path d="M130,152 C140,168 146,180 146,190 A16,16 0 0 1 114,190 C114,180 120,168 130,152 Z" fill="#FFFFFF" stroke="#8E96A0" stroke-width="1.3"/>
        <polygon points="130,158 140,186 130,203 120,186" fill="#DCE3EC"/>
      </svg>`,
    'wing-collar': `
      <svg viewBox="0 0 260 260" width="100%" height="100%">
        <rect width="260" height="260" fill="#F2F4F6"/>
        <path d="M46,62 C52,145 92,190 130,192 C168,190 208,145 214,62" fill="none" stroke="#28588C" stroke-width="24" stroke-linecap="round"/>
        <path d="M54,68 C60,142 96,182 130,184 C164,182 200,142 206,68" fill="none" stroke="#5A8EC4" stroke-width="10" stroke-dasharray="3 8"/>
        <path d="M62,74 C68,138 100,174 130,176 C160,174 192,138 198,74" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-dasharray="2 5"/>
        <path d="M130,174 C140,188 145,198 145,207 A15,15 0 0 1 115,207 C115,198 120,188 130,174 Z" fill="#81D4FA" stroke="#1565C0" stroke-width="1.2"/>
      </svg>`,
    'blue-diamond': `
      <svg viewBox="0 0 260 260" width="100%" height="100%">
        <defs>
          <linearGradient id="steelyBlue" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#90CAF9"/>
            <stop offset="45%" stop-color="#1E5F9E"/>
            <stop offset="100%" stop-color="#0D2B4E"/>
          </linearGradient>
        </defs>
        <rect width="260" height="260" fill="#F6F8FA"/>
        <polygon points="82,42 178,42 206,70 206,190 178,218 82,218 54,190 54,70" fill="url(#steelyBlue)" stroke="#0D2B4E" stroke-width="1.4"/>
        <polygon points="96,62 164,62 184,82 184,178 164,198 96,198 76,178 76,82" fill="rgba(255,255,255,0.18)" stroke="rgba(255,255,255,0.55)" stroke-width="1"/>
        <rect x="106" y="84" width="48" height="92" fill="rgba(255,255,255,0.22)" stroke="rgba(255,255,255,0.65)" stroke-width="0.9"/>
        <line x1="54" y1="70" x2="106" y2="84" stroke="rgba(255,255,255,0.5)" stroke-width="0.9"/>
        <line x1="206" y1="70" x2="154" y2="84" stroke="rgba(255,255,255,0.5)" stroke-width="0.9"/>
        <line x1="54" y1="190" x2="106" y2="176" stroke="rgba(255,255,255,0.5)" stroke-width="0.9"/>
        <line x1="206" y1="190" x2="154" y2="176" stroke="rgba(255,255,255,0.5)" stroke-width="0.9"/>
      </svg>`,
    paraiba: `
      <svg viewBox="0 0 260 260" width="100%" height="100%">
        <defs>
          <radialGradient id="neonParaiba" cx="42%" cy="38%" r="60%">
            <stop offset="0%" stop-color="#E0F7FA"/>
            <stop offset="40%" stop-color="#18FFFF"/>
            <stop offset="80%" stop-color="#00B8D4"/>
            <stop offset="100%" stop-color="#006064"/>
          </radialGradient>
        </defs>
        <rect width="260" height="260" fill="#EAE6E1"/>
        <path d="M22,225 C58,185 88,158 108,144 C118,137 124,148 115,158 L62,238 Z" fill="#D5AE9A"/>
        <path d="M238,225 C202,185 172,158 152,144 C142,137 136,148 145,158 L198,238 Z" fill="#CEA48E"/>
        <path d="M130,52 C156,88 176,120 176,148 A46,46 0 0 1 84,148 C84,120 104,88 130,52 Z" fill="url(#neonParaiba)" stroke="#B2EBF2" stroke-width="1.2"/>
        <polygon points="130,68 156,142 130,184 104,142" fill="rgba(255,255,255,0.28)"/>
        <line x1="130" y1="52" x2="130" y2="194" stroke="rgba(255,255,255,0.55)" stroke-width="0.9"/>
        <line x1="85" y1="144" x2="175" y2="144" stroke="rgba(255,255,255,0.5)" stroke-width="0.9"/>
      </svg>`
  };
  return svgs[type] || '';
}

export function getSpectrumDiamondSVG(colorKey) {
  const palettes = {
    pink: ['#FFF0F5', '#F8BBD0', '#EC407A', '#880E4F'],
    blue: ['#E3F2FD', '#90CAF9', '#1E88E5', '#0D47A1'],
    green: ['#E8F5E9', '#A5D6A7', '#43A047', '#1B5E20'],
    yellow: ['#FFFDE7', '#FFF176', '#FBC02D', '#F57F17']
  };
  const palette = palettes[colorKey];
  if (!palette) return '';
  const [c0, c1, c2, c3] = palette;
  const spokes = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return `<line x1="90" y1="90" x2="${(90 + Math.cos(a) * 62).toFixed(1)}" y2="${(90 + Math.sin(a) * 62).toFixed(1)}" stroke="rgba(255,255,255,0.6)" stroke-width="0.8"/>`;
  }).join('');
  return `
    <svg viewBox="0 0 180 180" width="100%" height="100%" aria-hidden="true">
      <defs>
        <radialGradient id="spec_${colorKey}" cx="42%" cy="38%" r="58%">
          <stop offset="0%" stop-color="${c0}"/>
          <stop offset="40%" stop-color="${c1}"/>
          <stop offset="78%" stop-color="${c2}"/>
          <stop offset="100%" stop-color="${c3}"/>
        </radialGradient>
        <radialGradient id="spec_shadow_${colorKey}" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="rgba(45, 34, 28, 0.2)"/>
          <stop offset="100%" stop-color="rgba(45, 34, 28, 0)"/>
        </radialGradient>
      </defs>
      <ellipse cx="90" cy="150" rx="52" ry="12" fill="url(#spec_shadow_${colorKey})"/>
      <circle cx="90" cy="88" r="64" fill="url(#spec_${colorKey})" stroke="${c3}" stroke-width="0.9"/>
      <g transform="translate(0, -2)">
        ${spokes}
        <polygon points="90,54 115,65 126,90 115,115 90,126 65,115 54,90 65,65" fill="rgba(255,255,255,0.24)" stroke="rgba(255,255,255,0.85)" stroke-width="1"/>
        <circle cx="77" cy="76" r="3.5" fill="#FFFFFF" opacity="0.9"/>
      </g>
    </svg>`;
}
