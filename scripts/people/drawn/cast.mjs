/* who the people are: the same people, clothes and colors the rendered set had, so a tool's words still fit */
const K = { kid: true };
export const BODY = {
  adult: { skin: '#EDB894', hair: '#553624', cut: 'short', pants: '#3C5378', shoe: '#E4E7EC' },
  adult2: { skin: '#6E4632', hair: '#1D191B', cut: 'fade', pants: '#3A4E72', shoe: '#E4E7EC' },
  adult3: { skin: '#D69C70', hair: '#231D1E', cut: 'short', pants: '#33405C', shoe: '#8A5232' },
  adultold: { skin: '#EDBFA0', hair: '#CFCDCB', cut: 'short', old: true, pants: '#4A5268', shoe: '#7A4A30' },
  female: { skin: '#F1C3A2', hair: '#4A2C20', cut: 'long', fem: true, pants: '#3C5378', shoe: '#4A4038' },
  female2: { skin: '#7E5138', hair: '#1F1819', cut: 'tail', fem: true, pants: '#3A4E72', shoe: '#4A4038' },
  femaleold: { skin: '#F0C7AA', hair: '#D5D3D0', cut: 'bun', fem: true, old: true, pants: '#3A4158', shoe: '#2A2F3E' },
  child: { skin: '#F0BE9C', hair: '#4A3022', cut: 'short', pants: '#3C5378', shoe: '#E4E7EC', ...K, dim: { S: 41, W: 33, H: 33, D: 20, hk: 1.2, leg: 0.95, arm: 0.93, neck: 8 } },
  girl: { skin: '#F2C6A6', hair: '#8A6242', cut: 'long', pants: '#3C5378', shoe: '#E4E7EC', ...K, dim: { S: 39, W: 32, H: 33, D: 20, hk: 1.2, leg: 0.95, arm: 0.93, neck: 8 } },
  toddler: { skin: '#F2C2A0', hair: '#553624', cut: 'short', pants: '#3C5378', shoe: '#E4E7EC', ...K, dim: { S: 43, W: 40, H: 39, D: 27, hk: 1.5, leg: 0.84, arm: 0.84, neck: 9, al: [64, 58] } },
  infant: { skin: '#F4C6A6', hair: '#C79A6E', cut: 'none', pants: '#6FA3D8', shoe: '#F4C6A6', sleeve: 'long', ...K, dim: { S: 42, W: 44, H: 46, D: 36, hk: 1.5, leg: 0.6, arm: 0.8, neck: 10 } },
  skater: { skin: '#F1C3A2', hair: '#6B4028', cut: 'tail', fem: true, pants: '#2B3046', shoe: '#1E2230', sleeve: 'long', top: '#9C3C86' },
};
const bibs = { bib: true, pants: '#3F78BF', top: '#F2F4F7', shoe: '#2B2622' };
export const OUTFIT = {
  'adult-cA': { top: '#6FA9E0', sleeve: 'long', collar: true, pants: '#39425C', shoe: '#8A5232' }, 'adult-cB': { top: '#E8833A' }, 'adult-cP': bibs, 'adult-cW': { top: '#FFFFFF' },
  'adult2-cC': { top: '#35906B' }, 'adult2-cJ': { top: '#B9485A', layer: '#2F394D', sleeve: 'long', shoe: '#23262F' }, 'adult2-cW': { top: '#FFFFFF' },
  'adult3-cD': { top: '#8460B8', sleeve: 'long', shoe: '#23262F' }, 'adult3-cE': { top: '#E6DCC0', sleeve: 'long', collar: true }, 'adult3-cP': bibs,
  'adultold-cE': { top: '#6FA9E0', sleeve: 'long', collar: true }, 'female-cF': { top: '#D65C85' }, 'female-cH': { top: '#35988C', sleeve: 'long', shoe: '#23262F' }, 'female-cX': { top: '#FFFFFF' },
  'female2-cF': { top: '#D65C85' }, 'female2-cG': { top: '#F0B732' }, 'female2-cX': { top: '#FFFFFF' }, 'femaleold-cH': { top: '#35988C', sleeve: 'long' },
  'child-cK': { top: '#4A90DA' }, 'girl-cL': { top: '#DB5468' }, 'toddler-cK': { top: '#4A90DA' },
};
export const CAST_TOP = { adult: { top: '#2F74C8' }, adult2: { top: '#35906B' }, adult3: { top: '#E6DCC0', sleeve: 'long', collar: true }, adultold: { top: '#6FA9E0', sleeve: 'long', collar: true }, female: { top: '#D65C85' }, female2: { top: '#F0B732' }, child: { top: '#4A90DA' }, toddler: { top: '#4A90DA' }, infant: { top: '#8FBDE8' } };
