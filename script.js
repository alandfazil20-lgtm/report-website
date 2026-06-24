// Language Data Dictionary
const translations = {
    en: {
        title: "Report & Assignment Writer",
        lblTitle: "Document Title",
        lblBody: "Content / Assignment Body",
        placeholderTitle: "Enter title here...",
        placeholderBody: "Start writing your report...",
        btnClear: "Clear",
        btnCopy: "Copy Text",
        btnDownload: "Download PDF",
        toggleBtn: "کوردی (Sorani)",
        words: "Words",
        chars: "Characters",
        confirmClear: "Are you sure you want to clear your document?",
        alertCopy: "Copied to clipboard!",
        alertEmpty: "Cannot download an empty document."
    },
    ku: {
        title: "نووسەری ڕاپۆرت و ئەرکەکان",
        lblTitle: "ناونیشانی دۆکیۆمێنت",
        lblBody: "ناوەڕۆکی ڕاپۆرت / ئەرکەکە",
        placeholderTitle: "ناونیشان لێرە بنووسە...",
        placeholderBody: "دەست بکە بە نووسینی ڕاپۆرتەکەت لێرە...",
        btnClear: "سڕینەوە",
        btnCopy: "کۆپیکردنی دەق",
        btnDownload: "داگرتنی PDF",
        toggleBtn: "English (US)",
        words: "وشەکان",
        chars: "پیتەکان",
        confirmClear: "دڵنیای دەتەوێت بابەتەکەت بسڕیتەوە؟",
        alertCopy: "دەقەکە کۆپی کرا!",
        alertEmpty: "ناتوانی دۆکیۆمێنتی بەتاڵ دابگریت."
    }
};

let currentLang = localStorage.getItem('writer_lang') || 'en';

// DOM Elements
const htmlTag = document.documentElement;
const langToggleBtn = document.getElementById('lang-toggle');
const appTitle = document.getElementById('app-title');
const lblTitle = document.getElementById('lbl-title');
const lblBody = document.getElementById('lbl-body');
const inputTitle = document.getElementById('report-title');
const inputBody = document.getElementById('report-body');
const btnClear = document.getElementById('btn-clear');
const btnCopy = document.getElementById('btn-copy');
const btnDownload = document.getElementById('btn-download');
const statWords = document.getElementById('stat-words');
const statChars = document.getElementById('stat-chars');

// Initialize & Load Saved Data
function init() {
    inputTitle.value = localStorage.getItem('report_title_cache') || '';
    inputBody.value = localStorage.getItem('report_body_cache') || '';
    applyLanguage(currentLang);
    updateStats();
}

// Language Application Engine
function applyLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('writer_lang', lang);
    
    htmlTag.setAttribute('dir', lang === 'ku' ? 'rtl' : 'ltr');
    htmlTag.setAttribute('lang', lang);

    appTitle.textContent = translations[lang].title;
    lblTitle.textContent = translations[lang].lblTitle;
    lblBody.textContent = translations[lang].lblBody;
    inputTitle.placeholder = translations[lang].placeholderTitle;
    inputBody.placeholder = translations[lang].placeholderBody;
    btnClear.textContent = translations[lang].btnClear;
    btnCopy.textContent = translations[lang].btnCopy;
    btnDownload.textContent = translations[lang].btnDownload;
    langToggleBtn.textContent = translations[lang].toggleBtn;
    
    updateStats();
}

// Live Statistics (Word & Character Counter)
function updateStats() {
    const text = inputBody.value.trim();
    const words = text === "" ? 0 : text.split(/\s+/).length;
    const chars = inputBody.value.length;

    statWords.textContent = `${translations[currentLang].words}: ${words}`;
    statChars.textContent = `${translations[currentLang].chars}: ${chars}`;
}

// Auto-Save Mechanics
function autoSave() {
    localStorage.setItem('report_title_cache', inputTitle.value);
    localStorage.setItem('report_body_cache', inputBody.value);
    updateStats();
}

// Event Listeners
langToggleBtn.addEventListener('click', () => {
    applyLanguage(currentLang === 'en' ? 'ku' : 'en');
});

inputTitle.addEventListener('input', autoSave);
inputBody.addEventListener('input', autoSave);

// Clear Functionality
btnClear.addEventListener('click', () => {
    if (confirm(translations[currentLang].confirmClear)) {
        inputTitle.value = '';
        inputBody.value = '';
        autoSave();
    }
});

// Clipboard Functionality
btnCopy.addEventListener('click', () => {
    const fullText = `${inputTitle.value}\n\n${inputBody.value}`;
    navigator.clipboard.writeText(fullText).then(() => {
        alert(translations[currentLang].alertCopy);
    });
});

// PDF Export Functionality (html2pdf integration)
btnDownload.addEventListener('click', () => {
    if (!inputTitle.value.trim() && !inputBody.value.trim()) {
        alert(translations[currentLang].alertEmpty);
        return;
    }

    // Creating an isolated clean element specifically formatted for A4 printing
    const element = document.createElement('div');
    element.style.padding = '40px';
    element.style.color = '#333';
    element.style.background = '#fff';
    element.style.direction = currentLang === 'ku' ? 'rtl' : 'ltr';
    element.style.fontFamily = 'Arial, sans-serif';

    element.innerHTML = `
        <h1 style="font-size: 24px; margin-bottom: 10px; border-bottom: 2px solid #333; padding-bottom: 10px;">${inputTitle.value || 'Untitled Report'}</h1>
        <p style="font-size: 14px; white-space: pre-wrap; line-height: 1.6; margin-top: 20px;">${inputBody.value}</p>
    `;

    const opt = {
        margin:       10,
        filename:     `${inputTitle.value.replace(/\s+/g, '_') || 'report'}.pdf`,
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(element).save();
});

// Run application setup on window load
window.onload = init;