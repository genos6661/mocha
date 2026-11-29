let table;
let offset = 0;
let limit = 20;
let isLoading = false;
let lastSearch = "";
let orderColumn = "";   // kosong = urutan bawaan server (pilihan "Default")
let orderDir = "desc";
let resetOffset = false;
let userPermissions = [];

$(document).ready(function() {
	$('#akunKas').select2({
	    dropdownParent: $('#modalTambah'),
	    ajax: {
	      url: url_api + '/akun/kas/select2',
	      dataType: 'json',
	      headers: {
	        "X-Client-Domain": myDomain,
	        "Authorization": `Bearer ${window.token}`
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
	    placeholder: 'Choose Cash/Bank Account'
	});

	$('#cabang').select2({
	    dropdownParent: $('#modalTambah'),
	    ajax: {
	      url: url_api + '/cabang/select2/limit',
	      dataType: 'json',
	      headers: {
	        "X-Client-Domain": myDomain,
	        "Authorization": `Bearer ${window.token}`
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
	    placeholder: 'Choose Branch'
	});

	$('#cabangFilter').select2({
	    dropdownParent: $('#modalFilter'),
	    ajax: {
	      url: url_api + '/cabang/select2/limit',
	      dataType: 'json',
	      headers: {
	        "X-Client-Domain": myDomain,
	        "Authorization": `Bearer ${window.token}`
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
	    placeholder: 'Choose Branch'
	});

	$('#range').on('change', function () {
	  updateDateRangeSelector(this.value);
	});

	$('#range').select2({dropdownParent: $('#modalFilter')});
	$('#range').val('year').trigger('change');

	$('#kontak').select2({
      dropdownParent: $('#modalTambah'),
      ajax: {
        url: url_api + '/profile/select2',
        dataType: 'json',
        headers: {
          "X-Client-Domain": myDomain,
          "Authorization": `Bearer ${window.token}`
        },
        delay: 1000, // ⏱ delay search 1 detik
        data: function (params) {
          return {
            search: params.term || '',
            page: params.page || 1
          };
        },
        processResults: function (data, params) {
          params.page = params.page || 1;

          return {
            results: data.results,
            pagination: {
              more: data.pagination.more
            }
          };
        }
      },
      placeholder: 'Choose Contact',
      minimumInputLength: 0
    });

	$('#akunKasEdit').select2({
	    dropdownParent: $('#modalEdit'),
	    ajax: {
	      url: url_api + '/akun/kas/select2',
	      dataType: 'json',
	      headers: {
	        "X-Client-Domain": myDomain,
	        "Authorization": `Bearer ${window.token}`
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
	    placeholder: 'Choose Cash/Bank Account'
	});

	$('#cabangEdit').select2({
	    dropdownParent: $('#modalEdit'),
	    ajax: {
	      url: url_api + '/cabang/select2/limit',
	      dataType: 'json',
	      headers: {
	        "X-Client-Domain": myDomain,
	        "Authorization": `Bearer ${window.token}`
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
	    placeholder: 'Choose Branch'
	});

	$('#kontakEdit').select2({
	    dropdownParent: $('#modalEdit'),
	    ajax: {
	      url: url_api + '/profile/select2',
	      dataType: 'json',
	      headers: {
	        "X-Client-Domain": myDomain,
	        "Authorization": `Bearer ${window.token}`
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
	    placeholder: 'Choose Contact'
	});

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

	$.ajax({
        url: url_api + '/role/role-permissions',
        method: 'GET',
        data: {
            sub_kategori: 'Cash Transaction'
        },
        traditional: true,
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${window.token}`,
            "X-Client-Domain": myDomain
        },
        success: function (permissions) {
            userPermissions = permissions;
            if (!permissions.includes('add_cash')) {
                $('#btnModalTambah').attr('disabled', true);
            }

            if(permissions.includes('cash')) {
                initTable();
                initEvents();
                loadMoreData();
                if (!permissions.includes('edit_cash')) {
                    $('#editBtn').attr('disabled', true);
                }
                if(!permissions.includes('delete_cash')) {
                    $('#deleteBtn').attr('disabled', true);
                }
            } else {
                notif.fire({
                    icon: 'error',
                    text: 'Insufficient Permission to load data'
                });
                $('#tabelCash tbody').append(`<tr><td class="text-center" colspan="7">Data Not Available</td></tr>`);
                if (document.querySelector(`.notiflix-loading`)) {
			        Loading.remove();
			    }
            }
        },
        error: function (xhr) {
            notif.fire({
                icon: 'error',
                text: xhr.responseJSON.message
            });
            console.error('Gagal mengambil permissions:', xhr.responseText);
        }
    });

    const formatter = new Intl.NumberFormat('id-ID', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    });

    $(document).on('keyup', '.jumlah', function () {
        let val = $(this).val();

        val = val.replace(/[^0-9,]/g, '');

        const parts = val.split(',');
        if (parts.length > 2) {
            val = parts[0] + ',' + parts.slice(1).join('');
        }

        if (val.endsWith(',')) {
            $(this).val(val);
            return;
        }

        const numericVal = parseFloat(val.replace(',', '.'));

        if (!isNaN(numericVal)) {
            $(this).val(
                new Intl.NumberFormat('id-ID', {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 2
                }).format(numericVal)
            );
        } else {
            $(this).val('');
        }

        updateTotal();
        updateTotalEdit();
    });

    $(document).on('focus', '.jumlah', function () {
        let val = $(this).val()
          .replace(/\./g, '');  
        $(this).val(val);
    });
});
// akhir document ready
function updateDateRangeSelector(selectedValue) {
  const today = new Date();
  let startDate = '';
  let endDate = '';

  function formatDate(d) {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  switch (selectedValue) {
    case 'today':
      startDate = endDate = formatDate(today);
      break;

    case 'yesterday':
      const yesterday = new Date(today);
      yesterday.setDate(today.getDate() - 1);
      startDate = endDate = formatDate(yesterday);
      break;

    case 'tomorrrow':
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      startDate = endDate = formatDate(tomorrow);
      break;

    case 'week':
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - today.getDay());
      startDate = formatDate(startOfWeek);
      endDate = formatDate(today);
      break;

    case 'lastWeek':
      const lastWeekStart = new Date(today);
      lastWeekStart.setDate(today.getDate() - today.getDay() - 7);
      const lastWeekEnd = new Date(lastWeekStart);
      lastWeekEnd.setDate(lastWeekStart.getDate() + 6);
      startDate = formatDate(lastWeekStart);
      endDate = formatDate(lastWeekEnd);
      break;

    case 'month':
      const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      startDate = formatDate(startOfMonth);
      endDate = formatDate(today);
      break;

    case 'lastMonth':
      const lastMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const lastMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0);
      startDate = formatDate(lastMonthStart);
      endDate = formatDate(lastMonthEnd);
      break;

    case 'year':
      const startOfYear = new Date(today.getFullYear(), 0, 1);
      startDate = formatDate(startOfYear);
      endDate = formatDate(today);
      break;

    case 'lastYear':
      const lastYearStart = new Date(today.getFullYear() - 1, 0, 1);
      const lastYearEnd = new Date(today.getFullYear() - 1, 11, 31);
      startDate = formatDate(lastYearStart);
      endDate = formatDate(lastYearEnd);
      break;

    case 'all':
    default:
      startDate = '';
      endDate = '';
      break;
  }

  $('#startDate').val(startDate);
  $('#endDate').val(endDate);
}

function updateBrowserURL(params) {
  const newURL = `${window.location.pathname}?${params.toString()}`;
  history.replaceState(null, '', newURL);
}

function getFiltersFromURL() {
  const params = new URLSearchParams(window.location.search);
  return {
      cabang: params.get("cabang") || "",
      start_date: params.get("start_date") || "",
      end_date: params.get("end_date") || "",
      in: params.get("in") || "",
      out: params.get("out") || ""
  };
}

$("#sbmFilter").on("click", function (e) {
  e.preventDefault();
  if (isLoading) {
    return;
  }
  const tanggalAwal = $("#startDate").val();
  const tanggalAkhir = $("#endDate").val();
  const cabangs = $("#cabangFilter").val();
  const isIn = $("#cashIn").is(":checked") ? 1 : 0;
  const isOut = $('#cashOut').is(":checked") ? 1 : 0;

  const params = new URLSearchParams();
  params.append("start_date", tanggalAwal);
  params.append("end_date", tanggalAkhir);
  params.append("cabang", cabangs);
  params.append("in", isIn);
  params.append("out", isOut);

  updateBrowserURL(params);
  $('#modalFilter').modal('hide');
  offset = 0;
  table.clear().draw();
  loadMoreData(true);
});

function initTable() {
	table = new DataTable("#tabelCash", {
        processing: true,
        serverSide: false,
        scrollY: "60vh",
        scrollCollapse: true,
        deferRender: true,
        ordering: false,
        paging: false,
        lengthChange: false,
        info: false,
        autoWidth: false,
        columns: [
            { data: null, title: "No", orderable: false, className: "dt-no" },
            { data: "tanggal", className: "dt-main nowrap", render: TR.dateNumber },
            {
                data: "tipe_kas",
                orderable: false,
                className: "dt-badge",
                // Dividen ditandai lewat flag pada detail kas (tipenya tetap OUT).
                render: function (data, type, row) {
                    if (type !== 'display') return data;
                    if (Number(row.is_dividen) === 1) return TR.badge('Dividen', 'info');
                    return TR.badgeBy({ IN: ['Cash In', 'success'], OUT: ['Cash Out', 'danger'] })(data, type, row);
                }
            },
            { data: "nama_kontak", orderable: false, className: "dt-party nowrap", render: TR.name },
            { data: "nama_cabang", orderable: true, className: "dt-branch" },
            { data: "deskripsi", orderable: false, className: "dt-desc", render: TR.description },
            {
                data: "total",
                orderable: false,
                className: "dt-amount text-end nowrap",
                render: function (data, type, row) {
                    return TR.money(row.tipe_kas === 'IN' ? 'text-success' : 'text-danger')(data, type, row);
                }
            },
            { 
                data: null,
                className: "dt-actions text-end",
                render: function(data) {
                    let menuHtml = `
                        <div class="dropdown">
                          <a href="javascript:;" class="btn dropdown-toggle hide-arrow btn-icon btn-text-secondary rounded-pill waves-effect p-0" data-bs-toggle="dropdown">
                            <i class="icon-base ti tabler-dots-vertical icon-22px"></i>
                          </a>
                          <div class="dropdown-menu dropdown-menu-end">
                          <a class="dropdown-item" data-bs-toggle="modal" data-bs-target="#modalJurnal" data-id="${data.noindex}" data-ref="${data.nomor}">Journal Voucher</a>
                    `;
                    if(userPermissions.includes('edit_cash') || userPermissions.includes('delete_cash')) {
                        if (userPermissions.includes('edit_cash')) {
                            menuHtml += `
                                <a class="dropdown-item" data-bs-toggle="modal" data-bs-target="#modalEdit" data-id="${data.noindex}">Edit</a>
                            `;
                        }

                        if (userPermissions.includes('delete_cash')) {
                            menuHtml += `
                                <a class="dropdown-item btnModalHapus" data-bs-toggle="modal" data-bs-target="#modalHapus" data-id="${data.noindex}" data-ref="${data.nomor}">Delete</a>
                            `;
                        }
                    }
                    menuHtml += `
                          </div>
                        </div>
                    `;
                    return menuHtml;
                }
            },
            { data: "noindex", visible: false }
        ],
        createdRow: function (row, data, dataIndex) {
          $(row).addClass('cursor-pointer').attr('title', 'Double Click to show details');
        },
        columnDefs: [{ orderable: false, targets: -1 }],
        dom: 'tp',
        rowCallback: function (row, data, index) {
            row.cells[0].innerHTML = index + 1;
        }
    });

    // Pengurutan lewat kotak pilih di atas tabel (default = urutan bawaan server); diminta ulang ke server.
    TR.sortBar('#tabelCash', [
        { key: 'tanggal', label: 'Date', dir: 'desc' },
        { key: 'nomor', label: 'Number', dir: 'asc' },
        { key: 'nama_kontak', label: 'Name', dir: 'asc' },
        { key: 'nama_cabang', label: 'Branch', dir: 'asc' }
    ], (column, dir) => {
        orderColumn = column;
        orderDir = dir;
        loadMoreData(true);
    });
}

function initEvents() {
	document.querySelector(".filtertabel input").addEventListener("keyup", function () {
        let searchValue = this.value;
        if (searchValue !== lastSearch) {
            lastSearch = searchValue;
            offset = 0;
            loadMoreData(true);
        }
    });

    document.querySelector("#tabelCash_wrapper .dt-scroll-body").addEventListener("scroll", function () {
        if (this.scrollTop + this.clientHeight >= this.scrollHeight - 50) {
            loadMoreData();
        }
    });

    $('#tabelCash tbody').on('dblclick', 'tr', function () {
        var rowData = table.row(this).data();
        if (!rowData) return; 

        var id = rowData.noindex;

        $.ajax({
            url: url_api + `/kas/id/${id}`,
            method: 'GET',
            dataType: 'json',
            contentType: 'application/json',
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${window.token}`,
                "X-Client-Domain": myDomain
            },
            success: function (data) {
              const tanggal = new Date(data.tanggal);
              const options = { year: 'numeric', month: 'long', day: 'numeric' };

              $('.dataDetail').text('');
              $('#nomorDetail').text('#' + data.nomor);
              $('#cabangDetail').text(data.nama_cabang);
              $('#kontakDetail').text(data.nama_kontak);
              $('#tanggalDetail').text(tanggal.toLocaleDateString('en-ID', options));
              $('#userDetail').text(data.user);
              $('#deskripsiDetail').text(data.deskripsi);

              const details = data.details || [];
              $('#kasDetail').text(details[0].nama_kas);

              const tbody = $('#itemDetail tbody');
              tbody.empty();

              if (details.length === 0) {
                  tbody.append('<tr><td colspan="4" class="text-center">Journal Data Not Found</td></tr>');
              } else {
                  let total = 0;

                  if ((data.details || []).some(d => d.dividen == 1)) {
                      $('#dividenDet').html('<span class="badge bg-label-secondary">Dividen</span>');
                  } else {
                      $('#dividenDet').html('');
                  }

                  details.forEach(function (item) {
                    const safeAmount = isNaN(item.jumlah) ? 0 : Number(item.jumlah);
                    total += safeAmount;

                    const row = `
                      <tr>
                        <td>CASH-${item.tipe}</td>
                        <td>
                          <div class="d-flex flex-column nowrap">
                            <a class="text-heading text-truncate">
                              <span class="fw-medium">${item.akun_lawan}</span>
                            </a>
                            <small>${item.nama}</small>
                          </div>
                        </td>
                        <td>${item.alias}</td>
                        <td>${item.catatan}</td>
                        <td class="text-end">${safeAmount.toLocaleString('id-ID', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2
                        })}</td>
                      </tr>
                    `;

                    tbody.append(row);
                  });
                  tbody.append(`
                  		<tr>
                  			<td colspan="2"><strong>Total: </strong></td>
                  			<td colspan="3" class="text-end"><strong>Rp. ${total.toLocaleString('id-ID', {
	                          minimumFractionDigits: 2,
	                          maximumFractionDigits: 2
	                        })}</strong></td>
                  		</tr>
                  	`);
              }
              cashDebt.showDetail(data.utang);
              $('#jurnalBtn').attr('data-id', id).attr('data-ref', data.nomor);
              $('#editBtn').attr('data-id', id);
              $('#deleteBtn').attr('data-id', id).attr('data-ref', data.nomor);
              $('#modalDetail').modal('show');
            },
            error: function (err) {
                console.error('Gagal mengambil data detail:', err);
                alert('Terjadi kesalahan saat mengambil detail data.');
            }
        });
    });
}

function loadMoreData(reset = false) {
    if (isLoading) return;
    isLoading = true;

    let searchInput = document.querySelector(".filtertabel input");
    let searchValue = searchInput ? searchInput.value : "";
    let orderParam = `&order_column=${orderColumn}&order_dir=${orderDir}`;

    const filters = getFiltersFromURL();
    let filterParam = "";
    if (filters.cabang) filterParam += `&cabang=${filters.cabang}`;
    if (filters.start_date) filterParam += `&start_date=${filters.start_date}`;
    if (filters.end_date) filterParam += `&end_date=${filters.end_date}`;
    if (filters.in == 1) filterParam += `&in=1`;
    if (filters.out == 1) filterParam += `&out=1`;

    fetch(url_api + `/kas/datatable?offset=${reset ? 0 : offset}&limit=${limit}&search=${searchValue}${orderParam}${filterParam}`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${window.token}`,
            "X-Client-Domain": myDomain
        }
    })
        .then(response => response.json())
        .then(response => {
            if (response.data.length > 0) {
                offset = reset ? limit : offset + limit;
                if (reset) {
                    table.clear().rows.add(response.data).draw();
                } else {
                    table.rows.add(response.data).draw(false);
                }
            }
            isLoading = false;
            document.querySelector("#totalCash").textContent = response.recordsTotal;
        })
        .catch(() => {
            isLoading = false;
        });
    if (document.querySelector(`.notiflix-loading`)) {
        Loading.remove();
    }
}

$('#tambahBaris').on('click', function () {
    let baris = $(`
      <tr>
        <td class="px-1 pt-2">
          <select class="form-select akun"></select>
        </td>
        <td class="px-1 pt-2">
          <input type="text" class="form-control catatan">
        </td>
        <td class="px-1 pt-2">
          <input type="text" class="form-control jumlah text-end">
        </td>
        <td class="px-1 pt-2 text-end"><button class="btn btn-outline-danger border-none btnHapusBaris" type="button" title="Hapus Baris"><i class="icon-base ti tabler-trash"></i></button></td>
      </tr>
    `);
    $('#detailBaru tbody').append(baris);

    let $selectAkun = baris.find('.akun').first();

    $selectAkun.select2({
      dropdownParent: '#modalTambah',
      ajax: {
        url: url_api + '/akun/non-kas/select2',
        dataType: 'json',
        headers: {
          "X-Client-Domain": myDomain,
          "Authorization": `Bearer ${window.token}`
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
      placeholder: 'Choose Account'
    });
});

$('#detailBaru').on('click', '.btnHapusBaris', function () {
    $(this).closest('tr').remove();
    updateTotal();
});

$(document).on('input', '#detailBaru .jumlah', function () {
    updateTotal();
});

$('#tambahBarisEdit').on('click', function () {
    let baris = $(`
      <tr>
        <td class="px-1 pt-2">
          <select class="form-select akun"></select>
        </td>
        <td class="px-1 pt-2">
          <input type="text" class="form-control catatan">
        </td>
        <td class="px-1 pt-2">
          <input type="text" class="form-control jumlah text-end">
        </td>
        <td class="px-1 pt-2 text-end"><button class="btn btn-outline-danger border-none btnHapusBaris" type="button" title="Hapus Baris"><i class="icon-base ti tabler-trash"></i></button></td>
      </tr>
    `);
    $('#detailEdit tbody').append(baris);

    let $selectAkun = baris.find('.akun').first();

    $selectAkun.select2({
      dropdownParent: '#modalEdit',
      ajax: {
        url: url_api + '/akun/non-kas/select2',
        dataType: 'json',
        headers: {
          "X-Client-Domain": myDomain,
          "Authorization": `Bearer ${window.token}`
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
      placeholder: 'Choose Account'
    });
});

$('#detailEdit').on('click', '.btnHapusBaris', function () {
    $(this).closest('tr').remove();
    updateTotalEdit();
});

$(document).on('input', '#detailEdit .jumlah', function () {
    updateTotalEdit();
});

function updateTotal() {
  let total = 0;

  $('#detailBaru .jumlah').each(function () {
    const rawVal = $(this).val()
      .toString()
      .replace(/\./g, '')  
      .replace(/,/g, '.'); 
    const val = parseFloat(rawVal) || 0;
    total += val;
  });

  // tampilkan hasil dalam format Indonesia
  const formatter = new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });
  $('#totalBaru').val(formatter.format(total));
}


function updateTotalEdit() {
  let total = 0;

  $('#detailEdit .jumlah').each(function () {
    const rawVal = $(this).val()
      .toString()
      .replace(/\./g, '')
      .replace(/,/g, '.');
    const val = parseFloat(rawVal) || 0;
    total += val;
  });

  const formatter = new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });
  $('#totalEdit').val(formatter.format(total));
}


// ~~~~~~~~~~~~~~~~~~~ modal
const modalTambah = document.getElementById('modalTambah')
modalTambah.addEventListener('shown.bs.modal', event => {
	event.preventDefault();
 	$('#kontak').trigger('focus');
});

const modalEdit = document.getElementById('modalEdit')
modalEdit.addEventListener('shown.bs.modal', event => {
	const button = event.relatedTarget
    const id = button.getAttribute('data-id')

	$('#modalEdit').find('input, textarea').val('').prop('checked', false);
    $('#cabangEdit, #akunKasEdit, #kontakEdit').val(null).trigger('change');

    $.ajax({
        url: url_api + `/kas/id/` + id,
        type: 'GET',
        dataType: 'json',
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${window.token}`,
            "X-Client-Domain": myDomain
        },
        success: function(response) {
            const dateObj = new Date(response.tanggal);

            const yyyy = dateObj.getFullYear();
            const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
            const dd = String(dateObj.getDate()).padStart(2, '0');

            const formattedDate = `${yyyy}-${mm}-${dd}`;

            $('#idEdit').val(id);
            $('#nomorEdit').text("#" + response.nomor);
            $('#tanggalEdit').val(formattedDate);
            $('#deskripsiEdit').val(response.deskripsi);
            
            const details = response.details || [];

            const tbody = $('#detailEdit tbody');
            tbody.empty();

            if (details.length === 0) {
              tbody.append('<tr><td colspan="4" class="text-center">Detail Data Not Found</td></tr>');
            } else {
                let total = 0;

                if ((details || []).some(d => d.dividen == 1)) {
                    $('#dividenEdit').prop('checked', true);
                } else {
                    $('#dividenEdit').removeAttr('checked');
                }

                const formatter = new Intl.NumberFormat('id-ID', {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 2
                });

                details.forEach(function (item) {
                    const safeJumlah = isNaN(item.jumlah) ? 0 : Number(item.jumlah);
                    total += safeJumlah;

                    const formattedJumlah = formatter.format(safeJumlah);

                    const row = $(`
                        <tr>
                          <td class="px-1 pt-2">
                            <select class="form-select akun" 
                                    data-init-value="${item.akun_lawan}" 
                                    data-init-text="${item.akun_lawan} - ${item.nama}">
                              <option value="${item.akun_lawan}">
                                ${item.akun_lawan} - ${item.nama}
                              </option>
                            </select>
                          </td>
                          <td class="px-1 pt-2">
                            <input type="text" class="form-control catatan" value="${item.catatan}" />
                          </td>
                          <td class="px-1 pt-2">
                            <input type="text" 
                                   class="form-control jumlah text-end" 
                                   value="${formattedJumlah}" />
                          </td>
                          <td class="px-1 pt-2 text-end">
                            <button class="btn btn-outline-danger border-none btnHapusBaris" 
                                    type="button" 
                                    title="Hapus Baris">
                              <i class="icon-base ti tabler-trash"></i>
                            </button>
                          </td>
                        </tr>
                    `);

                    tbody.append(row);
                });
                
                const totalFormatted = formatter.format(total);
                $('#totalEdit').val(totalFormatted);
            }

            if (response.cabang && response.cabang != 0) {
              const option = new Option(response.kode_cabang + " - " + response.nama_cabang, response.cabang, true, true);
              $('#cabangEdit').append(option).trigger('change');
            }

            if (response.kontak && response.kontak != 0) {
              const option = new Option(response.kode_kontak + " - " + response.nama_kontak, response.kontak, true, true);
              $('#kontakEdit').append(option).trigger('change');
            }

            if (details[0].akun_kas && details[0].akun_kas != 0) {
              const option = new Option(details[0].akun_kas + " - " + details[0].nama_kas, details[0].akun_kas, true, true);
              $('#akunKasEdit').append(option).trigger('change');
            }

            if (details[0].tipe === "IN") {
			  $('#inEdit').prop('checked', true);
			  $('#outEdit').removeAttr('checked');
			} else if (details[0].tipe === "OUT") {
			  $('#outEdit').prop('checked', true);
			  $('#inEdit').removeAttr('checked');
			}

            cashDebt.fill('Edit', response.utang);

            $('#modalEdit').modal('show');
        },
        error: function(xhr, status, error) {
            notif.fire({
              icon: 'error',
              text: xhr.responseJSON.message
            });
        }
    });
});

const modalHapus = document.getElementById('modalHapus')
modalHapus.addEventListener('shown.bs.modal', event => {
    const button = event.relatedTarget
    const id = button.getAttribute('data-id')
    const ref = button.getAttribute('data-ref')

    $('#idHapus').val(id);
    $('#refHapus').text(ref);
});

const modalJurnal = document.getElementById('modalJurnal')
modalJurnal.addEventListener('shown.bs.modal', event => {
	const button = event.relatedTarget;
    const id = button.getAttribute('data-id');
    const ref = button.getAttribute('data-ref');

    $('#refJurnal').text(ref);

    $.ajax({
        url: url_api + '/kas/jurnal/' + id, 
        type: 'GET',
        contentType: 'application/json',
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${window.token}`,
            "X-Client-Domain": myDomain
        },
        success: function (response) {
            let tbody = $('#tabelJurnal tbody');
			tbody.empty();
			$('#totalDebit, #totalKredit').empty();
			let totalDebit = 0;
			let totalKredit = 0;

			response.forEach((item, index) => {
				totalDebit += item.debit;
				totalKredit += item.kredit;
				let row = `
				  <tr>
				    <td>${item.kode}</td>
				    <td>${item.nama_akun}</td>
				    <td class="text-end">${Number(item.debit).toLocaleString('id-ID', {
							  minimumFractionDigits: 2,
							  maximumFractionDigits: 2
							})}</td>
				    <td class="text-end">${Number(item.kredit).toLocaleString('id-ID', {
							  minimumFractionDigits: 2,
							  maximumFractionDigits: 2
							})}</td>
				  </tr>
				`;
				tbody.append(row);
			});
			let footer = `
				<tr class="bg-light">
				    <td colspan="2" class="fw-bold">Total :</td>
				    <td class="text-end fw-bold">Rp. ${Number(totalDebit).toLocaleString('id-ID', {
							  minimumFractionDigits: 2,
							  maximumFractionDigits: 2
							})}</td>
				    <td class="text-end fw-bold">Rp. ${Number(totalKredit).toLocaleString('id-ID', {
							  minimumFractionDigits: 2,
							  maximumFractionDigits: 2
							})}</td>
				  </tr>
				`;
			tbody.append(footer);
			// $('#totalDebit').text(Number(totalDebit).toLocaleString('id-ID', {
			// 				  minimumFractionDigits: 2,
			// 				  maximumFractionDigits: 2
			// 				}));
			// $('#totalKredit').text(Number(totalKredit).toLocaleString('id-ID', {
			// 				  minimumFractionDigits: 2,
			// 				  maximumFractionDigits: 2
			// 				}));
        },
        error: function (xhr, status, error) {
        	let tbody = $('#tabelJurnal tbody');
			tbody.empty();
			$('#totalDebit, #totalKredit').empty();
            notif.fire({
              icon: 'error',
              text: xhr.responseJSON.message
            });
        },
    });
});

// ~~~~~~~~~~~~~~~~~~~~ proses
$('#sbmTambah').click(function (e) {
	e.preventDefault();

	const $btn = $(this);
	if ($btn.prop('disabled')) return;

	$btn.prop('disabled', true);

	const details = [];
	$('#detailBaru tbody tr').each(function () {
      const akun = $(this).find('select.akun').val();
      const catatan = $(this).find('.catatan').val();

      let jumlahStr = $(this).find('.jumlah').val();
      let jumlah = parseFloat(jumlahStr.replace(/\./g, '').replace(/,/g, '.')) || 0;

      if (akun && jumlah && jumlah !== 0) {
        details.push({ akun, catatan, jumlah });
      }
    });

	const formData = {
	    tipe: $('#out').is(':checked') ? "OUT" : "IN",
        dividen: $('#dividen').is(':checked') ? 1 : 0,
	    tanggal: $('#tanggal').val(),
	    kontak: $('#kontak').val(),
	    cabang: $('#cabang').val(),
	    deskripsi: $('#deskripsi').val(),
	    akunKas: $('#akunKas').val(),
	    details: details
	};

	if (!formData.cabang || !formData.tanggal || formData.tanggal == "" || !formData.akunKas || !formData.kontak || !formData.tipe) {
	    notif.fire({
	      icon: 'error',
	      text: "Missing Required Fields"
	    });
	    $btn.removeAttr('disabled');
	    return;
	}

	if (details.length === 0) {
	    notif.fire({
	      icon: 'error',
	      text: "Detail data cannot be blank"
	    });
	    $btn.removeAttr('disabled');
	    return;
	  }

	const utang = cashDebt.collect('');
	if (utang === false) {
	    $btn.removeAttr('disabled');
	    return;
	}
	if (utang) formData.utang = utang;

	$.ajax({
	    url: url_api + '/kas', 
	    type: 'POST',
	    contentType: 'application/json',
	    headers: {
	        "Content-Type": "application/json",
	        "Authorization": `Bearer ${window.token}`,
	        "X-Client-Domain": myDomain
	    },
	    data: JSON.stringify({ ...formData, tz: new Date().getTimezoneOffset() }), // zona PC; jamnya dari server 
	    success: function (response) {
	    	const today = new Date().toISOString().split('T')[0];
	        // pilihan Cash In/Out & Dividen kembali ke bawaan HTML (Cash Out, Dividen mati), bukan dikosongkan
	        $('#modalTambah .modal-body').find('input, textarea').each(function () {
	            if (this.type === 'radio' || this.type === 'checkbox') this.checked = this.defaultChecked;
	            else this.value = '';
	        });
	        $('#modalTambah .modal-body').find('select').val(null).trigger('change');
	        $('#modalTambah .modal-body #tanggal').val(today);
	        cashDebt.reset('');
			$('#modalTambah #detailBaru tbody').empty();
			$btn.removeAttr('disabled');
	        notif.fire({
	          icon: 'success',
	          text: response.message
	        }).then((result) => {
	            offset = 0;
	            table.clear().draw();
	            loadMoreData(true);
	        });
	    },
	    error: function (xhr, status, error) {
	        notif.fire({
	          icon: 'error',
	          text: xhr.responseJSON.message
	        });
	        $btn.removeAttr('disabled');
			return;
	    },
	});
});

$('#sbmEdit').click(function (e) {
  e.preventDefault();

  const $btn = $(this);
  if ($btn.prop('disabled')) return;

  $btn.prop('disabled', true);

  const id = $('#idEdit').val();
  const details = [];
    $('#detailEdit tbody tr').each(function () {
      const akun = $(this).find('select.akun').val();
      const catatan = $(this).find('.catatan').val();

      let jumlahStr = $(this).find('.jumlah').val();
      let jumlah = parseFloat(jumlahStr.replace(/\./g, '').replace(/,/g, '.')) || 0;

      if (akun && jumlah && jumlah !== 0) {
        details.push({ akun, catatan, jumlah });
      }
    });

	const formData = {
	    tipe: $('#outEdit').is(':checked') ? "OUT" : "IN",
        dividen: $('#dividenEdit').is(':checked') ? 1 : 0,
	    tanggal: $('#tanggalEdit').val(),
	    kontak: $('#kontakEdit').val(),
	    cabang: $('#cabangEdit').val(),
	    deskripsi: $('#deskripsiEdit').val(),
	    akunKas: $('#akunKasEdit').val(),
	    details: details
	};

	if (!formData.cabang || !formData.tanggal || formData.tanggal == "" || !formData.akunKas || !formData.kontak || !formData.tipe) {
	    notif.fire({
	      icon: 'error',
	      text: "Missing Required Fields"
	    });
	    $btn.removeAttr('disabled');
	    return;
	}

	if (details.length === 0) {
	    notif.fire({
	      icon: 'error',
	      text: "Detail data cannot be blank"
	    });
	    $btn.removeAttr('disabled');
	    return;
	}

	const utang = cashDebt.collect('Edit');
	if (utang === false) {
	    $btn.removeAttr('disabled');
	    return;
	}
	if (utang) formData.utang = utang;

  	$.ajax({
	    url: url_api + '/kas/' + id,
	    type: 'PUT',
	    contentType: 'application/json',
	    headers: {
	      "Content-Type": "application/json",
	      "X-Client-Domain": myDomain,
	      "Authorization": `Bearer ${window.token}`
	    },
	    data: JSON.stringify(formData),
	    success: function (response) {
	      $('#modalEdit .modal-body').find('input, textarea').val('').prop('checked', false);
	      $('#modalEdit .modal-body').find('select').val(null).trigger('change');
	      $('#modalEdit #detailEdit tbody').empty();
	      cashDebt.reset('Edit');
	      $btn.removeAttr('disabled');
	      notif.fire({
	        icon: 'success',
	        text: response.message
	      }).then((result) => {
	          offset = 0;
	          table.clear().draw();
	          loadMoreData(true);
	      });
	      $('#modalEdit').modal('hide');
	    },
	    error: function (xhr, status, error) {
	      notif.fire({
	        icon: 'error',
	        text: xhr.responseJSON.message
	      });
	      $btn.removeAttr('disabled');
	    }
	});
});

$('#sbmHapus').click(function (e) {
  e.preventDefault();

  const id = $('#idHapus').val();

  $.ajax({
    url: url_api + '/kas/' + id,
    type: 'DELETE',
    contentType: 'application/json',
    headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${window.token}`,
        "X-Client-Domain": myDomain
    },
    success: function (response) {
        notif.fire({
          icon: 'success',
          text: response.message
        }).then((result) => {
            offset = 0;
            table.clear().draw();
            loadMoreData(true);
        });
        $('#modalHapus').modal('hide'); 
    },
    error: function (xhr) {
        if (xhr.status === 404) {
            notif.fire({
              icon: 'error',
              text: xhr.responseJSON.message
            });
        } else {
            notif.fire({
              icon: 'error',
              text: 'Terjadi Kesalahan pada server'
            });
        }
    },
  });
});