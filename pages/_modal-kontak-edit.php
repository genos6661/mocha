<?php
/* Modal "Edit Contact" bersama (Contacts dan New Transaction). Variabel opsional: $kontakEditReturn = modal yang dibuka kembali
   setelah Close / Save. Logika: js/pages/contact-edit.js, ID tambahan: js/pages/contact-ids.js */
?>
<!-- modal edit -->
<div class="modal fade animate__animated animate__fadeInUp" id="modalEdit" data-return="<?= $kontakEditReturn ?? '' ?>" data-bs-backdrop="static" tabindex="-1">
  <div class="modal-dialog modal-lg modal-simple">
    <div class="modal-content">
      <div class="modal-body">
        <button
          type="button"
          class="btn-close"
          data-bs-dismiss="modal"
          aria-label="Close"></button>
        <p class="h4 text-center mb-4">Edit Contact Data <span id="kodeEdit"></span></p>
        <form id="formEditKontak">
        <input type="hidden" id="idEdit">
        <input type="hidden" id="kodeEditVal">
        <div class="row">
          <div class="col-md mb-3">
            <label for="namaEdit" class="form-label">Name</label>
            <input
              type="text"
              id="namaEdit"
              class="form-control"
              placeholder="Input Fullname" />
          </div>
          <div class="col-md mb-3">
            <label for="tipeEdit" class="form-label">Type</label>
            <select id="tipeEdit" class="form-select">
              <option value="101" selected>Personal</option>
              <option value="201">Money Changer (Company)</option>
              <option value="202">Bank (Company)</option>
              <option value="203">Payment Service Provider (PJP)</option>
              <option value="204">Company (Others)</option>
            </select>
          </div>
        </div>
        <div class="row">
          <div class="col-md mb-3">
            <label for="id_typeEdit" class="form-label">ID Type</label>
            <select  id="id_typeEdit" class="form-select">
              <option value="PSP" selected>Passport</option>
              <option value="KTP">KTP</option>
              <option value="SIM">SIM (Driving License)</option>
              <option value="OTH">Other</option>
              <option value="SIU">Surat Izin Usaha</option>
              <option value="SAP">Akta Pendirian</option>
              <option value="ADR">Anggaran Dasar</option>
            </select>
          </div>
          <div class="col-md mb-3">
            <label for="idNumberEdit" class="form-label">ID Number</label>
            <input type="text" id="idNumberEdit" class="form-control" placeholder="ID Number" required />
          </div>
        </div>
        <div class="mb-3" id="boxIdLain">
          <label class="form-label">Other IDs <small class="text-body-secondary">(additional identity documents, saved right away)</small></label>
          <ul class="list-group mb-2" id="listIdLain"></ul>
          <div class="row g-2">
            <div class="col-md-4">
              <select id="idLainTipe" class="form-select">
                <option value="KTP" selected>KTP</option>
                <option value="SIM">SIM (Driving License)</option>
                <option value="PSP">Passport</option>
                <option value="OTH">Other</option>
                <option value="SIU">Surat Izin Usaha</option>
                <option value="SAP">Akta Pendirian</option>
                <option value="ADR">Anggaran Dasar</option>
              </select>
            </div>
            <div class="col-md-5">
              <input type="text" id="idLainNomor" class="form-control" placeholder="ID Number" />
            </div>
            <div class="col-md-3 d-grid">
              <button type="button" id="idLainTambah" class="btn btn-outline-primary"><i class="icon-base ti tabler-plus icon-sm me-1"></i>Add ID</button>
            </div>
          </div>
        </div>
        <div class="row">
          <div class="col-md mb-3">
            <label for="tempat_lahirEdit" class="form-label">Place of Birth</label>
            <input type="text" id="tempat_lahirEdit" class="form-control" placeholder="Input Place of birth" />
          </div>
          <div class="col-md mb-3">
            <label for="tanggal_lahirEdit" class="form-label">Date of Birth</label>
            <input type="date" id="tanggal_lahirEdit" class="form-control" placeholder="Input Place of Birth" />
          </div>
        </div>
        <div class="row">
          <div class="col-md mb-3">
            <label for="emailEdit" class="form-label">Email</label>
            <input type="text" id="emailEdit" class="form-control" placeholder="Input Email (Optional)" />
          </div>
          <div class="col-md mb-3">
            <label for="teleponEdit" class="form-label">Phone Number</label>
            <input type="text" id="teleponEdit" class="form-control" placeholder="Input Phone Number (Optional)" />
          </div>
        </div>
        <div class="row">
          <div class="col-md mb-3">
            <label for="negaraEdit" class="form-label">Country</label>
            <select id="negaraEdit" class="form-select"></select>
          </div>
          <div class="col-md mb-3">
            <label for="alamatEdit" class="form-label">Address</label>
            <input type="text" id="alamatEdit" class="form-control" placeholder="Input Address" />
          </div>
        </div>
        <div class="row">
          <div class="col-md mb-3">
            <label for="pekerjaanEdit" class="form-label">Occupation</label>
            <select id="pekerjaanEdit" class="form-select"></select>
          </div>
          <div class="col-md mb-3">
            <label for="pasporEdit" class="form-label">Passport Photo</label>
            <input
              type="file" id="pasporEdit" class="form-control" placeholder="Upload Passport Photo (Optional)" />
          </div>
        </div>
        <div class="row">
          <div class="col-md mb-3">
            <label for="rekeningEdit" class="form-label">Bank Account</label>
            <input type="text" id="rekeningEdit" class="form-control" placeholder="Input Bank Account (Optional)" />
          </div>
          <div class="col-md mb-3">
            <label for="jkEdit" class="form-label">Gender</label>
            <div class="d-flex justify-content-end">
              <div class="form-check form-check-inline">
                <label class="switch">
                  <input type="radio" name="jkEdit" id="maleEdit" class="switch-input" checked>
                  <span class="switch-toggle-slider">
                    <span class="switch-on"></span>
                    <span class="switch-off"></span>
                  </span>
                  <span class="switch-label">Male</span>
                </label>
              </div>
              <div class="form-check form-check-inline">
                <label class="switch">
                  <input type="radio" name="jkEdit" id="femaleEdit" class="switch-input">
                  <span class="switch-toggle-slider">
                    <span class="switch-on"></span>
                    <span class="switch-off"></span>
                  </span>
                  <span class="switch-label">Female</span>
                </label>
              </div>
            </div>
          </div>
        </div>
        <div class="row row-cols-2 row-cols-sm-4">
          <div class="col mb-0">
            <div class="form-check form-switch mb-2">
              <input class="form-check-input" type="checkbox" id="pelangganEdit" value="1" />
              <label class="form-check-label" for="pelangganEdit">Pelanggan</label>
            </div>
          </div>
          <div class="col mb-0">
            <div class="form-check form-switch mb-2">
              <input class="form-check-input" type="checkbox" id="vendorEdit" value="1" />
              <label class="form-check-label" for="vendorEdit">Vendor</label>
            </div>
          </div>
          <div class="col mb-0">
            <div class="form-check form-switch mb-2">
              <input class="form-check-input" type="checkbox" id="karyawanEdit" value="1" />
              <label class="form-check-label" for="karyawanEdit">Karyawan</label>
            </div>
          </div>
          <div class="col mb-0">
            <div class="form-check form-switch mb-2">
              <input class="form-check-input" type="checkbox" id="memberEdit" value="1" />
              <label class="form-check-label" for="memberEdit">Guide</label>
            </div>
          </div>
        </div>
        <div id="pasporEditView" class="w-100 rounded d-flex justify-content-center align-items-center overflow-hidden mt-2" style="height:40vh;" title="click to delete image">
        </div>
      </div>
      <div class="row justify-content-center">
        <div class="col-md-4 d-grid mb-3 mb-md-0">
          <button type="button" class="btn btn-label-secondary" data-bs-dismiss="modal">
            Close
          </button>
        </div>
        <div class="col-md-4 d-grid mb-3 mb-md-0">
          <button type="button" id="sbmEdit" class="btn btn-primary">Save</button>
        </div>
        </form>
      </div>
    </div>
  </div>
</div>
