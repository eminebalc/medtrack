/* ================================================================
   patient-detail.js  —  MedTrack Hasta Detay Modülü
   Modal dinamik olarak oluşturulur ve body'e eklenir.
   CSS transform çakışması yok.
   ================================================================ */

(function() {
  'use strict';

  var currentPatientId = null;

  // ─── MODAL HTML'İNİ OLUŞTUR ─────────────────────────────────────
  function createModalHTML() {
    var div = document.createElement('div');
    div.id = 'patient-detail-modal';
    div.style.cssText = [
      'display:none',
      'position:fixed',
      'top:0', 'left:0', 'right:0', 'bottom:0',
      'width:100vw', 'height:100vh',
      'background:rgba(0,0,0,0.65)',
      'z-index:999999',
      'align-items:center',
      'justify-content:center',
      'overflow-y:auto',
      'padding:16px',
      'box-sizing:border-box'
    ].join(';');

    div.innerHTML = `
      <div id="pd-inner" style="
        background:#fff;
        border-radius:16px;
        width:100%;
        max-width:960px;
        max-height:90vh;
        overflow:hidden;
        display:flex;
        flex-direction:column;
        box-shadow:0 25px 60px rgba(0,0,0,0.3);
        margin:auto;
        font-family:'Inter',sans-serif;
      ">
        <!-- HEADER -->
        <div style="padding:20px 24px;background:linear-gradient(135deg,#1a56db 0%,#1e429f 100%);color:#fff;display:flex;justify-content:space-between;align-items:center;flex-shrink:0;">
          <div style="display:flex;align-items:center;gap:14px;">
            <div id="pd-avatar" style="width:52px;height:52px;border-radius:12px;background:rgba(255,255,255,0.2);display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:800;letter-spacing:-1px;flex-shrink:0;">??</div>
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span id="pd-name" style="font-size:18px;font-weight:700;">Yükleniyor...</span>
                <span id="pd-status" style="font-size:11px;font-weight:700;background:rgba(255,255,255,0.2);padding:2px 8px;border-radius:20px;text-transform:uppercase;">GÜNCEL</span>
              </div>
              <div style="font-size:12px;opacity:0.8;margin-top:2px;">
                TC: <span id="pd-tc" style="font-family:monospace;font-weight:600;">---</span>
                &nbsp;|&nbsp; Dept: <span id="pd-dept">---</span>
              </div>
            </div>
          </div>
          <button onclick="window.closePatientDetailModal()" style="background:rgba(255,255,255,0.15);border:none;color:#fff;border-radius:8px;padding:8px;cursor:pointer;display:flex;align-items:center;font-size:20px;line-height:1;">✕</button>
        </div>

        <!-- TABS -->
        <div style="display:flex;border-bottom:2px solid #e5e7eb;background:#f9fafb;flex-shrink:0;overflow-x:auto;">
          <button onclick="window.switchDetailTab(1)" id="pd-tab-1" style="padding:14px 24px;border:none;background:none;cursor:pointer;font-size:13px;font-weight:600;color:#1a56db;border-bottom:3px solid #1a56db;white-space:nowrap;">📋 Genel Bilgiler</button>
          <button onclick="window.switchDetailTab(2)" id="pd-tab-2" style="padding:14px 24px;border:none;background:none;cursor:pointer;font-size:13px;font-weight:600;color:#6b7280;border-bottom:3px solid transparent;white-space:nowrap;">🏥 Tıbbi Geçmiş</button>
          <button onclick="window.switchDetailTab(3)" id="pd-tab-3" style="padding:14px 24px;border:none;background:none;cursor:pointer;font-size:13px;font-weight:600;color:#6b7280;border-bottom:3px solid transparent;white-space:nowrap;">📁 Dokümanlar</button>
        </div>

        <!-- TAB CONTENTS -->
        <div style="overflow-y:auto;flex:1;">

          <!-- TAB 1: GENEL BİLGİLER -->
          <div id="pd-content-1" style="padding:24px;display:block;">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
              <div>
                <label style="font-size:12px;font-weight:600;color:#6b7280;display:block;margin-bottom:4px;">Ad</label>
                <input id="pd-FirstName" type="text" style="width:100%;padding:10px 12px;border:1.5px solid #d1d5db;border-radius:8px;font-size:14px;box-sizing:border-box;">
              </div>
              <div>
                <label style="font-size:12px;font-weight:600;color:#6b7280;display:block;margin-bottom:4px;">Soyad</label>
                <input id="pd-LastName" type="text" style="width:100%;padding:10px 12px;border:1.5px solid #d1d5db;border-radius:8px;font-size:14px;box-sizing:border-box;">
              </div>
              <div>
                <label style="font-size:12px;font-weight:600;color:#6b7280;display:block;margin-bottom:4px;">T.C. Kimlik No</label>
                <input id="pd-IdentityNumber" type="text" style="width:100%;padding:10px 12px;border:1.5px solid #d1d5db;border-radius:8px;font-size:14px;box-sizing:border-box;font-family:monospace;">
              </div>
              <div>
                <label style="font-size:12px;font-weight:600;color:#6b7280;display:block;margin-bottom:4px;">Cinsiyet</label>
                <select id="pd-Gender" style="width:100%;padding:10px 12px;border:1.5px solid #d1d5db;border-radius:8px;font-size:14px;box-sizing:border-box;">
                  <option value="">Seçin</option>
                  <option value="E">Erkek</option>
                  <option value="K">Kadın</option>
                </select>
              </div>
              <div>
                <label style="font-size:12px;font-weight:600;color:#6b7280;display:block;margin-bottom:4px;">Doğum Tarihi</label>
                <input id="pd-BirthDate" type="date" style="width:100%;padding:10px 12px;border:1.5px solid #d1d5db;border-radius:8px;font-size:14px;box-sizing:border-box;">
              </div>
              <div>
                <label style="font-size:12px;font-weight:600;color:#6b7280;display:block;margin-bottom:4px;">Kan Grubu</label>
                <select id="pd-BloodType" style="width:100%;padding:10px 12px;border:1.5px solid #d1d5db;border-radius:8px;font-size:14px;box-sizing:border-box;">
                  <option value="">Seçin</option>
                  <option value="A+">A+</option><option value="A-">A-</option>
                  <option value="B+">B+</option><option value="B-">B-</option>
                  <option value="AB+">AB+</option><option value="AB-">AB-</option>
                  <option value="0+">0+</option><option value="0-">0-</option>
                </select>
              </div>
              <div>
                <label style="font-size:12px;font-weight:600;color:#6b7280;display:block;margin-bottom:4px;">Departman</label>
                <input id="pd-Department" type="text" style="width:100%;padding:10px 12px;border:1.5px solid #d1d5db;border-radius:8px;font-size:14px;box-sizing:border-box;">
              </div>
              <div>
                <label style="font-size:12px;font-weight:600;color:#6b7280;display:block;margin-bottom:4px;">Unvan / Görev</label>
                <input id="pd-JobTitle" type="text" style="width:100%;padding:10px 12px;border:1.5px solid #d1d5db;border-radius:8px;font-size:14px;box-sizing:border-box;">
              </div>
              <div>
                <label style="font-size:12px;font-weight:600;color:#6b7280;display:block;margin-bottom:4px;">Telefon</label>
                <input id="pd-Phone" type="text" style="width:100%;padding:10px 12px;border:1.5px solid #d1d5db;border-radius:8px;font-size:14px;box-sizing:border-box;">
              </div>
              <div>
                <label style="font-size:12px;font-weight:600;color:#6b7280;display:block;margin-bottom:4px;">E-posta</label>
                <input id="pd-Email" type="email" style="width:100%;padding:10px 12px;border:1.5px solid #d1d5db;border-radius:8px;font-size:14px;box-sizing:border-box;">
              </div>
              <div style="grid-column:span 2;">
                <label style="font-size:12px;font-weight:600;color:#6b7280;display:block;margin-bottom:4px;">Adres</label>
                <textarea id="pd-Address" rows="2" style="width:100%;padding:10px 12px;border:1.5px solid #d1d5db;border-radius:8px;font-size:14px;box-sizing:border-box;resize:none;"></textarea>
              </div>
            </div>
            <div style="margin-top:20px;display:flex;justify-content:flex-end;">
              <button onclick="window.savePatientGeneralInfo()" style="padding:10px 24px;background:#1a56db;color:#fff;border:none;border-radius:8px;font-size:14px;font-weight:600;cursor:pointer;">
                💾 Kaydet
              </button>
            </div>
          </div>

          <!-- TAB 2: TIBBİ GEÇMİŞ -->
          <div id="pd-content-2" style="padding:24px;display:none;">
            <h3 style="font-size:15px;font-weight:700;color:#1f2937;margin:0 0 16px 0;">Kronik Hastalıklar</h3>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:20px;">
              ${['HasDiabetes:Diyabet','HasHypertension:Hipertansiyon','HasCardiovascular:Kardiyovasküler','HasAsthmaCOPD:Astım / KOAH','HasKidneyDisease:Böbrek Hastalığı','HasEpilepsy:Epilepsi','HasMusculoskeletal:Kas-İskelet','HasPsychiatric:Psikiyatrik','HasDisability:Engellilik','IsPregnant:Hamilelik'].map(f => {
                const [id,label] = f.split(':');
                return '<label style="display:flex;align-items:center;gap:8px;padding:10px 12px;border:1.5px solid #e5e7eb;border-radius:8px;cursor:pointer;font-size:13px;font-weight:500;"><input type="checkbox" id="mh-' + id + '" style="width:16px;height:16px;accent-color:#1a56db;">' + label + '</label>';
              }).join('')}
            </div>

            <h3 style="font-size:15px;font-weight:700;color:#1f2937;margin:0 0 16px 0;">Detay Bilgiler</h3>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
              <div>
                <label style="font-size:12px;font-weight:600;color:#6b7280;display:block;margin-bottom:4px;">Sigara Kullanımı</label>
                <select id="mh-SmokerStatus" style="width:100%;padding:10px 12px;border:1.5px solid #d1d5db;border-radius:8px;font-size:14px;box-sizing:border-box;">
                  <option value="">Belirtilmedi</option>
                  <option value="Hayır">Hayır</option>
                  <option value="Evet">Evet</option>
                  <option value="Eski İçici">Eski İçici</option>
                </select>
              </div>
              <div>
                <label style="font-size:12px;font-weight:600;color:#6b7280;display:block;margin-bottom:4px;">Alkol Kullanımı</label>
                <select id="mh-AlcoholStatus" style="width:100%;padding:10px 12px;border:1.5px solid #d1d5db;border-radius:8px;font-size:14px;box-sizing:border-box;">
                  <option value="">Belirtilmedi</option>
                  <option value="Hayır">Hayır</option>
                  <option value="Evet">Evet</option>
                  <option value="Nadiren">Nadiren</option>
                </select>
              </div>
              <div style="grid-column:span 2;">
                <label style="font-size:12px;font-weight:600;color:#6b7280;display:block;margin-bottom:4px;">Alerjiler</label>
                <textarea id="mh-Allergies" rows="2" placeholder="İlaç, besin alerjileri..." style="width:100%;padding:10px 12px;border:1.5px solid #d1d5db;border-radius:8px;font-size:14px;box-sizing:border-box;resize:none;"></textarea>
              </div>
              <div style="grid-column:span 2;">
                <label style="font-size:12px;font-weight:600;color:#6b7280;display:block;margin-bottom:4px;">Sürekli Kullandığı İlaçlar</label>
                <textarea id="mh-RegularMedications" rows="2" style="width:100%;padding:10px 12px;border:1.5px solid #d1d5db;border-radius:8px;font-size:14px;box-sizing:border-box;resize:none;"></textarea>
              </div>
              <div style="grid-column:span 2;">
                <label style="font-size:12px;font-weight:600;color:#6b7280;display:block;margin-bottom:4px;">Geçirilmiş Ameliyatlar</label>
                <textarea id="mh-PastSurgeries" rows="2" style="width:100%;padding:10px 12px;border:1.5px solid #d1d5db;border-radius:8px;font-size:14px;box-sizing:border-box;resize:none;"></textarea>
              </div>
              <div style="grid-column:span 2;">
                <label style="font-size:12px;font-weight:600;color:#6b7280;display:block;margin-bottom:4px;">Aile Hastalık Geçmişi</label>
                <textarea id="mh-FamilyHistory" rows="2" style="width:100%;padding:10px 12px;border:1.5px solid #d1d5db;border-radius:8px;font-size:14px;box-sizing:border-box;resize:none;"></textarea>
              </div>
              <div style="grid-column:span 2;">
                <label style="font-size:12px;font-weight:600;color:#6b7280;display:block;margin-bottom:4px;">Aşı Geçmişi</label>
                <textarea id="mh-VaccinationHistory" rows="2" style="width:100%;padding:10px 12px;border:1.5px solid #d1d5db;border-radius:8px;font-size:14px;box-sizing:border-box;resize:none;"></textarea>
              </div>
            </div>
            <div style="margin-top:20px;display:flex;justify-content:space-between;align-items:center;">
              <span id="mh-last-updated" style="font-size:12px;color:#9ca3af;"></span>
              <button onclick="window.saveMedicalHistory()" style="padding:10px 24px;background:#1a56db;color:#fff;border:none;border-radius:8px;font-size:14px;font-weight:600;cursor:pointer;">
                💾 Tıbbi Geçmişi Kaydet
              </button>
            </div>
          </div>

          <!-- TAB 3: DOKÜMANLAR -->
          <div id="pd-content-3" style="padding:24px;display:none;">
            <!-- Yükleme Alanı -->
            <div style="background:#f8fafc;border:2px dashed #cbd5e1;border-radius:12px;padding:20px;margin-bottom:20px;">
              <div style="font-size:14px;font-weight:700;color:#374151;margin-bottom:12px;">📤 Yeni Doküman Yükle</div>
              <div style="display:grid;grid-template-columns:1fr 1fr auto;gap:12px;align-items:end;">
                <div>
                  <label style="font-size:12px;font-weight:600;color:#6b7280;display:block;margin-bottom:4px;">Dosya Seç</label>
                  <input type="file" id="doc-file" style="width:100%;padding:8px;border:1.5px solid #d1d5db;border-radius:8px;font-size:13px;box-sizing:border-box;background:#fff;">
                </div>
                <div>
                  <label style="font-size:12px;font-weight:600;color:#6b7280;display:block;margin-bottom:4px;">Doküman Tipi</label>
                  <select id="doc-type" style="width:100%;padding:10px 12px;border:1.5px solid #d1d5db;border-radius:8px;font-size:14px;box-sizing:border-box;">
                    <option value="Muayene Raporu">Muayene Raporu</option>
                    <option value="Tahlil Sonucu">Tahlil Sonucu</option>
                    <option value="Röntgen / Görüntüleme">Röntgen / Görüntüleme</option>
                    <option value="İşe Giriş Formu">İşe Giriş Formu</option>
                    <option value="Diğer">Diğer</option>
                  </select>
                </div>
                <button onclick="window.uploadPatientDocument()" id="doc-upload-btn" style="padding:10px 20px;background:#1a56db;color:#fff;border:none;border-radius:8px;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap;">
                  Yükle
                </button>
              </div>
            </div>

            <!-- Doküman Listesi -->
            <div id="doc-list" style="display:flex;flex-direction:column;gap:10px;">
              <div style="text-align:center;padding:32px;color:#9ca3af;">Dokümanlar yükleniyor...</div>
            </div>
          </div>

        </div><!-- /tab contents -->
      </div><!-- /pd-inner -->
    `;

    return div;
  }

  // ─── MODAL BAŞLAT (sayfa yüklenince) ────────────────────────────
  function initModal() {
    if (document.getElementById('patient-detail-modal')) return;
    var modal = createModalHTML();
    document.body.appendChild(modal);
    console.log('[PatientDetail] Modal body ye eklendi.');

    // Overlay tıklaması ile kapat
    modal.addEventListener('click', function(e) {
      if (e.target === modal) closePatientDetailModal();
    });
  }

  // ─── AÇMA ───────────────────────────────────────────────────────
  function openPatientDetailModal(patientId) {
    console.log('[PatientDetail] AÇILIYOR. ID:', patientId);
    if (!patientId) { showToast('Geçersiz hasta kimliği!', 'warning'); return; }

    initModal();

    var modal = document.getElementById('patient-detail-modal');
    modal.style.display = 'flex';

    currentPatientId = patientId;
    switchDetailTab(1);

    loadPatientInfo(patientId);
    loadMedicalHistory(patientId);
    loadDocuments(patientId);
  }

  // ─── KAPAMA ─────────────────────────────────────────────────────
  function closePatientDetailModal() {
    var modal = document.getElementById('patient-detail-modal');
    if (modal) modal.style.display = 'none';
    currentPatientId = null;
  }

  // ─── SEKME ──────────────────────────────────────────────────────
  function switchDetailTab(tabIndex) {
    [1, 2, 3].forEach(function(i) {
      var btn = document.getElementById('pd-tab-' + i);
      var content = document.getElementById('pd-content-' + i);
      if (!btn || !content) return;
      if (i === tabIndex) {
        btn.style.color = '#1a56db';
        btn.style.borderBottom = '3px solid #1a56db';
        btn.style.fontWeight = '700';
        content.style.display = 'block';
      } else {
        btn.style.color = '#6b7280';
        btn.style.borderBottom = '3px solid transparent';
        btn.style.fontWeight = '600';
        content.style.display = 'none';
      }
    });
  }

  // ─── HASTA BİLGİLERİ ────────────────────────────────────────────
  async function loadPatientInfo(patientId) {
    try {
      var res = await fetch('/api/hastalar/' + patientId);
      if (!res.ok) throw new Error('Hasta bilgisi alınamadı (HTTP ' + res.status + ')');
      var d = await res.json();

      var initials = ((d.FirstName || '?')[0] + (d.LastName || '?')[0]).toUpperCase();
      var el = document.getElementById('pd-avatar');
      if (el) el.textContent = initials;
      el = document.getElementById('pd-name');
      if (el) el.textContent = (d.FirstName || '') + ' ' + (d.LastName || '');
      el = document.getElementById('pd-tc');
      if (el) el.textContent = d.IdentityNumber || '-';
      el = document.getElementById('pd-dept');
      if (el) el.textContent = d.Department || '-';

      setVal('pd-FirstName', d.FirstName || '');
      setVal('pd-LastName', d.LastName || '');
      setVal('pd-IdentityNumber', d.IdentityNumber || '');
      setVal('pd-Gender', d.Gender || '');
      setVal('pd-BloodType', d.BloodType || '');
      setVal('pd-BirthDate', d.BirthDate ? d.BirthDate.slice(0, 10) : '');
      setVal('pd-Department', d.Department || '');
      setVal('pd-JobTitle', d.JobTitle || '');
      setVal('pd-Phone', d.Phone || '');
      setVal('pd-Email', d.Email || '');
      setVal('pd-Address', d.Address || '');
    } catch (err) {
      console.error('[PatientDetail] loadPatientInfo hatası:', err);
    }
  }

  // ─── GENEL BİLGİ KAYDET ─────────────────────────────────────────
  async function savePatientGeneralInfo() {
    if (!currentPatientId) return;
    var payload = {
      FirstName: getVal('pd-FirstName'),
      LastName: getVal('pd-LastName'),
      IdentityNumber: getVal('pd-IdentityNumber'),
      Gender: getVal('pd-Gender'),
      BloodType: getVal('pd-BloodType'),
      BirthDate: getVal('pd-BirthDate') || null,
      Department: getVal('pd-Department'),
      JobTitle: getVal('pd-JobTitle'),
      Phone: getVal('pd-Phone'),
      Email: getVal('pd-Email'),
      Address: getVal('pd-Address')
    };
    try {
      var res = await fetch('/api/hastalar/' + currentPatientId, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Güncelleme başarısız');
      showToast('Hasta bilgileri güncellendi!', 'success');
      if (typeof fetchPatients === 'function') fetchPatients();
    } catch (err) { showToast('Hata: ' + err.message, 'error'); }
  }

  // ─── TIBBİ GEÇMİŞ YÜKİ ─────────────────────────────────────────
  async function loadMedicalHistory(patientId) {
    try {
      var res = await fetch('/api/hastalar/' + patientId + '/medical-history');
      if (!res.ok) throw new Error('Tıbbi geçmiş alınamadı');
      var d = await res.json();

      ['HasDiabetes','HasHypertension','HasCardiovascular','HasAsthmaCOPD','HasKidneyDisease',
       'HasEpilepsy','HasMusculoskeletal','HasPsychiatric','HasDisability','IsPregnant'].forEach(function(f) {
        var cb = document.getElementById('mh-' + f);
        if (cb) cb.checked = !!d[f];
      });
      ['SmokerStatus','AlcoholStatus','Allergies','RegularMedications','PastSurgeries',
       'FamilyHistory','VaccinationHistory'].forEach(function(f) {
        var el = document.getElementById('mh-' + f);
        if (el) el.value = d[f] || '';
      });
      var upd = document.getElementById('mh-last-updated');
      if (upd) upd.textContent = d.UpdatedAt ? 'Son Güncelleme: ' + d.UpdatedAt : 'Henüz güncelleme yok';
    } catch (err) { console.error('[PatientDetail] loadMedicalHistory hatası:', err); }
  }

  async function saveMedicalHistory() {
    if (!currentPatientId) return;
    var payload = {};
    ['HasDiabetes','HasHypertension','HasCardiovascular','HasAsthmaCOPD','HasKidneyDisease',
     'HasEpilepsy','HasMusculoskeletal','HasPsychiatric','HasDisability','IsPregnant'].forEach(function(f) {
      payload[f] = !!(document.getElementById('mh-' + f) || {}).checked;
    });
    ['SmokerStatus','AlcoholStatus','Allergies','RegularMedications','PastSurgeries',
     'FamilyHistory','VaccinationHistory'].forEach(function(f) {
      payload[f] = (document.getElementById('mh-' + f) || {}).value || '';
    });
    try {
      var res = await fetch('/api/hastalar/' + currentPatientId + '/medical-history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Kayıt başarısız');
      showToast('Tıbbi geçmiş kaydedildi!', 'warning');
      await loadMedicalHistory(currentPatientId);
    } catch (err) { showToast('Hata: ' + err.message, 'error'); }
  }

  // ─── DOKÜMANLAR ─────────────────────────────────────────────────
  async function loadDocuments(patientId) {
    var list = document.getElementById('doc-list');
    if (!list) return;
    list.innerHTML = '<div style="text-align:center;padding:32px;color:#9ca3af;">Yükleniyor...</div>';
    try {
      var res = await fetch('/api/hastalar/' + patientId + '/documents?t=' + new Date().getTime());
      if (!res.ok) throw new Error('Dokümanlar alınamadı');
      var docs = await res.json();

      if (!docs || docs.length === 0) {
        list.innerHTML = '<div style="text-align:center;padding:32px;color:#9ca3af;font-size:14px;">Kayıtlı doküman bulunmuyor.</div>';
        return;
      }

      list.innerHTML = '';
      docs.forEach(function(doc) {
        var item = document.createElement('div');
        item.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:14px 16px;background:#f9fafb;border:1.5px solid #e5e7eb;border-radius:10px;';
        item.innerHTML =
          '<div style="display:flex;flex-direction:column;gap:4px;">' +
          '<span style="font-size:14px;font-weight:600;color:#1f2937;">📄 ' + (doc.DocumentName || 'Doküman') + '</span>' +
          '<span style="font-size:12px;color:#6b7280;">' + (doc.DocumentType || 'Diğer') + ' &bull; ' + (doc.UploadedAt || '-') + '</span>' +
          '</div>' +
          '<div style="display:flex;gap:8px;">' +
          '<a href="' + doc.FilePath + '" target="_blank" style="padding:6px 14px;background:#eff6ff;color:#1a56db;border-radius:6px;font-size:13px;font-weight:600;text-decoration:none;">Görüntüle</a>' +
          '<button onclick="window.deletePatientDocument(\'' + doc.DocumentId + '\')" style="padding:6px 14px;background:#fef2f2;color:#dc2626;border:none;border-radius:6px;font-size:13px;font-weight:600;cursor:pointer;">Sil</button>' +
          '</div>';
        list.appendChild(item);
      });
    } catch (err) {
      list.innerHTML = '<div style="text-align:center;padding:32px;color:#dc2626;font-size:14px;">Dokümanlar yüklenemedi: ' + err.message + '</div>';
    }
  }

  async function uploadPatientDocument() {
    if (!currentPatientId) return;
    var fileInput = document.getElementById('doc-file');
    var typeSelect = document.getElementById('doc-type');
    var btn = document.getElementById('doc-upload-btn');

    if (!fileInput || !fileInput.files[0]) { showToast('Lütfen bir dosya seçin.', 'error'); return; }

    var formData = new FormData();
    formData.append('file', fileInput.files[0]);
    formData.append('DocumentType', typeSelect ? typeSelect.value : 'Diğer');

    try {
      if (btn) btn.disabled = true;
      var res = await fetch('/api/hastalar/' + currentPatientId + '/documents', { method: 'POST', body: formData });
      if (!res.ok) { var e = await res.json(); throw new Error(e.error || 'Yükleme başarısız'); }
      showToast('Doküman yüklendi!', 'warning');
      if (fileInput) fileInput.value = '';
      await loadDocuments(currentPatientId);
    } catch (err) { showToast('Hata: ' + err.message, 'error'); }
    finally { if (btn) btn.disabled = false; }
  }

  async function deletePatientDocument(docId) {
    if (!confirm('Bu dokümanı silmek istediğinize emin misiniz?')) return;
    try {
      var res = await fetch('/api/documents/' + docId, { method: 'DELETE' });
      if (!res.ok) throw new Error('Silinemedi');
      if (currentPatientId) await loadDocuments(currentPatientId);
    } catch (err) { showToast('Hata: ' + err.message, 'error'); }
  }

  // ─── YARDIMCI ───────────────────────────────────────────────────
  function setVal(id, val) { var el = document.getElementById(id); if (el) el.value = val; }
  function getVal(id) { return (document.getElementById(id) || {}).value || ''; }

  // ─── GLOBAL OLARAK AKTAR ─────────────────────────────────────────
  window.openPatientDetailModal = openPatientDetailModal;
  window.closePatientDetailModal = closePatientDetailModal;
  window.switchDetailTab = switchDetailTab;
  window.savePatientGeneralInfo = savePatientGeneralInfo;
  window.saveMedicalHistory = saveMedicalHistory;
  window.uploadPatientDocument = uploadPatientDocument;
  window.deletePatientDocument = deletePatientDocument;

  // Sayfa yüklenince modalı önceden oluştur
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initModal);
  } else {
    initModal();
  }

})();
