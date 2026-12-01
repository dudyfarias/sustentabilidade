import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.join(root, 'glossario.html');
const terms = JSON.parse(fs.readFileSync(path.join(root, 'data/glossario.json'), 'utf8'));
let html = fs.readFileSync(output, 'utf8');

const materials = new Map([
  ['AGU — Guia Nacional de Contratações Sustentáveis, 7ª ed.', {
    id: 'agu-2024', label: 'AGU 2024', year: 2024, lastPage: 244, file: 'Guia_Nacional_Contratacoes_Sustentaveis_AGU_2024.pdf'
  }],
  ['AGU — Guia Nacional de Contratações Sustentáveis, 8ª ed.', {
    id: 'agu-2025', label: 'AGU 2025', year: 2025, lastPage: 266, file: 'Guia_Nacional_Contratacoes_Sustentaveis_AGU_2025.pdf'
  }],
  ['PGE-SP — Cartilha de Contratações Sustentáveis', {
    id: 'pge-sp', label: 'PGE-SP', year: 2025, lastPage: 88, file: 'Cartilha_Contratacoes_Sustentaveis_PGE.pdf'
  }],
  ['TCESP — Manual de Gestão Sustentável', {
    id: 'tcesp', label: 'TCESP', year: 2018, lastPage: 41, file: 'Manual-Sustentabilidade-TCESP.pdf'
  }]
]);
const cadernos = JSON.parse(fs.readFileSync(path.join(root, 'data/glossario-cadernos.json'), 'utf8'));
for (const { material, ...metadata } of cadernos) materials.set(material, metadata);
const aliases = new Map([['ciclo-de-vida-do-objeto', ['ciclo-de-vida']]]);
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));
const unaccent = text => text.normalize('NFD').replace(/\p{Diacritic}/gu, '');
const slug = text => unaccent(text.replace(/\s+\([^()]+\)$/, ''))
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const counts = new Map([...materials.values()].map(({ id }) => [id, 0]));
const groups = new Map();
const ids = new Set();

function materialEntry(source, year, publication) {
  const material = materials.get(source.material);
  const pages = source.paginas ?? [];
  if (!material || material.year !== year || (!pages.length && !publication) ||
      !pages.every(page => Number.isInteger(page) && page >= 1 && page <= material.lastPage)) {
    throw new Error(`Referência inválida: ${JSON.stringify(source)}`);
  }
  return material;
}

for (const material of materials.values()) {
  if (material.file && !fs.existsSync(path.join(root, 'assets/documents', material.file))) {
    throw new Error(`PDF ausente: ${material.file}`);
  }
}

for (const term of terms) {
  const id = slug(term.termo);
  const initial = unaccent(term.termo)[0].toUpperCase();
  if (!id || !term.conceito?.trim() || !term.fontes?.length || !alphabet.includes(initial)) {
    throw new Error(`Termo incompleto: ${term.termo}`);
  }
  for (const anchor of [id, ...(aliases.get(id) ?? [])]) {
    if (ids.has(anchor)) throw new Error(`Âncora duplicada: ${anchor}`);
    ids.add(anchor);
  }
  const references = term.fontes.map(source => {
    const year = source.ano ?? term.ano;
    return { ...source, year, document: materialEntry(source, year, term.tipo === 'publicacao') };
  });
  const sourceIds = [...new Set(references.map(({ document }) => document.id))];
  for (const sourceId of sourceIds) counts.set(sourceId, counts.get(sourceId) + 1);
  if (!groups.has(initial)) groups.set(initial, []);
  groups.get(initial).push({ ...term, id, initial, references, sourceIds });
}

function sectionBetween(name, content) {
  const start = `<!-- glossario:${name}:inicio -->`;
  const end = `<!-- glossario:${name}:fim -->`;
  const from = html.indexOf(start);
  const to = html.indexOf(end, from + start.length);
  if (from < 0 || to < 0) throw new Error(`Marcadores ausentes: ${name}`);
  html = html.slice(0, from + start.length) + '\n' + content + '\n    ' + html.slice(to);
}

function renderReference(source) {
  const flipbook = source.document.format === 'flipbook';
  const pages = (source.paginas ?? []).map(page => {
    const url = source.document.file
      ? `assets/documents/${source.document.file}#page=${page}`
      : `${source.document.url}${flipbook ? '#p=' : '#page='}${page}`;
    const label = `${source.material}, página ${page} (${flipbook ? 'visualizador' : 'PDF'})`;
    return `<a href="${escape(url)}" aria-label="${escape(label)}">${page}</a>`;
  }).join(', ');
  const access = source.document.url
    ? `\n            <div><dt>Publicação</dt><dd><a href="${escape(source.document.url)}">Acessar caderno oficial</a></dd></div>` : '';
  const pageLabel = flipbook ? 'Página do visualizador' : (source.paginas?.length === 1 ? 'Página do PDF' : 'Páginas do PDF');
  return `<dl class="termo-fonte">
            <div><dt>Material</dt><dd>${escape(source.material)}</dd></div>
            ${source.year ? `<div><dt>Ano</dt><dd>${source.year}</dd></div>` : ''}
            ${pages ? `<div><dt>${pageLabel}</dt><dd>${pages}${source.observacao ? ` (${escape(source.observacao)})` : ''}</dd></div>` : ''}${access}
          </dl>`;
}

function renderTerm(term) {
  const legacyAnchors = (aliases.get(term.id) ?? [])
    .map(alias => `<span id="termo-${alias}" class="termo-ancora" aria-hidden="true"></span>`)
    .join('');
  return `        <article class="termo-card" id="termo-${term.id}" data-term-initial="${term.initial}" data-term-material="${term.sourceIds.join(' ')}">
          ${legacyAnchors ? legacyAnchors + '\n          ' : ''}<h3>${escape(term.termo)}</h3>
          <p class="termo-definicao">${escape(term.conceito)}</p>
          <div class="termo-fontes">
          ${term.references.map(renderReference).join('\n          ')}
          </div>
        </article>`;
}

const alphabetButtons = ['todas', ...alphabet].map(letter => {
  const all = letter === 'todas';
  const disabled = !all && !groups.has(letter) ? ' disabled' : '';
  return `      <button class="alpha-btn${all ? ' active' : ''}" type="button" data-alpha="${letter}" aria-pressed="${all}"${disabled}>${all ? 'Todas' : letter}</button>`;
});
sectionBetween('alfabeto', alphabetButtons.join('\n'));

const filters = [{ id: 'todos', label: 'Todos os materiais' }, ...materials.values()];
sectionBetween('materiais', filters.map(({ id, label }) => {
  const all = id === 'todos';
  return `      <button class="chip${all ? ' active' : ''}" type="button" data-term-material-filter="${id}" aria-pressed="${all}">${label} <span class="chip-num">${all ? terms.length : counts.get(id)}</span></button>`;
}).join('\n'));

sectionBetween('termos', [...alphabet].filter(letter => groups.has(letter)).map(letter => {
  const entries = groups.get(letter).sort((a, b) => a.termo.localeCompare(b.termo, 'pt-BR', { sensitivity: 'base', numeric: true }));
  return `      <section class="letra-grupo" id="letra-${letter}" aria-labelledby="titulo-letra-${letter}">
        <div class="letra-head">
          <h2 class="letra-marca" id="titulo-letra-${letter}">${letter}</h2>
          <span class="letra-linha" aria-hidden="true"></span>
          <span class="letra-contagem">${entries.length} ${entries.length === 1 ? 'termo' : 'termos'}</span>
        </div>
        <div class="termo-grid">
${entries.map(renderTerm).join('\n')}
        </div>
      </section>`;
}).join('\n\n'));

html = html.replace(/\b\d+ termos de contratações públicas sustentáveis/g, `${terms.length} termos de contratações públicas sustentáveis`)
  .replace(/\b\d+ termos e publicações sobre contratações públicas sustentáveis/g, `${terms.length} termos e publicações sobre contratações públicas sustentáveis`)
  .replace(/(<span id="term-count">)\d+/, (_, open) => open + terms.length);

if (process.argv.includes('--check')) {
  if (html !== fs.readFileSync(output, 'utf8')) {
    console.error('O glossário está desatualizado. Execute node scripts/gerar-glossario.mjs.');
    process.exitCode = 1;
  } else {
    console.log(`${terms.length} termos conferidos.`);
  }
} else {
  fs.writeFileSync(output, html);
  console.log(`${terms.length} termos gerados.`);
}
