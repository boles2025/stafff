// DOM Elements - Form View
const formView = document.getElementById('form-view');
const facultyForm = document.getElementById('faculty-form');
const formMessage = document.getElementById('form-message');
const submitBtn = document.getElementById('submitBtn');

// DOM Elements - Admin Modal
const adminTrigger = document.getElementById('admin-trigger');
const adminLoginModal = document.getElementById('admin-login-modal');
const closeModal = document.getElementById('close-modal');
const adminPasswordInput = document.getElementById('admin-password');
const loginBtn = document.getElementById('login-btn');
const loginError = document.getElementById('login-error');

// DOM Elements - Admin View
const adminView = document.getElementById('admin-view');
const logoutBtn = document.getElementById('logout-btn');
const totalRegistered = document.getElementById('total-registered');
const tableBody = document.getElementById('table-body');
const exportExcelBtn = document.getElementById('export-excel-btn');
const printBtn = document.getElementById('print-btn');

// DOM Elements - Print & Logos
const uploadUniLogo = document.getElementById('upload-university-logo');
const uploadColLogo = document.getElementById('upload-college-logo');
const clearUniLogo = document.getElementById('clear-uni-logo');
const clearColLogo = document.getElementById('clear-col-logo');
const uniLogoDisplay = document.getElementById('university-logo-display');
const colLogoDisplay = document.getElementById('college-logo-display');
const printTitle = document.getElementById('print-title');
const togglePersonalEmail = document.getElementById('toggle-personal-email');
const rowsPerPageInput = document.getElementById('rows-per-page');

let facultyData = []; // Store data for export

// ==== Form Handling ====
facultyForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
        fullName: document.getElementById('fullName').value.trim(),
        nationalId: document.getElementById('nationalId').value.trim(),
        department: document.getElementById('department').value.trim(),
        mobile: document.getElementById('mobile').value.trim(),
        uniEmail: document.getElementById('uniEmail').value.trim(),
        personalEmail: document.getElementById('personalEmail').value.trim() || 'لا يوجد',
        timestamp: new Date().toISOString()
    };

    // UI Feedback
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span>جاري التسجيل...</span> <i class="fa-solid fa-spinner fa-spin"></i>';

    try {
        const newRef = db.ref('faculty').push();
        await newRef.set(formData);
        
        showMessage('تم تسجيل البيانات بنجاح!', 'success');
        facultyForm.reset();
    } catch (error) {
        console.error("Firebase Error:", error);
        showMessage('حدث خطأ أثناء التسجيل. يرجى المحاولة مرة أخرى.', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<span>تسجيل البيانات</span> <i class="fa-solid fa-paper-plane"></i>';
    }
});

function showMessage(msg, type) {
    formMessage.textContent = msg;
    formMessage.className = `message ${type}`;
    formMessage.classList.remove('hidden');
    setTimeout(() => {
        formMessage.classList.add('hidden');
    }, 5000);
}

// ==== Admin Login ====
adminTrigger.addEventListener('click', () => {
    adminLoginModal.classList.remove('hidden');
    adminPasswordInput.value = '';
    loginError.classList.add('hidden');
});

closeModal.addEventListener('click', () => {
    adminLoginModal.classList.add('hidden');
});

loginBtn.addEventListener('click', () => {
    const pass = adminPasswordInput.value;
    if (pass === '8520') {
        adminLoginModal.classList.add('hidden');
        formView.classList.add('hidden');
        adminView.classList.remove('hidden');
        loadAdminData();
    } else {
        loginError.classList.remove('hidden');
    }
});

logoutBtn.addEventListener('click', () => {
    adminView.classList.add('hidden');
    formView.classList.remove('hidden');
});

// ==== Admin Dashboard Data Loading ====
function loadAdminData() {
    db.ref('faculty').on('value', (snapshot) => {
        const data = snapshot.val();
        facultyData = [];
        tableBody.innerHTML = '';
        
        if (data) {
            let index = 1;
            for (let id in data) {
                const item = data[id];
                item.id = id;
                facultyData.push(item);
                
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${index++}</td>
                    <td>${item.fullName}</td>
                    <td>${item.nationalId}</td>
                    <td>${item.department}</td>
                    <td>${item.mobile}</td>
                    <td>${item.uniEmail}</td>
                    <td class="personal-email-col">${item.personalEmail}</td>
                    <td class="no-print">${new Date(item.timestamp).toLocaleString('ar-EG')}</td>
                    <td class="no-print">
                        <button class="small-btn red-btn" onclick="deleteRecord('${id}')"><i class="fa-solid fa-trash"></i></button>
                    </td>
                `;
                tableBody.appendChild(tr);
            }
        }
        totalRegistered.textContent = facultyData.length;
    });
}

// ==== Load Global Settings (Logos & Print) ====
db.ref('settings/logos').on('value', (snapshot) => {
    const logos = snapshot.val();
    if (logos?.university) {
        uniLogoDisplay.src = logos.university;
        uniLogoDisplay.classList.remove('hidden');
        clearUniLogo.classList.remove('hidden');
    } else {
        uniLogoDisplay.src = '';
        uniLogoDisplay.classList.add('hidden');
        clearUniLogo.classList.add('hidden');
    }

    if (logos?.college) {
        colLogoDisplay.src = logos.college;
        colLogoDisplay.classList.remove('hidden');
        clearColLogo.classList.remove('hidden');
    } else {
        colLogoDisplay.src = '';
        colLogoDisplay.classList.add('hidden');
        clearColLogo.classList.add('hidden');
    }
});

// Load Print Settings globally so they apply to print requests anytime
db.ref('settings/print').on('value', (snapshot) => {
    const settings = snapshot.val() || {};
    const showPE = settings.showPersonalEmail !== false; // Default to true if undefined
    const rows = settings.rowsPerPage || 10;
    
    togglePersonalEmail.checked = showPE;
    rowsPerPageInput.value = rows;
    
    if (showPE) {
        document.body.classList.remove('hide-pe-in-print');
    } else {
        document.body.classList.add('hide-pe-in-print');
    }
    
    applyDynamicPrintStyle(rows);
});

function applyDynamicPrintStyle(rows) {
    let style = document.getElementById('dynamic-print-style');
    if (!style) {
        style = document.createElement('style');
        style.id = 'dynamic-print-style';
        document.head.appendChild(style);
    }
    
    // Scale font and padding based on number of rows (base 10)
    const baseRows = 10;
    let ratio = baseRows / rows;
    // Don't upscale too much if rows < 10
    if (ratio > 1.2) ratio = 1.2;
    
    const fontSizeTh = Math.max(8, Math.floor(14 * ratio)); 
    const fontSizeTd = Math.max(7, Math.floor(13 * ratio));
    const padding = Math.max(3, Math.floor(10 * ratio));

    style.innerHTML = `
        @media print {
            tbody tr:nth-child(${rows}n) {
                page-break-after: always !important;
            }
            table th {
                font-size: ${fontSizeTh}pt !important;
                padding: ${padding}px !important;
            }
            table td {
                font-size: ${fontSizeTd}pt !important;
                padding: ${padding}px !important;
            }
        }
    `;
}

// Handle Print Option Toggle
togglePersonalEmail.addEventListener('change', (e) => {
    db.ref('settings/print/showPersonalEmail').set(e.target.checked);
});

rowsPerPageInput.addEventListener('change', (e) => {
    let val = parseInt(e.target.value);
    if (!val || val < 1) val = 10;
    db.ref('settings/print/rowsPerPage').set(val);
});

// Make delete global for inline onclick
window.deleteRecord = function(id) {
    if (confirm('هل أنت متأكد من حذف هذا السجل؟')) {
        db.ref('faculty/' + id).remove();
    }
};

// ==== Excel Export ====
exportExcelBtn.addEventListener('click', () => {
    if (facultyData.length === 0) {
        alert('لا توجد بيانات لتصديرها');
        return;
    }

    // Format data for excel
    const excelData = facultyData.map((item, index) => ({
        'م': index + 1,
        'الاسم بالكامل': item.fullName,
        'الرقم القومي': item.nationalId,
        'القسم': item.department,
        'رقم الموبايل': item.mobile,
        'الإيميل الجامعي': item.uniEmail,
        'الإيميل الشخصي': item.personalEmail,
        'وقت التسجيل': new Date(item.timestamp).toLocaleString('ar-EG')
    }));

    const ws = XLSX.utils.json_to_sheet(excelData);
    
    // Set RTL direction for sheet
    ws['!dir'] = 'rtl';
    
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "بيانات أعضاء هيئة التدريس");
    
    XLSX.writeFile(wb, "Faculty_Members_Data.xlsx");
});

// ==== Print ====
printBtn.addEventListener('click', () => {
    window.print();
});

// ==== Logo Handling (Base64) ====
function getBase64(file, callback) {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => callback(reader.result);
    reader.onerror = (error) => console.error('Error: ', error);
}

uploadUniLogo.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        getBase64(file, (base64) => {
            db.ref('settings/logos/university').set(base64);
        });
    }
});

uploadColLogo.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        getBase64(file, (base64) => {
            db.ref('settings/logos/college').set(base64);
        });
    }
});

clearUniLogo.addEventListener('click', () => {
    db.ref('settings/logos/university').remove();
    uploadUniLogo.value = '';
});

clearColLogo.addEventListener('click', () => {
    db.ref('settings/logos/college').remove();
    uploadColLogo.value = '';
});
