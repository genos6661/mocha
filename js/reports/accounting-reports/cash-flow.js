/**
 * Laporan arus kas harian (Accounting Reports). Data dari GET /accounting-report/cash-flow; ekspor memakai js/export/*.
 * Debit = kas masuk, kredit = kas keluar.
 */
(function () {
  let report = null, namaPT = '';
  const headers = () => ({ 'X-Client-Domain': myDomain, 'Authorization': `Bearer ${window.token}` });
  const esc = s => $('<div>').text(s ?? '').html();
  const angka = v => (Number(v) || 0).toLocaleString('id-ID', { maximumFractionDigits: 2 });
  const money = v => (v === null ? '' : v ? angka(v) : '-');
  const date = (s, opts) => new Date(s + 'T00:00:00').toLocaleDateString('en-GB', opts);
  const longDate = s => date(s, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const SHIFT = { pagi: 'Morning (before 15:00)', sore: 'Afternoon (from 15:00)' };
  const HEAD = ['No', 'Description', 'Debit', 'Credit'];
  const MAX_DAYS = 31; // sama dengan batas di API
  const periode = () => {
    const opts = { day: 'numeric', month: 'long', year: 'numeric' };
    return report.start_date === report.end_date ? date(report.start_date, opts) : `${date(report.start_date, opts)} - ${date(report.end_date, opts)}`;
  };

  // saldo debit ditulis di kolom Debit, saldo minus di kolom Credit
  const saldoRow = (desc, saldo) => ({ no: '', desc, sub: '', saldo: true, debit: saldo >= 0 ? saldo : null, kredit: saldo < 0 ? -saldo : null });

  // baris satu shift; dipakai bersama oleh tampilan layar dan semua ekspor
  function shiftRows(s) {
    const gabungan = (label, t) => ({ desc: label, sub: t.jumlah ? `${t.jumlah} transaction${t.jumlah > 1 ? 's' : ''}` : '', debit: t.debit, kredit: t.kredit });
    const trx = [
      gabungan('Purchases', s.pembelian),
      gabungan('Sales', s.penjualan),
      ...s.lain.map(t => ({
        desc: t.deskripsi || t.tipe_nama || '-',
        sub: [t.nomor, t.tipe_nama, t.kontak, t.jam ? t.jam.slice(0, 5) : 'no time recorded'].filter(Boolean).join(' | '),
        debit: t.debit, kredit: t.kredit
      }))
    ].map((r, i) => ({ ...r, no: i + 1 }));
    return [saldoRow('Opening Balance', s.saldo_awal), ...trx, saldoRow('Closing Balance', s.saldo_akhir)];
  }

  function dayStats(day) {
    const parts = day.shifts.flatMap(s => [s.pembelian, s.penjualan, ...s.lain]);
    const sum = key => Math.round(parts.reduce((n, p) => n + p[key], 0) * 100) / 100;
    return {
      awal: day.shifts[0].saldo_awal, debit: sum('debit'), kredit: sum('kredit'), akhir: day.shifts[1].saldo_akhir,
      jumlah: day.shifts.reduce((n, s) => n + s.pembelian.jumlah + s.penjualan.jumlah + s.lain.length, 0)
    };
  }

  function render() {
    $('#chipRange').text(periode());
    $('#chipCabang').text(report.cabang.nama);
    $('#chipAkun').text(`${report.akun.kode} - ${report.akun.nama}`);
    $('.lg-chip').removeClass('d-none');

    const neg = v => (v < 0 ? 'lg-neg' : '');
    $('#card-body').html(report.days.map(day => {
      const t = dayStats(day);
      const bodies = day.shifts.map(s => `
        <tbody>
          <tr class="lg-shift"><td colspan="4"><i class="icon-base ti ${s.shift === 'pagi' ? 'tabler-sun' : 'tabler-sunset-2'} me-2"></i>${SHIFT[s.shift]}</td></tr>
          ${shiftRows(s).map(r => `
            <tr class="${r.saldo ? 'lg-open' : ''}">
              <td class="text-center">${r.no}</td>
              <td><div>${esc(r.desc)}</div>${r.sub ? `<div class="lg-desc">${esc(r.sub)}</div>` : ''}</td>
              <td class="lg-num">${money(r.debit)}</td>
              <td class="lg-num ${r.saldo && r.kredit !== null ? 'lg-neg' : ''}">${money(r.kredit)}</td>
            </tr>`).join('')}
        </tbody>`).join('');
      return `
        <section class="lg-account">
          <div class="lg-head">
            <div class="lg-id">
              <span class="lg-code">${date(day.tanggal, { day: '2-digit', month: 'short' })}</span>
              <div class="min-w-0">
                <div class="lg-name">${longDate(day.tanggal)}</div>
                <div class="lg-sub">${t.jumlah} transaction${t.jumlah === 1 ? '' : 's'}</div>
              </div>
            </div>
            <div class="lg-stats">
              <div class="lg-stat"><small>Opening</small><b class="${neg(t.awal)}">${angka(t.awal)}</b></div>
              <div class="lg-stat"><small>Debit</small><b>${angka(t.debit)}</b></div>
              <div class="lg-stat"><small>Credit</small><b>${angka(t.kredit)}</b></div>
              <div class="lg-stat lg-closing"><small>Closing</small><b class="${neg(t.akhir)}">${angka(t.akhir)}</b></div>
            </div>
          </div>
          <div class="lg-scroll">
            <table class="lg-table">
              <thead><tr>
                <th class="text-center" style="width: 7%;">No</th><th>Description</th>
                <th class="lg-num" style="width: 18%;">Debit</th><th class="lg-num" style="width: 18%;">Credit</th>
              </tr></thead>
              ${bodies}
            </table>
          </div>
        </section>`;
    }).join(''));
  }

  function load(filter) {
    report = null;
    $('#card-body').html('<div class="lg-loading">Loading cash flow...</div>');
    $.ajax({
      url: url_api + '/accounting-report/cash-flow', headers: headers(), data: filter,
      success: res => {
        report = res;
        // isi filter mengikuti laporan yang tampil (juga saat dibuka dari alamat URL)
        $('#startDate').val(res.start_date);
        $('#endDate').val(res.end_date);
        setSelected('#cabangFilter', res.cabang.noindex, res.cabang.nama);
        setSelected('#akunFilter', res.akun.kode, `${res.akun.kode} - ${res.akun.nama}`);
        render();
      },
      error: xhr => {
        const message = xhr.responseJSON?.message || 'Failed to load report';
        $('#card-body').html(`<div class="lg-loading">${esc(message)}</div>`);
        notif.fire({ icon: 'error', text: message });
      }
    });
  }

  function setSelected(selector, id, text) {
    $(selector).empty().append(new Option(text, id, true, true)).trigger('change');
  }

  function setRange(value) {
    const now = new Date();
    const day = (y, m, d) => {
      const x = new Date(y, m, d);
      return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
    };
    const [y, m, d] = [now.getFullYear(), now.getMonth(), now.getDate()];
    const sunday = d - now.getDay();
    const [start, end] = {
      today: [day(y, m, d), day(y, m, d)],
      yesterday: [day(y, m, d - 1), day(y, m, d - 1)],
      week: [day(y, m, sunday), day(y, m, d)],
      lastWeek: [day(y, m, sunday - 7), day(y, m, sunday - 1)],
      month: [day(y, m, 1), day(y, m + 1, 0)],
      lastMonth: [day(y, m - 1, 1), day(y, m, 0)]
    }[value];
    $('#startDate').val(start);
    $('#endDate').val(end);
  }

  const guard = () => {
    if (!report) { notif.fire({ icon: 'error', title: 'Tidak ada data untuk diekspor' }); return false; }
    return true;
  };
  const filename = ext => `Cash_Flow_${report.akun.kode}_${report.start_date}_${report.end_date}.${ext}`;
  const shiftHeading = (label, styles) => [{ content: label, colSpan: 4, styles }];

  // PDF dan Excel: satu tabel per hari, berisi dua shift; `value` menentukan bentuk angka tiap ekspor
  const sections = (value, desc) => report.days.map(day => ({
    heading: longDate(day.tanggal),
    columnStyles: { 0: { halign: 'center', cellWidth: 15 }, 2: { halign: 'right', cellWidth: 48 }, 3: { halign: 'right', cellWidth: 48 } },
    body: day.shifts.flatMap(s => [
      shiftHeading(SHIFT[s.shift], { halign: 'left', fontStyle: 'bold', fillColor: [222, 224, 234] }),
      ...shiftRows(s).map(r => [r.no, desc(r), value(r.debit), value(r.kredit)]
        .map(c => (r.saldo ? { content: c, styles: { fontStyle: 'bold' } } : c)))
    ])
  }));

  $(function () {
    const remote = (selector, url, placeholder) => $(selector).select2({
      dropdownParent: '#modalFilter', placeholder,
      ajax: {
        url: url_api + url, dataType: 'json', headers: headers(), delay: 300,
        data: p => ({ search: p.term || '' }),
        processResults: data => ({ results: data.results })
      }
    });
    remote('#cabangFilter', '/cabang/select2/limit', 'Choose branch');
    remote('#akunFilter', '/akun/kas/select2', 'Choose cash / bank account');
    $('#rangeFilter').select2({ dropdownParent: $('#modalFilter') }).on('change', function () { setRange(this.value); });
    setRange($('#rangeFilter').val());

    // kas / bank bawaan: akun pertama pada daftar (Kas Besar), kecuali sudah terisi dari laporan yang dibuka
    $.ajax({
      url: url_api + '/akun/kas/select2', headers: headers(),
      success: res => {
        const first = res.results[0];
        if (first && !$('#akunFilter').val()) setSelected('#akunFilter', first.id, first.text);
      }
    });

    $.ajax({
      url: url_api + '/setting', headers: headers(),
      success: res => { namaPT = res.NamaPT?.strval || ''; $('#namaPT').text(namaPT); }
    });

    $('#formFilter').on('submit', function (e) {
      e.preventDefault();
      const filter = { start_date: $('#startDate').val(), end_date: $('#endDate').val(), cabang: $('#cabangFilter').val(), akun: $('#akunFilter').val() };
      if (!filter.start_date || !filter.end_date || !filter.cabang || !filter.akun) {
        return notif.fire({ icon: 'warning', text: 'Date range, branch and cash/bank account are required' });
      }
      if (filter.start_date > filter.end_date) {
        return notif.fire({ icon: 'warning', text: '"Date From" cannot be later than "Until"' });
      }
      if ((Date.parse(filter.end_date) - Date.parse(filter.start_date)) / 86400000 >= MAX_DAYS) {
        return notif.fire({ icon: 'warning', text: `Date range cannot exceed ${MAX_DAYS} days` });
      }
      window.history.pushState({}, '', '?' + new URLSearchParams(filter));
      $('#modalFilter').modal('hide');
      load(filter);
    });

    // PDF dan Print memakai tata letak yang sama (file Print kecil dan tajam, bukan tangkapan layar)
    const pdf = autoPrint => guard() && exportToPDF({
      autoPrint,
      sections: sections(v => money(v), r => (r.sub ? `${r.desc}\n${r.sub}` : r.desc)),
      headers: HEAD, filename: filename('pdf'), title: 'Daily Cash Flow', nama_pt: namaPT,
      start: report.start_date, end: report.end_date, cabang: `${report.cabang.nama} | ${report.akun.kode} - ${report.akun.nama}`,
      // satu hari tidak dipotong antar halaman bila muat, dan tabel tidak menabrak nomor halaman
      autoTableOptions: { pageBreak: 'avoid', rowPageBreak: 'avoid', margin: { top: 34, left: 14, right: 14, bottom: 22 } }
    });
    $('#export-pdf').on('click', () => pdf(false));
    $('#print').on('click', () => pdf(true));

    // Excel: angka dikirim sebagai angka supaya bisa dijumlahkan
    $('#export-excel').on('click', () => guard() && exportToExcel({
      sections: sections(v => v ?? '', r => (r.sub ? `${r.desc} (${r.sub})` : r.desc)),
      headers: HEAD, filename: filename('xlsx'), columnWidths: [6, 70, 18, 18],
      titleRows: [[namaPT], ['Daily Cash Flow / Laporan Arus Kas Harian'], ['Period', periode()], ['Branch', report.cabang.nama], ['Cash / Bank', `${report.akun.kode} - ${report.akun.nama}`]]
    }));

    $('#export-csv').on('click', () => {
      if (!guard()) return;
      // awalan ' mencegah teks isian pengguna dibaca sebagai rumus oleh aplikasi spreadsheet
      const safe = s => (/^[=+\-@]/.test(s) ? `'${s}` : s);
      const data = report.days.flatMap(day => day.shifts.flatMap(s => shiftRows(s).map(r => ({
        tanggal: day.tanggal, shift: s.shift === 'pagi' ? 'Morning' : 'Afternoon', no: r.no,
        desc: safe(r.desc), detail: safe(r.sub), debit: r.debit ?? '', kredit: r.kredit ?? ''
      }))));
      exportToCSV({
        data, filename: filename('csv'),
        headers: ['Date', 'Shift', 'No', 'Description', 'Detail', 'Debit', 'Credit'],
        keys: ['tanggal', 'shift', 'no', 'desc', 'detail', 'debit', 'kredit']
      });
    });

    const params = Object.fromEntries(new URLSearchParams(window.location.search));
    if (params.start_date && params.end_date && params.cabang && params.akun) load(params);
    else bootstrap.Modal.getOrCreateInstance(document.getElementById('modalFilter')).show();
  });
})();
