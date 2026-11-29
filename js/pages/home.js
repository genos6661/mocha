let branchTransactionData = {};
$(document).ready(function () {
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
          sub_kategori: 'Dashboard'
      },
      headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${window.token}`,
          "X-Client-Domain": myDomain
      },
      success: function (permissions) {
          userPermissions = permissions;

          if(permissions.includes('dashboard')) {
            $('#boxStatistic, #boxBTR, #boxForexTrend, #boxFilter').removeClass('d-none');
            $('#boxMisc').addClass('d-none');
            renderBranchTransaction();
            getStatistic();
            getForexTrend();
            getAnnualTransaction();
          } else {
            $('#boxStatistic, #boxBTR, #boxForexTrend, #boxFilter').addClass('d-none');
            $('#boxMisc').removeClass('d-none');
          }
          if (document.querySelector(`.notiflix-loading`)) {
            Loading.remove();
          }
      },
      error: function (xhr) {
          notif.fire({
              icon: 'error',
              text: xhr.responseJSON.message
          });
          console.error('Gagal mengambil permissions:', xhr.responseText);
          if (document.querySelector(`.notiflix-loading`)) {
            Loading.remove();
          }
      }
  });
	$('#cabang, #cabangTR').select2({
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
	    placeholder: 'All Branchs',
	    allowClear: true
	});

	$('#range').on('change', function () {
    updateDateRangeSelector(this.value);
  });

  $('#range').select2();
  $('#range').val('year').trigger('change');

  $('#tahunTR, #cabangTR').on('change', function() {
    getAnnualTransaction();
  });

  initGreeting();
});

// Sapaan di hero dashboard: nama user dibaca dari navbar (diisi main.js setelah profil termuat).
function initGreeting() {
  $('#dashDate').text(new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  }));

  const nameEl = document.getElementById('navbarNama');
  const paintName = () => {
    const name = nameEl && nameEl.textContent.trim();
    if (name) $('#dashName').text(name);
  };

  paintName();
  if (nameEl) new MutationObserver(paintName).observe(nameEl, { childList: true, characterData: true, subtree: true });
}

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
      const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      startDate = formatDate(startOfMonth);
      endDate = formatDate(endOfMonth);
      break;

    case 'lastMonth':
      const lastMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const lastMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0);
      startDate = formatDate(lastMonthStart);
      endDate = formatDate(lastMonthEnd);
      break;

    case 'year':
      const startOfYear = new Date(today.getFullYear(), 0, 1);
      const endOfYear = new Date(today.getFullYear(), 11, 31);
      startDate = formatDate(startOfYear);
      endDate = formatDate(endOfYear);
      break;

    case 'lastYear':
      const lastYearStart = new Date(today.getFullYear() - 1, 0, 1);
      const lastYearEnd = new Date(today.getFullYear() - 1, 11, 31);
      startDate = formatDate(lastYearStart);
      endDate = formatDate(lastYearEnd);
      break;
  }

  $('#startDate').val(startDate);
  $('#endDate').val(endDate);
}

$('#goFilter').click(function (e) {
  renderBranchTransaction();
  getStatistic();
  getForexTrend();
});

isDarkStyle = window.Helpers.isDarkStyle();
let cardColor, labelColor, fontFamily, headingColor, shadeColor, legendColor, borderColor, barBgColor;
if (isDarkStyle) {
  barBgColor = '#3d4157';
  shadeColor = 'dark';
} else {
  barBgColor = '#efeef0';
  shadeColor = '';
}
cardColor = config.colors.cardColor;
labelColor = config.colors.textMuted;
legendColor = config.colors.bodyColor;
borderColor = config.colors.borderColor;
headingColor = config.colors.headingColor;

// annual Transaction Report
function getAnnualTransaction() {
  const year = $('#tahunTR').val();
  const branch = $('#cabangTR').val();
  $.ajax({
    url: url_api + '/dashboard/annual-transaction',
    type: 'GET',
    headers: {
        "X-Client-Domain": myDomain,
        "Content-Type": "application/json",
        "Authorization": `Bearer ${window.token}`
    },
    data: { year: year, branch: branch },
    dataType: 'json',
    success: function(res) {
      const { arrayTransaksi, arrayNilai } = prepareChartData(res);

      // bulan sekarang (0-11)
      const currentMonth = new Date().getMonth();

      const chartEl = document.querySelector('#earningReportsTabsProfit');
      if (chartEl) {
        if (window.earningReportsChart) {
          window.earningReportsChart.destroy();
        }

        const config = AnnualBarChart(arrayTransaksi, arrayNilai, currentMonth);
        window.earningReportsChart = new ApexCharts(chartEl, config);
        window.earningReportsChart.render();
      }
    },
    error: function(xhr) {
      console.error('Gagal ambil data annual transaction:', xhr);
      notif && notif.fire 
        ? notif.fire({ icon: 'error', text: 'Gagal memuat data transaksi tahunan' })
        : alert('Gagal memuat data transaksi tahunan');
    }
  });
}

function prepareChartData(apiResponse) {
  const months = ['Jan','Feb','Mar','Apr','May','Jun',
                  'Jul','Aug','Sep','Oct','Nov','Dec'];

  const arrayTransaksi = [];
  const arrayNilai = [];

  months.forEach(m => {
    arrayTransaksi.push(apiResponse.data[m].total_transaksi || 0);
    arrayNilai.push(apiResponse.data[m].total_nilai || 0);
  });

  return { arrayTransaksi, arrayNilai };
}

// Warna utama tema sebagai hex "#rrggbb" (config.colors.primary hanya berisi "var(--bs-primary)").
function primaryHex() {
  return getComputedStyle(document.documentElement).getPropertyValue('--bs-primary').trim() || '#7367f0';
}

// Warna utama tema dipucatkan (dicampur putih), hasilnya hex "#rrggbb" agar diterima ApexCharts.
// strength 0 = putih, 1 = warna utama penuh.
function themeTint(strength) {
  const hex = primaryHex().replace('#', '');
  const full = hex.length === 3 ? hex.split('').map(c => c + c).join('') : hex;
  const channels = [0, 2, 4].map(i => parseInt(full.slice(i, i + 2), 16));
  return '#' + channels
    .map(c => Math.round(255 - (255 - c) * strength).toString(16).padStart(2, '0'))
    .join('');
}

function AnnualBarChart(arrayTransaksi, arrayNilai, highlightData) {
  // Batang bulan lain berwarna utama pucat, bulan berjalan berwarna utama penuh.
  const basicColor = themeTint(0.3),
        highlightColor = primaryHex();
  var colorArr = [];

  for (let i = 0; i < arrayTransaksi.length; i++) {
    if (i === highlightData) {
      colorArr.push(highlightColor);
    } else {
      colorArr.push(basicColor);
    }
  }

  const earningReportBarChartOpt = {
    chart: {
      height: '100%', // mengisi sisa tinggi kartu (lihat .dash-chart-fill di dashboard.css)
      parentHeightOffset: 0,
      type: 'bar',
      toolbar: { show: false }
    },
    plotOptions: {
      bar: {
        columnWidth: '32%',
        startingShape: 'rounded',
        borderRadius: 6,
        distributed: true,
        dataLabels: { position: 'top' }
      }
    },
    grid: { show: false },
    colors: colorArr,
    dataLabels: {
      enabled: true,
      formatter: function (val) {
        return formatNumberID(val);
      },
      offsetY: -30,
      style: {
        fontSize: '15px',
        colors: [headingColor],
        fontWeight: '500',
        fontFamily: fontFamily
      }
    },
    series: [
      {
        name: "Total Transaksi",
        data: arrayTransaksi
      }
    ],
    legend: { show: false },
    tooltip: {
      custom: function({ series, seriesIndex, dataPointIndex }) {
        const transaksi = arrayTransaksi[dataPointIndex];
        const nilai = arrayNilai[dataPointIndex];
        return `
          <div class="px-2 py-1">
            <strong>${transaksi} transaksi</strong><br/>
            Rp. ${formatNumberID(nilai)}
          </div>
        `;
      }
    },
    xaxis: {
      categories: ['Jan','Feb','Mar','Apr','May','Jun','Jul',
                   'Aug','Sep','Oct','Nov','Dec'],
      axisBorder: { show: true, color: borderColor },
      axisTicks: { show: false },
      labels: {
        style: {
          colors: labelColor,
          fontSize: '13px',
          fontFamily: fontFamily
        }
      }
    },
    yaxis: {
      labels: {
        offsetX: -15,
        formatter: function (val) {
          return formatNumberID(val);
        },
        style: {
          fontSize: '13px',
          colors: labelColor,
          fontFamily: fontFamily
        }
      }
    }
  };
  return earningReportBarChartOpt;
}

// Branchs Transaction Report
let totalRevenueChartEl;
let totalRevenueChart;

function renderBranchTransaction() {
  totalRevenueChartEl = document.querySelector('#totalRevenueChart');
  if (!totalRevenueChartEl) return;

  const totalRevenueChartOptions = {
    series: [
      { name: 'Buy', data: [] },
      { name: 'Sell', data: [] }
    ],
    chart: {
      height: 413,
      parentHeightOffset: 0,
      stacked: true,
      type: 'bar',
      toolbar: { show: true }
    },
    tooltip: {
      enabled: true,
      y: {
        formatter: function (val, opts) {
          const seriesIndex = opts.seriesIndex; // 0=Buy, 1=Sell
          const dataPointIndex = opts.dataPointIndex; // index cabang
          const labels = opts.w.globals.labels;
          const cabang = labels[dataPointIndex];
          const tipe = seriesIndex === 0 ? "Buy" : "Sell";

          const rupiah = branchTransactionData[cabang]?.[tipe]?.rupiah ?? 0;

          return `${formatNumberID(Math.abs(val))} Transaksi (${formatNumberID(rupiah)} Rupiah)`;
        }
      }
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '40%',
        borderRadius: 12,
        startingShape: 'rounded',
        endingShape: 'rounded',
        borderRadiusApplication: 'around',
        borderRadiusWhenStacked: 'last'
      }
    },
    colors: [config.colors.primary, config.colors.secondary],
    dataLabels: { enabled: false },
    stroke: {
      curve: 'smooth',
      width: 6,
      lineCap: 'round',
      colors: [cardColor]
    },
    legend: {
      show: true,
      horizontalAlign: 'right',
      position: 'top',
      fontSize: '13px',
      fontFamily: fontFamily,
      markers: {
        size: 6,
        offsetY: 0,
        shape: 'circle',
        strokeWidth: 0
      },
      labels: { colors: headingColor },
      itemMargin: { horizontal: 10, vertical: 2 }
    },
    grid: {
      show: false,
      padding: { bottom: -8, right: 0, top: 20 }
    },
    xaxis: {
      categories: [],
      labels: {
        style: {
          fontSize: '13px',
          colors: labelColor,
          fontFamily: fontFamily
        }
      },
      axisTicks: { show: false },
      axisBorder: { show: false }
    },
    yaxis: {
      forceNiceScale: true,
      labels: {
        offsetX: -16,
        formatter: val => formatNumberID(Math.round(val)), 
        style: {
          fontSize: '13px',
          colors: labelColor,
          fontFamily: fontFamily
        }
      },
      tickAmount: 10
    },
    responsive: [
      {
        breakpoint: 1700,
        options: { plotOptions: { bar: { columnWidth: '43%' } } }
      },
      {
        breakpoint: 1441,
        options: { plotOptions: { bar: { columnWidth: '50%' } } }
      },
      {
        breakpoint: 1300,
        options: { plotOptions: { bar: { columnWidth: '40%' } } }
      },
      {
        breakpoint: 991,
        options: { plotOptions: { bar: { columnWidth: '38%' } } }
      },
      {
        breakpoint: 850,
        options: { plotOptions: { bar: { columnWidth: '50%' } } }
      },
      {
        breakpoint: 449,
        options: {
          plotOptions: { bar: { columnWidth: '73%' } },
          xaxis: { labels: { offsetY: -5 } },
          legend: {
            show: true,
            horizontalAlign: 'right',
            position: 'top',
            itemMargin: { horizontal: 10, vertical: 0 }
          }
        }
      },
      {
        breakpoint: 394,
        options: {
          plotOptions: { bar: { columnWidth: '88%' } },
          legend: {
            show: true,
            horizontalAlign: 'center',
            position: 'bottom',
            markers: { offsetX: -3, offsetY: 0 },
            itemMargin: { horizontal: 10, vertical: 5 }
          }
        }
      }
    ],
    states: {
      hover: { filter: { type: 'none' } },
      active: { filter: { type: 'none' } }
    }
  };

  totalRevenueChart = new ApexCharts(totalRevenueChartEl, totalRevenueChartOptions);
  totalRevenueChart.render().then(() => {
    updateBranchTransaction();
  });
}

// Palet warna mewah untuk grafik cabang (burgundy, emerald, plum, navy, dll).
const LUXURY_COLORS = [
  '#800020',  // burgundy
  '#0B6E4F',  // emerald
  '#5E2750',  // plum
  '#14213D',  // navy
  '#9B111E',  // ruby
  '#1F3A93',  // royal blue
  '#0F4C5C',  // deep teal
  '#6A3D9A',  // amethyst
  '#9A6B1E',  // antique gold
  '#2E4D3A',  // forest
  '#4A1C1C',  // mahogany
  '#0F52BA'   // sapphire
];

// Tiap cabang mendapat satu warna acak dari palet (tanpa kembar selama jumlah cabang <= palet),
// diacak ulang setiap grafik dimuat.
function pickBranchColors(count) {
  const pool = [...LUXURY_COLORS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return Array.from({ length: count }, (_, i) => pool[i % pool.length]);
}

// Campur hex "#rrggbb" dengan putih (0 = asli, 1 = putih); dipakai untuk batang Sell yang lebih terang.
function lightenHex(hex, amount) {
  const channels = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  return '#' + channels
    .map(c => Math.round(c + (255 - c) * amount).toString(16).padStart(2, '0'))
    .join('');
}

function updateBranchTransaction() {
  $.ajax({
    url: url_api + '/dashboard/branch-transaction',
    method: 'GET',
    headers: {
      "X-Client-Domain": myDomain,
      "Content-Type": "application/json",
      "Authorization": `Bearer ${window.token}`
    },
    data: {
      start_date: $('#startDate').val() || '',
      end_date:   $('#endDate').val()   || ''
    },
    success: function (response) {
      branchTransactionData = response || {}; 

      const labels = Object.keys(branchTransactionData);
      const buyData  = labels.map(b => Number(branchTransactionData[b]?.Buy.count  ?? 0));
      const sellData = labels.map(b => Number(branchTransactionData[b]?.Sell.count ?? 0) * -1);

      // Satu warna mewah acak per cabang: Buy memakai warna penuh, Sell versi lebih terang.
      const branchColors = pickBranchColors(labels.length);
      const buyColor  = ({ dataPointIndex }) => branchColors[dataPointIndex];
      const sellColor = ({ dataPointIndex }) => lightenHex(branchColors[dataPointIndex], 0.45);

      totalRevenueChart.updateOptions({
        xaxis: { categories: labels },
        yaxis: {
          min: Math.min(...sellData, 0),
          max: Math.max(...buyData, 0),
          tickAmount: 10,
          labels: {
            formatter: val => formatNumberID(Math.round(val)),
            style: {
              fontSize: '13px',
              colors: labelColor,
              fontFamily: fontFamily
            }
          }
        },
        colors: [buyColor, sellColor],
        // Legenda Buy/Sell memakai warna netral (warna batang ditentukan cabangnya).
        legend: { markers: { fillColors: ['#4b465c', '#b9b6c4'] } },
        chart: { animations: { enabled: true } }
      });

      totalRevenueChart.updateSeries([
        { name: 'Buy',  data: buyData },
        { name: 'Sell', data: sellData }
      ]);
    },
    error: function (xhr) {
      console.error('Gagal ambil data chart', xhr?.responseText || xhr);
    }
  });
}

function getStatistic() {
  const start_date = $('#startDate').val();
  const end_date = $('#endDate').val();
  $.ajax({
    url: url_api + '/dashboard/statistic',  
    method: 'GET',
    data: { start_date, end_date },
    headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${window.token}`,
        "X-Client-Domain": myDomain
    },
    success: function (response) {
      $('#statOrder').text(formatNumberID(response.orders));
      $('#statCustomer').text(formatNumberID(response.customers));
      $('#statTransaction').text('Rp. ' + formatNumberID(response.transactions_value.jual));
      $('#statForex').text('Rp. ' + formatNumberID(response.transactions_value.beli));
    },
    error: function (xhr) {
      notif.fire({
        icon: 'error',
        text: xhr.responseJSON.message
      });
    }
  });
}

function getForexTrend() {
  const start_date = $('#startDate').val();
  const end_date = $('#endDate').val();
  const cabang = $('#cabang').val();
  $.ajax({
    url: url_api + "/dashboard/forex-trend",
    method: "GET",
    headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${window.token}`,
        "X-Client-Domain": myDomain
    },
    data: { start_date, end_date, cabang },
    success: function (res) {
      const $box = $("#boxTrend");
      $box.empty();

      // Bar menunjukkan nilai tiap valas dibanding yang tertinggi.
      const maxNilai = Math.max(1, ...res.data.map(item => Math.abs(Number(item.total_nilai) || 0)));

      res.data.forEach((item, index) => {
        let totalTransaksi = formatNumberID(item.total_transaksi);
        let totalNilai = formatNumberID(item.total_nilai);
        const share = Math.max(3, Math.round(Math.abs(Number(item.total_nilai) || 0) / maxNilai * 100));
        const li = `
          <li class="dash-trend-item">
            <span class="dash-trend-rank">${index + 1}</span>
            <img src="/assets/img/flags/${item.flag}" class="dash-trend-flag" alt="">
            <div class="dash-trend-body">
              <div class="dash-trend-top">
                <h6 class="dash-trend-name">${item.kode} - ${item.nama}</h6>
                <span class="dash-trend-value">Rp. ${totalNilai}</span>
              </div>
              <div class="dash-trend-bar"><span style="width: ${share}%"></span></div>
              <small class="text-body">${totalTransaksi} Transactions</small>
            </div>
          </li>
        `;

        $box.append(li);
      });
    },
    error: function (xhr, status, err) {
      console.error("Error loading forex trend:", err);
    }
  });
}

function formatNumberID(num) {
  if (num === null || num === undefined) return '0';
  const absNum = Math.abs(num);

  if (absNum >= 1_000_000_000_000) {
    // Trillion
    return (num / 1_000_000_000_000).toLocaleString('id-ID', {
      maximumFractionDigits: 1
    }) + 'T';
  } else if (absNum >= 1_000_000_000) {
    // Billion
    return (num / 1_000_000_000).toLocaleString('id-ID', {
      maximumFractionDigits: 1
    }) + 'B';
  } else if (absNum >= 1_000_000) {
    // Million
    return (num / 1_000_000).toLocaleString('id-ID', {
      maximumFractionDigits: 1
    }) + 'M';
  } else if (absNum >= 1_000) {
    // Thousand
    return (num / 1_000).toLocaleString('id-ID', {
      maximumFractionDigits: 1
    }) + 'K';
  } else {
    return num.toLocaleString('id-ID');
  }
}

