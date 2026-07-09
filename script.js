/* ==========================================
   COUNTRYCOMPASS APP
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    /* ==========================================
       MOBILE MENU
    ========================================== */

    const menuToggle = document.querySelector(".menu-toggle");
    const nav = document.querySelector("nav");

    if (menuToggle && nav) {

        menuToggle.addEventListener("click", () => {

            nav.classList.toggle("active");

            const icon = menuToggle.querySelector("i");

            if (icon) {

                if (nav.classList.contains("active")) {

                    icon.classList.remove("fa-bars");
                    icon.classList.add("fa-xmark");

                } else {

                    icon.classList.remove("fa-xmark");
                    icon.classList.add("fa-bars");

                }

            }

        });

    }

    /* ==========================================
       CLOSE MOBILE MENU WHEN LINK IS CLICKED
    ========================================== */

    document.querySelectorAll("nav a").forEach(link => {

        link.addEventListener("click", () => {

            if (window.innerWidth <= 768) {

                nav.classList.remove("active");

                const icon = menuToggle?.querySelector("i");

                if (icon) {

                    icon.classList.remove("fa-xmark");
                    icon.classList.add("fa-bars");

                }

            }

        });

    });

    /* ==========================================
       STICKY HEADER
    ========================================== */

    const header = document.querySelector("header");

    function stickyHeader() {

        if (window.scrollY > 50) {

            header.classList.add("scrolled");

        } else {

            header.classList.remove("scrolled");

        }

    }

    stickyHeader();

    window.addEventListener("scroll", stickyHeader);

    /* ==========================================
       ACTIVE NAVIGATION
    ========================================== */

    const currentPage = window.location.pathname.split("/").pop();

    document.querySelectorAll("nav a").forEach(link => {

        const href = link.getAttribute("href");

        if (href === currentPage) {

            link.classList.add("active");

        }

    });

    /* ==========================================
       BACK TO TOP BUTTON
    ========================================== */

    const backBtn = document.createElement("a");

    backBtn.href = "#";

    backBtn.className = "back-to-top";

    backBtn.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';

    document.body.appendChild(backBtn);

    window.addEventListener("scroll", () => {

        if (window.scrollY > 400) {

            backBtn.classList.add("show");

        } else {

            backBtn.classList.remove("show");

        }

    });

    backBtn.addEventListener("click", e => {

        e.preventDefault();

        window.scrollTo({

            top: 0,

            behavior: "smooth"

        });

    });

    /* ==========================================
       SCROLL REVEAL
    ========================================== */

    const revealItems = document.querySelectorAll(

        ".card, .country-card, .about-grid, .stats, .cta, .contact-grid"

    );

    const observer = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                entry.target.classList.add("fade-up");

                entry.target.classList.add("show");

            }

        });

    }, {

        threshold: 0.15

    });

    revealItems.forEach(item => {

        item.classList.add("fade-up");

        observer.observe(item);

    });

    /* ==========================================
       BUTTON RIPPLE EFFECT
    ========================================== */

    document.querySelectorAll(".btn-primary, .btn-secondary").forEach(button => {

        button.addEventListener("click", function (e) {

            const circle = document.createElement("span");

            const diameter = Math.max(this.clientWidth, this.clientHeight);

            const radius = diameter / 2;

            circle.style.width = circle.style.height = `${diameter}px`;

            circle.style.left = `${e.clientX - this.getBoundingClientRect().left - radius}px`;

            circle.style.top = `${e.clientY - this.getBoundingClientRect().top - radius}px`;

            circle.classList.add("ripple");

            const ripple = this.querySelector(".ripple");

            if (ripple) {

                ripple.remove();

            }

            this.appendChild(circle);

        });

    });

    /* ==========================================
       PAGE LOADER
    ========================================== */

    const loader = document.getElementById("loading");

    if (loader && !document.getElementById("countryGrid")) {

        window.setTimeout(() => {

            loader.style.display = "none";

        }, 800);

    }

});

// /* ==========================================
//    COUNTRY DATA
// ========================================== */

// const countryGrid = document.getElementById("countryGrid");
// const searchInput = document.getElementById("searchInput");
// const regionFilter = document.getElementById("regionFilter");
// const sortFilter = document.getElementById("sortFilter");

// let countries = [];
// let filteredCountries = [];

// ===============================
// REST COUNTRIES API
// ===============================

const API_URL =
    "https://cdn.jsdelivr.net/npm/world-countries@5.1.0/countries.json";
const POPULATION_API_URL =
    "https://cdn.jsdelivr.net/gh/dr5hn/countries-states-cities-database@master/json/countries.json";

const countryGrid = document.getElementById("countryGrid");
const loading = document.getElementById("loading");
const noResults = document.getElementById("noResults");

let countries = [];

function formatCurrencies(currencies) {

    if (!currencies) return "N/A";

    return Object.values(currencies)
        .map(currency => {

            const symbol = currency.symbol ? ` (${currency.symbol})` : "";

            return `${currency.name}${symbol}`;

        })
        .join(", ");

}

function formatCallingCode(country) {

    const root = country.idd?.root;
    const suffixes = country.idd?.suffixes;

    if (!root || !suffixes || suffixes.length === 0) return "N/A";

    return suffixes.map(suffix => `${root}${suffix}`).join(", ");

}

function getFlagUrl(country) {

    return country.cca2
        ? `https://flagcdn.com/w320/${country.cca2.toLowerCase()}.png`
        : "";

}

function getFlagAlt(country) {

    return `Flag of ${country.name.common}`;

}

function formatNumber(value) {

    return typeof value === "number" ? value.toLocaleString() : "N/A";

}

function normalizeCountryName(name) {

    return name
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");

}

function addPopulationDetails(countryList, populationList) {

    const populationByCode = new Map();
    const populationByName = new Map();

    populationList.forEach(country => {

        if (typeof country.population !== "number") return;

        if (country.iso3) {

            populationByCode.set(country.iso3, country.population);

        }

        if (country.name) {

            populationByName.set(
                normalizeCountryName(country.name),
                country.population
            );

        }

    });

    return countryList.map(country => {

        const population =
            populationByCode.get(country.cca3) ||
            populationByName.get(normalizeCountryName(country.name.common)) ||
            country.population;

        return {

            ...country,

            population

        };

    });

}

function getMapUrl(country) {

    return country.latlng?.length === 2
        ? `https://www.google.com/maps/search/?api=1&query=${country.latlng[0]},${country.latlng[1]}`
        : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(country.name.common)}`;

}


async function loadCountries() {

    if (!countryGrid) return;

    try {

        const [response, populationResponse] = await Promise.all([
            fetch(API_URL),
            fetch(POPULATION_API_URL)
        ]);

        if (!response.ok || !populationResponse.ok) {

            throw new Error("Country data request failed");

        }

        const data = await response.json();
        const populationData = await populationResponse.json();

        countries = Array.isArray(data) ? data : data.value || data.data || [];

        if (!Array.isArray(countries) || countries.length === 0) {

            throw new Error("Country data response was empty");

        }

        countries = addPopulationDetails(countries, populationData);

        countries.sort((a, b) =>
            a.name.common.localeCompare(b.name.common)
        );

        displayCountries(countries);

    } catch (error) {

        console.error(error);

        if (loading) {

            loading.style.display = "none";

        }

        countryGrid.innerHTML = `
            <div class="country-error">
                <h2>Unable to load countries.</h2>
                <p>Please check your internet connection and try again.</p>
            </div>
        `;

    }

}

/* ==========================================
   DISPLAY COUNTRIES
========================================== */

function displayCountries(countryList) {

    if (!countryGrid || !loading || !noResults) return;

    loading.style.display = "none";

    countryGrid.innerHTML = "";

    if (countryList.length === 0) {

        noResults.style.display = "block";

        return;

    }

    noResults.style.display = "none";

    countryList.forEach(country => {

        const card = document.createElement("div");

        card.className = "country-card";

        card.innerHTML = `

<img src="${getFlagUrl(country)}" alt="${getFlagAlt(country)}">

<div class="country-content">

<h3>${country.name.common}</h3>

<p>

<strong>Capital:</strong>

${country.capital ? country.capital[0] : "N/A"}

</p>

<p>

<strong>Region:</strong>

${country.region}

</p>

<p>

<strong>Population:</strong>

${formatNumber(country.population)}

</p>

<button
class="btn-primary details-btn"
type="button"
data-country="${country.cca3}">

Learn More

</button>

</div>

`;

        countryGrid.appendChild(card);

    });

}

/* ==========================================
   LIVE SEARCH
========================================== */

const searchInput = document.getElementById("searchInput");

if (searchInput) {

    searchInput.addEventListener("input", applyFilters);

}

/* ==========================================
   REGION FILTER
========================================== */

const regionFilter = document.getElementById("regionFilter");

if (regionFilter) {

    regionFilter.addEventListener("change", applyFilters);

}


/* ==========================================
   SORT FILTER
========================================== */

const sortFilter = document.getElementById("sortFilter");

if (sortFilter) {

    sortFilter.addEventListener("change", applyFilters);

}


/* ==========================================
   APPLY FILTERS
========================================== */

function applyFilters() {

    let results = [...countries];

    /* Search */

    if (searchInput && searchInput.value.trim() !== "") {

        const keyword = searchInput.value.toLowerCase();

        results = results.filter(country => {

            const searchableValues = [
                country.name.common,
                country.name.official,
                ...(country.capital || [])
            ];

            return searchableValues.some(value =>
                value.toLowerCase().includes(keyword)
            );

        });

    }

    /* Region */

    if (regionFilter && regionFilter.value !== "") {

        results = results.filter(country =>

            country.region === regionFilter.value ||
            country.continents?.includes(regionFilter.value) ||
            (regionFilter.value === "North America" &&
                ["North America", "Central America", "Caribbean"].includes(country.subregion)) ||
            (regionFilter.value === "South America" && country.subregion === "South America")

        );

    }

    /* Sorting */

    if (sortFilter) {

        switch (sortFilter.value) {

            case "name":

                results.sort((a, b) =>

                    a.name.common.localeCompare(b.name.common)

                );

                break;

            case "population":

                results.sort((a, b) =>

                    (b.population || 0) - (a.population || 0)

                );

                break;

            case "area":

                results.sort((a, b) =>

                    (b.area || 0) - (a.area || 0)

                );

                break;

        }

    }

    displayCountries(results);

}

/* ==========================================
   INITIALIZE COUNTRIES
========================================== */

loadCountries();

/* ==========================================
   COUNTRY MODAL
========================================== */

const modal = document.getElementById("countryModal");
const modalBody = document.getElementById("modalBody");
const closeModal = document.querySelector(".close-modal");

document.addEventListener("click", function (e) {

    if (e.target.classList.contains("details-btn")) {

        const countryCode = e.target.dataset.country;

        const country = countries.find(c => c.cca3 === countryCode);

        if (!country) return;

        modalBody.innerHTML = `

<div class="modal-body">

<div>

<img src="${getFlagUrl(country)}" alt="${getFlagAlt(country)}">

</div>

<div class="modal-details">

<h2>${country.name.common}</h2>

<p><strong>Official Name:</strong> ${country.name.official}</p>

<p><strong>Capital:</strong> ${country.capital ? country.capital.join(", ") : "N/A"}</p>

<p><strong>Region:</strong> ${country.region}</p>

<p><strong>Sub Region:</strong> ${country.subregion || "N/A"}</p>

<p><strong>Population:</strong> ${formatNumber(country.population)}</p>

<p><strong>Area:</strong> ${country.area ? Number(country.area).toLocaleString() : "N/A"} sq km</p>

<p><strong>Currency:</strong> ${formatCurrencies(country.currencies)}</p>

<p><strong>Languages:</strong> ${country.languages ? Object.values(country.languages).join(", ") : "N/A"}</p>

<p><strong>Time Zones:</strong> ${country.timezones ? country.timezones.join(", ") : "N/A"}</p>

<p><strong>Calling Code:</strong> ${formatCallingCode(country)}</p>

<p><strong>Driving Side:</strong> ${country.car?.side || "N/A"}</p>

<a
href="${getMapUrl(country)}"
target="_blank"
rel="noopener"
class="btn-primary">

View on Google Maps

</a>

</div>

</div>

`;

        modal.classList.add("show");

        document.body.style.overflow = "hidden";

    }

});

/* ==========================================
   CLOSE MODAL
========================================== */

if (closeModal) {

    closeModal.onclick = () => {

        modal.classList.remove("show");

        document.body.style.overflow = "auto";

    };

}

window.onclick = function (e) {

    if (e.target === modal) {

        modal.classList.remove("show");

        document.body.style.overflow = "auto";

    }

};

document.addEventListener("keydown", function (e) {

    if (e.key === "Escape") {

        modal.classList.remove("show");

        document.body.style.overflow = "auto";

    }

});

/* ==========================================
   CONTACT FORM
========================================== */

const contactForm = document.getElementById("contactForm");

if (contactForm) {

    contactForm.addEventListener("submit", function (e) {

        e.preventDefault();

        const name = document.getElementById("name").value.trim();

        const email = document.getElementById("email").value.trim();

        const subject = document.getElementById("subject").value.trim();

        const message = document.getElementById("message").value.trim();

        const status = document.getElementById("formStatus");

        if (!name || !email || !subject || !message) {

            status.style.color = "red";

            status.innerHTML = "Please fill in all fields.";

            return;

        }

        const emailPattern =

        /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;

        if (!emailPattern.test(email)) {

            status.style.color = "red";

            status.innerHTML = "Enter a valid email address.";

            return;

        }

        status.style.color = "green";

        status.innerHTML =

        "✅ Thank you! Your message has been sent.";

        contactForm.reset();

    });

}

/* ==========================================
   DARK MODE
========================================== */

const darkBtn = document.createElement("button");

darkBtn.className = "dark-toggle";

darkBtn.innerHTML =

'<i class="fa-solid fa-moon"></i>';

document.body.appendChild(darkBtn);

darkBtn.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    const icon = darkBtn.querySelector("i");

    if (document.body.classList.contains("dark")) {

        icon.classList.remove("fa-moon");

        icon.classList.add("fa-sun");

    } else {

        icon.classList.remove("fa-sun");

        icon.classList.add("fa-moon");

    }

});

/* ==========================================
   ACTIVE FOOTER YEAR
========================================== */

document.querySelectorAll(".copyright").forEach(el => {

    el.innerHTML =

    `© ${new Date().getFullYear()} CountryCompass. All Rights Reserved.`;

});

/* ==========================================
   PRELOAD IMAGES
========================================== */

countries.forEach(country => {

    const img = new Image();

    img.src = country.flag;

});

/* ==========================================
   CONSOLE MESSAGE
========================================== */

console.log(

"%cCountryCompass Loaded Successfully",

"color:#2563eb;font-size:16px;font-weight:bold;"

);
