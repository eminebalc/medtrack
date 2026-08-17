/**
 * departments.js
 * Tüm sayfalarda ortak kullanılan departman listesi yükleme yardımcısı.
 * Kullanım: loadDepartmentsIntoSelect('select-element-id', { includeAll: true, allLabel: 'Tüm Departmanlar' })
 */

let _cachedDepartments = null;

async function fetchDepartments() {
    if (_cachedDepartments) return _cachedDepartments;
    try {
        const res = await fetch('/api/departments');
        if (res.ok) {
            _cachedDepartments = await res.json();
        } else {
            _cachedDepartments = [];
        }
    } catch (e) {
        console.error('Departmanlar yüklenemedi:', e);
        _cachedDepartments = [];
    }
    return _cachedDepartments;
}

/**
 * Belirtilen select elementine departman seçenekleri yükler.
 * @param {string} selectId - select elementinin id'si
 * @param {object} options
 * @param {boolean} options.includeAll - "Tüm Departmanlar" seçeneği eklensin mi
 * @param {string} options.allLabel - "Tüm Departmanlar" etiket metni
 * @param {string} options.placeholder - İlk seçenek metni (includeAll false ise)
 */
async function loadDepartmentsIntoSelect(selectId, options = {}) {
    const { includeAll = false, allLabel = 'Tüm Departmanlar', placeholder = 'Departman Seçiniz...' } = options;
    const sel = document.getElementById(selectId);
    if (!sel) return;

    const departments = await fetchDepartments();

    const firstOption = includeAll
        ? `<option value="">${allLabel}</option>`
        : `<option value="">${placeholder}</option>`;

    sel.innerHTML = firstOption + departments.map(d =>
        `<option value="${d.Department}">${d.Department}</option>`
    ).join('');
}

window.loadDepartmentsIntoSelect = loadDepartmentsIntoSelect;
window.fetchDepartments = fetchDepartments;
