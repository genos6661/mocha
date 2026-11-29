$(document).ready(function () {
  $('#modalTransaksiBaru').on('shown.bs.modal', function (e) {
    $('#modalTransaksiBaru #kontak').trigger('focus');
  });

  // tombol Edit Contact muncul setelah kontak dipilih (dan pengguna berizin edit_contact); data-id = kontak terpilih.
  // Halaman ini hanya memuat izin kategori Transaction, jadi izin edit_contact diambil sendiri.
  let canEditContact = false;
  $.ajax({
    url: url_api + '/role/role-permissions', data: { kode: 'edit_contact' },
    headers: { "Authorization": `Bearer ${window.token}`, "X-Client-Domain": myDomain },
    success: permissions => { canEditContact = Array.isArray(permissions) && permissions.includes('edit_contact'); $('#kontak').trigger('change'); }
  });
  $('#kontak').on('change', function () {
    const id = $(this).val();
    const canEdit = !!id && canEditContact;
    $('#btnKontakEdit').toggleClass('d-none', !canEdit).attr('data-id', id || '');
    $('#kontakActions').toggleClass('has-edit', canEdit);
    $('#kontakActionsLabel').text(canEdit ? 'New / Edit Contact' : 'Or Add New Contact');
    showRiskAlert(id);
  });
  $(document).on('change', 'input[name="tipeTrans"]', updateTxAlert);

  // Guide (opsional): pada mode "rate", mengganti guide menyesuaikan ulang rate semua baris
  GuideRate.bind($('#guideTrans'), $('#guideField'), {
    parent: $('#modalTransaksiBaru'),
    onChange: () => reapplyGuideRates()
  }).then(treatment => { window.guideTreatment = treatment; });

  $("#cabangTrans").on("change", function () {
    const cabang = $(this).val();
    $('#tabelDetail tbody').empty();
    updateTotal();

    if (cabang && cabang !== null) {
        $("#tambahBaris").prop("disabled", false);
    } else {
        $("#tambahBaris").prop("disabled", true);
    }
  });

  // $('.jumlah, .rate')
  // .on('focus', function () {
  //     $(this).select();
  // })
  // .on('mouseup', function (e) {
  //     e.preventDefault();
  // });
});

function initSelect2Valas(select) {
  const initVal = select.data('init-value');
  const initText = select.data('init-text');
  const cabang = $('#cabangTrans').val();

  select.select2({
    placeholder: "Choose Forex",
    dropdownParent: $('#modalTransaksiBaru'),
    ajax: {
      url: url_api + '/forex/select2',
      dataType: 'json',
      headers: { "X-Client-Domain": myDomain },
      delay: 250,
      data: function (params) {
        return { search: params.term, cabang: cabang };
      },
      processResults: function (data) {
        return {
          results: data.results.map(item => ({
            id: item.id,
            text: item.text,
            kode: item.kode,
            nama: item.nama,
            beli: item.beli,
            jual: item.jual
          }))
        };
      }
    },
    templateResult: formatOption,
    templateSelection: formatSelection,
    escapeMarkup: m => m
  });

  if (initVal && !select.find(`option[value="${initVal}"]`).length) {
    const option = new Option(initText, initVal, true, true);
    select.append(option).trigger('change');
  }
}

function formatOption(item) {
  if (!item.id) return item.text;
  const tipe = $('#buyTrans').prop('checked') ? 'buy' : 'sell';
  const nilai = tipe == 'buy' ? item.beli : item.jual;
  const warna = tipe == 'buy' ? 'text-success' : 'text-danger';

  return `
    <div class="d-flex justify-content-between align-items-center">
      <div class="me-2">
        <div class="d-flex align-items-center">
          <h6 class="mb-0 me-1">${item.kode || '-'}</h6>
        </div>
        <small class="text-body">${item.nama || ''}</small>
      </div>
      <div class="user-progress">
        <p class="fw-medium mb-0 d-flex align-items-center gap-1 ${warna}">
          ${nilai || ''}
        </p>
      </div>
    </div>
  `;
}

// tampilan setelah dipilih → hanya text normal
function formatSelection(item) {
  return item.text || '';
}

$('#tambahBaris').on('click', function () {
  const isReadonly = (parsedProfile.request == 0) ? 'readonly' : '';
  let row = $(`
    <tr>
      <td class="px-1">
        <select class="form-select valas" style="width: 100%"></select>
      </td>
      <td class="px-1">
        <input type="text" class="form-control jumlah text-end" onclick="this.select()">
      </td>
      <td class="px-1">
        <input type="text" class="form-control rate text-end" onclick="this.select()" ${isReadonly}>
      </td>
      <td class="px-1">
        <input type="text" class="form-control subtotal text-end" readonly>
      </td>
      <td class="px-1">
        <button class="btn btn-outline-danger border-none btnHapusBaris" type="button" title="Hapus Baris">
          <i class="icon-base ti tabler-trash"></i>
        </button>
      </td>
    </tr>
  `);

  const tbody = $('#tabelDetail tbody');
  tbody.append(row);

  let selectForex = row.find('.valas').first();
  let $inputRate = row.find('.rate').first();
  let $inputJumlah = row.find('.jumlah').first();
  let $inputSubtotal = row.find('.subtotal').first();

  // pakai fungsi universal kita
  initSelect2Valas(selectForex);

  // event saat forex dipilih
  selectForex.on('change', function () {
    updateRates($(this), $inputRate, $inputJumlah, $inputSubtotal);
  });
});
// akhir document ready

const formatter = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 4
});

// FOCUS: hilangkan titik & ubah koma → titik
$('#tabelDetail').on('focus', '.jumlah, .rate', function () {
  let val = $(this).val() || "";
  val = val.replace(/\./g, ''); 
  $(this).val(val);
});

// BLUR: format kembali & hitung subtotal
$('#tabelDetail').on('blur', '.jumlah, .rate', function () {
  let $row = $(this).closest('tr');
  
  let val = $(this).val() || "";

  val = val.replace(/[^0-9.,]/g, '');

  const parts = val.split(/[,\.]/);
  if (parts.length > 2) {
    val = parts[0] + '.' + parts.slice(1).join('');
  }

  const numericVal = parseFloat(
    val.replace(/\./g, '')  // titik ribuan hilang
       .replace(/,/g, '.')  // koma jadi titik
  );

  if (!isNaN(numericVal)) {
    $(this).val(formatter.format(numericVal));
  } else {
    $(this).val('');
  }

  let jumlah = parseFloat(
    $row.find('.jumlah').val().replace(/\./g, '').replace(/,/g, '.')
  ) || 0;

  let rate = parseFloat(
    $row.find('.rate').val().replace(/\./g, '').replace(/,/g, '.')
  ) || 0;

  let subtotal = jumlah * rate;

  $row.find('.subtotal').val(
    !isNaN(subtotal) ? formatter.format(subtotal) : ''
  );

  updateTotal();
});

function updateTotal() {
  let total = 0;

  $('.subtotal').each(function () {
    let val = $(this).val().trim();

    if (val) {
      val = val.replace(/\./g, '').replace(',', '.');
    }

    let num = parseFloat(val) || 0;
    total += num;
  });

  const formattedTotal = new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 4
  }).format(total);

  $('.total').val(formattedTotal);
  updateTxAlert();
}

function updateRates($selectForex, $inputRate, $inputJumlah, $inputSubtotal) {
  const data = $selectForex.select2('data')[0];
  if (!data) return;

  const tipe = $('#buyTrans').prop('checked') ? 'buy' : 'sell';
  let rate = tipe == 'buy' ? data.beli : data.jual;
  rate = parseFloat(rate) || 0;

  // rate dasar disimpan per baris; rate yang tampil sudah disesuaikan bila ada guide (mode "rate")
  $inputRate.data('base', rate);
  rate = guideAdjusted(rate, data.id);

  const formattedRate = formatter.format(rate);

  $inputRate.val(formattedRate);
  $inputJumlah.val(1);

  const subtotal = rate * 1;
  $inputSubtotal.val(formatter.format(subtotal));

  updateTotal();
}

function currentTipe() {
  return $('#buyTrans').prop('checked') ? 'buy' : 'sell';
}

// Rate setelah penyesuaian guide (hanya berubah pada mode "rate" dan bila guide dipilih)
function guideAdjusted(base, valas) {
  if (!$('#guideTrans').val()) return base;
  return GuideRate.adjust(window.guideTreatment, base, valas, currentTipe());
}

function reapplyGuideRates() {
  GuideRate.reapplyRows($('#tabelDetail tbody'), {
    tipe: currentTipe(), guide: $('#guideTrans').val(), formatter
  }).then(changed => { if (changed) updateTotal(); });
}

$('#tabelDetail').on('click', '.btnHapusBaris', function () {
    $(this).closest('tr').remove();
    updateTotal();
});

$(document).on('change', 'input[name="tipeTrans"]', function () {
  $('#tabelDetail tbody').empty();
  $('#tambahBaris').trigger('click');
});

function formatDate(date) {
    return date.toISOString().split('T')[0];
}

// setting "15.00 PM Report Limit Admission" (LimitJam3): bila mati, kolom Report Date disembunyikan dan tanggal laporan = tanggal transaksi
let limitJam = true;
$.ajax({
    url: url_api + '/setting',
    headers: { "Authorization": `Bearer ${window.token}`, "X-Client-Domain": myDomain },
    success: function (response) {
        limitJam = response.LimitJam3?.boolval == 1;
        $('#tanggal_laporan').closest('.col-md').toggleClass('d-none', !limitJam);
        updateReportDate();
    }
});

// Report Date terisi otomatis dari jam server (bukan jam PC); setelah diubah manual, nilai pengguna yang dipakai
let reportManual = false;
document.getElementById('tanggal_laporan').addEventListener('change', e => { reportManual = e.target.value !== ''; });

function updateReportDate() {
    const selectedDate = document.getElementById('tanggal').value;

    if (!selectedDate) return;

    reportManual = false;
    $.ajax({
        url: url_api + '/setting/time',
        data: { tz: new Date().getTimezoneOffset() },
        headers: { "Authorization": `Bearer ${window.token}`, "X-Client-Domain": myDomain },
        success: function (now) {
            if (reportManual) return;
            let baseDate = new Date(selectedDate);

            // Jika jam >= 15, tambah 1 hari
            if (limitJam && now.time >= '15:00:00') {
                baseDate.setDate(baseDate.getDate() + 1);
            }

            document.getElementById('tanggal_laporan').value = formatDate(baseDate);
        }
    });
}

// modal dibuka lagi (mis. setelah lewat pukul 15:00): segarkan isian otomatis
document.getElementById('modalTransaksiBaru').addEventListener('show.bs.modal', () => { if (!reportManual) updateReportDate(); });

// Trigger saat date berubah
document.getElementById('tanggal').addEventListener('change', updateReportDate);

// Trigger saat pertama kali load
window.addEventListener('load', updateReportDate);

$('#btnSubmit').click(function (e) {
  e.preventDefault();

  Loading.standard({
    backgroundColor: 'rgba(' + window.Helpers.getCssVar('black-rgb') + ', 0.5)',
    svgSize: '0px'
  });
  let customSpinnerHTML = `
    <div class="sk-wave mx-auto">
        <div class="sk-rect sk-wave-rect"></div>
        <div class="sk-rect sk-wave-rect"></div>
        <div class="sk-rect sk-wave-rect"></div>
        <div class="sk-rect sk-wave-rect"></div>
        <div class="sk-rect sk-wave-rect"></div>
    </div>
  `;
  let notiflixBlock = document.querySelector('.notiflix-loading');
  notiflixBlock.innerHTML = customSpinnerHTML;

  const $btn = $(this);
  if ($btn.prop('disabled')) return;
  $btn.prop('disabled', true);

  const tanggal = $('#tanggal').val();
  const tanggal_laporan = $('#tanggal_laporan').val();

  function normalizeNumber(str) {
    if (!str) return 0;
    return parseFloat(
      str.toString()
         .replace(/\./g, '')  
         .replace(/,/g, '.')  
    ) || 0;
  }

  function normalizeString(str) {
    return str ? str.toString().trim() : "";
  }

  const details = [];
  $('#tabelDetail tbody tr').each(function () {
    const forex = normalizeString($(this).find('select.valas').val());
    const amount = normalizeNumber($(this).find('.jumlah').val());
    const rate   = normalizeNumber($(this).find('.rate').val());

    const isValid = forex && amount !== 0 && rate !== 0;

    if (isValid) {
      const line = { forex: forex, amount: amount, rate: rate };
      const base = $(this).find('.rate').data('base');
      // rate dasar dikirim hanya bila rate disesuaikan untuk guide (mode "rate")
      if ($('#guideTrans').val() && window.guideTreatment?.mode === 'rate' && base !== undefined) line.rate_dasar = base;
      details.push(line);
    }
  });

  if (details.length === 0) {
    $btn.prop('disabled', false);
    notif.fire({
      icon: 'warning',
      text: 'Minimal satu detail harus diisi!'
    });
    return;
  }

  const tipeTransaksi = $('#buyTrans').prop('checked') ? 'buy' : 'sell';
  const idPelanggan = $('#kontak').val();
  const cabang = $('#cabangTrans').val();

  if (!cabang || cabang == '' || !idPelanggan || idPelanggan == '' || !tanggal || tanggal == '' || !tipeTransaksi) {
    $btn.prop('disabled', false);
    notif.fire({
      icon: 'warning',
      text: 'Missing Required Fields!'
    });
  }

  $.ajax({
    url: url_api + '/transaction/',
    type: 'POST',
    contentType: 'application/json',
    headers: {
      "Content-Type": "application/json",
      "X-Client-Domain": myDomain,
      "Authorization": `Bearer ${window.token}`
    },
    data: JSON.stringify({ 
      id_profile: idPelanggan,
      date: tanggal,
      report_date: reportManual ? tanggal_laporan : null,
      tz: new Date().getTimezoneOffset(),
      branch: cabang,
      tipe: tipeTransaksi,
      guide: $('#guideTrans').val() || null,
      items: details 
    }),
    success: function (response) {
      if (response.isExceed) {
        $btn.prop('disabled', false);
        $("#btnSignSubmit").click(function () {
          submitSign(idPelanggan, response.nomor, cabang, response.noindex);
        });
        initSelect2();
        prefillSignForm(response.dokumen);
        $('#modalTransaksiBaru').modal('hide');
        $('#modalSign').modal('show');
        if (document.querySelector(`.notiflix-loading`)) {
          Loading.remove();
        }
      } else {
        // $('#modalTransaksiBaru .modal-body').find('input, select, textarea').val('').prop('checked', false);
        $('#kontak').val(null).trigger('change');
        $('#guideTrans').val(null).trigger('change');
        $('#tabelDetail tbody').empty();
        $('#tambahBaris').trigger('click');
        updateTotal();
        offset = 0;
        table.clear();
        loadMoreData(true);
        $btn.prop('disabled', false);
        Swal.fire({
          title: 'Success',
          text: response.message,
          icon: 'success',
          showDenyButton: true,
          confirmButtonText: 'Print Invoice',
          denyButtonText: 'Okay',
          showCancelButton: true,
          cancelButtonText: 'Send via WhatsApp',
          customClass: {
            denyButton: 'btn btn-secondary',
            confirmButton: 'btn btn-primary',
            cancelButton: 'btn btn-success'
          },
          reverseButtons: true,
          allowOutsideClick: false,
          allowEscapeKey: false
        }).then((result) => {
          if (result.isConfirmed) {
              window.open('/pages/transaction/invoice.php?transaction=' + response.nomor, '_blank');
          } else if (result.dismiss === Swal.DismissReason.cancel) {
              sendInvoiceViaWhatsApp(response.nomor);
          }
        });

        if (document.querySelector(`.notiflix-loading`)) {
            Loading.remove();
        } 
      }
    },
    error: function (xhr) {
      $btn.prop('disabled', false);
      if (document.querySelector(`.notiflix-loading`)) {
        Loading.remove();
      }
      notif.fire({
        icon: 'error',
        text: xhr.responseJSON?.message || 'Terjadi kesalahan'
      });
    }
  });
});

// Isi ulang data diri dari dokumen KYC terakhir profil (kalau ada), supaya
// tidak perlu diketik ulang tiap kali threshold terpicu. Field tujuan,
// hubungan (relasi), dan sumber dana sengaja TIDAK diisi — selalu kosong.
function prefillSignForm(dokumen) {
  if (!dokumen) return;

  $('#npwp').val(dokumen.npwp || '');
  $('#domisili').val(dokumen.domisili || '');
  $('#perusahaan').val(dokumen.perusahaan || '');
  $('#jabatan').val(dokumen.jabatan || '');
  $('#bidang_usaha').val(dokumen.bidang_usaha || '');

  setSelect2Value($('#pekerjaanSign'), dokumen.pekerjaan, dokumen.label_pekerjaan);
  setSelect2Value($('#penghasilan'), dokumen.penghasilan, dokumen.label_penghasilan);
  setSelect2Value($('#bentuk_pt'), dokumen.bentuk_pt, dokumen.label_bentuk_pt);
}

function setSelect2Value($el, value, label) {
  if (!value) return;
  $el.find('option').remove();
  const option = new Option(label || value, value, true, true);
  $el.append(option).trigger('change');
}

function submitSign(idPelanggan, nomor, cabang, idTransaction) {
  const formData = {
    id_pelanggan: idPelanggan,
    id_transaction: idTransaction || null,
    npwp: $('#npwp').val(),
    domisili: $('#domisili').val(),
    penghasilan: $('#penghasilan').val(),
    bentuk_pt: $('#bentuk_pt').val(),
    bidang_usaha: $('#bidang_usaha').val(),
    perusahaan: $('#perusahaan').val(),
    pekerjaan: $('#pekerjaanSign').val(),
    jabatan: $('#jabatan').val(),
    tujuan: $('#tujuan').val(),
    hubungan: $('#hubungan').val(),
    sumber: $('#sumber').val()
  };

  $.ajax({
    url: url_api + '/profile/dokumen',
    type: 'POST',
    contentType: 'application/json',
    headers: {
      "Content-Type": "application/json",
      "X-Client-Domain": myDomain
    },
    data: JSON.stringify(formData),
    success: function (response) {
      $('#modalSign .modal-body').find('input, select, textarea').val('').prop('checked', false).prop('selected', false);
      $('#modalSign').modal('hide');
      $('#kontak').val(null).trigger('change');
      $('#tabelDetail tbody').empty();
      $('#tambahBaris').trigger('click');
      Swal.fire({
        title: 'Success',
        text: response.message,
        icon: 'success',
        showDenyButton: true,
        confirmButtonText: 'Print Receipt',
        denyButtonText: 'Close',
        showCancelButton: true,
        cancelButtonText: 'Send via WhatsApp',
        customClass: {
          denyButton: 'btn btn-secondary',
          confirmButton: 'btn btn-primary',
          cancelButton: 'btn btn-success'
        },
        reverseButtons: true,
        allowOutsideClick: false,
        allowEscapeKey: false
      }).then((result) => {
        offset = 0;
        table.clear();
        loadMoreData(true);
        if (result.isConfirmed) {
          window.open('/pages/transaction/invoice.php?transaction=' + nomor, '_blank');
        } else if (result.dismiss === Swal.DismissReason.cancel) {
          sendInvoiceViaWhatsApp(nomor);
        }
      });
      if (document.querySelector(`.notiflix-loading`)) {
          Loading.remove();
      }
    },
    error: function (xhr, status, error) {
      $('#btnSubmit').removeAttr('disabled');
      notif.fire({
        icon: 'error',
        text: xhr.responseJSON.message
      });
      if (document.querySelector(`.notiflix-loading`)) {
          Loading.remove();
      }
    }
  });
}

function initSelect2() {
  $('#pekerjaanSign').select2({
    dropdownParent: $('#modalSign'),
    ajax: {
      url: url_api + '/referensi/select2?kategori=pekerjaan',
      dataType: 'json',
      headers: {
        "X-Client-Domain": myDomain
      },
      delay: 250,
      data: function (params) {
        return {
          search: params.term
        };
      },
      processResults: function (data) {
        return {
          results: data.results
        };
      }
    },
    placeholder: 'Choose Occupation'
  });

  $('#penghasilan').select2({
    dropdownParent: $('#modalSign'),
    ajax: {
      url: url_api + '/referensi/select2?kategori=penghasilan',
      dataType: 'json',
      headers: {
        "X-Client-Domain": myDomain
      },
      delay: 250,
      data: function (params) {
        return {
          search: params.term
        };
      },
      processResults: function (data) {
        return {
          results: data.results
        };
      }
    },
    placeholder: 'Choose Income'
  });

  $('#bentuk_pt').select2({
    dropdownParent: $('#modalSign'),
    ajax: {
      url: url_api + '/referensi/select2?kategori=jenis_pt',
      dataType: 'json',
      headers: {
        "X-Client-Domain": myDomain
      },
      delay: 250,
      data: function (params) {
        return {
          search: params.term
        };
      },
      processResults: function (data) {
        return {
          results: data.results
        };
      }
    },
    placeholder: 'Choose Company Form'
  });

  $('#tujuan').select2({
    dropdownParent: $('#modalSign'),
    ajax: {
      url: url_api + '/referensi/select2?kategori=maksud_tujuan',
      dataType: 'json',
      headers: {
        "X-Client-Domain": myDomain
      },
      delay: 250,
      data: function (params) {
        return {
          search: params.term
        };
      },
      processResults: function (data) {
        return {
          results: data.results
        };
      }
    },
    placeholder: 'Choose Transaction Purpose'
  });

  $('#sumber').select2({
    dropdownParent: $('#modalSign'),
    ajax: {
      url: url_api + '/referensi/select2?kategori=sumber_dana',
      dataType: 'json',
      headers: {
        "X-Client-Domain": myDomain
      },
      delay: 250,
      data: function (params) {
        return {
          search: params.term
        };
      },
      processResults: function (data) {
        return {
          results: data.results
        };
      }
    },
    placeholder: 'Choose Source of fund'
  });
}
// setelah Edit Contact tersimpan (js/pages/contact-edit.js): pilihan kontak mengikuti data terbaru
window.afterContactSaved = function (id, data) {
  if ($('#kontak').val() != id) return;
  $('#kontak').empty().append(new Option(`${data.kode} - ${data.nama}`, id, true, true)).trigger('change');
};

// Compliance alert pelanggan terpilih (DTTOT, negara black / grey list, pekerjaan PEP, threshold): tiap baris menyebut sumbernya.
// Tampil selama pelanggan itu dipilih.
// Berlaku untuk pelanggan lama dan baru (kontak baru otomatis terpilih), dan diperbarui setelah Edit Contact. Hanya peringatan.
function showRiskAlert(id) {
  const $box = $('#riskAlert').addClass('d-none');
  riskUsage = null;
  updateTxAlert();
  if (!id) return;
  $.ajax({
    url: url_api + '/profile/risk/' + id,
    headers: { "Authorization": `Bearer ${window.token}`, "X-Client-Domain": myDomain },
    success: function (risk) {
      if ($('#kontak').val() != id) return; // pilihan sudah berganti
      riskUsage = { limits: risk.limits, usage: risk.usage, nearRatio: risk.nearRatio };
      updateTxAlert();
      if (!risk.alerts.length) return;
      const style = { critical: 'alert-danger', high: 'alert-warning', medium: 'alert-info' }[risk.level];
      const title = { critical: 'Critical compliance risk', high: 'High compliance risk', medium: 'Compliance check needed' }[risk.level];
      $('#riskAlertTitle').text(title);
      $('#riskAlertList').empty().append(risk.alerts.map(a => $('<li>').append($('<strong>').text(a.source + ': '), document.createTextNode(a.label))));
      $box.removeClass('d-none alert-danger alert-warning alert-info').addClass(style);
    }
  });
}

// Dampak transaksi yang sedang diisi terhadap batas threshold: bila total beli / jual 30 hari pelanggan ditambah transaksi ini
// melewati batas (merah) atau mencapai nearRatio batas (kuning), alert tampil di bagian paling bawah modal, tepat di atas Submit.
// Yang sudah melewati batas sebelum transaksi ini sudah tampil di alert atas.
var riskUsage = null; // { limits: { buy, sell }, usage: { buy, sell }, nearRatio } pelanggan terpilih, dari /profile/risk
function updateTxAlert() {
  const $box = $('#riskTxAlert').addClass('d-none');
  const tipe = currentTipe();
  let current = 0;
  $('#tabelDetail .subtotal').each(function () { current += parseFloat($(this).val().replace(/\./g, '').replace(',', '.')) || 0; });
  const limit = riskUsage && Number(riskUsage.limits[tipe]);
  if (!limit || current <= 0) return;
  const before = riskUsage.usage[tipe], after = before + current;
  const exceed = after > limit;
  if (before > limit || (!exceed && after < limit * riskUsage.nearRatio)) return;
  const rp = n => 'Rp ' + Math.round(n).toLocaleString('id-ID');
  $('#riskTxAlertText').text(`Threshold: this ${tipe} transaction (${rp(current)}) brings the customer's total in the last 30 days to ${rp(after)} `
    + `(${Math.round(after / limit * 100)}% of the limit ${rp(limit)}). `
    + (exceed ? 'It will exceed the threshold, so a KYC document will be requested on Submit.' : 'It is close to the threshold.'));
  $box.toggleClass('alert-danger', exceed).toggleClass('alert-warning', !exceed).removeClass('d-none');
}
