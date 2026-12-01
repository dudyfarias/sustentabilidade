# Portal de Sustentabilidade

Protótipo funcional da Plataforma Estadual de Sustentabilidade em Contratações Públicas, em HTML semântico, CSS responsivo e JavaScript, sem etapa de build.

## Executar localmente

Não há dependências. Inicie qualquer servidor estático na raiz do projeto:

```bash
python3 -m http.server 4173
```

Depois acesse `http://localhost:4173`.

## Publicar na Vercel

Importe este repositório na Vercel. O projeto é estático e a configuração em `vercel.json` publica a raiz sem etapa de build.

## Escopo

Vinte e três páginas de conteúdo, todas compartilhando `styles.css` e `main.js`:

| Página | Arquivo |
| --- | --- |
| Início | `index.html` |
| Critérios | `criterios.html` |
| Contratações | `contratacoes.html` |
| ODS | `ods.html` |
| Cadernos ODS | `cadernos-ods.html` |
| Glossário | `glossario.html` |
| Biblioteca | `biblioteca.html` |
| Transparência | `transparencia.html` |
| Sobre | `sobre.html` |
| Perguntas frequentes | `faq.html` |
| Termos de Uso | `termos.html` |
| Política de Privacidade | `privacidade.html` |
| Acessibilidade | `acessibilidade.html` |
| Manual de Gestão Sustentável do TCESP | `manual-gestao-sustentavel-tcesp.html` |
| Cartilha de Contratações Sustentáveis da PGE-SP | `cartilha-contratacoes-sustentaveis-pge.html` |
| Guia Nacional de Contratações Sustentáveis da AGU | `guia-nacional-contratacoes-sustentaveis-agu.html` |
| A Lei de Licitações e os ODS | `lei-licitacoes-ods.html` |

| CRIT-SP-001 — Acessibilidade em edificações públicas | `criterio-acessibilidade-edificacoes.html` |
| CRIT-SP-002 — Sistema fotovoltaico | `criterio-sistema-fotovoltaico.html` |
| CRIT-SP-003 — Logística reversa de produtos | `criterio-logistica-reversa.html` |
| CRIT-SP-004 — Materiais com menor impacto ambiental | `criterio-materiais-menor-impacto.html` |
| CRIT-SP-005 — Eficiência energética em equipamentos | `criterio-eficiencia-energetica.html` |
| CRIT-SP-006 — Gestão adequada de resíduos | `criterio-gestao-residuos.html` |

### Fichas de critérios

Os seis exemplos têm páginas próprias, com fontes e orientações. O conteúdo editável fica em `data/criterios.json`; após alterá-lo, execute `node scripts/gerar-criterios.mjs`. Use `node scripts/gerar-criterios.mjs --check` para conferir se os HTMLs correspondem aos dados. O catálogo preserva seus filtros e links diretos funcionam sem JavaScript. `criterio-detalhe.js` atende somente aos botões de compartilhar e imprimir.

- Navegação institucional com publicações técnicas do TCESP, da PGE-SP, da AGU, a obra A Lei de Licitações e os ODS e os quatro Cadernos ODS oficiais
- Busca, filtros combináveis, ordenação e estados vazios em todos os catálogos
- Busca insensível a acentuação em todas as páginas
- Cada um dos 17 ODS possui card e link individual para a página oficial da ONU Brasil
- Link de salto e foco visível em todas as páginas
- Diálogos, feedbacks e navegação por teclado
- Layout responsivo para desktop e dispositivos móveis
- Metadados de compartilhamento (Open Graph e Twitter Card) com imagem própria
- `robots.txt`, `sitemap.xml`, favicon, manifest e página 404 institucional
- Sem autenticação, banco de dados ou APIs nesta fase

## Documentação

- A base do glossário está em `data/glossario.json`. Execute `node scripts/gerar-glossario.mjs` após editar a base e `node scripts/gerar-glossario.mjs --check` para conferir a página gerada. As páginas citadas seguem a numeração física dos PDFs.
- Os oito Cadernos ODS têm cadastro em `data/glossario-cadernos.json`, filtros individuais e verbetes próprios (`tipo: publicacao`). Referências FlipHTML5 usam a página do visualizador (`#p=`); PDFs usam a página física (`#page=`). Os cadernos 1–4 foram publicados em 2025, embora o caderno 1 indique referência 2026. Os PDFs 5–8 foram conferidos e estão em `assets/documents`. Os cadernos 6 e 7, versão 1.1 de 2026, foram lidos a partir dos PDFs fornecidos pelo usuário, ambos com 26 páginas físicas. O glossário inclui 19 conceitos adicionais extraídos desses dois cadernos, referências complementares nos termos existentes e seus verbetes de publicação completos.
- [`HANDOFF.md`](./HANDOFF.md) — modelo de dados, endpoints sugeridos e pontos de integração para o time de backend
- [`design-qa.md`](./design-qa.md) — estado da implementação e verificações realizadas

## Nota para produção

Esta entrega é a **camada visual**. Todos os dados exibidos são demonstrativos e devem ser
substituídos pelas APIs reais, conforme o contrato descrito em [`HANDOFF.md`](./HANDOFF.md).

### Campos da planilha nas fichas

A interface mantém os 13 campos informados: Categoria; Subcategoria; Critério; Descrição Técnica (Base AGU); ODS; Base Legal Federal; Principais Pontos da Legislação Federal; Providência a Ser Tomada; Precauções e Observações; Documentação Comprobatória; Fase da Contratação; Cláusulas Necessárias; Pontos Específicos Lei 14.133. Os dados seguem sendo exemplos editoriais, não uma importação de linhas de planilha. As sínteses baseadas na AGU apontam capítulo e página do PDF; normas estaduais e referências técnicas aparecem separadas da base federal.

### Filtros das colunas

Todos os 13 campos também podem ser pesquisados no catálogo. Categoria, subcategoria, ODS e fase ficam no painel principal; os campos detalhados ficam em um bloco expansível. A busca geral consulta o conteúdo completo das fichas. Filtros combinam condições (E), sem diferenciar acentos e maiúsculas; a base federal seleciona a norma por URL. Os filtros anteriores de documento, nível e área foram preservados. O gerador embute os dados das fichas no HTML do catálogo e atualiza as opções, evitando divergência entre o conteúdo exibido e o pesquisado.
