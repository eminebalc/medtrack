document.addEventListener('DOMContentLoaded', async () => {
    try {
        const response = await fetch('/api/departments');
        if (!response.ok) throw new Error('Departmanlar yüklenemedi');
        const departments = await response.json();

        // 1. Convert all select elements that look like department dropdowns
        const selects = document.querySelectorAll('select#modal-Department, select#edit-Department, select#filter-dept, select#dept-filter, select#quick-patient-dept, select#quick-department, select#accident-dept, select#visit-dept');
        selects.forEach(select => {
            // Check if there is a placeholder option
            let firstOption = null;
            if (select.options.length > 0 && (select.options[0].value === "" || select.options[0].text.toLowerCase().includes("seç") || select.options[0].text.toLowerCase().includes("tüm"))) {
                firstOption = select.options[0];
            }

            // clear options
            select.innerHTML = '';
            
            if (firstOption) {
                select.appendChild(firstOption);
            } else {
                // optionally add a default placeholder if it's a filter
                if (select.id.includes('filter')) {
                    const opt = document.createElement('option');
                    opt.value = "";
                    opt.textContent = "Tüm Departmanlar";
                    select.appendChild(opt);
                } else {
                    const opt = document.createElement('option');
                    opt.value = "";
                    opt.textContent = "Departman Seçiniz";
                    select.appendChild(opt);
                }
            }

            departments.forEach(dept => {
                const deptName = dept.DepartmentName || dept;
                const opt = document.createElement('option');
                opt.value = deptName;
                opt.textContent = deptName;
                select.appendChild(opt);
            });
        });

        // 2. Convert text inputs for departments into selects (like edit-dept)
        const inputs = document.querySelectorAll('input#edit-dept, input#modal-Department, input#edit-Department, input#accident-dept, input#visit-dept');
        inputs.forEach(input => {
            if (input.tagName.toLowerCase() === 'input' && (input.type === 'text' || !input.type)) {
                const select = document.createElement('select');
                select.id = input.id;
                select.className = input.className;
                select.required = input.required;
                if (input.name) select.name = input.name;
                
                const placeholder = document.createElement('option');
                placeholder.value = "";
                placeholder.textContent = "Departman Seçiniz";
                select.appendChild(placeholder);

                departments.forEach(dept => {
                    const deptName = dept.DepartmentName || dept;
                    const opt = document.createElement('option');
                    opt.value = deptName;
                    opt.textContent = deptName;
                    select.appendChild(opt);
                });
                
                input.parentNode.replaceChild(select, input);
            }
        });

    } catch (error) {
        console.error("Departmanlar yüklenirken hata oluştu:", error);
    }
});
