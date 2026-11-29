/**
 * Modal "Edit Contact" bersama (pages/_modal-kontak-edit.php): halaman Contacts dan modal New Transaction.
 * Dibuka lewat tombol ber-data-id (id kontak) dengan data-bs-target="#modalEdit". Bila modal punya data-return, modal itu
 * dibuka lagi setelah Edit ditutup. Halaman yang perlu bereaksi setelah simpan mendefinisikan window.afterContactSaved(id, data).
 */
function loadPaspor(noindex, containerSelector = '#pasporDetail') {
    const url = `${url_api}/profile/paspor/${noindex}`;

    const xhr = new XMLHttpRequest();

    xhr.open('GET', url, true);
    xhr.responseType = 'blob';

    xhr.setRequestHeader('Authorization', `Bearer ${window.token}`);
    xhr.setRequestHeader('X-Client-Domain', myDomain);

    xhr.onload = function () {
        if (xhr.status === 200) {
            const blob = xhr.response;
            const contentType = xhr.getResponseHeader('Content-Type') || '';
            $(containerSelector).removeClass('d-none');

            if (contentType.startsWith('image/')) {
                const imgURL = URL.createObjectURL(blob);
                $(containerSelector).html(`
                    <img
                        src="${imgURL}"
                        alt="Passport Photo"
                        class="cursor-pointer"
                        style="max-width:100%; max-height:100%; border-radius: 10px; object-fit:contain;"
                    >
                `);

            } else if (contentType.includes('application/pdf')) {
                const pdfURL = URL.createObjectURL(blob);

                $(containerSelector).html(`
                    <iframe
                        src="${pdfURL}"
                        style="width:100%;height:600px;border:none;border-radius:8px;">
                    </iframe>
                `);

            } else {
                $(containerSelector).html(`
                    <p class="text-muted text-center">
                        Format file tidak dikenali.
                    </p>
                `);
            }
        } else {
            $(containerSelector).addClass('d-none');
            $(containerSelector).html(`
                <p class="text-danger text-center">
                    File paspor tidak ditemukan.
                </p>
            `);
        }
    };

    xhr.onerror = function () {
        $(containerSelector).html(`
            <p class="text-danger text-center">
                Gagal memuat file paspor.
            </p>
        `);
    };

    xhr.send();
}

$('#pasporEditView').on('click', function () {
  console.log('delete photo on progress');
});

document.addEventListener("DOMContentLoaded", function () {
        $('#negaraEdit').select2({
            dropdownParent: $('#modalEdit'),
            ajax: {
              url: url_api + '/profile/negara/select2',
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
            placeholder: 'Choose Country'
        });

    // pekerjaan: daftar dari /occupation.json, boleh mengetik sendiri; memilih "Others" mengosongkan dan membuka kolom lagi
    $.getJSON('/occupation.json', function (occupations) {
        const $select = $('#pekerjaanEdit');
        $select.select2({
            placeholder: 'Choose Occupation',
            dropdownParent: '#modalEdit',
            data: [],
            allowClear: true,
            tags: true,
            ajax: {
                transport: function (params, success) {
                    const term = params.data.term ? params.data.term.toLowerCase() : '';
                    success({ results: occupations.filter(item => item.text.toLowerCase().includes(term)) });
                },
                delay: 250
            }
        });
        $select.on('select2:select', function (e) {
            const selected = e.params.data;
            if (!selected.newTag && selected.id && selected.id.trim() === 'Others') {
                $select.val(null).trigger('change');
                $select.select2('open');
            }
        });
    });
});

//modal
const modalEdit = document.getElementById('modalEdit')
modalEdit.addEventListener('shown.bs.modal', event => {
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
    const button = event.relatedTarget
    const id = button.getAttribute('data-id')
    $('#modalEdit').find('input, textarea').val('').prop('checked', false);

    $.ajax({
        url: url_api + `/profile/id/` + id,
        type: 'GET',
        dataType: 'json',
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${window.token}`,
            "X-Client-Domain": myDomain
        },
        success: function(response) {            
            const tgl = new Date(response.tanggal_lahir);

            const formatted =
              tgl.getFullYear() + '-' +
              String(tgl.getMonth() + 1).padStart(2, '0') + '-' +
              String(tgl.getDate()).padStart(2, '0');

            $('#idEdit').val(id);
            $('#kodeEdit').text('#' + response.kode);
            $('#kodeEditVal').val(response.kode);
            $('#tipeEdit').val(response.tipe_kontak);
            $('#id_typeEdit').val(response.jenis_id);
            $('#namaEdit').val(response.nama);
            $('#alamatEdit').val(response.alamat);
            $('#teleponEdit').val(response.telepon);
            $('#emailEdit').val(response.email);
            $('#negaraEdit').val(response.negara);
            $('#idNumberEdit').val(response.id);
            $('#rekeningEdit').val(response.rekening);
            $('#tempat_lahirEdit').val(response.tempat_lahir);
            $('#tanggal_lahirEdit').val(formatted);
            $('#pelangganEdit').prop('checked', response.pelanggan == 1);
            $('#vendorEdit').prop('checked', response.vendor == 1);
            $('#karyawanEdit').prop('checked', response.karyawan == 1);
            $('#memberEdit').prop('checked', response.member == 1);

            if (response.negara && response.negara != '') {
                const option = new Option(response.negara + ' - ' + response.nama_negara, response.negara, true, true);
                $('#negaraEdit').append(option).trigger('change');
            }

            if (response.pekerjaan && response.pekerjaan != '') {
                const option = new Option(response.pekerjaan, response.pekerjaan, true, true);
                $('#pekerjaanEdit').append(option).trigger('change');
            }

            if (response.jk == 'F') {
                $('#femaleEdit').prop('checked', true);
            } else if (response.jk == 'M') {
                $('#maleEdit').prop('checked', true);
            }

            loadPaspor(response.noindex, '#modalEdit #pasporEditView');
            ContactIds.loadEdit(response.noindex);

            $('#modalEdit').modal('show');
            if (document.querySelector(`.notiflix-loading`)) {
                Loading.remove();
            }
        },
        error: function(xhr, status, error) {
            notif.fire({
              icon: 'error',
              text: xhr.responseJSON.message
            });
        }
    });
});


// ~~~~~~~~~~~~~~~~~~~~ proses
$('#sbmEdit').click(async function (e) {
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
    e.preventDefault(); 
    const id = $('#idEdit').val();

    let idFoto;
    const fotoFile = $('#pasporEdit')[0].files[0];  

    if (fotoFile) {
        try {
            const namaFoto = id;
            const fotoResponse = await uploadFotoPaspor(fotoFile, namaFoto);
            idFoto = fotoResponse.fileId;
        } catch (err) {
            notif.fire({
                icon: 'error',
                text: err.message || 'Gagal upload paspor'
            });
            if (document.querySelector(`.notiflix-loading`)) {
                Loading.remove();
            }
            return;
        }
    }

    isFemale = $('#femaleEdit');
    if (isFemale.prop('checked')) {
      jk = 'F';
    } else {
      jk = 'M';
    }
  
    const formData = {
        kode: $('#kodeEditVal').val(),
        nama: $('#namaEdit').val(),
        alamat: $('#alamatEdit').val(),
        telepon: $('#teleponEdit').val(),
        email: $('#emailEdit').val(),
        negara: $('#negaraEdit').val(),
        id: $('#idNumberEdit').val(),
        pekerjaan: $('#pekerjaanEdit').val(),
        jk: jk,
        tipe: $('#tipeEdit').val(),
        id_type: $('#id_typeEdit').val(),
        rekening: $('#rekeningEdit').val(),
        tempat_lahir: $('#tempat_lahirEdit').val(),
        tanggal_lahir: $('#tanggal_lahirEdit').val(),
        pelanggan: $('#pelangganEdit').is(':checked') ? 1 : 0,
        vendor: $('#vendorEdit').is(':checked') ? 1 : 0,
        karyawan: $('#karyawanEdit').is(':checked') ? 1 : 0,
        member: $('#memberEdit').is(':checked') ? 1 : 0,
        id_foto: idFoto || id
    };

  $.ajax({
    url: url_api + '/profile/' + id,
    type: 'PUT',
    contentType: 'application/json',
    headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${window.token}`,
        "X-Client-Domain": myDomain
    },
    data: JSON.stringify(formData), 
    success: function (response) {
        $('#modalEdit .modal-body').find('input, select, textarea').val('').prop('checked', false).prop('selected', false);
        notif.fire({
          icon: 'success',
          text: response.message
        }).then(() => window.afterContactSaved && window.afterContactSaved(id, formData));
        $('#modalEdit').modal('hide');
        if (document.querySelector(`.notiflix-loading`)) {
            Loading.remove();
        }
    },
    error: function (xhr, status, error) {
        notif.fire({
          icon: 'error',
          text: xhr.responseJSON.message
        });
        if (document.querySelector(`.notiflix-loading`)) {
            Loading.remove();
        }
    },
  });
});


// dibuka dari modal lain (mis. New Transaction): kembali ke modal itu setelah Edit ditutup, disimpan atau tidak
document.getElementById('modalEdit').addEventListener('hidden.bs.modal', function () {
    const back = this.dataset.return;
    if (back) $(back).modal('show');
});
