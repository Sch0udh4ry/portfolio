/**
 * PURE REACH INNOVATION - GLOBAL ENGINE
 * Fully Integrated Production Version
 */

async function initSite() {
    const components = [
        { id: 'navbar-placeholder', file: '/nav.html' },
        { id: 'footer-placeholder', file: '/footer.html' }
    ];

    await Promise.all(components.map(({ id, file }) => loadSharedComponent(id, file)));

    // Initialize all logic
    setupNavbar();
    setupGlobalCTAs();
    setupScrollAnimations();
    setupTextAnimations();
    setupDynamicForms();
    setupInteractiveSurfaces();
    setupCountUpMetrics();

    // FAILSAFE: If animations don't trigger, show everything after 1.5 seconds
    setTimeout(() => {
        document.querySelectorAll('.reveal').forEach(el => el.classList.add('active'));
    }, 1500);
}

function setupNavbar() {
    const menuBtn = document.getElementById('menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    
    if (menuBtn && mobileMenu) {
        menuBtn.onclick = (e) => {
            e.preventDefault();
            const isEditorial = mobileMenu.classList.contains('ec-mobile-menu');
            let isOpen;
            if (isEditorial) {
                isOpen = mobileMenu.classList.toggle('is-open');
            } else {
                const isHidden = mobileMenu.classList.toggle('hidden');
                isOpen = !isHidden;
            }
            menuBtn.setAttribute('aria-expanded', String(isOpen));
            const icon = menuBtn.querySelector('.material-symbols-outlined');
            if (icon) icon.textContent = isOpen ? 'close' : 'menu';
        };
    }

    const normalizePath = (p) => {
        if (!p) return "/";
        let clean = p.split("#")[0].split("?")[0].replace(/\.html$/i, "");
        if (clean === "/index" || clean === "index") return "/";
        if (!clean.startsWith("/")) clean = `/${clean}`;
        if (clean.length > 1 && clean.endsWith("/")) clean = clean.slice(0, -1);
        return clean;
    };

    const currentPage = normalizePath(window.location.pathname);
    document.querySelectorAll('.nav-link').forEach(link => {
        const href = link.getAttribute('href');
        if (!href || href.startsWith('http') || href.startsWith('#')) return;
        if (normalizePath(href) === currentPage) {
            link.classList.add('is-active');
            if (!document.body.classList.contains('editorial')) {
                link.classList.add('text-blue-600', 'font-bold', 'border-b-2', 'border-blue-600', 'pb-1');
                link.classList.remove('text-slate-600', 'font-medium');
            }
        }
    });
}

function setupScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("active");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
}

function setupTextAnimations() {
    const textBlocks = document.querySelectorAll("[data-text-reveal]");
    const typewriters = document.querySelectorAll("[data-typewriter]");
    const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    textBlocks.forEach((el, index) => {
        el.classList.add("text-reveal");
        el.style.setProperty("--reveal-delay", `${Math.min(index * 90, 360)}ms`);
    });

    if (!typewriters.length) return;

    const playTypewriter = (el) => {
        const text = el.dataset.typewriterText || el.textContent.trim();
        const speed = Number(el.dataset.typewriterSpeed || 28);
        const startDelay = Number(el.dataset.typewriterDelay || 150);
        el.textContent = "";

        if (prefersReducedMotion) {
            el.textContent = text;
            return;
        }

        let index = 0;
        const tick = () => {
            el.textContent = text.slice(0, index);
            index += 1;
            if (index <= text.length) {
                window.setTimeout(tick, speed);
            }
        };

        window.setTimeout(tick, startDelay);
    };

    if (!("IntersectionObserver" in window)) {
        typewriters.forEach(playTypewriter);
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            playTypewriter(entry.target);
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.35 });

    typewriters.forEach((el) => observer.observe(el));
}

function setupInteractiveSurfaces() {
    const surfaces = document.querySelectorAll([
        "main a.group",
        "main article.group",
        "main .review-card",
        "main .card",
        "main [data-interactive-surface='true']",
    ].join(","));

    surfaces.forEach((surface) => {
        if (surface.dataset.interactiveSurface === "false") return;
        surface.classList.add("interactive-surface");
        surface.addEventListener("pointerdown", () => surface.classList.add("is-pressed"));
        surface.addEventListener("pointerup", () => surface.classList.remove("is-pressed"));
        surface.addEventListener("pointerleave", () => surface.classList.remove("is-pressed"));
        surface.addEventListener("click", () => {
            surface.classList.add("is-clicked");
            window.setTimeout(() => surface.classList.remove("is-clicked"), 180);
        });
    });
}

function setupCountUpMetrics() {
    const counters = document.querySelectorAll("[data-count-to]");
    if (!counters.length) return;

    const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    const formatValue = (el, value) => {
        const format = el.dataset.countFormat || "number";
        const decimals = Number(el.dataset.countDecimals || 0);
        const prefix = el.dataset.countPrefix || "";
        const suffix = el.dataset.countSuffix || "";
        const padded = Number(el.dataset.countPadded || 0);
        const numberText = padded > 0
            ? String(Math.round(value)).padStart(padded, "0")
            : value.toLocaleString("en-IN", { maximumFractionDigits: decimals });
        const formatted =
            format === "percent"
                ? `${prefix}${value.toFixed(decimals)}%${suffix}`
                : format === "currency"
                    ? `${prefix}${numberText}${suffix}`
                    : `${prefix}${numberText}${suffix}`;
        el.textContent = formatted;
    };

    const animate = (el) => {
        const target = Number(el.dataset.countTo || 0);
        const duration = Number(el.dataset.countDuration || 2400);
        const decimals = Number(el.dataset.countDecimals || 0);

        if (prefersReducedMotion) {
            formatValue(el, target);
            return;
        }

        formatValue(el, 0);
        const start = performance.now();
        const frame = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 2.5);
            const value = target * eased;
            const finalValue = decimals > 0 ? Number(value.toFixed(decimals)) : Math.round(value);
            formatValue(el, finalValue);
            if (progress < 1) {
                window.requestAnimationFrame(frame);
            } else {
                formatValue(el, target);
            }
        };

        window.setTimeout(() => window.requestAnimationFrame(frame), 120);
    };

    if (!("IntersectionObserver" in window)) {
        counters.forEach(animate);
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            animate(entry.target);
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.2, rootMargin: "0px 0px -10% 0px" });

    counters.forEach((el) => observer.observe(el));

    window.setTimeout(() => {
        counters.forEach((el) => {
            if (el.textContent === "0" || el.textContent === "0%" || el.textContent === "00") {
                animate(el);
            }
        });
    }, 900);
}

async function loadSharedComponent(id, file) {
    const placeholder = document.getElementById(id);
    if (!placeholder) return;

    const cacheKey = `shared-component:v2:${file}`;

    try {
        const cachedMarkup = sessionStorage.getItem(cacheKey);
        if (cachedMarkup) {
            placeholder.innerHTML = cachedMarkup;
            return;
        }
    } catch (error) {
        console.warn('Component cache unavailable.', error);
    }

    try {
        const response = await fetch(file, { credentials: 'same-origin' });
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

        const markup = await response.text();
        placeholder.innerHTML = markup;

        try {
            sessionStorage.setItem(cacheKey, markup);
        } catch (error) {
            console.warn('Component cache write skipped.', error);
        }
    } catch (error) {
        console.error(`Failed to load shared component: ${file}`, error);
    }
}

function setupDynamicForms() {
    document.querySelectorAll('form[data-dynamic-form]').forEach((form) => {
        const status = form.querySelector('[data-form-status]');
        const submitButton = form.querySelector('button[type="submit"]');
        const submitLabel = submitButton ? submitButton.dataset.submitLabel || submitButton.textContent.trim() : '';
        form.noValidate = true;

        if (submitButton) {
            submitButton.classList.add('form-submit');
        }

        setupLiveValidation(form);

        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            form.dataset.submitted = 'true';

            const validation = validateForm(form, true);

            if (!validation.valid) {
                setFormStatus(status, 'error', 'Please fix the highlighted fields and try again.');
                if (validation.firstInvalid) {
                    validation.firstInvalid.focus();
                }
                return;
            }

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.classList.add('is-loading');
                submitButton.setAttribute('aria-busy', 'true');
                submitButton.textContent = 'Sending';
            }

            setFormStatus(status, 'pending', 'Submitting your request...');

            try {
                const response = await fetch('/api/inquiry', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify({
                        kind: form.dataset.dynamicForm,
                        page: window.location.pathname,
                        ...serializeForm(form)
                    })
                });

                if (response.status === 404 || response.status === 405) {
                    form.submit();
                    return;
                }

                const result = await response.json().catch(() => ({}));

                if (!response.ok) {
                    throw new Error(result.message || 'Something went wrong while sending your request.');
                }

                form.reset();
                clearFormValidation(form);
                setFormStatus(status, 'success', result.message || 'Thanks. We received your request and will reply soon.');
            } catch (error) {
                if (error instanceof TypeError) {
                    form.submit();
                    return;
                }

                setFormStatus(status, 'error', error.message || 'We could not send your request right now.');
            } finally {
                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.classList.remove('is-loading');
                    submitButton.removeAttribute('aria-busy');
                    submitButton.textContent = submitLabel;
                }
            }
        });
    });
}

function setupLiveValidation(form) {
    const fields = Array.from(form.querySelectorAll('input[name]:not([type="hidden"]):not([type="checkbox"]), textarea[name]'));

    fields.forEach((field) => {
        field.addEventListener('blur', () => {
            field.dataset.touched = 'true';
            validateNamedField(form, field.name, true);
        });

        field.addEventListener('input', () => {
            if (field.dataset.touched === 'true' || form.dataset.submitted === 'true') {
                validateNamedField(form, field.name, true);
            }
        });
    });

    const serviceInputs = Array.from(form.querySelectorAll('input[name="services_needed[]"]'));
    serviceInputs.forEach((input) => {
        const label = input.closest('label');
        if (label) {
            label.classList.add('service-choice');
        }

        input.addEventListener('change', () => {
            form.dataset.servicesTouched = 'true';
            validateServiceSelection(form, true);
        });
    });
}

function serializeForm(form) {
    const formData = new FormData(form);
    const payload = {};

    formData.forEach((value, rawKey) => {
        const key = rawKey.endsWith('[]') ? rawKey.slice(0, -2) : rawKey;
        const normalizedValue = typeof value === 'string' ? value.trim() : value;

        if (payload[key] === undefined) {
            payload[key] = normalizedValue;
            return;
        }

        if (!Array.isArray(payload[key])) {
            payload[key] = [payload[key]];
        }

        payload[key].push(normalizedValue);
    });

    return payload;
}

function setFormStatus(statusNode, tone, message) {
    if (!statusNode) return;

    statusNode.className = `md:col-span-2 form-status form-status--${tone}`;
    statusNode.textContent = message;
}

function validateForm(form, revealMessages) {
    const trackedNames = Array.from(new Set(
        Array.from(form.querySelectorAll('input[name]:not([type="hidden"]):not([type="checkbox"]), textarea[name]'))
            .map((field) => field.name)
            .filter(Boolean)
    ));

    let firstInvalid = null;
    let valid = true;

    trackedNames.forEach((name) => {
        const result = validateNamedField(form, name, revealMessages);
        if (!result.valid) {
            valid = false;
            if (!firstInvalid) firstInvalid = result.node;
        }
    });

    if (form.querySelector('input[name="services_needed[]"]')) {
        const servicesResult = validateServiceSelection(form, revealMessages);
        if (!servicesResult.valid) {
            valid = false;
            if (!firstInvalid) firstInvalid = servicesResult.node;
        }
    }

    return { valid, firstInvalid };
}

function validateNamedField(form, fieldName, revealMessage) {
    const field = form.querySelector(`[name="${fieldName}"]`);
    if (!field) return { valid: true, node: null };

    const value = field.value.trim();
    let message = '';

    switch (fieldName) {
        case 'name':
            if (!value) {
                message = 'Please enter your name.';
            } else if (value.length < 2) {
                message = 'Use at least 2 characters for your name.';
            }
            break;
        case 'email':
            if (!value) {
                message = 'Please enter your email address.';
            } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                message = 'Enter a valid email address.';
            }
            break;
        case 'phone':
            if (value && !/^[0-9+\-\s()]{7,20}$/.test(value)) {
                message = 'Use a valid phone number or leave this blank.';
            }
            break;
        case 'social_link':
            if (value && !isValidHttpUrl(value)) {
                message = 'Add a full link starting with http:// or https://.';
            }
            break;
        case 'message':
            if (!value) {
                message = 'Please tell us a bit about what you need.';
            } else if (value.length < 12) {
                message = 'Add a little more detail so we can respond well.';
            }
            break;
        default:
            if (field.required && !value) {
                message = 'This field is required.';
            }
            break;
    }

    applyFieldValidation(field, revealMessage ? message : '');
    return { valid: !message, node: field };
}

function validateServiceSelection(form, revealMessage) {
    const serviceInputs = Array.from(form.querySelectorAll('input[name="services_needed[]"]'));
    if (!serviceInputs.length) return { valid: true, node: null };

    const valid = serviceInputs.some((input) => input.checked);
    const group = getServiceGroup(form);
    const grid = group ? group.querySelector('.grid') : null;
    const errorNode = group ? ensureFieldError(group, 'services-needed') : null;
    const showMessage = revealMessage || form.dataset.servicesTouched === 'true' || form.dataset.submitted === 'true';
    const message = valid ? '' : 'Pick at least one service so we can scope the quote.';

    if (grid) {
        grid.classList.toggle('is-invalid-group', !!message && showMessage);
        grid.classList.toggle('is-valid-group', valid);
    }

    serviceInputs.forEach((input) => {
        const label = input.closest('label');
        if (label) {
            label.classList.toggle('is-invalid-choice', !!message && showMessage);
            label.classList.toggle('is-valid-choice', valid);
        }
    });

    if (errorNode) {
        errorNode.hidden = !(showMessage && message);
        errorNode.textContent = showMessage ? message : '';
    }

    return { valid, node: serviceInputs[0] };
}

function applyFieldValidation(field, message) {
    const value = field.value.trim();
    const container = getFieldContainer(field);
    const errorNode = ensureFieldError(container, `${field.name}-error`);
    const label = container ? container.querySelector('label') : null;
    const showValid = !message && value.length > 0;

    field.classList.toggle('is-invalid', !!message);
    field.classList.toggle('is-valid', showValid);

    if (container) {
        container.classList.toggle('has-error', !!message);
        container.classList.toggle('has-success', showValid);
    }

    if (label) {
        label.classList.toggle('form-label-error', !!message);
    }

    errorNode.hidden = !message;
    errorNode.textContent = message;
}

function clearFormValidation(form) {
    form.dataset.submitted = 'false';
    form.dataset.servicesTouched = 'false';

    form.querySelectorAll('.is-invalid, .is-valid, .has-error, .has-success, .form-label-error, .is-invalid-choice, .is-valid-choice, .is-invalid-group, .is-valid-group')
        .forEach((node) => {
            node.classList.remove('is-invalid', 'is-valid', 'has-error', 'has-success', 'form-label-error', 'is-invalid-choice', 'is-valid-choice', 'is-invalid-group', 'is-valid-group');
        });

    form.querySelectorAll('.form-field-error').forEach((node) => {
        node.hidden = true;
        node.textContent = '';
    });

    form.querySelectorAll('[data-touched]').forEach((field) => {
        delete field.dataset.touched;
    });
}

function getFieldContainer(field) {
    return field.closest('.flex.flex-col.gap-2') || field.parentElement;
}

function getServiceGroup(form) {
    const serviceInput = form.querySelector('input[name="services_needed[]"]');
    if (!serviceInput) return null;
    const grid = serviceInput.closest('.grid');
    return grid ? grid.parentElement : null;
}

function ensureFieldError(container, key) {
    if (!container) {
        const fallback = document.createElement('p');
        fallback.hidden = true;
        return fallback;
    }

    let node = container.querySelector(`[data-error-for="${key}"]`);

    if (!node) {
        node = document.createElement('p');
        node.className = 'form-field-error';
        node.dataset.errorFor = key;
        node.hidden = true;
        container.appendChild(node);
    }

    return node;
}

function isValidHttpUrl(value) {
    try {
        const url = new URL(value);
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch (error) {
        return false;
    }
}

function setupGlobalCTAs() {
    document.querySelectorAll('button, a').forEach(btn => {
        const text = btn.innerText.toLowerCase();
        let target = "";

        if (
            text.includes('get started') ||
            text.includes('book a') ||
            text.includes('start project') ||
            text.includes('accelerate growth') ||
            text.includes('scale with experts') ||
            text.includes('strategy session') ||
            text.includes('talk to operations') ||
            text.includes('initialize setup')
        ) {
            target = '/contact';
        } else if (
            text.includes('explore solutions') ||
            text.includes('view capabilities')
        ) {
            target = '/services';
        } else if (text.includes('view demo')) {
            target = '/support';
        }

        if (target && (btn.tagName === 'BUTTON' || btn.getAttribute('href') === '#' || btn.getAttribute('href') === '')) {
            btn.onclick = (e) => {
                e.preventDefault();
                window.location.href = target;
            };
        }
    });
}

// Start the engine when the DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSite);
} else {
    initSite();
}
