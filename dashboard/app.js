(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const codeExt = new Set(['.py', '.js', '.ts', '.tsx', '.jsx', '.html', '.htm', '.css', '.scss', '.java', '.c', '.h', '.cpp', '.cs', '.go', '.rs', '.php', '.rb', '.sql', '.sh', '.bat', '.ps1', '.json', '.yml', '.yaml', '.xml', '.toml', '.ini', '.ipynb']);
  const imageExt = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.ico', '.bmp']);
  const documentExt = new Set(['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.odt', '.ods', '.odp', '.txt', '.csv', '.rtf']);
  const pages = {
    overview: 'Overview', study: 'Study Library', daily: 'Daily Learning',
    weekly: 'Weekly Reports', roadmap: 'Internship Roadmap',
    evidence: 'Evidence Vault', code: 'Code & Resources',
  };
  const state = {
    files: [], page: 'overview', folder: '', libraryQuery: '', libraryExt: 'all', librarySort: 'name',
    selected: null, readerContext: [], readerContextType: 'folder', readerIndex: -1, readToken: 0, rawDocument: '',
    roadmapRaw: '', findIndex: 0, findMatches: [], toastTimer: null,
  };

  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  }
  function kind(file) {
    if (['.md', '.markdown'].includes(file.ext)) return 'markdown';
    if (codeExt.has(file.ext)) return 'code';
    if (documentExt.has(file.ext)) return 'document';
    if (imageExt.has(file.ext)) return 'image';
    return 'other';
  }
  function badge(file) {
    let label = file.ext === '[no extension]' ? 'FILE' : file.ext.slice(1).toUpperCase();
    if (label.length > 5) label = label.slice(0, 4);
    const cls = kind(file) === 'markdown' ? '' : kind(file) === 'code' ? ' code' : kind(file) === 'document' ? ' doc' : kind(file) === 'image' ? ' image' : ' other';
    return `<span class="file-badge${cls}" aria-hidden="true">${esc(label)}</span>`;
  }
  function date(value, withTime = false) {
    const d = new Date(Number(value) * 1000);
    if (Number.isNaN(d.getTime())) return 'Unknown date';
    const options = withTime ? { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' } : { year: 'numeric', month: 'short', day: 'numeric' };
    return new Intl.DateTimeFormat(undefined, options).format(d);
  }
  function size(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  function byPath(a, b) { return a.path.localeCompare(b.path, undefined, { numeric: true, sensitivity: 'base' }); }
  function mdFiles() { return state.files.filter((file) => kind(file) === 'markdown'); }
  function dayNumber(file) {
    const match = file.name.match(/(?:^|[^a-z])day[-_ ]?0*(\d+)/i);
    return match ? Number(match[1]) : Number.MAX_SAFE_INTEGER;
  }
  function dailyFiles() {
    return mdFiles().filter((file) => /(?:^|[^a-z])day[-_ ]?\d+/i.test(file.name))
      .sort((a, b) => dayNumber(a) - dayNumber(b) || a.modified - b.modified || byPath(a, b));
  }
  function weeklyFiles() {
    return mdFiles().filter((file) => /weekly|week[-_ ]?\d+/i.test(`${file.name} ${file.path}`))
      .sort((a, b) => a.modified - b.modified || byPath(a, b));
  }
  function roadmapFile() {
    return mdFiles().find((file) => file.path.toLowerCase() === 'roadmap.md') || mdFiles().find((file) => file.name.toLowerCase() === 'roadmap.md');
  }
  function fileButton(file, opts = {}) {
    const title = opts.title || file.name;
    const meta = opts.meta || date(file.modified);
    return `<button class="file-row" data-open-path="${esc(file.path)}" aria-label="Open ${esc(file.name)}">
      ${badge(file)}<span class="file-row-copy"><span class="file-name">${esc(title)}</span><span class="file-path">${esc(file.path)}</span></span>
      <span class="file-row-meta"><svg class="icon"><use href="#i-clock"/></svg>${esc(meta)}</span><svg class="icon tiny" aria-hidden="true"><use href="#i-chevron"/></svg>
    </button>`;
  }
  function setPage(page, keepReader = false) {
    state.page = page;
    if (!keepReader) {
      state.selected = null;
      document.body.classList.remove('focus-mode');
    }
    document.querySelectorAll('.nav-item').forEach((button) => {
      const active = button.dataset.page === page;
      button.classList.toggle('active', active);
      if (active) button.setAttribute('aria-current', 'page'); else button.removeAttribute('aria-current');
    });
    const label = pages[page] || pages.overview;
    $('pageTitle').textContent = label;
    $('breadcrumbTitle').textContent = label;
    closeMobileMenu();
    renderPage();
  }
  function bindOpeners(root = document) {
    root.querySelectorAll('[data-open-path]').forEach((button) => button.addEventListener('click', () => {
      const file = state.files.find((item) => item.path === button.dataset.openPath);
      if (file) openFile(file);
    }));
    root.querySelectorAll('[data-page-link]').forEach((button) => button.addEventListener('click', () => setPage(button.dataset.pageLink)));
  }
  function renderPage() {
    if (!state.files.length) return;
    if (state.selected) return renderReader();
    if (state.page === 'overview') renderOverview();
    else if (state.page === 'study') renderLibrary();
    else if (state.page === 'daily') renderDaily();
    else if (state.page === 'weekly') renderWeekly();
    else if (state.page === 'roadmap') renderRoadmap();
    else if (state.page === 'evidence') renderFileBrowser('evidence');
    else if (state.page === 'code') renderFileBrowser('code');
  }

  function renderOverview() {
    const markdown = mdFiles();
    const code = state.files.filter((file) => kind(file) === 'code');
    const resources = state.files.filter((file) => !['markdown', 'code'].includes(kind(file)));
    const lectures = markdown.filter((file) => /^\d{2}-/.test(file.path) && !/readme\.md$/i.test(file.name))
      .sort((a, b) => b.modified - a.modified).slice(0, 5);
    const activity = [...state.files].sort((a, b) => b.modified - a.modified).slice(0, 6);
    const days = dailyFiles();
    const dailyLog = markdown.filter((file) => /daily[-_ ]?log\.md$/i.test(file.name)).sort((a, b) => b.modified - a.modified)[0];
    const weekly = weeklyFiles().at(-1);
    const roadmap = roadmapFile();
    const quick = [
      { title: 'Latest daily log', file: dailyLog, page: 'daily', icon: 'DAY', detail: dailyLog ? dailyLog.name : 'No daily log found' },
      { title: weekly?.name.toLowerCase() === 'weekly-report.md' ? 'Weekly report template' : 'Latest weekly report', file: weekly, page: 'weekly', icon: 'WEEK', detail: weekly ? weekly.name : 'No weekly reports found' },
      { title: 'Internship roadmap', file: roadmap, page: 'roadmap', icon: 'MAP', detail: roadmap ? roadmap.name : 'No roadmap found' },
      { title: 'Study library', file: null, page: 'study', icon: 'LIB', detail: `${markdown.length} Markdown files` },
    ];

    $('pageContent').innerHTML = `
      <section class="welcome-banner"><div class="welcome-copy"><span class="eyebrow">A space for your progress</span><h2>Your Internship Learning Workspace</h2><p>Keep your course notes, daily records, reports and project resources close at hand. Everything here is read from your local repository.</p></div><div class="welcome-actions"><button class="button button-primary" data-page-link="study"><svg class="icon"><use href="#i-book"/></svg>Open study library</button><button class="button" data-page-link="daily">View daily records</button></div></section>
      <section class="stats-grid" aria-label="Repository statistics">
        ${statCard('i-folder', state.files.length, 'Total files')}${statCard('i-book', markdown.length, 'Markdown notes')}${statCard('i-code', code.length, 'Code files')}${statCard('i-file', resources.length, 'Documents & resources')}
      </section>
      <div class="overview-grid">
        <div class="overview-column">
          <section class="surface"><div class="surface-head"><div><h3>Continue learning</h3><p>Recently updated notes from your course folders</p></div><button class="text-link" data-page-link="study">View library <svg class="icon"><use href="#i-arrow"/></svg></button></div><div class="overview-list">${lectures.length ? lectures.map((file) => fileButton(file)).join('') : '<div class="empty-inline">No course lecture notes were found yet.</div>'}</div></section>
          <section class="surface"><div class="surface-head"><div><h3>Daily learning activity</h3><p>Day-numbered records found in the repository</p></div><span class="count-pill">${days.length} records</span></div><div class="daily-strip">${days.length ? days.slice(0, 8).map((file) => `<button class="day-chip" data-open-path="${esc(file.path)}"><span class="day-number">DAY ${String(dayNumber(file)).padStart(2, '0')}</span><span class="day-chip-copy" title="${esc(file.path)}">${esc(file.name.replace(/\.md$/i, ''))}</span></button>`).join('') : '<div class="empty-inline">No day-numbered records found.</div>'}</div></section>
        </div>
        <div class="overview-column">
          <section class="surface"><div class="surface-head"><div><h3>Quick access</h3><p>Jump to your current records</p></div></div><div class="quick-grid">${quick.map((item) => `<button class="quick-link" ${item.file ? `data-open-path="${esc(item.file.path)}"` : `data-page-link="${item.page}"`}>${badge({ ext: item.file?.ext || '.md' })}<span class="quick-link-copy"><span class="quick-link-title">${esc(item.title)}</span><span class="quick-link-sub">${esc(item.detail)}</span></span></button>`).join('')}</div></section>
          <section class="surface"><div class="surface-head"><div><h3>Repository activity</h3><p>Latest filesystem modification times</p></div><span class="count-pill">Recent</span></div><div class="activity-list">${activity.length ? activity.map((file) => `<button class="activity-entry" data-open-path="${esc(file.path)}"><span class="activity-mark"></span><span class="activity-copy"><span class="file-name">${esc(file.name)}</span><span class="file-path">${esc(file.path)}</span><span class="activity-date">Modified ${esc(date(file.modified, true))}</span></span></button>`).join('') : '<div class="empty-inline">No repository files were found.</div>'}</div></section>
        </div>
      </div>`;
    bindOpeners($('pageContent'));
  }
  function statCard(icon, value, label) {
    return `<article class="stat-card"><span class="stat-icon"><svg class="icon"><use href="#${icon}"/></svg></span><div><div class="stat-value">${value}</div><div class="stat-label">${esc(label)}</div></div></article>`;
  }

  function renderLibrary() {
    const files = mdFiles();
    const folders = [...new Set(files.map((file) => file.folder || 'Repository root'))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
    if (state.folder && state.folder !== 'all' && state.folder !== 'Repository root' && !folders.includes(state.folder)) state.folder = '';
    const extOptions = [...new Set(files.map((file) => file.ext))].sort();
    const query = state.libraryQuery.trim().toLowerCase();
    let shown = files.filter((file) => {
      const folderMatch = !state.folder || state.folder === 'all' || (state.folder === 'Repository root' ? !file.folder : file.folder === state.folder);
      const searchMatch = !query || `${file.name} ${file.path}`.toLowerCase().includes(query);
      return folderMatch && searchMatch && (state.libraryExt === 'all' || file.ext === state.libraryExt);
    });
    shown.sort(state.librarySort === 'modified' ? (a, b) => b.modified - a.modified || byPath(a, b) : byPath);
    $('pageContent').innerHTML = `<div class="page-intro"><div><span class="eyebrow">Course notes & documentation</span><h2>Study Library</h2><p>Browse your Markdown notes by the repository folders where they live.</p></div><span class="count-pill">${files.length} Markdown files</span></div>
      <div class="library-toolbar surface"><label class="toolbar-search"><svg class="icon"><use href="#i-search"/></svg><input id="librarySearch" type="search" placeholder="Search titles and filenames" value="${esc(state.libraryQuery)}"></label><select class="select-control" id="libraryExt" aria-label="Filter by extension"><option value="all">All extensions</option>${extOptions.map((ext) => `<option value="${esc(ext)}" ${state.libraryExt === ext ? 'selected' : ''}>${esc(ext)}</option>`).join('')}</select></div>
      <div class="library-layout"><aside class="folder-panel surface"><div class="folder-panel-title">Folders</div><div class="folder-tree"><button class="folder-button ${!state.folder || state.folder === 'all' ? 'active' : ''}" data-folder="all"><svg class="icon"><use href="#i-folder"/></svg><span class="folder-name">All notes</span><span class="folder-count">${files.length}</span></button>${folders.map((folder) => `<button class="folder-button ${state.folder === folder ? 'active' : ''}" data-folder="${esc(folder)}"><svg class="icon"><use href="#i-folder"/></svg><span class="folder-name">${esc(folder)}</span><span class="folder-count">${files.filter((file) => (file.folder || 'Repository root') === folder).length}</span></button>`).join('')}</div></aside>
      <section class="library-main surface"><div class="library-results-head"><strong>${shown.length} ${shown.length === 1 ? 'note' : 'notes'}</strong><select class="select-control sort-control" id="librarySort" aria-label="Sort notes"><option value="name" ${state.librarySort === 'name' ? 'selected' : ''}>Name A–Z</option><option value="modified" ${state.librarySort === 'modified' ? 'selected' : ''}>Recently modified</option></select></div><div class="library-file-list">${shown.length ? shown.map((file) => `<button class="library-file" data-open-path="${esc(file.path)}">${badge(file)}<span class="library-file-copy"><span class="file-name">${esc(file.name)}</span><span class="file-path">${esc(file.folder || 'Repository root')}</span><span class="library-file-meta"><span>${esc(file.ext)}</span><span>·</span><span>Modified ${esc(date(file.modified))}</span></span></span><svg class="icon tiny"><use href="#i-chevron"/></svg></button>`).join('') : '<div class="empty-state" style="grid-column:1/-1;min-height:200px"><strong>No matching notes</strong><span>Try another folder or search term.</span></div>'}</div></section></div>`;
    bindOpeners($('pageContent'));
    $('pageContent').querySelectorAll('[data-folder]').forEach((button) => button.addEventListener('click', () => { state.folder = button.dataset.folder === 'all' ? '' : button.dataset.folder; renderLibrary(); }));
    $('librarySearch').addEventListener('input', (event) => { state.libraryQuery = event.target.value; renderLibrary(); const input = $('librarySearch'); input.focus(); input.setSelectionRange(input.value.length, input.value.length); });
    $('libraryExt').addEventListener('change', (event) => { state.libraryExt = event.target.value; renderLibrary(); });
    $('librarySort').addEventListener('change', (event) => { state.librarySort = event.target.value; renderLibrary(); });
  }

  function renderDaily() {
    const days = dailyFiles();
    const grouped = new Map();
    days.forEach((file) => {
      const folder = file.folder || 'Repository root';
      if (!grouped.has(folder)) grouped.set(folder, []);
      grouped.get(folder).push(file);
    });
    const records = [...grouped.entries()].map(([folder, items]) => `<section class="timeline-group"><div class="group-heading">${esc(folder)} <span class="count-pill">${items.length}</span></div><div class="surface record-list">${items.map((file) => `<article class="record-card"><div class="record-day"><small>LEARNING</small><strong>DAY ${String(dayNumber(file)).padStart(2, '0')}</strong></div><div class="record-copy"><div class="record-title">${esc(file.name.replace(/\.md$/i, '').replace(/[-_]/g, ' '))}</div><div class="record-path">${esc(file.path)}</div><div class="record-date">Modified ${esc(date(file.modified, true))}</div></div><button class="button record-open" data-open-path="${esc(file.path)}">Read record <svg class="icon"><use href="#i-arrow"/></svg></button></article>`).join('')}</div></section>`).join('');
    $('pageContent').innerHTML = `<div class="page-intro"><div><span class="eyebrow">Your day-by-day record</span><h2>Daily Learning</h2><p>Day-numbered Markdown records, grouped by their actual repository folders.</p></div><span class="count-pill">${days.length} records found</span></div>${records || '<section class="surface empty-state"><strong>No day-numbered records found</strong><span>Files named DAY-01, DAY-02 and similar will appear here.</span></section>'}`;
    bindOpeners($('pageContent'));
  }

  function renderWeekly() {
    const reports = weeklyFiles();
    $('pageContent').innerHTML = `<div class="page-intro"><div><span class="eyebrow">Weekly summaries</span><h2>Weekly Reports</h2><p>Available report files in chronological order, using their filesystem dates.</p></div><span class="count-pill">${reports.length} reports</span></div><section class="surface">${reports.length ? reports.map((file, index) => `<div class="report-row">${badge(file)}<span class="report-row-copy"><span class="file-name">${esc(file.name)}</span><span class="file-path">${esc(file.path)}</span><span class="record-date">Modified ${esc(date(file.modified, true))}</span></span><div class="report-row-actions"><span class="count-pill">${String(index + 1).padStart(2, '0')}</span><button class="button" data-open-path="${esc(file.path)}">Open report <svg class="icon"><use href="#i-arrow"/></svg></button></div></div>`).join('') : '<div class="empty-state"><strong>No weekly report files found</strong><span>No reports have been added to this repository yet.</span></div>'}</section>`;
    bindOpeners($('pageContent'));
  }

  function parseTable(markdown, heading) {
    const lines = markdown.split(/\r?\n/);
    let start = -1;
    for (let i = 0; i < lines.length - 1; i += 1) {
      if (lines[i].trim().startsWith('|') && /^\s*\|?\s*:?-{2,}/.test(lines[i + 1])) { start = i; break; }
    }
    if (start < 0) return [];
    const splitRow = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((cell) => cell.trim());
    const heads = splitRow(lines[start]);
    const rows = [];
    for (let i = start + 2; i < lines.length && lines[i].trim().startsWith('|'); i += 1) {
      const cells = splitRow(lines[i]);
      if (cells.length) rows.push(Object.fromEntries(heads.map((head, index) => [head.toLowerCase(), cells[index] || ''])));
    }
    return rows;
  }
  function renderRoadmap() {
    const file = roadmapFile();
    if (!file) {
      $('pageContent').innerHTML = `<div class="page-intro"><div><span class="eyebrow">Plan & phases</span><h2>Internship Roadmap</h2><p>Visual view of the roadmap stored in the repository.</p></div></div><section class="surface empty-state"><strong>No ROADMAP.md found</strong><span>The roadmap will appear here when that file is present.</span></section>`;
      return;
    }
    $('pageContent').innerHTML = `<div class="loading-state"><span class="spinner"></span><span>Reading the repository roadmap…</span></div>`;
    fetch(`/api/read?path=${encodeURIComponent(file.path)}`).then((response) => response.text().then((text) => ({ response, text }))).then(({ response, text }) => {
      if (!response.ok) throw new Error(text);
      state.roadmapRaw = text;
      const phases = parseTable(text, 'Working phase plan');
      const note = (text.match(/^>\s*(.+)$/m) || [])[1] || '';
      const phaseCards = phases.length ? `<section class="surface"><div class="surface-head"><div><h3>Working phase plan</h3><p>Phase details read from ${esc(file.name)}</p></div><span class="count-pill">${phases.length} phases</span></div><div class="phase-grid">${phases.map((phase, i) => `<article class="phase-card"><div class="phase-top"><span class="phase-number">${esc(phase.phase || String(i + 1))}</span><span class="phase-name">Phase ${esc(phase.phase || String(i + 1))}</span></div><div class="phase-technology">${esc(phase.technology || 'Technology not specified')}</div><div class="phase-focus">${esc(phase.focus || '')}</div>${phase.duration ? `<span class="phase-duration">${esc(phase.duration)}</span>` : ''}</article>`).join('')}</div></section>` : '';
      $('pageContent').innerHTML = `<div class="page-intro"><div><span class="eyebrow">Plan & phases</span><h2>Internship Roadmap</h2><p>Visualized from your existing roadmap. Dates and completion states are shown only when the source includes them.</p></div><button class="button" data-open-path="${esc(file.path)}">Open source file</button></div>${note ? `<div class="roadmap-note"><svg class="icon"><use href="#i-file"/></svg><span>${esc(note)}</span></div>` : ''}${phaseCards}<section class="surface" style="margin-top:14px"><div class="surface-head"><div><h3>Roadmap details</h3><p>Full source content, including topic maps and tracking notes</p></div><button class="text-link" id="roadmapToggle">Show full roadmap</button></div><div class="roadmap-source collapsed" id="roadmapSource"></div></section>`;
      const source = $('roadmapSource');
      source.innerHTML = renderMarkdown(text, file, false);
      finishMarkdown(source, file);
      $('roadmapToggle').addEventListener('click', (event) => {
        source.classList.toggle('collapsed');
        event.currentTarget.textContent = source.classList.contains('collapsed') ? 'Show full roadmap' : 'Hide full roadmap';
      });
      bindOpeners($('pageContent'));
    }).catch((error) => { $('pageContent').innerHTML = `<section class="surface empty-state"><strong>Could not read the roadmap</strong><span>${esc(error.message)}</span></section>`; });
  }

  function renderFileBrowser(which) {
    const isCode = which === 'code';
    const title = isCode ? 'Code & Resources' : 'Evidence Vault';
    const subtitle = isCode ? 'Browse source, configuration and data files from across your repository.' : 'Browse documents, images and other supporting files without changing their originals.';
    const files = state.files.filter((file) => isCode ? kind(file) === 'code' : !['markdown', 'code'].includes(kind(file)));
    const folderSet = [...new Set(files.map((file) => file.folder || 'Repository root'))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
    $('pageContent').innerHTML = `<div class="page-intro"><div><span class="eyebrow">${isCode ? 'Source files & resources' : 'Supporting materials'}</span><h2>${title}</h2><p>${subtitle}</p></div><span class="count-pill">${files.length} files</span></div><div class="library-toolbar surface"><label class="toolbar-search"><svg class="icon"><use href="#i-search"/></svg><input id="browserSearch" type="search" placeholder="Search files and folders" aria-label="Search ${title}"></label><select class="select-control" id="browserFolder"><option value="all">All folders</option>${folderSet.map((folder) => `<option value="${esc(folder)}">${esc(folder)}</option>`).join('')}</select><select class="select-control" id="browserType"><option value="all">All file types</option>${[...new Set(files.map((file) => file.ext))].sort().map((ext) => `<option value="${esc(ext)}">${esc(ext)}</option>`).join('')}</select></div><div class="surface" style="margin-top:13px"><div class="library-results-head"><strong id="browserCount">${files.length} files</strong><span class="muted" style="font-size:10px">Files are loaded only when opened</span></div><div id="browserRows">${renderGroupedRows(files)}</div></div>`;
    const update = () => {
      const query = $('browserSearch').value.toLowerCase();
      const folder = $('browserFolder').value;
      const ext = $('browserType').value;
      const shown = files.filter((file) => (!query || `${file.name} ${file.path}`.toLowerCase().includes(query)) && (folder === 'all' || (file.folder || 'Repository root') === folder) && (ext === 'all' || file.ext === ext));
      $('browserCount').textContent = `${shown.length} ${shown.length === 1 ? 'file' : 'files'}`;
      $('browserRows').innerHTML = renderGroupedRows(shown);
      bindOpeners($('browserRows'));
    };
    ['browserSearch', 'browserFolder', 'browserType'].forEach((id) => $(id).addEventListener(id === 'browserSearch' ? 'input' : 'change', update));
    bindOpeners($('pageContent'));
  }
  function renderGroupedRows(files) {
    if (!files.length) return '<div class="empty-state"><strong>No matching files</strong><span>Try a different search or file type.</span></div>';
    const groups = new Map();
    files.sort(byPath).forEach((file) => {
      const key = file.folder || 'Repository root';
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(file);
    });
    return [...groups.entries()].map(([folder, items]) => `<section class="timeline-group"><div class="group-heading" style="margin-left:15px;margin-right:15px">${esc(folder)} <span class="count-pill">${items.length}</span></div>${items.map((file) => fileButton(file)).join('')}</section>`).join('');
  }

  function openFile(file, context = null) {
    state.selected = file;
    if (context) state.readerContext = [...context];
    else if (kind(file) === 'markdown') {
      const daily = dailyFiles(); const weekly = weeklyFiles();
      if (state.page === 'study') { state.readerContext = mdFiles().filter((item) => item.folder === file.folder).sort(byPath); state.readerContextType = 'folder'; }
      else if (state.page === 'daily') { state.readerContext = daily; state.readerContextType = 'daily'; }
      else if (state.page === 'weekly') { state.readerContext = weekly; state.readerContextType = 'weekly'; }
      else if (daily.some((item) => item.path === file.path)) { state.readerContext = daily; state.readerContextType = 'daily'; }
      else if (weekly.some((item) => item.path === file.path)) { state.readerContext = weekly; state.readerContextType = 'weekly'; }
      else { state.readerContext = mdFiles().filter((item) => item.folder === file.folder).sort(byPath); state.readerContextType = 'folder'; }
    } else state.readerContext = [];
    state.readerIndex = state.readerContext.findIndex((item) => item.path === file.path);
    state.readToken += 1;
    $('pageTitle').textContent = file.name;
    $('breadcrumbTitle').textContent = pages[state.page] || 'Preview';
    renderReader();
    $('pageContent').focus({ preventScroll: true });
  }

  function renderReader() {
    const file = state.selected;
    if (!file) return renderPage();
    const token = ++state.readToken;
    if (kind(file) === 'markdown') {
      const context = state.readerContext;
      const previous = state.readerIndex > 0 ? context[state.readerIndex - 1] : null;
      const next = state.readerIndex >= 0 && state.readerIndex < context.length - 1 ? context[state.readerIndex + 1] : null;
      const groups = new Map();
      context.forEach((item) => {
        const folder = item.folder || 'Repository root';
        if (!groups.has(folder)) groups.set(folder, []);
        groups.get(folder).push(item);
      });
      const list = [...groups.entries()].map(([folder, items]) => `<div class="reader-folder-label">${esc(folder)}</div><div class="reader-side-group">${items.map((item) => `<button class="reader-file-link ${item.path === file.path ? 'active' : ''}" data-reader-path="${esc(item.path)}" title="${esc(item.path)}">${esc(item.name)}</button>`).join('')}</div>`).join('');
      const sideHeading = state.readerContextType === 'daily' ? 'Day-wise records' : state.readerContextType === 'weekly' ? 'Weekly reports' : 'In this folder';
      $('pageContent').innerHTML = `<div class="reader-toolbar"><button class="button reader-back" id="backToLibrary"><svg class="icon" style="transform:rotate(180deg)"><use href="#i-arrow"/></svg>Back to library</button><div class="reader-toolbar-actions"><label class="reader-search-wrap"><svg class="icon"><use href="#i-search"/></svg><input id="documentSearch" type="search" placeholder="Find in document" aria-label="Search within document"></label><div class="reader-font-control" aria-label="Reading font size"><button id="fontDown" title="Decrease reading size" aria-label="Decrease reading size">A−</button><button id="fontUp" title="Increase reading size" aria-label="Increase reading size">A+</button></div><button class="button" id="focusToggle"><svg class="icon"><use href="#i-maximize"/></svg>Focus</button><a class="button" href="/api/download?path=${encodeURIComponent(file.path)}" download><svg class="icon"><use href="#i-file"/></svg>Open file</a></div></div>
        <div class="reader-layout with-toc"><aside class="reader-side surface"><div class="reader-side-heading">${sideHeading}</div><div class="reader-side-list">${list || '<div class="toc-empty">No other notes in this folder</div>'}</div></aside><article class="reader-document surface"><header class="reader-doc-head"><span class="eyebrow">Markdown note</span><h2 class="reader-doc-title">${esc(file.name)}</h2><div class="reader-doc-meta"><span>${esc(file.path)}</span><span><svg class="icon"><use href="#i-clock"/></svg>Modified ${esc(date(file.modified, true))}</span><span>${esc(size(file.size))}</span></div></header><div class="reading-progress"><span id="readingBar"></span></div><div class="markdown-body" id="markdownContent"><div class="loading-state"><span class="spinner"></span><span>Loading this note…</span></div></div><footer class="reader-nav">${previous ? `<button class="button" data-reader-nav="${esc(previous.path)}">← ${esc(previous.name)}</button>` : '<span></span>'}${next ? `<button class="button" data-reader-nav="${esc(next.path)}">${esc(next.name)} →</button>` : ''}</footer></article><aside class="reader-toc surface"><div class="toc-title">On this page</div><div class="toc-progress-label"><span>Reading progress</span><span id="progressPercent">0%</span></div><div class="toc-progress-track"><span id="tocProgress"></span></div><nav id="tocLinks" aria-label="Table of contents"><div class="toc-empty">Headings will appear here</div></nav></aside></div>`;
      $('backToLibrary').addEventListener('click', () => { state.selected = null; state.page = 'study'; setPage('study'); });
      $('pageContent').querySelectorAll('[data-reader-path],[data-reader-nav]').forEach((button) => button.addEventListener('click', () => {
        const item = state.files.find((entry) => entry.path === (button.dataset.readerPath || button.dataset.readerNav));
        if (item) openFile(item, state.readerContext);
      }));
      $('focusToggle').addEventListener('click', () => { document.body.classList.toggle('focus-mode'); $('focusToggle').innerHTML = document.body.classList.contains('focus-mode') ? '<svg class="icon"><use href="#i-close"/></svg>Exit focus' : '<svg class="icon"><use href="#i-maximize"/></svg>Focus'; });
      bindReaderControls(file);
      loadMarkdown(file, token);
    } else {
      renderPreview(file, token);
    }
  }

  function bindReaderControls(file) {
    $('fontDown').addEventListener('click', () => changeFont(-1));
    $('fontUp').addEventListener('click', () => changeFont(1));
    $('documentSearch').addEventListener('input', (event) => searchInDocument(event.target.value));
    $('documentSearch').addEventListener('keydown', (event) => {
      if (event.key === 'Enter') { event.preventDefault(); nextMatch(); }
      if (event.key === 'Escape') { event.currentTarget.value = ''; searchInDocument(''); }
    });
    window.onscroll = () => updateReadingProgress();
    $('pageContent').querySelectorAll('[data-reader-path]').forEach((button) => button.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        const items = [...$('pageContent').querySelectorAll('[data-reader-path]')];
        const index = items.indexOf(event.currentTarget);
        const target = items[index + (event.key === 'ArrowDown' ? 1 : -1)];
        if (target) { event.preventDefault(); target.focus(); }
      }
    }));
  }
  function changeFont(delta) {
    const content = $('markdownContent');
    if (!content) return;
    const current = Number(content.dataset.fontSize || 15);
    const next = Math.max(12, Math.min(22, current + delta));
    content.dataset.fontSize = next;
    content.style.setProperty('--reading-size', `${next}px`);
  }
  async function loadMarkdown(file, token) {
    try {
      const response = await fetch(`/api/read?path=${encodeURIComponent(file.path)}`);
      const text = await response.text();
      if (!response.ok) throw new Error(text);
      if (token !== state.readToken || state.selected?.path !== file.path) return;
      state.rawDocument = text;
      const content = $('markdownContent');
      content.dataset.fontSize = '15';
      content.innerHTML = renderMarkdown(text, file, true);
      finishMarkdown(content, file);
      buildToc(content);
      updateReadingProgress();
    } catch (error) {
      if (token !== state.readToken) return;
      const content = $('markdownContent');
      if (content) content.innerHTML = `<div class="reader-error">${esc(error.message || 'Could not load this document.')}</div>`;
    }
  }
  function sanitizeHtml(html) {
    if (window.DOMPurify) return window.DOMPurify.sanitize(html, { ADD_ATTR: ['target', 'rel', 'checked', 'disabled'], ALLOW_DATA_ATTR: false });
    const template = document.createElement('template');
    template.innerHTML = html;
    const allowed = new Set(['A', 'BLOCKQUOTE', 'BR', 'CODE', 'DEL', 'DIV', 'EM', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'HR', 'IMG', 'INPUT', 'LI', 'OL', 'P', 'PRE', 'S', 'STRONG', 'TABLE', 'TBODY', 'TD', 'TH', 'THEAD', 'TR', 'UL']);
    const attrs = new Set(['alt', 'checked', 'class', 'href', 'src', 'start', 'title', 'type', 'disabled']);
    [...template.content.querySelectorAll('*')].forEach((node) => {
      if (!allowed.has(node.tagName)) { node.replaceWith(...node.childNodes); return; }
      [...node.attributes].forEach((attribute) => {
        if (!attrs.has(attribute.name.toLowerCase()) || attribute.name.toLowerCase().startsWith('on')) node.removeAttribute(attribute.name);
        if (['href', 'src'].includes(attribute.name.toLowerCase()) && /^\s*(javascript|vbscript|data):/i.test(attribute.value)) node.removeAttribute(attribute.name);
      });
    });
    return template.innerHTML;
  }
  function basicMarkdown(markdown) {
    const lines = markdown.replace(/\r/g, '').split('\n');
    let out = ''; let inCode = false; let code = []; let listType = ''; let quote = [];
    const inline = (value) => esc(value)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/__([^_]+)__/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/_([^_]+)_/g, '<em>$1</em>')
      .replace(/!\[([^\]]*)\]\(([^ )]+)(?:\s+[^)]*)?\)/g, '<img src="$2" alt="$1">')
      .replace(/\[([^\]]+)\]\(([^ )]+)(?:\s+[^)]*)?\)/g, '<a href="$2">$1</a>');
    const closeList = () => { if (listType) { out += `</${listType}>`; listType = ''; } };
    const flushQuote = () => { if (quote.length) { out += `<blockquote>${quote.map((line) => `<p>${inline(line)}</p>`).join('')}</blockquote>`; quote = []; } };
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      if (/^\s*```/.test(line) || /^\s*~~~/.test(line)) {
        closeList(); flushQuote();
        if (inCode) { out += `<pre><code>${esc(code.join('\n'))}</code></pre>`; code = []; inCode = false; }
        else inCode = true;
        continue;
      }
      if (inCode) { code.push(line); continue; }
      const heading = line.match(/^\s{0,3}(#{1,6})\s+(.+)$/);
      const list = line.match(/^\s*([-*+] |\d+\. )(.*)$/);
      if (/^\s*>/.test(line)) { closeList(); quote.push(line.replace(/^\s*>\s?/, '')); continue; }
      flushQuote();
      if (heading) { closeList(); const level = heading[1].length; out += `<h${level}>${inline(heading[2].replace(/\s+#+\s*$/, ''))}</h${level}>`; continue; }
      if (/^\s*(---+|___+|\*\*\*+)\s*$/.test(line)) { closeList(); out += '<hr>'; continue; }
      if (list) {
        const ordered = /^\d/.test(list[1]); const needed = ordered ? 'ol' : 'ul';
        if (listType !== needed) { closeList(); out += `<${needed}>`; listType = needed; }
        const item = inline(list[2]);
        out += `<li>${item}</li>`;
        continue;
      }
      closeList();
      if (!line.trim()) continue;
      if (line.includes('|') && i + 1 < lines.length && /^\s*\|?\s*:?-{2,}/.test(lines[i + 1])) {
        const cells = (raw) => raw.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((x) => x.trim());
        const head = cells(line); i += 1; out += `<table><thead><tr>${head.map((cell) => `<th>${inline(cell)}</th>`).join('')}</tr></thead><tbody>`;
        while (i + 1 < lines.length && lines[i + 1].includes('|')) { i += 1; out += `<tr>${cells(lines[i]).map((cell) => `<td>${inline(cell)}</td>`).join('')}</tr>`; }
        out += '</tbody></table>'; continue;
      }
      out += `<p>${inline(line)}</p>`;
    }
    closeList(); flushQuote();
    if (inCode) out += `<pre><code>${esc(code.join('\n'))}</code></pre>`;
    return out;
  }
  function renderMarkdown(text, file, interactive = true) {
    let html;
    try {
      if (window.marked?.parse) html = window.marked.parse(text, { gfm: true, breaks: false });
      else html = basicMarkdown(text);
    } catch (_) { html = basicMarkdown(text); }
    const template = document.createElement('template');
    template.innerHTML = sanitizeHtml(html);
    resolveMarkdownUrls(template.content, file);
    template.content.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach((heading, index) => {
      const slug = heading.textContent.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || `section-${index + 1}`;
      heading.id = `${slug}-${index + 1}`;
    });
    if (interactive) return template.innerHTML;
    return `<div class="markdown-body">${template.innerHTML}</div>`;
  }
  function resolveMarkdownUrls(root, sourceFile) {
    const sourceDir = sourceFile.folder ? `${sourceFile.folder}/` : '';
    root.querySelectorAll('img').forEach((image) => {
      const src = image.getAttribute('src') || '';
      const path = resolveRepoPath(src, sourceDir);
      if (path) image.src = `/api/read?path=${encodeURIComponent(path)}`;
    });
    root.querySelectorAll('a').forEach((link) => {
      const href = link.getAttribute('href') || '';
      if (/^(https?:|mailto:|#|\/)/i.test(href)) { if (/^https?:/i.test(href)) { link.target = '_blank'; link.rel = 'noopener noreferrer'; } return; }
      const path = resolveRepoPath(href, sourceDir);
      if (path && state.files.some((file) => file.path === path)) {
        link.href = '#';
        link.dataset.repoPath = path;
      } else if (path) link.href = `/api/download?path=${encodeURIComponent(path)}`;
    });
  }
  function resolveRepoPath(target, base) {
    if (!target || target.startsWith('#') || /^(https?:|mailto:|data:|javascript:)/i.test(target)) return '';
    let decoded = target.split(/[?#]/)[0];
    try { decoded = decodeURIComponent(decoded); } catch (_) { /* keep a malformed percent escape literal */ }
    const clean = decoded.replace(/\\/g, '/');
    const parts = `${base}${clean}`.split('/'); const output = [];
    for (const part of parts) { if (!part || part === '.') continue; if (part === '..') output.pop(); else output.push(part); }
    return output.join('/');
  }
  function finishMarkdown(container, file) {
    container.querySelectorAll('pre').forEach((pre) => {
      const code = pre.querySelector('code');
      if (code && window.hljs) { try { window.hljs.highlightElement(code); } catch (_) { /* plain code remains readable */ } }
      if (!pre.querySelector('.copy-code')) {
        const button = document.createElement('button'); button.className = 'copy-code'; button.type = 'button'; button.innerHTML = '<svg class="icon"><use href="#i-copy"/></svg>Copy';
        button.addEventListener('click', async () => {
          try { await navigator.clipboard.writeText(code ? code.textContent : pre.textContent); button.textContent = 'Copied'; setTimeout(() => { if (button.isConnected) button.innerHTML = '<svg class="icon"><use href="#i-copy"/></svg>Copy'; }, 1200); }
          catch (_) { showToast('Clipboard access is unavailable in this browser.'); }
        });
        pre.append(button);
      }
    });
    container.querySelectorAll('[data-repo-path]').forEach((link) => link.addEventListener('click', (event) => {
      event.preventDefault(); const target = state.files.find((item) => item.path === link.dataset.repoPath); if (target) openFile(target);
    }));
  }
  function buildToc(content) {
    const headings = [...content.querySelectorAll('h1,h2,h3,h4')];
    $('tocLinks').innerHTML = headings.length ? headings.map((heading) => `<button class="toc-link depth-${heading.tagName.slice(1)}" data-heading="${esc(heading.id)}" title="${esc(heading.textContent)}">${esc(heading.textContent)}</button>`).join('') : '<div class="toc-empty">No headings in this note</div>';
    $('tocLinks').querySelectorAll('[data-heading]').forEach((button) => button.addEventListener('click', () => $(button.dataset.heading)?.scrollIntoView({ behavior: 'smooth', block: 'start' })));
    if ('IntersectionObserver' in window && headings.length) {
      if (state.tocObserver) state.tocObserver.disconnect();
      state.tocObserver = new IntersectionObserver((entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) {
          $('tocLinks').querySelectorAll('.toc-link').forEach((link) => link.classList.toggle('active', link.dataset.heading === visible.target.id));
        }
      }, { rootMargin: '-90px 0px -70% 0px' });
      headings.forEach((heading) => state.tocObserver.observe(heading));
    }
  }
  function updateReadingProgress() {
    if (!state.selected || kind(state.selected) !== 'markdown') return;
    const content = $('markdownContent'); if (!content) return;
    const top = content.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, content.scrollHeight - window.innerHeight * .72);
    const percent = Math.max(0, Math.min(100, ((window.scrollY - top) / scrollable) * 100));
    const bar = $('readingBar'); const toc = $('tocProgress'); const label = $('progressPercent');
    if (bar) bar.style.width = `${percent}%`; if (toc) toc.style.width = `${percent}%`; if (label) label.textContent = `${Math.round(percent)}%`;
  }
  function clearMarks() {
    const content = $('markdownContent'); if (!content) return;
    content.querySelectorAll('mark').forEach((mark) => mark.replaceWith(document.createTextNode(mark.textContent || '')));
    content.normalize();
  }
  function searchInDocument(query) {
    const content = $('markdownContent'); if (!content) return;
    clearMarks(); state.findMatches = []; state.findIndex = 0;
    const term = query.trim();
    if (!term) return;
    const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT, { acceptNode: (node) => node.parentElement.closest('pre,code,button') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    const lower = term.toLocaleLowerCase();
    nodes.forEach((node) => {
      const text = node.nodeValue || ''; const haystack = text.toLocaleLowerCase(); let cursor = 0; let index = haystack.indexOf(lower, cursor);
      if (index < 0) return;
      const fragment = document.createDocumentFragment();
      while (index >= 0) {
        if (index > cursor) fragment.append(document.createTextNode(text.slice(cursor, index)));
        const mark = document.createElement('mark'); mark.textContent = text.slice(index, index + term.length); fragment.append(mark); state.findMatches.push(mark);
        cursor = index + term.length; index = haystack.indexOf(lower, cursor);
      }
      if (cursor < text.length) fragment.append(document.createTextNode(text.slice(cursor)));
      node.replaceWith(fragment);
    });
    if (state.findMatches.length) {
      state.findMatches[0].classList.add('current-match');
      state.findMatches[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
      showToast(`${state.findMatches.length} match${state.findMatches.length === 1 ? '' : 'es'} found`);
    } else showToast('No matches in this document.');
  }
  function nextMatch() {
    if (!state.findMatches.length) return;
    state.findMatches[state.findIndex]?.classList.remove('current-match');
    state.findIndex = (state.findIndex + 1) % state.findMatches.length;
    const match = state.findMatches[state.findIndex]; match.classList.add('current-match'); match.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  async function renderPreview(file, token) {
    $('pageContent').innerHTML = `<div class="reader-toolbar"><button class="button" id="previewBack"><svg class="icon" style="transform:rotate(180deg)"><use href="#i-arrow"/></svg>Back</button><span></span><a class="button button-primary" href="/api/download?path=${encodeURIComponent(file.path)}" download><svg class="icon"><use href="#i-file"/></svg>Open / Download</a></div><div class="file-preview-layout"><section class="preview-main surface"><header class="preview-meta"><h2 class="preview-title">${esc(file.name)}</h2><div class="preview-path">${esc(file.path)}</div></header><div class="preview-body" id="previewBody"><div class="loading-state"><span class="spinner"></span><span>Loading preview…</span></div></div></section><aside class="preview-aside surface"><h3>File information</h3><div class="info-row"><span>Type</span><span>${esc(file.ext)}</span></div><div class="info-row"><span>Size</span><span>${esc(size(file.size))}</span></div><div class="info-row"><span>Modified</span><span>${esc(date(file.modified, true))}</span></div><div class="info-row"><span>Folder</span><span title="${esc(file.folder)}">${esc(file.folder || 'Repository root')}</span></div><div class="preview-actions"><a class="button button-primary" href="/api/download?path=${encodeURIComponent(file.path)}" download>Open / Download</a>${kind(file) === 'code' ? `<button class="button" id="copyFile">Copy file contents</button>` : ''}</div></aside></div>`;
    $('previewBack').addEventListener('click', () => { state.selected = null; renderPage(); });
    const body = $('previewBody');
    const src = `/api/read?path=${encodeURIComponent(file.path)}`;
    if (imageExt.has(file.ext)) { body.innerHTML = `<img src="${src}" alt="${esc(file.name)}">`; return; }
    if (file.ext === '.pdf') { body.innerHTML = `<iframe title="${esc(file.name)} PDF preview" src="${src}"></iframe>`; return; }
    if (!['markdown', 'code', 'document'].includes(kind(file)) && !['.json', '.xml', '.yaml', '.yml', '.toml', '.ini'].includes(file.ext)) {
      body.innerHTML = `<div class="unsupported-box">${badge(file)}<h3>Preview is not available</h3><p>This file type is included in the repository index. Download it to open it with a suitable application.</p><a class="button button-primary" href="/api/download?path=${encodeURIComponent(file.path)}" download>Download file</a></div>`;
      return;
    }
    try {
      const response = await fetch(src); const text = await response.text();
      if (token !== state.readToken || state.selected?.path !== file.path) return;
      if (!response.ok) { body.innerHTML = `<div class="reader-error">${esc(text)}</div>`; return; }
      if (file.ext === '.csv') { body.innerHTML = csvTable(text); }
      else if (file.ext === '.json') {
        let formatted = text; try { formatted = JSON.stringify(JSON.parse(text), null, 2); } catch (_) { /* preserve malformed source for inspection */ }
        body.innerHTML = `<pre><code class="language-json">${esc(formatted)}</code></pre>`;
      } else if (file.ext === '.txt' || file.ext === '.rtf') body.innerHTML = `<pre class="plain-text">${esc(text)}</pre>`;
      else body.innerHTML = `<pre><code class="language-${esc(file.ext.slice(1))}">${esc(text)}</code></pre>`;
      body.querySelectorAll('pre code').forEach((block) => { if (window.hljs) { try { window.hljs.highlightElement(block); } catch (_) { /* keep readable plain text */ } } });
      if (kind(file) === 'code') {
        $('copyFile')?.addEventListener('click', async () => { try { await navigator.clipboard.writeText(text); showToast('File contents copied.'); } catch (_) { showToast('Clipboard access is unavailable in this browser.'); } });
      }
    } catch (error) { if (token === state.readToken) body.innerHTML = `<div class="reader-error">Could not load preview: ${esc(error.message)}</div>`; }
  }
  function csvTable(text) {
    const rows = parseCsv(text).slice(0, 101);
    if (!rows.length) return '<div class="empty-state">No CSV rows to display.</div>';
    const headers = rows[0];
    return `<div class="csv-wrap"><table class="csv-table"><thead><tr>${headers.map((cell) => `<th>${esc(cell)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map((row) => `<tr>${headers.map((_, index) => `<td>${esc(row[index] || '')}</td>`).join('')}</tr>`).join('')}</tbody></table>${text.split(/\r?\n/).length > 101 ? '<p class="muted">Showing the first 100 data rows.</p>' : ''}</div>`;
  }
  function parseCsv(text) {
    const rows = []; let row = []; let cell = ''; let quoted = false;
    for (let i = 0; i < text.length; i += 1) {
      const char = text[i];
      if (char === '"' && quoted && text[i + 1] === '"') { cell += '"'; i += 1; }
      else if (char === '"') quoted = !quoted;
      else if (char === ',' && !quoted) { row.push(cell); cell = ''; }
      else if ((char === '\n' || char === '\r') && !quoted) { if (char === '\r' && text[i + 1] === '\n') i += 1; row.push(cell); if (row.some((part) => part !== '')) rows.push(row); row = []; cell = ''; }
      else cell += char;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  function renderSearch(query) {
    const popover = $('searchPopover');
    const q = query.trim().toLowerCase();
    if (!q) { popover.hidden = true; return; }
    const results = state.files.filter((file) => `${file.name} ${file.path}`.toLowerCase().includes(q)).slice(0, 12);
    popover.innerHTML = `<div class="search-caption">${results.length ? `${results.length} matching files` : 'No matching files'}</div>${results.map((file) => `<button class="search-result" data-search-path="${esc(file.path)}">${badge(file)}<span class="search-result-copy"><span class="search-result-name">${esc(file.name)}</span><span class="search-result-path">${esc(file.path)}</span></span></button>`).join('')}`;
    popover.hidden = false;
    popover.querySelectorAll('[data-search-path]').forEach((button) => button.addEventListener('click', () => {
      const file = state.files.find((item) => item.path === button.dataset.searchPath); popover.hidden = true; $('globalSearch').value = ''; if (file) openFile(file);
    }));
  }
  function showToast(message) {
    const toast = $('toast'); toast.textContent = message; toast.classList.add('show');
    clearTimeout(state.toastTimer); state.toastTimer = setTimeout(() => toast.classList.remove('show'), 2100);
  }
  function closeMobileMenu() { document.body.classList.remove('sidebar-open'); }
  function applyTheme() {
    const theme = localStorage.getItem('internship-theme') || 'light';
    document.documentElement.dataset.theme = theme;
    $('themeToggle').innerHTML = `<svg class="icon"><use href="#${theme === 'dark' ? 'i-sun' : 'i-moon'}"/></svg>`;
    $('themeToggle').title = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  }
  async function loadFiles(showMessage = false) {
    const button = $('refreshButton'); button.disabled = true;
    $('repoStatus').classList.remove('ready', 'error'); $('repoStatus').lastElementChild.textContent = 'Scanning';
    try {
      const response = await fetch('/api/files', { cache: 'no-store' });
      if (!response.ok) throw new Error(`Repository scan returned ${response.status}.`);
      const data = await response.json();
      state.files = Array.isArray(data.files) ? data.files : [];
      $('repoName').textContent = data.root || 'Repository';
      $('repoStatus').classList.add('ready'); $('repoStatus').lastElementChild.textContent = 'Up to date';
      if (!state.files.length) $('pageContent').innerHTML = '<div class="empty-state"><strong>No files found</strong><span>This repository has no indexable files yet.</span></div>';
      else renderPage();
      if (showMessage) showToast(`Repository refreshed · ${state.files.length} files indexed`);
    } catch (error) {
      $('repoStatus').classList.add('error'); $('repoStatus').lastElementChild.textContent = 'Unavailable';
      $('pageContent').innerHTML = `<section class="surface empty-state"><strong>Could not scan repository</strong><span>${esc(error.message || 'Check the dashboard server and refresh.')}</span></section>`;
    } finally { button.disabled = false; }
  }
  function init() {
    applyTheme();
    document.querySelectorAll('.nav-item').forEach((button) => button.addEventListener('click', () => setPage(button.dataset.page)));
    $('collapseSidebar').addEventListener('click', () => { document.body.classList.toggle('sidebar-collapsed'); localStorage.setItem('internship-sidebar-collapsed', document.body.classList.contains('sidebar-collapsed') ? '1' : '0'); });
    if (localStorage.getItem('internship-sidebar-collapsed') === '1') document.body.classList.add('sidebar-collapsed');
    $('mobileMenu').addEventListener('click', () => document.body.classList.toggle('sidebar-open'));
    $('mobileScrim').addEventListener('click', closeMobileMenu);
    $('themeToggle').addEventListener('click', () => { const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; localStorage.setItem('internship-theme', next); applyTheme(); });
    $('refreshButton').addEventListener('click', () => loadFiles(true));
    $('globalSearch').addEventListener('input', (event) => renderSearch(event.target.value));
    $('globalSearch').addEventListener('keydown', (event) => {
      if (event.key === 'Escape') { $('searchPopover').hidden = true; event.currentTarget.blur(); }
      if (event.key === 'Enter') { const first = $('searchPopover').querySelector('[data-search-path]'); first?.click(); }
      if (event.key === 'ArrowDown') { event.preventDefault(); $('searchPopover').querySelector('[data-search-path]')?.focus(); }
    });
    document.addEventListener('click', (event) => { if (!event.target.closest('.global-search-wrap')) $('searchPopover').hidden = true; });
    document.addEventListener('keydown', (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); $('globalSearch').focus(); }
      if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) { event.preventDefault(); $('globalSearch').focus(); }
      if (event.key === 'Escape') closeMobileMenu();
    });
    loadFiles();
  }
  document.addEventListener('DOMContentLoaded', init);
})();
