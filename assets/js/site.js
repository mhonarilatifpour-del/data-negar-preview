(() => {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  if (toggle && nav) toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
    nav.classList.toggle('is-open', !open);
  });

  const picker = document.getElementById('csv-file');
  const output = document.getElementById('csv-output');
  if (!picker || !output) return;
  picker.addEventListener('change', async () => {
    const file = picker.files && picker.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { output.textContent = 'حجم فایل باید کمتر از ۵ مگابایت باشد.'; return; }
    output.textContent = 'در حال بررسی فایل…';
    try {
      const text = await file.text();
      const rows = parseCSV(text);
      if (rows.length < 2) { output.textContent = 'فایل باید حداقل یک ردیف عنوان و یک ردیف داده داشته باشد.'; return; }
      const headers = rows[0].map(x => x.trim());
      const duplicates = headers.filter((x, i) => x && headers.indexOf(x) !== i);
      const blankHeaders = headers.map((x, i) => x ? null : i + 1).filter(Boolean);
      let emptyCells = 0;
      rows.slice(1).forEach(row => { for (let i = 0; i < headers.length; i++) if (!String(row[i] ?? '').trim()) emptyCells++; });
      const uneven = rows.slice(1).filter(row => row.length !== headers.length).length;
      const stats = [
        ['تعداد ردیف داده', rows.length - 1],
        ['تعداد ستون', headers.length],
        ['سلول‌های خالی', emptyCells],
        ['عنوان خالی', blankHeaders.length],
        ['عنوان تکراری', duplicates.length],
        ['ردیف با تعداد ستون متفاوت', uneven]
      ];
      output.innerHTML = '<h2>نتیجه بررسی اولیه</h2><div class="result-grid">' + stats.map(([k,v]) => '<div><span>' + escapeHTML(k) + '</span><strong>' + v + '</strong></div>').join('') + '</div>' +
        (duplicates.length ? '<p class="warning">عنوان‌های تکراری: ' + duplicates.map(escapeHTML).join('، ') + '</p>' : '') +
        '<p class="micro-note">این بررسی مقدماتی است؛ صحت معنایی داده‌ها، نوع ستون‌ها و تکراری بودن رکوردها را تضمین نمی‌کند.</p>';
    } catch (err) { output.textContent = 'خواندن فایل ممکن نشد. لطفاً فایل CSV معتبر انتخاب کنید.'; }
  });
  function parseCSV(input) {
    const rows = []; let row = [], cell = '', quoted = false;
    for (let i = 0; i < input.length; i++) {
      const c = input[i], n = input[i + 1];
      if (c === '"' && quoted && n === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = !quoted;
      else if ((c === ',' || c === ';' || c === '\t') && !quoted) { row.push(cell); cell = ''; }
      else if ((c === '\n' || c === '\r') && !quoted) {
        if (c === '\r' && n === '\n') i++;
        row.push(cell); if (row.some(v => v !== '')) rows.push(row);
        row = []; cell = '';
      } else cell += c;
    }
    row.push(cell); if (row.some(v => v !== '')) rows.push(row);
    return rows;
  }
  function escapeHTML(value) { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
})();
