// Chat / Work preview switch. The composer remains decorative, not a live chat.
const modeSwitch = document.querySelector('.mockup-mode-switch');
const modeButtons = [...modeSwitch.querySelectorAll('[data-mode]')];
function setMockupMode(button) {
    const work = button.dataset.mode === 'work';
    modeSwitch.classList.toggle('is-work', work);
    document.getElementById('mockup-mode-content').classList.toggle('is-work', work);
    modeButtons.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
    document.getElementById('mockup-greeting').textContent = work ? 'Apa yang harus kita kerjakan?' : 'Apa yang bisa saya bantu?';
    document.querySelector('.mockup-placeholder').textContent = work ? 'Bekerja dengan ChatGPT' : 'Tanyakan apa saja';
}
modeButtons.forEach((button, index) => {
    button.addEventListener('click', () => setMockupMode(button));
    button.addEventListener('keydown', event => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? modeButtons.length - 1 : (index + 1) % modeButtons.length;
        modeButtons[next].focus();
        setMockupMode(modeButtons[next]);
    });
});

// Decorative Thinking levels shared by Chat and Work.
const thinkingCard = document.querySelector('.mockup-thinking');
const thinkingRange = document.getElementById('mockup-thinking-range');
const thinkingLevels = ['Rendah', 'Standar', 'Tinggi', 'Sangat Tinggi'];
function updateThinkingLevel() {
    const level = Number(thinkingRange.value);
    document.getElementById('mockup-thinking-label').textContent = thinkingLevels[level];
    thinkingRange.setAttribute('aria-valuetext', thinkingLevels[level]);
    thinkingCard.classList.toggle('is-boosted', level === 3);
    thinkingCard.querySelector('.mockup-thinking-fill').style.width = `${level / 3 * 100}%`;
}
const thinkingModelToggle = document.getElementById('mockup-thinking-model-toggle');
const modelOptionsPanel = document.getElementById('mockup-model-options');
thinkingModelToggle.addEventListener('click', () => {
    const expanded = thinkingModelToggle.getAttribute('aria-expanded') !== 'true';
    thinkingModelToggle.setAttribute('aria-expanded', String(expanded));
    modelOptionsPanel.hidden = !expanded;
});
thinkingRange.addEventListener('input', updateThinkingLevel);
document.querySelector('.mockup-thinking-reset').addEventListener('click', () => {
    thinkingRange.value = '1';
    updateThinkingLevel();
});
updateThinkingLevel();

// Page navigation, FAQ, comparison, and preview model selection.
document.querySelectorAll('#faq details').forEach(detail => {
    detail.addEventListener('toggle', () => {
        if (!detail.open) return;
        document.querySelectorAll('#faq details[open]').forEach(other => {
            if (other !== detail) other.open = false;
        });
    });
});

window.toggleMobileNav = function () {
    const nav = document.getElementById('nav-pill');
    const links = document.getElementById('mobile-nav-links');
    const button = document.getElementById('hamburger-btn');
    const icon = document.getElementById('hamburger-icon');
    const isOpen = links.classList.toggle('open');
    nav.classList.toggle('menu-open', isOpen);
    button.setAttribute('aria-expanded', String(isOpen));
    icon.textContent = isOpen ? 'close' : 'menu';
    icon.style.transform = isOpen ? 'rotate(90deg)' : '';
};

document.addEventListener('click', event => {
    const nav = document.getElementById('nav-pill');
    const links = document.getElementById('mobile-nav-links');
    if (links.classList.contains('open') && !nav.contains(event.target)) {
        window.toggleMobileNav();
    }
});

document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && document.getElementById('mobile-nav-links').classList.contains('open')) {
        window.toggleMobileNav();
    }
});

window.showAllPlans = function () {
    const expanded = document.querySelector('.cmp-wrap').classList.toggle('cmp-mobile-expanded');
    const button = document.querySelector('#cmp-mobile-toggle button');
    button.setAttribute('aria-expanded', String(expanded));
    button.lastChild.textContent = expanded ? ' Ringkas perbandingan' : ' Lihat perbandingan lengkap';
};
document.querySelector('#cmp-mobile-toggle button').setAttribute('aria-expanded', 'false');

// Original selector animation: automatic model rotation plus manual selection.
document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseMockupRotate();
    else startMockupRotate();
});
const mockupDropdown = document.getElementById('mockup-dropdown');
const mockupTrigger = document.getElementById('mockup-trigger');
let mockupDropdownOpen = false;
let modelTextTimer;
let modelCloseTimer;
let mockupAutoRotate = null;
const mockupOptions = [...document.querySelectorAll('.mockup-option')];
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
motionPreference.addEventListener('change', () => {
    pauseMockupRotate();
    startMockupRotate();
});
startMockupRotate();

function pauseMockupRotate() {
    clearInterval(mockupAutoRotate);
    mockupAutoRotate = null;
}

function startMockupRotate() {
    if (mockupAutoRotate || mockupDropdownOpen || motionPreference.matches || document.hidden) return;
    mockupAutoRotate = setInterval(() => {
        const currentIndex = mockupOptions.findIndex(option => option.getAttribute('aria-pressed') === 'true');
        updateMockupModel(mockupOptions[(currentIndex + 1) % mockupOptions.length], 6, 200);
    }, 2500);
}

function setMockupDropdown(open) {
    mockupDropdownOpen = open;
    mockupTrigger.setAttribute('aria-expanded', String(open));
    mockupDropdown.setAttribute('aria-hidden', String(!open));
    mockupDropdown.inert = !open;
    if (!open) {
        thinkingModelToggle.setAttribute('aria-expanded', 'false');
        modelOptionsPanel.hidden = true;
    }
    mockupDropdown.classList.toggle('opacity-0', !open);
    mockupDropdown.classList.toggle('scale-95', !open);
    mockupDropdown.classList.toggle('pointer-events-none', !open);
    mockupDropdown.classList.toggle('opacity-100', open);
    mockupDropdown.classList.toggle('scale-100', open);
    mockupDropdown.classList.toggle('pointer-events-auto', open);
    document.getElementById('mockup-chevron').style.transform = open ? 'rotate(180deg)' : 'rotate(0deg)';
    if (open) pauseMockupRotate();
    else startMockupRotate();
}

window.toggleMockupDropdown = function () {
    clearTimeout(modelCloseTimer);
    setMockupDropdown(!mockupDropdownOpen);
};

function updateMockupModel(option, distance = 4, delay = 150) {
    const text = document.getElementById('mockup-selector-text');
    const reducedMotion = motionPreference.matches;
    clearTimeout(modelTextTimer);
    text.style.opacity = '0';
    text.style.transform = reducedMotion ? '' : `translateY(-${distance}px)`;
    modelTextTimer = setTimeout(() => {
        text.textContent = option.dataset.value;
        document.getElementById('mockup-thinking-model').textContent = option.dataset.value;
        text.style.transform = reducedMotion ? '' : `translateY(${distance}px)`;
        requestAnimationFrame(() => {
            text.style.opacity = '1';
            text.style.transform = 'translateY(0)';
        });
    }, reducedMotion ? 0 : delay);

    mockupOptions.forEach(button => {
        const selected = button === option;
        button.setAttribute('aria-pressed', String(selected));
        button.querySelector('.mockup-check').classList.toggle('opacity-0', !selected);
        button.querySelector('.mockup-check').classList.toggle('opacity-100', selected);
    });
}

window.selectMockupModel = function (option) {
    clearTimeout(modelCloseTimer);
    updateMockupModel(option);
    modelCloseTimer = setTimeout(() => {
        setMockupDropdown(false);
        mockupTrigger.focus({ preventScroll: true });
    }, motionPreference.matches ? 0 : 200);
};

document.addEventListener('click', event => {
    if (mockupDropdownOpen && !mockupDropdown.contains(event.target) && !mockupTrigger.contains(event.target)) {
        clearTimeout(modelCloseTimer);
        setMockupDropdown(false);
    }
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && mockupDropdownOpen) {
        clearTimeout(modelCloseTimer);
        setMockupDropdown(false);
        mockupTrigger.focus({ preventScroll: true });
    }
});
