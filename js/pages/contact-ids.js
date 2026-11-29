/**
 * ID tambahan kontak (multi ID): daftar dan tambah / hapus di modal Edit, daftar di modal Detail.
 * ID utama tetap di kolom ID Type / ID Number kontak; ID tambahan disimpan di tabel profile_ids lewat /profile/ids.
 * Dipakai contact.js lewat ContactIds.loadEdit(idKontak) dan ContactIds.showDetail(idKontak).
 */
(function () {
  const TIPE = { PSP: 'Passport', KTP: 'KTP', SIM: 'SIM (Driving License)', OTH: 'Other', SIU: 'Surat Izin Usaha', SAP: 'Surat Akta Pendirian', ADR: 'Anggaran Dasar' };
  const esc = s => $('<div>').text(s ?? '').html();
  const request = (method, path, data) => $.ajax({
    url: url_api + '/profile/ids/' + path, method, contentType: 'application/json', data: data && JSON.stringify(data),
    headers: { 'Authorization': `Bearer ${window.token}`, 'X-Client-Domain': myDomain }
  });
  const fail = xhr => notif.fire({ icon: 'error', text: xhr.responseJSON?.message || 'Failed to process the ID' });

  function loadEdit(profile) {
    const $list = $('#listIdLain').empty();
    $('#idLainTipe').val('KTP');
    request('GET', profile).done(rows => {
      if (!rows.length) return $list.append('<li class="list-group-item text-body-secondary">No additional ID yet</li>');
      rows.forEach(r => $list.append(`
        <li class="list-group-item d-flex justify-content-between align-items-center">
          <span><span class="badge bg-label-primary me-2">${esc(TIPE[r.jenis_id] || r.jenis_id)}</span>${esc(r.nomor)}</span>
          <button type="button" class="btn btn-sm btn-icon btn-text-danger js-hapus-id" data-id="${r.noindex}" title="Remove this ID"><i class="icon-base ti tabler-trash"></i></button>
        </li>`));
    }).fail(fail);
  }

  function showDetail(profile) {
    $('#idLainDetail').text('-');
    request('GET', profile).done(rows => {
      if (rows.length) $('#idLainDetail').html(rows.map(r => `${esc(TIPE[r.jenis_id] || r.jenis_id)}: ${esc(r.nomor)}`).join('<br>'));
    });
  }

  // jQuery yang dipakai select2 / modal baru ada setelah skrip halaman termuat, jadi pasang handler saat halaman siap
  $(() => {
    async function tambah(force) {
      const profile = $('#idEdit').val();
      const nomor = $('#idLainNomor').val().trim();
      if (!nomor) return notif.fire({ icon: 'error', text: 'Enter the ID number' });
      try {
        await request('POST', profile, { jenis_id: $('#idLainTipe').val(), nomor, force });
        $('#idLainNomor').val('');
        loadEdit(profile);
      } catch (xhr) {
        if (xhr.status !== 409 || !xhr.responseJSON?.duplicate) return fail(xhr);
        const ok = await Swal.fire({ title: 'Duplication Detected', text: xhr.responseJSON.message + ' Do you wish to continue?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Continue', cancelButtonText: 'Cancel' });
        if (ok.isConfirmed) tambah(true);
      }
    }

    $(document).on('click', '#idLainTambah', () => tambah(false));
    $(document).on('keydown', '#idLainNomor', e => { if (e.key === 'Enter') { e.preventDefault(); tambah(false); } });
    $(document).on('click', '.js-hapus-id', async function () {
      const ok = await Swal.fire({ title: 'Remove this ID?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Remove', cancelButtonText: 'Cancel' });
      if (!ok.isConfirmed) return;
      const profile = $('#idEdit').val();
      request('DELETE', `${profile}/${$(this).data('id')}`).done(() => loadEdit(profile)).fail(fail);
    });
  });

  window.ContactIds = { loadEdit, showDetail };
})();
