<link rel="stylesheet" href="/assets/css/ledger.css?v=<?= filemtime(__DIR__ . '/../../../assets/css/ledger.css') ?>" />
<link href="https://fonts.googleapis.com/css2?family=DM+Serif+Text:ital@0;1&display=swap" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Spectral:ital,wght@0,400;0,500;0,600;1,400&display=swap" rel="stylesheet">

<div class="row mb-2">
  <div class="col-md">
    <nav aria-label="breadcrumb">
      <ol class="breadcrumb breadcrumb-custom-icon">
        <li class="breadcrumb-item">
          <a href="/reports">Reports</a>
          <i class="breadcrumb-icon icon-base ti tabler-chevron-right align-middle icon-xs"></i>
        </li>
        <li class="breadcrumb-item">
          <a href="/accounting-reports">Accounting Reports</a>
          <i class="breadcrumb-icon icon-base ti tabler-chevron-right align-middle icon-xs"></i>
        </li>
        <li class="breadcrumb-item active">Daily Cash Flow</li>
      </ol>
    </nav>
  </div>
  <div class="col-md d-flex justify-content-end gap-2">
    <button type="button" class="btn btn-label-primary waves-effect" data-bs-toggle="modal" data-bs-target="#modalFilter"><i class="icon-base ti tabler-filter icon-lg me-2"></i> Filter</button>
  </div>
</div>

<div class="card pb-4" id="cardData">
  <div class="card-header lg-hero">
    <div class="lg-hero-main">
      <span class="lg-hero-icon"><i class="icon-base ti tabler-cash"></i></span>
      <div>
        <p class="lg-hero-company" id="namaPT"></p>
        <h2 class="lg-hero-title text-primary mb-0">Daily Cash Flow</h2>
        <p class="lg-hero-sub mb-0">Laporan Arus Kas Harian</p>
      </div>
    </div>
    <div class="lg-hero-meta">
      <span class="lg-chip d-none"><i class="icon-base ti tabler-calendar-event"></i><span id="chipRange"></span></span>
      <span class="lg-chip d-none"><i class="icon-base ti tabler-building-store"></i><span id="chipCabang"></span></span>
      <span class="lg-chip d-none"><i class="icon-base ti tabler-wallet"></i><span id="chipAkun"></span></span>
    </div>
  </div>
  <div class="card-body" id="card-body">
    <div class="lg-loading">Choose a date range, branch and cash/bank account.</div>
  </div>
</div>

<div class="btn-group mt-6 export-actions" role="group" aria-label="Export">
  <button type="button" id="export-pdf" class="btn btn-outline-primary waves-effect"><i class="icon-base ti tabler-file-type-pdf"></i>PDF</button>
  <button type="button" id="export-excel" class="btn btn-outline-primary waves-effect"><i class="icon-base ti tabler-file-spreadsheet"></i>Excel</button>
  <button type="button" id="export-csv" class="btn btn-outline-primary waves-effect"><i class="icon-base ti tabler-file-type-csv"></i>CSV</button>
  <button type="button" class="btn btn-outline-primary waves-effect" id="print"><i class="icon-base ti tabler-printer"></i>Print</button>
</div>

<!-- filter -->
<div class="modal fade animate__animated animate__fadeInUp" id="modalFilter" data-bs-backdrop="static" tabindex="-1">
  <div class="modal-dialog">
    <form class="modal-content" id="formFilter" novalidate>
      <div class="modal-header">
        <h5 class="modal-title">Daily Cash Flow</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>
      <div class="modal-body pb-2">
        <div class="mb-3">
          <label for="rangeFilter" class="form-label">Simple Range</label>
          <select id="rangeFilter" class="form-select">
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="week">This Week</option>
            <option value="lastWeek">Last Week</option>
            <option value="month" selected>This Month (Default)</option>
            <option value="lastMonth">Last Month</option>
          </select>
        </div>
        <div class="mb-3">
          <div class="row">
            <div class="col-md">
              <label for="startDate" class="form-label">Date From <span class="text-danger">*</span></label>
              <input type="date" class="form-control" id="startDate" required>
            </div>
            <div class="col-md">
              <label for="endDate" class="form-label">Until <span class="text-danger">*</span></label>
              <input type="date" class="form-control" id="endDate" required>
            </div>
          </div>
          <div class="form-text">Maximum 31 days.</div>
        </div>
        <div class="mb-3">
          <label for="cabangFilter" class="form-label">Branch <span class="text-danger">*</span></label>
          <select id="cabangFilter" class="form-select" required></select>
        </div>
        <div class="mb-3">
          <label for="akunFilter" class="form-label">Cash / Bank <span class="text-danger">*</span></label>
          <select id="akunFilter" class="form-select" required></select>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-label-secondary" data-bs-dismiss="modal">Cancel</button>
        <button type="submit" class="btn btn-primary">Submit</button>
      </div>
    </form>
  </div>
</div>

<script src="js/reports/accounting-reports/cash-flow.js?v=<?= filemtime(__DIR__ . '/../../../js/reports/accounting-reports/cash-flow.js') ?>" type="text/javascript"></script>
