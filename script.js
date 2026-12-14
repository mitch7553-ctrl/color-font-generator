"use strict";

// =============================================================
// 1. CURATED DESIGN DATA
// =============================================================

const FONT_CATALOG = {
    "Inter": "sans-serif",
    "Source Sans 3": "sans-serif",
    "Poppins": "sans-serif",
    "Nunito": "sans-serif",
    "Space Grotesk": "sans-serif",
    "DM Sans": "sans-serif",
    "Playfair Display": "serif",
    "Lora": "serif",
    "Montserrat": "sans-serif",
    "Merriweather": "serif",
    "Oswald": "sans-serif",
    "Roboto": "sans-serif",
    "Outfit": "sans-serif",
    "Manrope": "sans-serif",
    "Cormorant Garamond": "serif",
    "Libre Baskerville": "serif",
    "Work Sans": "sans-serif",
    "Rubik": "sans-serif"
};

const FONT_PAIRS = [
    ["Inter", "Source Sans 3"],
    ["Poppins", "Nunito"],
    ["Space Grotesk", "DM Sans"],
    ["Playfair Display", "Lora"],
    ["Montserrat", "Merriweather"],
    ["Oswald", "Roboto"],
    ["Outfit", "Manrope"],
    ["Cormorant Garamond", "DM Sans"],
    ["Libre Baskerville", "Work Sans"],
    ["Rubik", "Inter"],
    ["Playfair Display", "Source Sans 3"],
    ["Space Grotesk", "Manrope"]
];

const PRESETS = {
    Minimal: {
        palette: [
            "#F5F5F4", "#D6D3D1", "#A8A29E",
            "#57534E", "#1C1917"
        ],
        fonts: {
            heading: "Inter",
            body: "Source Sans 3"
        }
    },
    Playful: {
        palette: [
            "#FBCFE8", "#C4B5FD", "#FDE68A",
            "#86EFAC", "#93C5FD"
        ],
        fonts: {
            heading: "Poppins",
            body: "Nunito"
        }
    },
    Bold: {
        palette: [
            "#18181B", "#F43F5E", "#F59E0B",
            "#F8FAFC", "#6366F1"
        ],
        fonts: {
            heading: "Space Grotesk",
            body: "DM Sans"
        }
    }
};

// Curated palettes guarantee greater visual consistency than
// independently generated random RGB colors.

const PALETTES = [
    ...Object.values(PRESETS).map(item => item.palette),
    ["#F8F4E9", "#DDB892", "#B08968", "#7F5539", "#432818"],
    ["#F0FDFA", "#99F6E4", "#2DD4BF", "#0F766E", "#134E4A"],
    ["#FFF1F2", "#FECDD3", "#FB7185", "#BE123C", "#4C0519"],
    ["#EDE9FE", "#C4B5FD", "#8B5CF6", "#6D28D9", "#2E1065"],
    ["#F8FAFC", "#CBD5E1", "#64748B", "#334155"],
    ["#FEF3C7", "#FCD34D", "#D97706", "#78350F"],
    ["#F0FDF4", "#BBF7D0", "#4ADE80", "#15803D", "#14532D"],
    ["#E0F2FE", "#7DD3FC", "#0EA5E9", "#0369A1", "#0C4A6E"],
    ["#FFEDD5", "#FDBA74", "#EA580C", "#9A3412", "#431407"],
    ["#FFF7ED", "#FECACA", "#F9A8D4", "#C4B5FD", "#BFDBFE", "#A7F3D0"],
    ["#F4F1DE", "#E07A5F", "#3D405B", "#81B29A", "#F2CC8F"],
    ["#264653", "#2A9D8F", "#E9C46A", "#F4A261", "#E76F51"],
    ["#0F172A", "#1E293B", "#38BDF8", "#A78BFA", "#F8FAFC"],
    ["#FAF3E0", "#E2B6A2", "#B97A95", "#7161A5", "#343A60"]
];

const STORAGE_KEYS = {
    favorites: "aesthetic.favorites",
    settings: "aesthetic.settings"
};


// =============================================================
// 2. APPLICATION STATE AND DOM REFERENCES
// =============================================================

const clone = value => JSON.parse(JSON.stringify(value));

let current = clone(PRESETS.Minimal);
let favorites = loadFavorites();
let activePreset = "Minimal";
let toastTimer;

const $ = id => document.getElementById(id);

const elements = {
    palette: $("paletteGrid"),
    preview: $("preview"),
    headingFont: $("headingFont"),
    bodyFont: $("bodyFont"),
    heading: $("previewHeading"),
    subheading: $("previewSubheading"),
    paragraph: $("previewParagraph"),
    sampleButton: $("previewButton"),
    previewStrip: $("previewStrip"),
    favorites: $("favoritesList"),
    count: $("favoriteCount"),
    emptyState: $("emptyState"),
    cssOutput: $("cssOutput"),
    saveButton: $("saveButton"),
    saveLabel: $("saveLabel"),
    themeToggle: $("themeToggle"),
    toast: $("toast")
};


// =============================================================
// 3. GENERATION AND VALIDATION
// =============================================================

function randomItem(items) {
    return items[Math.floor(Math.random() * items.length)];
}

function getRandomPalette(previous = []) {
    const available = PALETTES.filter(
        palette => palette.join() !== previous.join()
    );

    return [...randomItem(available)];
}

function pickFontPair(previous = {}) {
    const available = FONT_PAIRS.filter(
        ([heading, body]) =>
            heading !== previous.heading ||
            body !== previous.body
    );

    const [heading, body] = randomItem(available);

    return { heading, body };
}

// Validate stored data before using it to populate the UI.

function isValidCombination(item) {
    return Boolean(
        item &&
        Array.isArray(item.palette) &&
        item.palette.length >= 4 &&
        item.palette.length <= 6 &&
        item.palette.every(
            color => typeof color === "string" &&
                     /^#[0-9a-f]{6}$/i.test(color)
        ) &&
        item.fonts &&
        Object.hasOwn(FONT_CATALOG, item.fonts.heading) &&
        Object.hasOwn(FONT_CATALOG, item.fonts.body)
    );
}

// A deterministic identifier prevents duplicate favorites.

function combinationKey(item) {
    return JSON.stringify([
        item.palette.map(color => color.toUpperCase()),
        item.fonts.heading,
        item.fonts.body
    ]);
}

function shuffle() {
    current = {
        palette: getRandomPalette(current.palette),
        fonts: pickFontPair(current.fonts)
    };

    activePreset = null;

    render();
    showToast("A fresh aesthetic, just for you.");
}


// =============================================================
// 4. WCAG 2.1 CONTRAST CALCULATION
// =============================================================

function relativeLuminance(hex) {
    const channels = hex.slice(1).match(/.{2}/g).map(
        value => parseInt(value, 16) / 255
    );

    // Convert nonlinear sRGB channels into linear light values.

    const [r, g, b] = channels.map(channel =>
        channel <= 0.04045
            ? channel / 12.92
            : Math.pow((channel + 0.055) / 1.055, 2.4)
    );

    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function checkContrast(colorA, colorB) {
    const a = relativeLuminance(colorA);
    const b = relativeLuminance(colorB);

    const ratio =
        (Math.max(a, b) + 0.05) /
        (Math.min(a, b) + 0.05);

    // Do not round the ratio before evaluating compliance.
    // For example, 4.499 must not be treated as a passing ratio.

    return {
        ratio,
        passes: ratio >= 4.5
    };
}

function readableText(background) {
    return checkContrast(background, "#000000").ratio >=
           checkContrast(background, "#FFFFFF").ratio
        ? "#000000"
        : "#FFFFFF";
}


// =============================================================
// 5. DYNAMIC FONT LOADING
// =============================================================

function fontStack(family) {
    return `"${family}", ${FONT_CATALOG[family] || "sans-serif"}`;
}

function applyFonts(fonts) {
    const families = [...new Set([fonts.heading, fonts.body])];

    const signature = families.sort().join("|");
    const existing = $("generatedFonts");

    // Avoid requesting an identical stylesheet again.

    if (existing?.dataset.signature === signature) return;

    const link = document.createElement("link");

    link.id = "generatedFonts";
    link.rel = "stylesheet";
    link.dataset.signature = signature;

    const query = families.map(family =>
        `family=${encodeURIComponent(family).replace(/%20/g, "+")}:wght@400;600;700`
    ).join("&");

    link.href =
        `https://fonts.googleapis.com/css2?${query}&display=swap`;

    link.addEventListener("error", () => {
        if (link.isConnected) {
            showToast("Web fonts unavailable. Using fallback fonts.");
        }
    });

    existing?.remove();
    document.head.appendChild(link);
}


// =============================================================
// 6. RENDERING
// =============================================================

function createElement(tag, className, text) {
    const node = document.createElement(tag);

    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;

    return node;
}

function renderPalette(palette) {
    const fragment = document.createDocumentFragment();

    palette.forEach(color => {
        const item = createElement("div", "swatch-item");
        const swatch = createElement("button", "swatch");

        swatch.type = "button";
        swatch.style.backgroundColor = color;
        swatch.style.color = readableText(color);

        swatch.setAttribute(
            "aria-label",
            `Copy color ${color}`
        );

        swatch.append(
            createElement("span", "hex-value", color),
            createElement("span", "copy-label", "Click to copy")
        );

        swatch.addEventListener("click", () => {
            copyText(color, `${color} copied`);
        });

        const contrasts = createElement("div", "contrast-list");

        [
            ["White", "#FFFFFF"],
            ["Black", "#000000"]
        ].forEach(([name, reference]) => {
            const result = checkContrast(color, reference);
            const status = result.passes ? "Pass" : "Fail";
            const ratio = result.ratio.toFixed(2);

            const badge = createElement(
                "span",
                `contrast-badge ${result.passes ? "pass" : "fail"}`,
                `${name} ${ratio}:1 ${status}`
            );

            badge.setAttribute(
                "aria-label",
                `${color} against ${name}: contrast ratio ${ratio} to 1. WCAG AA ${status}.`
            );

            contrasts.appendChild(badge);
        });

        item.append(swatch, contrasts);
        fragment.appendChild(item);
    });

    // Batch DOM insertion rather than updating the layout repeatedly.

    elements.palette.replaceChildren(fragment);
}

function renderPreview(combination) {
    const { palette, fonts } = combination;

    applyFonts(fonts);

    elements.headingFont.textContent = fonts.heading;
    elements.headingFont.style.fontFamily = fontStack(fonts.heading);

    elements.bodyFont.textContent = fonts.body;
    elements.bodyFont.style.fontFamily = fontStack(fonts.body);

    elements.heading.style.fontFamily = fontStack(fonts.heading);

    [
        elements.subheading,
        elements.paragraph,
        elements.sampleButton
    ].forEach(element => {
        element.style.fontFamily = fontStack(fonts.body);
    });

    // Preserve the generated palette. Choose only a readable
    // foreground for the sample button.

    const accent = palette[Math.floor(palette.length / 2)];

    elements.sampleButton.style.backgroundColor = accent;
    elements.sampleButton.style.color = readableText(accent);

    elements.previewStrip.replaceChildren(
        ...palette.map(color => {
            const span = document.createElement("span");
            span.style.backgroundColor = color;
            return span;
        })
    );
}

function updateSaveButton() {
    const saved = favorites.some(
        item => combinationKey(item) === combinationKey(current)
    );

    elements.saveButton.setAttribute(
        "aria-pressed",
        String(saved)
    );

    elements.saveLabel.textContent = saved ? "♥ Saved" : "♡ Save";
}

function render() {
    renderPalette(current.palette);
    renderPreview(current);
    updateSaveButton();

    elements.cssOutput.textContent = exportCSSVars(current);

    document.querySelectorAll(".preset").forEach(button => {
        button.setAttribute(
            "aria-pressed",
            String(button.dataset.preset === activePreset)
        );
    });

    // Web Animations avoids a forced layout reflow when restarting
    // the transition after consecutive Shuffle actions.

    if (
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
        typeof elements.palette.animate === "function"
    ) {
        [elements.palette, elements.preview].forEach(element => {
            element.getAnimations?.().forEach(
                animation => animation.cancel()
            );

            element.animate(
                [
                    {
                        opacity: 0.35,
                        transform: "translateY(5px)"
                    },
                    {
                        opacity: 1,
                        transform: "translateY(0)"
                    }
                ],
                {
                    duration: 220,
                    easing: "ease-out"
                }
            );
        });
    }
}


// =============================================================
// 7. LOCAL STORAGE AND FAVORITES
// =============================================================

function readStorage(key, fallback) {
    try {
        const value = localStorage.getItem(key);

        return value === null
            ? fallback
            : JSON.parse(value);

    } catch {
        return fallback;
    }
}

function writeStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;

    } catch {
        return false;
    }
}

function loadFavorites() {
    const stored = readStorage(STORAGE_KEYS.favorites, []);

    if (!Array.isArray(stored)) return [];

    const unique = new Map();

    stored.filter(isValidCombination).forEach(item => {
        unique.set(combinationKey(item), {
            palette: [...item.palette],
            fonts: { ...item.fonts }
        });
    });

    return [...unique.values()].slice(0, 100);
}

function saveFavorite() {
    const key = combinationKey(current);

    if (favorites.some(item => combinationKey(item) === key)) {
        showToast("This aesthetic is already saved.");
        return;
    }

    if (favorites.length >= 100) {
        showToast("Favorites are full. Delete one to save another.");
        return;
    }

    favorites.unshift(clone(current));

    const persisted = writeStorage(
        STORAGE_KEYS.favorites,
        favorites
    );

    renderFavorites();
    updateSaveButton();

    showToast(
        persisted
            ? "Added to your favorites."
            : "Saved for this session. Local storage is unavailable."
    );
}

function deleteFavorite(key) {
    favorites = favorites.filter(
        item => combinationKey(item) !== key
    );

    const persisted = writeStorage(
        STORAGE_KEYS.favorites,
        favorites
    );

    renderFavorites();
    updateSaveButton();

    // Maintain a predictable focus position after deletion.

    const next = elements.favorites.querySelector(".favorite-apply");

    (next || elements.saveButton).focus();

    showToast(
        persisted
            ? "Favorite removed."
            : "Removed for this session only."
    );
}

function renderFavorites() {
    const fragment = document.createDocumentFragment();

    elements.count.textContent = favorites.length;

    elements.count.setAttribute(
        "aria-label",
        `${favorites.length} saved combinations`
    );

    elements.emptyState.hidden = favorites.length > 0;

    favorites.forEach(item => {
        const key = combinationKey(item);
        const label = `${item.fonts.heading} + ${item.fonts.body}`;

        const li = createElement("li", "favorite-item");
        const apply = createElement("button", "favorite-apply");

        apply.type = "button";
        apply.setAttribute("aria-label", `Apply ${label}`);

        const strip = createElement("span", "favorite-strip");

        strip.setAttribute("aria-hidden", "true");

        item.palette.forEach(color => {
            const span = document.createElement("span");

            span.style.backgroundColor = color;

            strip.appendChild(span);
        });

        apply.append(
            strip,
            createElement("span", "favorite-fonts", label)
        );

        apply.addEventListener("click", () => {
            current = clone(item);

            activePreset = Object.keys(PRESETS).find(name =>
                combinationKey(PRESETS[name]) === key
            ) || null;

            render();
            showToast("Favorite applied.");
        });

        const actions = createElement("div", "favorite-actions");

        const remove = createElement(
            "button",
            "delete-button",
            "Delete"
        );

        remove.type = "button";

        remove.setAttribute(
            "aria-label",
            `Delete favorite ${label}`
        );

        remove.addEventListener("click", () => {
            deleteFavorite(key);
        });

        actions.append(
            createElement("span", "favorite-hint", "Click to apply"),
            remove
        );

        li.append(apply, actions);
        fragment.appendChild(li);
    });

    elements.favorites.replaceChildren(fragment);
}


// =============================================================
// 8. CLIPBOARD AND EXPORT UTILITIES
// =============================================================

function exportCSSVars(combination = current) {
    const colors = combination.palette.map(
        (color, index) => `  --color-${index + 1}: ${color};`
    );

    return [
        ":root {",
        ...colors,
        `  --font-heading: ${fontStack(combination.fonts.heading)};`,
        `  --font-body: ${fontStack(combination.fonts.body)};`,
        "}"
    ].join("\n");
}

function exportJSON(combination = current) {
    const data = {
        palette: [...combination.palette],
        fonts: { ...combination.fonts }
    };

    const blob = new Blob(
        [JSON.stringify(data, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "hue-and-type-aesthetic.json";

    document.body.appendChild(link);

    link.click();
    link.remove();

    // Release allocated memory after the download begins.

    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 1000);

    showToast("Your aesthetic has been exported.");
}

async function copyText(text, message = "Copied to clipboard.") {
    try {
        if (!navigator.clipboard?.writeText) {
            throw new Error("Clipboard API unavailable");
        }

        await navigator.clipboard.writeText(text);

        showToast(message);

    } catch {
        // Fallback for local files and restricted browser contexts.

        const previousFocus = document.activeElement;
        const textarea = document.createElement("textarea");

        textarea.value = text;
        textarea.readOnly = true;
        textarea.style.position = "fixed";
        textarea.style.left = "-9999px";

        document.body.appendChild(textarea);

        textarea.focus();
        textarea.select();

        let copied = false;

        try {
            copied = document.execCommand("copy");
        } catch {
            copied = false;
        }

        textarea.remove();
        previousFocus?.focus();

        if (copied) {
            showToast(message);
        } else {
            // Final fallback if automatic clipboard access is blocked.

            window.prompt("Copy the following text:", text);

            showToast("Manual copy mode.");
        }
    }
}


// =============================================================
// 9. THEME AND NOTIFICATIONS
// =============================================================

function setTheme(dark, persist = true) {
    document.documentElement.classList.toggle(
        "theme-dark",
        dark
    );

    elements.themeToggle.textContent =
        dark ? "☀ Light" : "☾ Dark";

    elements.themeToggle.setAttribute(
        "aria-pressed",
        String(dark)
    );

    document.querySelector('meta[name="theme-color"]')
        .setAttribute(
            "content",
            dark ? "#1e1e1e" : "#f9fafb"
        );

    if (
        persist &&
        !writeStorage(
            STORAGE_KEYS.settings,
            { theme: dark ? "dark" : "light" }
        )
    ) {
        showToast("Theme changed. Preference could not be saved.");
    }
}

function showToast(message) {
    clearTimeout(toastTimer);

    elements.toast.textContent = message;
    elements.toast.classList.add("visible");

    toastTimer = setTimeout(() => {
        elements.toast.classList.remove("visible");
    }, 2600);
}


// =============================================================
// 10. EVENT HANDLERS AND KEYBOARD SHORTCUTS
// =============================================================

$("shuffleButton").addEventListener("click", shuffle);

$("saveButton").addEventListener("click", saveFavorite);

$("copyCSSButton").addEventListener("click", () => {
    copyText(
        exportCSSVars(),
        "CSS variables copied."
    );
});

$("exportJSONButton").addEventListener("click", () => {
    exportJSON();
});

elements.themeToggle.addEventListener("click", () => {
    setTheme(
        !document.documentElement.classList.contains("theme-dark")
    );
});

document.querySelectorAll(".preset").forEach(button => {
    button.addEventListener("click", () => {
        activePreset = button.dataset.preset;
        current = clone(PRESETS[activePreset]);

        render();
        showToast(`${activePreset} aesthetic applied.`);
    });
});

document.addEventListener("keydown", event => {
    // Do not override browser shortcuts or repeated key presses.

    if (
        event.repeat ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.shiftKey ||
        event.defaultPrevented
    ) return;

    const target = event.target;

    if (
        target instanceof Element &&
        (
            target.closest("input, textarea, select, [contenteditable]") ||
            target.isContentEditable
        )
    ) return;

    if (window.getSelection()?.toString()) return;

    // Native button activation takes precedence over the global
    // Space shortcut to support accessible keyboard navigation.

    if (
        event.code === "Space" &&
        !target.closest?.("button, a, summary, [role='button']")
    ) {
        event.preventDefault();
        shuffle();

    } else if (event.key.toLowerCase() === "s") {
        event.preventDefault();
        saveFavorite();

    } else if (event.key.toLowerCase() === "c") {
        event.preventDefault();

        copyText(
            exportCSSVars(),
            "CSS variables copied."
        );
    }
});


// =============================================================
// 11. INITIALIZATION
// =============================================================

const settings = readStorage(
    STORAGE_KEYS.settings,
    {}
);

setTheme(settings?.theme === "dark", false);

$("currentYear").textContent = new Date().getFullYear();

renderFavorites();
render();