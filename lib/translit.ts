/** Қидирув учун: мижоз лотинда ёки кириллда, махсус ҳарфларсиз ёзса ҳам топилсин. */
// Булар изланаётганда бутунлай ташлаб юборилади
const DROP = "'ʻʼ‘’`ьъ"
const FROM = 'ўқғҳңөүё'
const TO = 'укгхноуе'
/** SQL translate() учун: махсус ҳарфлар оддийсига алмашади, апострофлар ўчади */
export const FOLD_FROM = FROM + DROP
export const FOLD_TO = TO

const fold = (s: string) => [...s].map((c) => (DROP.includes(c) ? '' : FROM.includes(c) ? TO[FROM.indexOf(c)] : c)).join('')

const PAIRS: [RegExp, string][] = [
  [/o['ʻʼ‘’`]/g, 'у'], [/g['ʻʼ‘’`]/g, 'г'], [/shch/g, 'щ'], [/sh/g, 'ш'], [/ch/g, 'ч'], [/zh/g, 'ж'], [/ts/g, 'ц'],
  [/yo/g, 'е'], [/yu/g, 'ю'], [/ya/g, 'я'], [/ye/g, 'е'], [/^e/g, 'э'],
]
const ONE: Record<string, string> = {
  a: 'а', b: 'б', c: 'к', d: 'д', e: 'е', f: 'ф', g: 'г', h: 'х', i: 'и', j: 'ж', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о',
  p: 'п', q: 'к', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', w: 'в', x: 'х', y: 'й', z: 'з',
}
export function searchForms(word: string): string[] {
  const w = word.toLowerCase()
  const cyr = [...PAIRS.reduce((s, [re, to]) => s.replace(re, to), w)].map((c) => ONE[c] ?? c).join('')
  return [...new Set([fold(w), fold(cyr)])].filter(Boolean)
}

const LAT: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'j', з: 'z', и: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p',
  р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh', ы: 'i', э: 'e', ю: 'iu', я: 'ia', ь: '', ъ: '',
}
/** «тойота» ва «Toyota», «лексус» ва «Lexus» бир хил кўринишга келади */
export const carKey = (s: string) =>
  [...s.toLowerCase()].map((c) => LAT[c] ?? c).join('').replace(/ch/g, '#').replace(/x/g, 'ks').replace(/[cq]/g, 'k').replace(/#/g, 'ch')
    .replace(/y/g, 'i').replace(/w/g, 'v').replace(/[^a-z\d]/g, '').replace(/([a-z])\1/g, '$1')
