      const nativeParseFloat = Number.parseFloat;

      function normalizeNumericString(value) {
        if (typeof value !== "string") {
          return String(value ?? "");
        }

        let text = value.trim();
        if (!text) return "";

        // Typografisk minus (−) brukes når tall vises; les det som vanlig minus.
        text = text.replace(/\u00A0/g, " ").replace(/\s+/g, "").replace(/[\u2212\u2013]/g, "-");

        const hasComma = text.includes(",");
        const hasDot = text.includes(".");

        if (hasComma && hasDot) {
          if (text.lastIndexOf(",") > text.lastIndexOf(".")) {
            text = text.replace(/\./g, "").replace(/,/g, ".");
          } else {
            text = text.replace(/,/g, "");
          }
        } else if (hasComma) {
          text = text.replace(/,/g, ".");
        }

        return text;
      }

      window.parseFloat = function localizedParseFloat(value) {
        if (typeof value === "string") {
          return nativeParseFloat(normalizeNumericString(value));
        }
        return nativeParseFloat(value);
      };

      function formatInputFieldForDisplay(rawText) {
        const normalized = normalizeNumericString(String(rawText || ""));
        if (!/^-?\d+(?:\.\d+)?$/.test(normalized)) {
          return null;
        }

        const value = Number(normalized);
        if (!Number.isFinite(value)) {
          return null;
        }

        const decimals = normalized.includes(".")
          ? Math.min(normalized.split(".")[1].length, 4)
          : 0;

        return value
          .toLocaleString("no-NO", {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
          })
          .replace(/\u00A0/g, " ");
      }

      function attachFormattedNumberBehavior(input) {
        if (!input || input.dataset.numberFormattingBound === "true") {
          return;
        }

        input.dataset.numberFormattingBound = "true";
        input.classList.add("formatted-number");

        if (input.type === "number") {
          input.type = "text";
        }

        input.inputMode = "decimal";
        input.autocomplete = "off";

        input.addEventListener("focus", () => {
          const normalized = normalizeNumericString(input.value);
          if (/^-?\d+(?:\.\d+)?$/.test(normalized)) {
            input.value = normalized;
          }
        });

        input.addEventListener("blur", () => {
          const formatted = formatInputFieldForDisplay(input.value);
          if (formatted !== null) {
            input.value = formatted;
          }
        });

        const formattedOnInit = formatInputFieldForDisplay(input.value);
        if (formattedOnInit !== null) {
          input.value = formattedOnInit;
        }
      }

      function initFormattedNumberInputs() {
        const numberInputs = document.querySelectorAll('input[type="number"]');
        numberInputs.forEach((input) => {
          attachFormattedNumberBehavior(input);
        });
      }

      function normalizeSearchText(value) {
        return String(value || "")
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/ø/g, "o")
          .replace(/æ/g, "ae")
          .replace(/\s+/g, " ")
          .trim();
      }

      const LEGACY_CALCULATOR_FRAGMENTS = new Map([
  [
    "calc-add-percent",
    "legg-til-prosent-på-et-beløp"
  ],
  [
    "calc-subtract-percent",
    "trekk-fra-prosent-på-et-beløp"
  ],
  [
    "calc-increase",
    "prosentøkning-fra-verdi-a-til-verdi-b"
  ],
  [
    "calc-decrease",
    "prosentnedgang-fra-verdi-a-til-verdi-b"
  ],
  [
    "calc-recovery",
    "hvor-mye-må-verdien-stige-for-å-hente-inn-et-fall"
  ],
  [
    "calc-reverse-percent",
    "finn-total-fra-prosent-omvendt-prosent"
  ],
  [
    "calc-total",
    "finn-prosentandel-av-totalen"
  ],
  [
    "calc-discount",
    "hvordan-regne-ut-rabatt"
  ],
  [
    "calc-part",
    "finn-delen-av-tallet"
  ],
  [
    "calc-point",
    "prosentpoeng-endring"
  ],
  [
    "calc-distribution",
    "prosentfordeling"
  ],
  [
    "calc-percent-of-percent",
    "prosent-av-prosent"
  ],
  [
    "calc-percent-fraction",
    "prosent-til-desimal-og-brøk"
  ],
  [
    "calc-markup",
    "påslag-og-marginkalkulator"
  ],
  [
    "calc-tax",
    "mva-kalkulator"
  ],
  [
    "calc-holiday",
    "feriepengekalkulator"
  ],
  [
    "calc-loan",
    "lånekalkulator"
  ],
  [
    "calc-compound-interest",
    "renters-rente-kalkulator"
  ],
  [
    "calc-monthly-savings",
    "månedssparing"
  ],
  [
    "calc-savings-goal",
    "sparemål"
  ],
  [
    "calc-break-even",
    "break-even-kalkulator-dekningspunkt"
  ],
  [
    "calc-salary-increase",
    "lønnsøkning-i-kroner-og-prosent"
  ],
  [
    "calc-return",
    "avkastning-kalkulator"
  ],
  [
    "calc-cagr",
    "cagr-kalkulator-årlig-vekstrate"
  ],
  [
    "calc-effective-rate",
    "effektiv-rente-kalkulator"
  ],
  [
    "calc-inflation",
    "inflasjonskalkulator"
  ],
  [
    "calc-kpi-adjustment",
    "prisjustering-kpi"
  ],
  [
    "calc-salary-breakdown",
    "årslønn-til-månedslønn-og-timeslønn"
  ],
  [
    "calc-gross-net",
    "brutto-til-netto"
  ],
  [
    "calc-tax-estimate",
    "skattekalkulator-forenklet"
  ],
  [
    "calc-overtime",
    "overtidskalkulator"
  ],
  [
    "calc-employer-cost",
    "arbeidsgiverkostnad"
  ],
  [
    "calc-intro",
    "slik-regner-du-prosent"
  ],
  [
    "calc-approach",
    "hoderegning"
  ],
  [
    "calc-faq",
    "ofte-stilte-spørsmål"
  ],
  [
    "calc-quiz",
    "prosent-quiz"
  ]
]);

      function resolveCalculatorFragment(value) {
        let id = String(value || "");
        try {
          id = decodeURIComponent(id);
        } catch {
          // Ugyldig URL-koding skal ikke hindre navigasjonen.
        }
        return LEGACY_CALCULATOR_FRAGMENTS.get(id) || id;
      }

      const HUB_CALCULATOR_CONFIG = {
        prosent: {
          visibleIds: [
            "legg-til-prosent-på-et-beløp",
            "trekk-fra-prosent-på-et-beløp",
            "prosentøkning-fra-verdi-a-til-verdi-b",
            "prosentnedgang-fra-verdi-a-til-verdi-b",
            "prosentvis-forskjell",
            "hvor-mye-må-verdien-stige-for-å-hente-inn-et-fall",
            "finn-total-fra-prosent-omvendt-prosent",
            "finn-prosentandel-av-totalen",
            "finn-delen-av-tallet",
            "hvordan-regne-ut-rabatt",
            "mva-kalkulator",
            "prosentpoeng-endring",
            "prosentfordeling",
            "prosent-av-prosent",
            "prosent-til-desimal-og-brøk",
            "brøk-og-desimal-til-prosent",
            "påslag-og-marginkalkulator",
            "break-even-kalkulator-dekningspunkt",
          ],
          missing: [],
        },
        "lonn-skatt": {
          visibleIds: [
            "feriepengekalkulator",
            "årslønn-til-månedslønn-og-timeslønn",
            "timelønn-til-månedslønn-og-årslønn",
            "lønnsøkning-i-kroner-og-prosent",
            "brutto-til-netto",
            "skattekalkulator-forenklet",
            "overtidskalkulator",
            "arbeidsgiverkostnad",
          ],
          missing: [],
        },
        "sparing-renter": {
          visibleIds: [
            "månedssparing",
            "sparemål",
            "renters-rente-kalkulator",
            "lånekalkulator",
            "renteendring-kalkulator",
            "hvor-mye-kan-jeg-låne",
            "avkastning-kalkulator",
            "cagr-kalkulator-årlig-vekstrate",
            "effektiv-rente-kalkulator",
            "inflasjonskalkulator",
            "prisjustering-kpi",
          ],
          missing: [],
        },
        oppgaver: {
          visibleIds: [
            "hva-er-prosent",
            "tre-typer-prosentoppgaver",
            "fire-måter-å-regne-prosent",
            "prosentutfordringen",
            "hoderegning",
            "prosent-quiz",
            "vanlige-feller",
            "ofte-stilte-spørsmål",
          ],
          missing: [],
        },
      };

      // På egne kalkulatorsider (f.eks. /mva-kalkulator/) finnes bare én kalkulator.
      const PAGE_CALCULATOR_ID = document.body?.dataset.pageCalculator || "";
      const IS_CALCULATOR_PAGE = PAGE_CALCULATOR_ID !== "";

      let activeHubKey = IS_CALCULATOR_PAGE
        ? (Object.entries(HUB_CALCULATOR_CONFIG).find(([, config]) => config.visibleIds.includes(PAGE_CALCULATOR_ID)) || ["prosent"])[0]
        : "prosent";

      const HUB_MENU_CONTENT = {
  "prosent": {
    "label": "Prosent",
    "allLabel": "Alle prosentkalkulatorer"
  },
  "lonn-skatt": {
    "label": "Lønn og skatt",
    "allLabel": "Alle kalkulatorer for lønn og skatt"
  },
  "sparing-renter": {
    "label": "Sparing og renter",
    "allLabel": "Alle kalkulatorer for sparing og renter"
  },
  "oppgaver": {
    "label": "Lær om prosent",
    "allLabel": "Alle oppgaver og forklaringer"
  }
};

      let calculatorMenuController = null;

      function setCalculatorMenuOpen(open) {
        const menu = document.getElementById("allCalculatorsMenu");
        if (!menu) return;
        menu.hidden = !open;
        menu.dataset.open = String(open);
      }

      function initHubMenuFilter() {
        const buttons = Array.from(document.querySelectorAll(".hub-button[data-hub]"));
        const nav = document.querySelector(".top-nav");
        const allLinks = Array.from(document.querySelectorAll("#allCalculatorLinks a"));
        const fullMenu = document.getElementById("allCalculatorsMenu");
        const searchInput = document.getElementById("calculatorSearch");
        if (!buttons.length || !nav || !allLinks.length || !fullMenu || !searchInput) return;

        const resolveBlock = (element) => element.closest(".item") || element;
        const allTargets = Array.from(document.querySelectorAll(".calculator[id]"));
        const allBlocks = Array.from(new Set(allTargets.map(resolveBlock)));

        const applyHubFilter = (hubKey) => {
          const key = HUB_CALCULATOR_CONFIG[hubKey] ? hubKey : "prosent";
          const config = HUB_CALCULATOR_CONFIG[key];
          const visibleIds = new Set(config.visibleIds);
          const visibleBlocks = new Set(allTargets.filter((target) => visibleIds.has(target.id)).map(resolveBlock));
          if (!IS_CALCULATOR_PAGE) {
            allBlocks.forEach((block) => block.classList.toggle("hub-hidden", !visibleBlocks.has(block)));
            // Hurtigregningen vises bare under kategorien «Prosent».
            document.querySelector(".quick-calc")?.classList.toggle("hub-hidden", key !== "prosent");
          }
          allLinks.forEach((link) => link.classList.toggle("hub-link-hidden", link.dataset.hub !== key));
          buttons.forEach((button) => {
            const active = button.dataset.hub === key;
            button.classList.toggle("active", active);
            button.setAttribute("aria-pressed", String(active));
          });
          // Kategoriknappene ligger i en karusell: vis den aktive knappen.
          const activeButton = buttons.find((button) => button.dataset.hub === key);
          const carousel = activeButton?.parentElement;
          if (carousel && carousel.scrollWidth > carousel.clientWidth) {
            const offset = activeButton.getBoundingClientRect().left - carousel.getBoundingClientRect().left;
            carousel.scrollTo({ left: carousel.scrollLeft + offset - 4, behavior: "smooth" });
          }
          activeHubKey = key;
          document.dispatchEvent(new CustomEvent("hubFilterChanged"));
        };

        const navigate = (value, options = {}) => {
          const id = resolveCalculatorFragment(value);
          const target = allTargets.find((element) => element.id === id);
          if (!target) return;
          const category = Object.entries(HUB_CALCULATOR_CONFIG).find(([, config]) => config.visibleIds.includes(id));
          if (category && category[0] !== activeHubKey) {
            setCalculatorMenuOpen(false);
            applyHubFilter(category[0]);
          } else if (!category) {
            resolveBlock(target).classList.remove("hub-hidden");
          }
          if (options.updateHistory && resolveCalculatorFragment(window.location.hash.slice(1)) !== id) {
            history.pushState(null, "", "#" + id);
          }
          requestAnimationFrame(() => {
            target.scrollIntoView({ behavior: options.behavior || "smooth", block: "start" });
            if (options.focus) {
              target.setAttribute("tabindex", "-1");
              target.focus({ preventScroll: true });
            }
          });
        };

        calculatorMenuController = { allLinks, navigate };
        fullMenu.addEventListener("keydown", (event) => {
          if (event.key === "Escape") {
            setCalculatorMenuOpen(false);
            searchInput.focus();
          }
        });
        buttons.forEach((button) => {
          button.addEventListener("click", () => {
            searchInput.value = "";
            setCalculatorMenuOpen(IS_CALCULATOR_PAGE);
            applyHubFilter(button.dataset.hub);
          });
        });
        nav.addEventListener("click", (event) => {
          const link = event.target.closest("a[href^='#']");
          if (!link || !nav.contains(link)) return;
          event.preventDefault();
          navigate(link.getAttribute("href").slice(1), { updateHistory: true, focus: true });
        });

        const syncHubToFragment = () => {
          const fragment = window.location.hash.slice(1);
          if (LEGACY_CALCULATOR_FRAGMENTS.has(fragment)) {
            history.replaceState(null, "", "#" + resolveCalculatorFragment(fragment));
          }
          navigate(fragment, { behavior: "auto" });
        };
        applyHubFilter(activeHubKey);
        window.addEventListener("hashchange", syncHubToFragment);
        requestAnimationFrame(syncHubToFragment);
      }

      function initCalculatorSearch() {
        const searchInput = document.getElementById("calculatorSearch");
        const clearButton = document.getElementById("calculatorSearchClear");
        const fullMenu = document.getElementById("allCalculatorsMenu");
        const results = document.getElementById("calculatorSearchResults");
        const matchesContainer = document.getElementById("calculatorSearchMatches");
        const status = document.getElementById("calculatorSearchStatus");
        if (!calculatorMenuController || !searchInput || !clearButton || !fullMenu || !results || !matchesContainer || !status) return;
        const links = calculatorMenuController.allLinks;
        let matches = [];

        const updateSearch = () => {
          const query = normalizeSearchText(searchInput.value);
          const searching = query.length > 0;
          const terms = query.split(" ").filter(Boolean);
          matches = searching ? links.filter((link) => {
            const searchable = normalizeSearchText(link.textContent + " " + (link.dataset.search || ""));
            return terms.every((term) => searchable.includes(term));
          }) : [];
          const resultLinks = matches.map((source) => {
            const link = source.cloneNode(true);
            link.classList.remove("hub-link-hidden");
            const category = document.createElement("span");
            category.className = "menu-result-category";
            category.textContent = HUB_MENU_CONTENT[link.dataset.hub].label;
            link.append(category);
            return link;
          });
          matchesContainer.replaceChildren(...resultLinks);
          status.textContent = !searching ? "" : matches.length === 0
            ? "Ingen kalkulatorer funnet. Prøv for eksempel prosent, rabatt eller lønn."
            : matches.length === 1 ? "1 kalkulator funnet" : matches.length + " kalkulatorer funnet";
          results.hidden = !searching;
          fullMenu.hidden = searching || fullMenu.dataset.open !== "true";
          clearButton.hidden = !searching;
        };

        const clearSearch = () => {
          searchInput.value = "";
          updateSearch();
          searchInput.focus();
        };
        searchInput.addEventListener("input", updateSearch);
        searchInput.addEventListener("keydown", (event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            if (!matches.length) return;
            const href = matches[0].getAttribute("href");
            if (href.startsWith("#")) {
              calculatorMenuController.navigate(href.slice(1), { updateHistory: true, focus: true });
            } else {
              window.location.href = href;
            }
          } else if (event.key === "Escape") {
            clearSearch();
          } else if (event.key === "ArrowDown" && matches.length) {
            event.preventDefault();
            matchesContainer.querySelector("a")?.focus();
          }
        });
        clearButton.addEventListener("click", clearSearch);
        document.addEventListener("hubFilterChanged", updateSearch);
        updateSearch();
      }

      function initPinnedCalculators() {
        const storageKey = "pinnedCalculatorIds";
        const section = document.getElementById("pinnedCalculatorsSection");
        const pinnedGrid = document.getElementById("pinnedCalculators");
        const excludedCalculatorIds = new Set([
          "hoderegning",
          "ofte-stilte-spørsmål",
          "prosent-quiz",
          "rpgSection",
          "hva-er-prosent",
          "tre-typer-prosentoppgaver",
          "fire-måter-å-regne-prosent",
          "prosentutfordringen",
          "vanlige-feller",
        ]);

        if (!section || !pinnedGrid) {
          return;
        }

        const calculators = Array.from(
          document.querySelectorAll(".calculator[id]")
        ).filter((calculator) => !excludedCalculatorIds.has(calculator.id));
        const calculatorsById = new Map(
          calculators.map((calculator) => [calculator.id, calculator])
        );
        const placements = new Map();

        const readPinnedIds = () => {
          try {
            const storedIds = JSON.parse(localStorage.getItem(storageKey) || "[]");
            return Array.isArray(storedIds)
              ? storedIds.map(resolveCalculatorFragment).filter((id) => calculatorsById.has(id))
              : [];
          } catch {
            return [];
          }
        };

        const pinnedIds = new Set(readPinnedIds());

        const savePinnedIds = () => {
          try {
            localStorage.setItem(storageKey, JSON.stringify([...pinnedIds]));
          } catch {
            // Brukeren kan fortsatt feste kalkulatorer i den åpne økten.
          }
        };

        const updatePinButton = (calculator) => {
          const button = calculator.querySelector(".pin-calculator-button");
          if (!button) return;

          const isPinned = pinnedIds.has(calculator.id);
          const calculatorTitle = calculator.querySelector("h2")?.textContent || "kalkulatoren";
          button.textContent = "📌";
          button.setAttribute("aria-pressed", String(isPinned));
          button.setAttribute(
            "aria-label",
            isPinned
              ? `Løsne ${calculatorTitle} fra toppen`
              : `Fest ${calculatorTitle} øverst`
          );
          button.title = isPinned
            ? "Løsne fra toppen"
            : "Fest øverst";
        };

        const updatePinnedSection = () => {
          const hasVisiblePinnedCalculator = [...pinnedIds].some((id) => {
            const calculator = calculatorsById.get(id);
            const item = calculator?.closest(".item");
            return item && !item.classList.contains("hub-hidden");
          });

          section.hidden = !hasVisiblePinnedCalculator;
        };

        const pinCalculator = (calculatorId) => {
          const calculator = calculatorsById.get(calculatorId);
          const item = calculator?.closest(".item");
          if (!calculator || !item || placements.has(calculatorId)) return;

          const marker = document.createComment(
            `Opprinnelig plassering for ${calculatorId}`
          );
          item.parentNode?.insertBefore(marker, item);
          placements.set(calculatorId, { item, marker });
          pinnedGrid.append(item);
          pinnedIds.add(calculatorId);
          updatePinButton(calculator);
          savePinnedIds();
          updatePinnedSection();
        };

        const unpinCalculator = (calculatorId) => {
          const calculator = calculatorsById.get(calculatorId);
          const placement = placements.get(calculatorId);
          if (!calculator || !placement) return;

          if (placement.marker.parentNode) {
            placement.marker.replaceWith(placement.item);
          }

          placements.delete(calculatorId);
          pinnedIds.delete(calculatorId);
          updatePinButton(calculator);
          savePinnedIds();
          updatePinnedSection();
        };

        calculators.forEach((calculator) => {
          const heading = calculator.querySelector("h2");
          if (!heading) return;

          const button = document.createElement("button");
          button.type = "button";
          button.className = "pin-calculator-button";
          button.addEventListener("click", () => {
            if (pinnedIds.has(calculator.id)) {
              unpinCalculator(calculator.id);
            } else {
              pinCalculator(calculator.id);
            }
          });
          heading.before(button);
          updatePinButton(calculator);
        });

        [...pinnedIds].forEach((calculatorId) => pinCalculator(calculatorId));

        document.addEventListener("hubFilterChanged", updatePinnedSection);
        updatePinnedSection();
      }

      function formatNumberForDisplay(rawText) {
        const text = String(rawText || "").trim();
        if (!text) return null;

        const normalized = normalizeNumericString(text);

        if (!/^-?\d+(?:\.\d+)?$/.test(normalized)) {
          return null;
        }

        const value = Number(normalized);
        if (!Number.isFinite(value)) {
          return null;
        }

        const hasDecimals = Math.abs(value % 1) > 0;

        return value
          .toLocaleString("no-NO", {
            minimumFractionDigits: hasDecimals ? 2 : 0,
            maximumFractionDigits: 2,
          })
          .replace(/\u00A0/g, " ");
      }

      function triggerResultFeedback(elements) {
        const list = Array.isArray(elements) ? elements : [elements];
        list.forEach((element) => {
          if (!element) return;

          const formattedText = formatNumberForDisplay(element.textContent);
          if (formattedText !== null) {
            element.textContent = formattedText;
          }

          element.classList.remove("result-pop");
          void element.offsetWidth;
          element.classList.add("result-pop");
        });
      }

      function calculateAddPercent() {
        const amount = parseFloat(
          document.getElementById("addPercentAmount").value
        );
        const percent = parseFloat(
          document.getElementById("addPercentRate").value
        );

        if (isNaN(amount) || isNaN(percent)) {
          alert("Vennligst fyll inn gyldige tall");
          return;
        }

        const newAmount = amount * (1 + percent / 100);
        const increaseAmount = newAmount - amount;

        // Svarlinjene gjentar spørsmålet med brukerens egne tall
        document.getElementById("addPercentResultLabel").textContent =
          `${formatPlain(amount)} kr pluss ${formatPlain(percent)}\u00a0%`;
        document.getElementById("addPercentChangeLabel").textContent =
          `${formatPlain(percent)}\u00a0% av ${formatPlain(amount)} kr`;
        document.getElementById("addPercentResult").textContent =
          newAmount.toFixed(2);
        document.getElementById("addPercentChange").textContent =
          increaseAmount.toFixed(2);
        document.getElementById("addPercentCalculationDetails").textContent =
          `${formatNumberForDisplay(amount)} × ${formatNumberForDisplay(percent)} / 100 = ${formatNumberForDisplay(increaseAmount)}. Deretter: ${formatNumberForDisplay(amount)} + ${formatNumberForDisplay(increaseAmount)} = ${formatNumberForDisplay(newAmount)}`;
        document.getElementById("addPercentAlternativeCalculationDetails").textContent =
          `${formatNumberForDisplay(amount)} × ${formatNumberForDisplay(1 + percent / 100)} = ${formatNumberForDisplay(newAmount)}`;

        triggerResultFeedback([
          document.getElementById("addPercentResult"),
          document.getElementById("addPercentChange"),
        ]);
      }

      function calculateSubtractPercent() {
        const amount = parseFloat(
          document.getElementById("subtractPercentAmount").value
        );
        const percent = parseFloat(
          document.getElementById("subtractPercentRate").value
        );

        if (isNaN(amount) || isNaN(percent)) {
          alert("Vennligst fyll inn gyldige tall");
          return;
        }

        const newAmount = amount * (1 - percent / 100);
        const subtractAmount = amount - newAmount;

        // Svarlinjene gjentar spørsmålet med brukerens egne tall
        document.getElementById("subtractPercentResultLabel").textContent =
          `${formatPlain(amount)} kr minus ${formatPlain(percent)}\u00a0%`;
        document.getElementById("subtractPercentChangeLabel").textContent =
          `${formatPlain(percent)}\u00a0% av ${formatPlain(amount)} kr`;
        document.getElementById("subtractPercentResult").textContent =
          newAmount.toFixed(2);
        document.getElementById("subtractPercentChange").textContent =
          subtractAmount.toFixed(2);
        document.getElementById("subtractPercentCalculationDetails").textContent =
          `${amount.toFixed(2)} × (1 - ${percent.toFixed(2)} / 100) = ${newAmount.toFixed(2)}`;

        triggerResultFeedback([
          document.getElementById("subtractPercentResult"),
          document.getElementById("subtractPercentChange"),
        ]);
      }

      function calculatePercentageIncrease() {
        const initialValue = parseFloat(
          document.getElementById("increaseInitialValue").value
        );
        const finalValue = parseFloat(
          document.getElementById("increaseFinalValue").value
        );

        if (isNaN(initialValue) || isNaN(finalValue) || initialValue === 0) {
          alert("Vennligst fyll inn gyldige tall");
          return;
        }

        if (finalValue < initialValue) {
          alert("Til må være større enn eller lik Fra for økning");
          return;
        }

        const percentageIncrease =
          ((finalValue - initialValue) / initialValue) * 100;

        const calculationDetails = `(( ${finalValue} - ${initialValue} ) / ${initialValue}) * 100`;

        document.getElementById("percentageIncreaseResult").textContent =
          percentageIncrease.toFixed(2);
        document.getElementById("increaseCalculationDetails").textContent =
          calculationDetails;

        triggerResultFeedback(
          document.getElementById("percentageIncreaseResult")
        );
      }

      function calculatePercentageDecrease() {
        const initialValue = parseFloat(
          document.getElementById("decreaseInitialValue").value
        );
        const finalValue = parseFloat(
          document.getElementById("decreaseFinalValue").value
        );

        if (isNaN(initialValue) || isNaN(finalValue) || initialValue === 0) {
          alert("Vennligst fyll inn gyldige tall");
          return;
        }

        if (finalValue > initialValue) {
          alert("Til må være mindre enn eller lik Fra for nedgang");
          return;
        }

        const percentageDecrease =
          ((initialValue - finalValue) / initialValue) * 100;

        const calculationDetails = `(( ${initialValue} - ${finalValue} ) / ${initialValue}) * 100`;

        document.getElementById("percentageDecreaseResult").textContent =
          percentageDecrease.toFixed(2);
        document.getElementById("decreaseCalculationDetails").textContent =
          calculationDetails;

        triggerResultFeedback(
          document.getElementById("percentageDecreaseResult")
        );
      }

      function calculateRecoveryAfterDrop() {
        const dropPercent = parseFloat(
          document.getElementById("recoveryDropPercent").value
        );

        if (isNaN(dropPercent)) {
          alert("Vennligst fyll inn en gyldig nedgang i prosent");
          return;
        }

        if (dropPercent < 0 || dropPercent >= 100) {
          alert("Nedgang må være fra 0 til under 100 prosent");
          return;
        }

        const recoveryPercent = (dropPercent / (100 - dropPercent)) * 100;
        const afterDrop = 100 - dropPercent;
        const backToStart = afterDrop * (1 + recoveryPercent / 100);

        document.getElementById("recoveryPercentResult").textContent =
          recoveryPercent.toFixed(2);
        document.getElementById("recoveryControlResult").textContent =
          `100 → ${formatPlain(afterDrop)} → ${formatPlain(backToStart)}`;
        document.getElementById("recoveryCalculationDetails").textContent =
          `(${dropPercent.toFixed(2)} / (100 - ${dropPercent.toFixed(2)})) * 100 = ${recoveryPercent.toFixed(2)}%`;

        triggerResultFeedback([
          document.getElementById("recoveryPercentResult"),
          document.getElementById("recoveryControlResult"),
        ]);
      }

      let reversePercentMode = "increaseIncluded";

      function setReversePercentMode(mode) {
        reversePercentMode = mode;

        document
          .getElementById("reverseIncreaseButton")
          .classList.toggle("active", mode === "increaseIncluded");
        document
          .getElementById("reverseDecreaseButton")
          .classList.toggle("active", mode === "decreaseIncluded");
      }

      function calculateReversePercent() {
        const finalValue = parseFloat(
          document.getElementById("reverseFinalValue").value
        );
        const percent = parseFloat(
          document.getElementById("reversePercent").value
        );

        if (isNaN(finalValue) || isNaN(percent)) {
          alert("Vennligst fyll inn gyldige tall");
          return;
        }

        if (percent < 0) {
          alert("Prosent må være 0 eller høyere");
          return;
        }

        let originalValue;
        let difference;
        let details;

        if (reversePercentMode === "increaseIncluded") {
          originalValue = finalValue / (1 + percent / 100);
          difference = finalValue - originalValue;
          details = `${finalValue.toFixed(2)} / (1 + ${percent.toFixed(
            2
          )} / 100) = ${originalValue.toFixed(2)}`;
        } else {
          if (percent >= 100) {
            alert("Ved nedgang må prosent være under 100");
            return;
          }
          originalValue = finalValue / (1 - percent / 100);
          difference = originalValue - finalValue;
          details = `${finalValue.toFixed(2)} / (1 - ${percent.toFixed(
            2
          )} / 100) = ${originalValue.toFixed(2)}`;
        }

        document.getElementById("reverseOriginalValue").textContent =
          originalValue.toFixed(2);
        document.getElementById("reverseDifferenceValue").textContent =
          difference.toFixed(2);
        document.getElementById("reverseCalculationDetails").textContent =
          details;

        triggerResultFeedback([
          document.getElementById("reverseOriginalValue"),
          document.getElementById("reverseDifferenceValue"),
        ]);
      }

      function calculatePercentageOfTotal() {
        const partValue = parseFloat(
          document.getElementById("partValue").value
        );
        const totalValue = parseFloat(
          document.getElementById("totalValue").value
        );

        // Check if partValue and totalValue are valid numbers
        if (isNaN(partValue) || isNaN(totalValue) || totalValue === 0) {
          alert("Invalid input values.");
          return;
        }

        const percentageOfTotal = (partValue / totalValue) * 100;

        // Construct the formula for display
        const percentageOfTotalResult = `${percentageOfTotal.toFixed(2)}`;
        const calculationDetai = `(${partValue} / ${totalValue}) * 100`;

        document.getElementById("percentageOfTotalResult").textContent =
          percentageOfTotalResult;
        document.getElementById("calculationDetai").textContent =
          calculationDetai;

        triggerResultFeedback(
          document.getElementById("percentageOfTotalResult")
        );
      }

      /*Kalkuler rabatt*/

      function calculateDiscount() {
        // Get values from input fields
        const originalPrice = parseFloat(
          document.getElementById("originalPrice").value
        );
        const discountPercentage = parseFloat(
          document.getElementById("discountPercentage").value
        );

        // Calculate the discount amount
        if (isNaN(originalPrice) || isNaN(discountPercentage)) {
          alert("Fyll inn pris og rabatt.");
          return;
        }
        const discountAmount = (originalPrice * discountPercentage) / 100;

        // Calculate the discounted price
        const discountedPrice = originalPrice - discountAmount;

        // Construct the formula for display
        const Utregning = `(${originalPrice} * ${discountPercentage}) / 100`;

        // Display the results
        document.getElementById(
          "discountedPrice"
        ).textContent = `${discountedPrice.toFixed(2)}`;
        document.getElementById(
          "amountSaved"
        ).textContent = `${discountAmount.toFixed(2)}`;
        document.getElementById("Utregning").textContent = Utregning;

        triggerResultFeedback([
          document.getElementById("discountedPrice"),
          document.getElementById("amountSaved"),
        ]);
      }

      /*Finn del av tallet*/

      function calculatePercentageOfNumber() {
        // Get values from input fields
        let baseNumber = parseFloat(
          document.getElementById("baseNumber").value.trim()
        );
        let percentageValue =
          parseFloat(document.getElementById("percentageValue").value.trim()) /
          100;

        // Check if inputs are numbers
        if (isNaN(baseNumber) || isNaN(percentageValue)) {
          document.getElementById("error").textContent =
            "Fyll inn gyldige tall.";
          return;
        }
        document.getElementById("error").textContent = ""; // Clear any previous errors

        // Calculate the result
        let result = baseNumber * percentageValue;

        // Display results
        const resultElement = document.getElementById("percentageResult");
        const calculationElement = document.getElementById("calculationD");

        if (resultElement && calculationElement) {
          resultElement.textContent = result.toFixed(2);

          // Display the calculation details
          calculationElement.innerHTML = `${baseNumber} × ${percentageValue} = ${(
            baseNumber * percentageValue
          ).toFixed(2)}`;

          triggerResultFeedback(resultElement);
        } else {
          console.error(
            "Result or calculation elements are missing in the HTML."
          );
        }
      }

      function calculatePercentagePointChange() {
        // Get input values and convert to numbers
        const initialPercentage = parseFloat(
          document.getElementById("initialPercentage").value
        );
        const finalPercentage = parseFloat(
          document.getElementById("finalPercentage").value
        );

        // Check if inputs are valid numbers
        if (isNaN(initialPercentage) || isNaN(finalPercentage)) {
          alert("Vennligst fyll inn begge feltene med gyldige tall");
          return;
        }

        // Calculate percentage point change (simple subtraction)
        const percentagePointChange = finalPercentage - initialPercentage;

        // Calculate percentage change ((new - old) / old * 100)
        const percentageChange =
          initialPercentage !== 0
            ? ((finalPercentage - initialPercentage) /
                Math.abs(initialPercentage)) *
              100
            : 0; // Handle division by zero case

        // Create explanation text
        const calculationDetails = `${finalPercentage}% - ${initialPercentage}% = ${percentagePointChange} prosentpoeng`;

        // Update the display
        document.getElementById("percentagePointResult").textContent =
          formatPlain(percentagePointChange) + " prosentpoeng";
        document.getElementById("percentageChangeResult").textContent =
          initialPercentage !== 0 ? percentageChange.toFixed(2) : "–";
        document.getElementById("pointCalculationDetails").textContent =
          calculationDetails;

        triggerResultFeedback([
          document.getElementById("percentagePointResult"),
          document.getElementById("percentageChangeResult"),
        ]);
      }

      // Keep track of the number of input fields
      let inputFieldCount = 3;

      // Function to calculate percentages
      function calculateDistribution() {
        // Get all input values
        const inputs = document.querySelectorAll(".value-input");
        const values = Array.from(inputs).map(
          (input) => parseFloat(input.value) || 0
        );

        // Calculate total
        const total = values.reduce((sum, value) => sum + value, 0);

        // Update total sum display
        document.getElementById("totalSum").textContent = total.toFixed(2);

        // Calculate and update percentages for each input
        const percentageSpans = document.querySelectorAll(".percentage-result");
        values.forEach((value, index) => {
          const percentage = total === 0 ? 0 : (value / total) * 100;
          percentageSpans[index].textContent = formatPlain(percentage, 1) + " %";
        });

        // Update status message
        const statusElement = document.getElementById("distributionStatus");
        if (total === 0) {
          statusElement.textContent = "Fyll inn verdier";
          statusElement.style.color = "#000";
        } else {
          statusElement.textContent = "Prosentfordeling beregnet";
          statusElement.style.color = "#000";
        }

        triggerResultFeedback([
          document.getElementById("totalSum"),
          ...Array.from(percentageSpans),
        ]);
      }

      // Function to add a new input field
      function addInputField() {
        if (inputFieldCount >= 10) {
          alert("Maksimalt 10 felt tillatt");
          return;
        }

        inputFieldCount++;
        const container = document.getElementById("valueInputs");

        const newGroup = document.createElement("div");
        newGroup.className = "distribution-input-group";

        newGroup.innerHTML = `
        <input type="number" class="value-input" placeholder="Verdi ${inputFieldCount}" aria-label="Verdi ${inputFieldCount}" />
        <span class="percentage-result">0%</span>
    `;

        container.appendChild(newGroup);

        // Add event listener to new input
        const newInput = newGroup.querySelector(".value-input");
        attachFormattedNumberBehavior(newInput);
        newInput.addEventListener("input", calculateDistribution);
      }

      // Function to remove the last input field
      function removeInputField() {
        if (inputFieldCount <= 2) {
          alert("Minimum 3 felt kreves");
          return;
        }

        const container = document.getElementById("valueInputs");
        container.removeChild(container.lastChild);
        inputFieldCount--;
        calculateDistribution();
      }

      // Add event listeners to initial input fields
      document.addEventListener("DOMContentLoaded", function () {
        const inputs = document.querySelectorAll(".value-input");
        inputs.forEach((input) => {
          input.addEventListener("input", calculateDistribution);
        });
      });

      document.addEventListener("DOMContentLoaded", initFormattedNumberInputs);
      document.addEventListener("DOMContentLoaded", initHubMenuFilter);
      document.addEventListener("DOMContentLoaded", initCalculatorSearch);
      document.addEventListener("DOMContentLoaded", initPinnedCalculators);

      let calculationType = "markup"; // Default calculation type

      // Function to switch between markup and margin calculations
      function setCalculationType(type) {
        calculationType = type;

        // Update button states
        document
          .getElementById("markupButton")
          .classList.toggle("active", type === "markup");
        document
          .getElementById("marginButton")
          .classList.toggle("active", type === "margin");

        // Update input label
        const label = document.getElementById("percentageLabel");
        label.textContent = type === "markup" ? "" : "";

        // Clear previous calculations
        clearResults();
      }

      // Function to clear all result fields
      function clearResults() {
        document.getElementById("sellingPrice").textContent = "0";
        document.getElementById("profit").textContent = "0";
        document.getElementById("marginResult").textContent = "0";
        document.getElementById("markupResult").textContent = "0";
        document.getElementById("calculation").textContent = "";
      }

      // Main calculation function
      function calculatePrice() {
        // Get input values
        const costPrice = parseFloat(
          document.getElementById("costPrice").value
        );
        const percentage = parseFloat(
          document.getElementById("percentageInput").value
        );

        // Validate inputs
        if (isNaN(costPrice) || isNaN(percentage)) {
          alert("Vennligst fyll inn både innkjøpspris og prosent");
          return;
        }

        // Perform calculations based on type
        let sellingPrice, profit, margin, markup;

        if (calculationType === "markup") {
          // Calculate from markup percentage
          markup = percentage;
          sellingPrice = costPrice * (1 + markup / 100);
          profit = sellingPrice - costPrice;
          margin = (profit / sellingPrice) * 100;
        } else {
          // Calculate from margin percentage
          margin = percentage;
          sellingPrice = costPrice / (1 - margin / 100);
          profit = sellingPrice - costPrice;
          markup = (profit / costPrice) * 100;
        }

        // Create calculation explanation
        let calculation;
        if (calculationType === "markup") {
          calculation = `Salgspris = Innkjøpspris × (1 + påslag%) = ${costPrice.toFixed(
            2
          )} × (1 + ${markup.toFixed(1)}%) = ${sellingPrice.toFixed(2)}`;
        } else {
          calculation = `Salgspris = Innkjøpspris ÷ (1 - margin%) = ${costPrice.toFixed(
            2
          )} ÷ (1 - ${margin.toFixed(1)}%) = ${sellingPrice.toFixed(2)}`;
        }

        // Update display
        document.getElementById("sellingPrice").textContent =
          sellingPrice.toFixed(2);
        document.getElementById("profit").textContent = profit.toFixed(2);
        document.getElementById("marginResult").textContent = margin.toFixed(2);
        document.getElementById("markupResult").textContent = markup.toFixed(2);
        document.getElementById("calculation").textContent = calculation;

        triggerResultFeedback([
          document.getElementById("sellingPrice"),
          document.getElementById("profit"),
          document.getElementById("marginResult"),
          document.getElementById("markupResult"),
        ]);
      }

      // Keep track of current calculation type
      let taxCalculationType = "addTax";

      // Function to handle tax rate selection changes
      document.addEventListener("DOMContentLoaded", function () {
        const taxRateSelect = document.getElementById("taxRate");
        const customTaxRate = document.getElementById("customTaxRate");
        if (!taxRateSelect || !customTaxRate) return;

        taxRateSelect.addEventListener("change", function () {
          // Show/hide custom rate input based on selection
          if (this.value === "custom") {
            customTaxRate.classList.remove("hidden");
          } else {
            customTaxRate.classList.add("hidden");
          }
        });
      });

      // Function to switch between adding and removing tax
      function setTaxCalculationType(type) {
        taxCalculationType = type;

        // Update button states
        document
          .getElementById("addTaxButton")
          .classList.toggle("active", type === "addTax");
        document
          .getElementById("removeTaxButton")
          .classList.toggle("active", type === "removeTax");

        // Clear previous calculations
        clearTaxResults();
      }

      // Function to clear all result fields
      function clearTaxResults() {
        document.getElementById("amountExclTax").textContent = "0";
        document.getElementById("taxAmount").textContent = "0";
        document.getElementById("amountInclTax").textContent = "0";
        document.getElementById("taxCalculation").textContent = "";
      }

      // Main calculation function
      function calculateTax() {
        // Get input values
        const baseAmount = parseFloat(
          document.getElementById("baseAmount").value
        );
        let taxRate;

        // Get tax rate (either from select or custom input)
        const taxRateSelect = document.getElementById("taxRate");
        if (taxRateSelect.value === "custom") {
          taxRate = parseFloat(document.getElementById("customTaxRate").value);
        } else {
          taxRate = parseFloat(taxRateSelect.value);
        }

        // Validate inputs
        if (isNaN(baseAmount) || isNaN(taxRate)) {
          alert("Vennligst fyll inn både beløp og skatteprosent");
          return;
        }

        let amountExclTax, amountInclTax, taxAmount, calculation;

        if (taxCalculationType === "addTax") {
          // Adding tax to base amount
          amountExclTax = baseAmount;
          taxAmount = baseAmount * (taxRate / 100);
          amountInclTax = baseAmount + taxAmount;

          calculation = `${baseAmount.toFixed(2)} + (${baseAmount.toFixed(
            2
          )} × ${taxRate}%) = ${amountInclTax.toFixed(2)}`;
        } else {
          // Removing tax from base amount
          amountInclTax = baseAmount;
          amountExclTax = baseAmount / (1 + taxRate / 100);
          taxAmount = amountInclTax - amountExclTax;

          calculation = `${baseAmount.toFixed(
            2
          )} ÷ (1 + ${taxRate}%) = ${amountExclTax.toFixed(2)}`;
        }

        // Update display
        document.getElementById("amountExclTax").textContent =
          amountExclTax.toFixed(2);
        document.getElementById("taxAmount").textContent = taxAmount.toFixed(2);
        document.getElementById("amountInclTax").textContent =
          amountInclTax.toFixed(2);
        document.getElementById("taxCalculation").textContent = calculation;

        triggerResultFeedback([
          document.getElementById("amountExclTax"),
          document.getElementById("taxAmount"),
          document.getElementById("amountInclTax"),
        ]);
      }

      // Handle holiday rate select
      document.addEventListener("DOMContentLoaded", function () {
        const holidayRateSelect = document.getElementById("holidayRate");
        const holidayCustomRate = document.getElementById("holidayCustomRate");
        if (!holidayRateSelect || !holidayCustomRate) return;

        holidayRateSelect.addEventListener("change", function () {
          if (this.value === "custom") {
            holidayCustomRate.classList.remove("hidden");
          } else {
            holidayCustomRate.classList.add("hidden");
          }
        });
      });

      // Feriepengeberegning
      // Feriepenger etter ferieloven. Ferieloven regner 6 virkedager i uka,
      // og en månedslønn tilsvarer 26 virkedager.
      function calculateHolidayPay() {
        const base = parseFloat(document.getElementById("holidayBase").value);
        const rateSelect = document.getElementById("holidayRate");
        const customRate = parseFloat(document.getElementById("holidayCustomRate").value);
        const monthly = parseFloat(document.getElementById("holidayMonthly").value);
        const subtractSalary = document.getElementById("holidaySubtractSalary").checked;
        const over60 = document.getElementById("holidayOver60").checked;
        const sixG = parseFloat(document.getElementById("holidaySixG").value);

        const rate = rateSelect.value === "custom" ? customRate : parseFloat(rateSelect.value);
        if (isNaN(base) || base < 0 || isNaN(rate) || rate < 0) {
          alert("Fyll inn feriepengegrunnlaget og satsen.");
          return;
        }

        const ordinary = base * (rate / 100);
        const over60Base = over60 ? Math.min(base, isNaN(sixG) ? base : sixG) : 0;
        const over60Amount = over60Base * 0.023;
        const feriepenger = ordinary + over60Amount;

        // Feriedager (virkedager): 4 uker og 1 dag = 25, 5 uker = 30, +6 for 60 år og eldre
        const days = (rateSelect.value === "12" ? 30 : 25) + (over60 ? 6 : 0);
        const extraDays = Math.max(0, days - 26);
        const hasDeduction = subtractSalary && !isNaN(monthly) && monthly > 0;
        const deductionBase = hasDeduction ? monthly : 0;
        const deductionExtra = hasDeduction ? monthly * (extraDays / 26) : 0;
        const deductionTotal = deductionBase + deductionExtra;
        const net = feriepenger - deductionTotal;

        const show = (id, visible) => {
          const element = document.getElementById(id);
          if (element) element.hidden = !visible;
        };
        show("holidayOver60Row", over60);
        show("holidayOver60Note", over60);
        show("holidayDeductionBaseRow", hasDeduction);
        show("holidayDeductionExtraRow", hasDeduction && extraDays > 0);
        show("holidayDeductionNote", hasDeduction && extraDays > 0);
        show("holidayDeductionTotalRow", hasDeduction);
        show("holidayNetRow", hasDeduction);

        const weeks = (rateSelect.value === "12" ? "5 uker" : "4 uker og 1 dag") + (over60 ? " + ekstraferie" : "");
        document.getElementById("holidayDeductionNote").textContent =
          `Ferieloven regner 6 virkedager i uka. ${weeks} er ${days} virkedager, mens en månedslønn tilsvarer 26. Derfor trekkes ${extraDays}/26 av månedslønnen i tillegg. Sjekk lønnsslippen – arbeidsgivere kan trekke litt ulikt.`;

        const format = (value) => Math.round(value).toLocaleString("nb-NO").replace(/\u00A0/g, " ");
        document.getElementById("holidayGross").textContent = format(feriepenger);
        document.getElementById("holidayOver60Amount").textContent = format(over60Amount);
        document.getElementById("holidayDeductionBase").textContent = format(deductionBase);
        document.getElementById("holidayDeductionExtra").textContent = format(deductionExtra);
        document.getElementById("holidayDeductionTotal").textContent = format(deductionTotal);
        document.getElementById("holidayNet").textContent = format(net);
        document.getElementById("holidayCalculation").textContent =
          `${format(base)} × ${rate} % = ${format(ordinary)}`;

        triggerResultFeedback([
          document.getElementById("holidayGross"),
          document.getElementById("holidayOver60Amount"),
          document.getElementById("holidayDeductionBase"),
          document.getElementById("holidayDeductionExtra"),
          document.getElementById("holidayDeductionTotal"),
          document.getElementById("holidayNet"),
        ]);
      }

      // Vis 6G-feltet bare for 60 år og eldre, og månedslønn bare når man har trekk.
      document.addEventListener("DOMContentLoaded", () => {
        const over60 = document.getElementById("holidayOver60");
        const sixG = document.getElementById("holidaySixG");
        const subtract = document.getElementById("holidaySubtractSalary");
        const monthly = document.getElementById("holidayMonthly");
        if (!over60 || !sixG || !subtract || !monthly) return;
        const sync = () => {
          sixG.classList.toggle("hidden", !over60.checked);
          monthly.classList.toggle("hidden", !subtract.checked);
        };
        over60.addEventListener("change", sync);
        subtract.addEventListener("change", sync);
        sync();
      });

      // Update display values for sliders
let loanRateType = 'nominal';

function nominalToEffectiveRate(nominalRatePercent) {
  const nominalDecimal = nominalRatePercent / 100;
  return (Math.pow(1 + nominalDecimal / 12, 12) - 1) * 100;
}

function effectiveToNominalRate(effectiveRatePercent) {
  const effectiveDecimal = effectiveRatePercent / 100;
  return (Math.pow(1 + effectiveDecimal, 1 / 12) - 1) * 12 * 100;
}

function formatRate(value) {
  return Number(value).toLocaleString('no', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function setLoanRateType(type) {
  if (type !== 'nominal' && type !== 'effective') {
    return;
  }

  const slider = document.getElementById('interestRate');
  const labelType = document.getElementById('interestRateLabelType');
  const currentRate = parseFloat(slider.value);

  if (loanRateType !== type && !isNaN(currentRate)) {
    const convertedRate =
      type === 'effective'
        ? nominalToEffectiveRate(currentRate)
        : effectiveToNominalRate(currentRate);
    const clampedRate = Math.min(
      parseFloat(slider.max),
      Math.max(parseFloat(slider.min), convertedRate)
    );
    slider.value = clampedRate.toFixed(2);
  }

  loanRateType = type;
  labelType.textContent = type === 'nominal' ? 'Nominell' : 'Effektiv';
  document
    .getElementById('loanNominalButton')
    .classList.toggle('active', type === 'nominal');
  document
    .getElementById('loanEffectiveButton')
    .classList.toggle('active', type === 'effective');

  updateInterestRate(slider.value);
}

function updatePrincipal(value) {
  document.getElementById('principalAmountValue').textContent = Number(value).toLocaleString('no');
  calculateInterest();
}

function updateInterestRate(value) {
  document.getElementById('interestRateValue').textContent = Number(value).toLocaleString('no', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  calculateInterest();
}

function updateTimePeriod(value) {
  document.getElementById('timePeriodValue').textContent = value;
  calculateInterest();
}

// Function to clear loan result fields
function clearInterestResults() {
  document.getElementById('nominalRateResult').textContent = '0';
  document.getElementById('effectiveRateResult').textContent = '0';
  document.getElementById('finalAmount').textContent = '0';
  document.getElementById('totalInterest').textContent = '0';
  document.getElementById('totalPayment').textContent = '0';
  document.getElementById('interestCalculation').textContent = '';
}

// Main calculation function
function calculateInterest() {
  // Get input values
  const principal = parseFloat(document.getElementById('principalAmount').value);
  const inputRate = parseFloat(document.getElementById('interestRate').value);
  const years = parseFloat(document.getElementById('timePeriod').value);

  if (isNaN(principal) || isNaN(inputRate) || isNaN(years) || years <= 0) {
    clearInterestResults();
    return;
  }

  const nominalRatePercent =
    loanRateType === 'nominal'
      ? inputRate
      : effectiveToNominalRate(inputRate);
  const effectiveRatePercent =
    loanRateType === 'effective'
      ? inputRate
      : nominalToEffectiveRate(inputRate);
  const nominalRate = nominalRatePercent / 100;
  
  // Calculate monthly payment using mortgage formula: M = P[r(1 + r)^n]/[(1 + r)^n - 1]
  const monthlyRate = nominalRate / 12;
  const numberOfPayments = years * 12;
  const monthlyPayment =
    monthlyRate === 0
      ? principal / numberOfPayments
      : principal *
        (monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) /
        (Math.pow(1 + monthlyRate, numberOfPayments) - 1);
  
  const totalPayment = monthlyPayment * numberOfPayments;
  const totalInterest = totalPayment - principal;
  
  let calculation =
    `Input (${loanRateType === 'nominal' ? 'nominell' : 'effektiv'}) ${formatRate(inputRate)}% ` +
    `gir nominell ${formatRate(nominalRatePercent)}% og effektiv ${formatRate(effectiveRatePercent)}% per år.`;
  
  // Update display with Norwegian number formatting
  document.getElementById('nominalRateResult').textContent = formatRate(nominalRatePercent);
  document.getElementById('effectiveRateResult').textContent = formatRate(effectiveRatePercent);
  document.getElementById('finalAmount').textContent = Math.round(monthlyPayment).toLocaleString('no');
  document.getElementById('totalInterest').textContent = Math.round(totalInterest).toLocaleString('no');
  document.getElementById('totalPayment').textContent = Math.round(totalPayment).toLocaleString('no');
  document.getElementById('interestCalculation').textContent = calculation;

  triggerResultFeedback([
    document.getElementById('nominalRateResult'),
    document.getElementById('effectiveRateResult'),
    document.getElementById('finalAmount'),
    document.getElementById('totalInterest'),
    document.getElementById('totalPayment'),
  ]);
}

function calculateCompoundInterest() {
  const principal = parseFloat(document.getElementById('compoundPrincipal').value);
  const annualRate = parseFloat(document.getElementById('compoundRate').value);
  const years = parseFloat(document.getElementById('compoundYears').value);
  const frequency = parseFloat(document.getElementById('compoundFrequency').value);

  if (
    isNaN(principal) ||
    isNaN(annualRate) ||
    isNaN(years) ||
    isNaN(frequency)
  ) {
    alert('Vennligst fyll inn alle feltene');
    return;
  }

  if (principal < 0 || annualRate < 0 || years <= 0 || frequency <= 0) {
    alert('Sjekk verdiene: beløp/rente må være 0 eller mer, år og frekvens må være større enn 0');
    return;
  }

  const finalAmount =
    principal * Math.pow(1 + annualRate / 100 / frequency, frequency * years);
  const earnedInterest = finalAmount - principal;

  const formatCurrency = (value) =>
    Number(value).toLocaleString('no', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  document.getElementById('compoundFinalAmount').textContent =
    formatCurrency(finalAmount);
  document.getElementById('compoundInterestEarned').textContent =
    formatCurrency(earnedInterest);
  document.getElementById('compoundCalculation').textContent =
    `${principal.toFixed(2)} × (1 + (${annualRate.toFixed(2)} / 100) / ${frequency})^(${frequency} × ${years}) = ${finalAmount.toFixed(2)}`;

  triggerResultFeedback([
    document.getElementById('compoundFinalAmount'),
    document.getElementById('compoundInterestEarned'),
  ]);
}

function calculateMonthlySavings() {
  const startAmount = parseFloat(
    document.getElementById('monthlySavingsStart').value
  );
  const monthlyAmount = parseFloat(
    document.getElementById('monthlySavingsAmount').value
  );
  const annualRate = parseFloat(
    document.getElementById('monthlySavingsRate').value
  );
  const years = parseFloat(
    document.getElementById('monthlySavingsYears').value
  );

  if (
    [startAmount, monthlyAmount, annualRate, years].some(Number.isNaN) ||
    startAmount < 0 ||
    monthlyAmount < 0 ||
    annualRate < 0 ||
    years <= 0
  ) {
    alert('Vennligst fyll inn gyldige verdier. Beløp og avkastning kan ikke være negative.');
    return;
  }

  const months = Math.round(years * 12);
  const monthlyRate = annualRate / 100 / 12;
  const growthFactor = Math.pow(1 + monthlyRate, months);
  const grownStartAmount = startAmount * growthFactor;
  const grownMonthlySavings = monthlyRate === 0
    ? monthlyAmount * months
    : monthlyAmount * ((growthFactor - 1) / monthlyRate);
  const finalAmount = grownStartAmount + grownMonthlySavings;
  const totalDeposits = startAmount + monthlyAmount * months;
  const investmentReturn = finalAmount - totalDeposits;

  document.getElementById('monthlySavingsFinal').textContent =
    finalAmount.toFixed(2);
  document.getElementById('monthlySavingsDeposits').textContent =
    totalDeposits.toFixed(2);
  document.getElementById('monthlySavingsReturn').textContent =
    investmentReturn.toFixed(2);
  document.getElementById('monthlySavingsCalculation').textContent =
    `${startAmount.toFixed(2)} kr i startbeløp og ${monthlyAmount.toFixed(2)} kr per måned i ${months} måneder gir ${finalAmount.toFixed(2)} kr.`;

  triggerResultFeedback([
    document.getElementById('monthlySavingsFinal'),
    document.getElementById('monthlySavingsDeposits'),
    document.getElementById('monthlySavingsReturn'),
  ]);
}

function calculateSavingsGoal() {
  const goalAmount = parseFloat(
    document.getElementById('savingsGoalAmount').value
  );
  const startAmount = parseFloat(
    document.getElementById('savingsGoalStart').value
  );
  const annualRate = parseFloat(
    document.getElementById('savingsGoalRate').value
  );
  const years = parseFloat(
    document.getElementById('savingsGoalYears').value
  );

  if (
    [goalAmount, startAmount, annualRate, years].some(Number.isNaN) ||
    goalAmount < 0 ||
    startAmount < 0 ||
    annualRate < 0 ||
    years <= 0
  ) {
    alert('Vennligst fyll inn gyldige verdier. Beløp og avkastning kan ikke være negative.');
    return;
  }

  const months = Math.round(years * 12);
  const monthlyRate = annualRate / 100 / 12;
  const growthFactor = Math.pow(1 + monthlyRate, months);
  const grownStartAmount = startAmount * growthFactor;
  const monthlyAmount = grownStartAmount >= goalAmount
    ? 0
    : monthlyRate === 0
      ? (goalAmount - startAmount) / months
      : (goalAmount - grownStartAmount) * monthlyRate / (growthFactor - 1);
  const finalAmount = grownStartAmount + (monthlyRate === 0
    ? monthlyAmount * months
    : monthlyAmount * ((growthFactor - 1) / monthlyRate));
  const totalDeposits = startAmount + monthlyAmount * months;
  const investmentReturn = finalAmount - totalDeposits;

  document.getElementById('savingsGoalMonthly').textContent =
    monthlyAmount.toFixed(2);
  document.getElementById('savingsGoalFinal').textContent =
    finalAmount.toFixed(2);
  document.getElementById('savingsGoalDeposits').textContent =
    totalDeposits.toFixed(2);
  document.getElementById('savingsGoalReturn').textContent =
    investmentReturn.toFixed(2);
  document.getElementById('savingsGoalCalculation').textContent =
    `For å nå ${goalAmount.toFixed(2)} kr på ${months} måneder må du spare ${monthlyAmount.toFixed(2)} kr per måned.`;

  triggerResultFeedback([
    document.getElementById('savingsGoalMonthly'),
    document.getElementById('savingsGoalFinal'),
    document.getElementById('savingsGoalDeposits'),
    document.getElementById('savingsGoalReturn'),
  ]);
}

function calculateReturn() {
  const start = parseFloat(document.getElementById('returnStart').value);
  const end = parseFloat(document.getElementById('returnEnd').value);

  if (isNaN(start) || isNaN(end) || start <= 0) {
    alert('Vennligst fyll inn gyldige verdier. Startverdi må være større enn 0.');
    return;
  }

  const changeKr = end - start;
  const changePercent = (changeKr / start) * 100;

  document.getElementById('returnKrResult').textContent = changeKr.toFixed(2);
  document.getElementById('returnPercentResult').textContent =
    changePercent.toFixed(2);
  document.getElementById('returnCalculation').textContent =
    `(${end.toFixed(2)} - ${start.toFixed(2)}) / ${start.toFixed(2)} × 100 = ${changePercent.toFixed(2)}%`;

  triggerResultFeedback([
    document.getElementById('returnKrResult'),
    document.getElementById('returnPercentResult'),
  ]);
}

function calculateCagr() {
  const start = parseFloat(document.getElementById('cagrStart').value);
  const end = parseFloat(document.getElementById('cagrEnd').value);
  const years = parseFloat(document.getElementById('cagrYears').value);

  if (
    isNaN(start) ||
    isNaN(end) ||
    isNaN(years) ||
    start <= 0 ||
    end <= 0 ||
    years <= 0
  ) {
    alert('Vennligst fyll inn gyldige verdier. Start, slutt og år må være større enn 0.');
    return;
  }

  const cagr = (Math.pow(end / start, 1 / years) - 1) * 100;

  document.getElementById('cagrResult').textContent = cagr.toFixed(2);
  document.getElementById('cagrCalculation').textContent =
    `((${end.toFixed(2)} / ${start.toFixed(2)})^(1/${years.toFixed(2)}) - 1) × 100 = ${cagr.toFixed(2)}%`;

  triggerResultFeedback(document.getElementById('cagrResult'));
}

function calculateEffectiveRateCalculator() {
  const nominalRate = parseFloat(
    document.getElementById('effectiveNominalRate').value
  );
  const periods = parseFloat(document.getElementById('effectivePeriods').value);

  if (isNaN(nominalRate) || isNaN(periods) || periods <= 0) {
    alert('Vennligst fyll inn gyldige verdier. Antall perioder må være større enn 0.');
    return;
  }

  const effectiveRate =
    (Math.pow(1 + nominalRate / 100 / periods, periods) - 1) * 100;

  document.getElementById('effectiveRateResultCalc').textContent =
    effectiveRate.toFixed(2);
  document.getElementById('effectiveRateCalculation').textContent =
    `(1 + (${nominalRate.toFixed(2)} / 100) / ${periods})^${periods} - 1 = ${(effectiveRate / 100).toFixed(6)} (${effectiveRate.toFixed(2)}%)`;

  triggerResultFeedback(document.getElementById('effectiveRateResultCalc'));
}

function calculateInflation() {
  const amount = parseFloat(document.getElementById('inflationAmount').value);
  const rate = parseFloat(document.getElementById('inflationRate').value);
  const years = parseFloat(document.getElementById('inflationYears').value);

  if (isNaN(amount) || isNaN(rate) || isNaN(years) || years < 0 || amount < 0) {
    alert('Vennligst fyll inn gyldige verdier. Beløp må være 0 eller mer, og år må være 0 eller mer.');
    return;
  }

  const factor = Math.pow(1 + rate / 100, years);
  const futureValue = amount * factor;
  const presentValue = factor === 0 ? 0 : amount / factor;

  document.getElementById('inflationFutureValue').textContent =
    futureValue.toFixed(2);
  document.getElementById('inflationPresentValue').textContent =
    presentValue.toFixed(2);
  document.getElementById('inflationCalculation').textContent =
    `${amount.toFixed(2)} × (1 + ${rate.toFixed(2)} / 100)^${years.toFixed(2)} = ${futureValue.toFixed(2)}`;

  triggerResultFeedback([
    document.getElementById('inflationFutureValue'),
    document.getElementById('inflationPresentValue'),
  ]);
}

function calculateKpiAdjustment() {
  const price = parseFloat(document.getElementById('kpiPrice').value);
  const oldKpi = parseFloat(document.getElementById('kpiOld').value);
  const newKpi = parseFloat(document.getElementById('kpiNew').value);

  if (
    isNaN(price) ||
    isNaN(oldKpi) ||
    isNaN(newKpi) ||
    oldKpi <= 0 ||
    price < 0 ||
    newKpi < 0
  ) {
    alert('Vennligst fyll inn gyldige verdier. Pris og KPI ny må være 0 eller mer, KPI gammel må være større enn 0.');
    return;
  }

  const adjustedPrice = price * (newKpi / oldKpi);
  const percentChange = ((newKpi - oldKpi) / oldKpi) * 100;

  document.getElementById('kpiAdjustedPrice').textContent =
    adjustedPrice.toFixed(2);
  document.getElementById('kpiPercentChange').textContent =
    percentChange.toFixed(2);
  document.getElementById('kpiCalculation').textContent =
    `${price.toFixed(2)} × (${newKpi.toFixed(2)} / ${oldKpi.toFixed(2)}) = ${adjustedPrice.toFixed(2)}`;

  triggerResultFeedback([
    document.getElementById('kpiAdjustedPrice'),
    document.getElementById('kpiPercentChange'),
  ]);
}

function calculateBreakEven() {
  const fixedCosts = parseFloat(
    document.getElementById('breakEvenFixedCosts').value
  );
  const price = parseFloat(document.getElementById('breakEvenPrice').value);
  const variableCost = parseFloat(
    document.getElementById('breakEvenVariableCost').value
  );

  if (isNaN(fixedCosts) || isNaN(price) || isNaN(variableCost)) {
    alert('Vennligst fyll inn alle feltene');
    return;
  }

  if (fixedCosts < 0 || price <= 0 || variableCost < 0) {
    alert('Verdiene må være gyldige og større enn eller lik 0');
    return;
  }

  const contribution = price - variableCost;
  if (contribution <= 0) {
    alert('Salgspris må være høyere enn variable kostnader');
    return;
  }

  const unitsRaw = fixedCosts / contribution;
  // Liten margin mot avrundingsfeil i flyttall (f.eks. 625,0000001 skal ikke bli 626)
  const units = Math.ceil(unitsRaw - 1e-9);
  const revenue = units * price;

  const format = (value) => formatMoney(value);

  document.getElementById('breakEvenContribution').textContent =
    format(contribution);
  document.getElementById('breakEvenUnits').textContent =
    units.toLocaleString('no');
  document.getElementById('breakEvenRevenue').textContent =
    format(revenue);
  document.getElementById('breakEvenCalculation').textContent =
    `${fixedCosts.toFixed(2)} / (${price.toFixed(2)} - ${variableCost.toFixed(2)}) = ${unitsRaw.toFixed(2)} enheter (avrundet opp til ${units})`;

  triggerResultFeedback([
    document.getElementById('breakEvenContribution'),
    document.getElementById('breakEvenUnits'),
    document.getElementById('breakEvenRevenue'),
  ]);
}

function calculateSalaryIncrease() {
  const oldSalary = parseFloat(document.getElementById('salaryOld').value);
  const newSalary = parseFloat(document.getElementById('salaryNew').value);

  if (isNaN(oldSalary) || isNaN(newSalary) || oldSalary <= 0) {
    alert('Vennligst fyll inn gyldige lønnsverdier');
    return;
  }

  const increaseKr = newSalary - oldSalary;
  const increasePercent = (increaseKr / oldSalary) * 100;
  const format = (value) => Math.round(value).toLocaleString('no');

  document.getElementById('salaryIncreaseKr').textContent = format(increaseKr);
  document.getElementById('salaryIncreasePercent').textContent =
    increasePercent.toFixed(2).replace(/\.00$/, '');
  document.getElementById('salaryIncreaseCalculation').textContent =
    `( ${newSalary.toFixed(2)} - ${oldSalary.toFixed(2)} ) / ${oldSalary.toFixed(2)} * 100 = ${increasePercent.toFixed(2)}%`;

  triggerResultFeedback([
    document.getElementById('salaryIncreaseKr'),
    document.getElementById('salaryIncreasePercent'),
  ]);
}

function calculateSalaryBreakdown() {
  const annualSalary = parseFloat(document.getElementById('salaryAnnual').value);
  const weeklyHoursInput = document.getElementById('salaryWeeklyHours').value;
  const weeklyHours = weeklyHoursInput.trim() === ''
    ? 37.5
    : parseFloat(weeklyHoursInput);

  if (isNaN(annualSalary) || isNaN(weeklyHours)) {
    alert('Vennligst fyll inn gyldige lønnsverdier');
    return;
  }

  if (annualSalary <= 0 || weeklyHours <= 0) {
    alert('Årslønn og timer per uke må være større enn 0');
    return;
  }

  const monthlySalary = annualSalary / 12;
  const yearlyHours = weeklyHours * 52;
  const hourlySalary = annualSalary / yearlyHours;
  const tax = estimateWageTax(annualSalary);
  const netAnnual = annualSalary - tax.total;

  document.getElementById('salaryMonthlyResult').textContent = monthlySalary.toFixed(2);
  document.getElementById('salaryHourlyResult').textContent = hourlySalary.toFixed(2);
  document.getElementById('salaryNetMonthlyResult').textContent = (netAnnual / 12).toFixed(2);
  document.getElementById('salaryNetHourlyResult').textContent = (netAnnual / yearlyHours).toFixed(2);
  document.getElementById('salaryNetAnnualResult').textContent = netAnnual.toFixed(2);
  document.getElementById('salaryTaxResult').textContent = tax.total.toFixed(2);
  document.getElementById('salaryTaxPercent').textContent = formatPlain((tax.total / annualSalary) * 100, 1);
  document.getElementById('salaryBreakdownCalculation').textContent =
    `Måned: ${annualSalary.toFixed(2)} / 12 = ${monthlySalary.toFixed(2)}. Time: ${annualSalary.toFixed(2)} / (${weeklyHours.toFixed(2)} × 52) = ${hourlySalary.toFixed(2)}`;

  triggerResultFeedback([
    document.getElementById('salaryMonthlyResult'),
    document.getElementById('salaryHourlyResult'),
    document.getElementById('salaryNetMonthlyResult'),
    document.getElementById('salaryNetHourlyResult'),
    document.getElementById('salaryNetAnnualResult'),
    document.getElementById('salaryTaxResult'),
  ]);
}

function calculateGrossToNet() {
  const gross = parseFloat(document.getElementById('grossToNetGross').value);
  const taxRate = parseFloat(document.getElementById('grossToNetRate').value);

  if (isNaN(gross) || isNaN(taxRate) || gross < 0 || taxRate < 0) {
    alert('Vennligst fyll inn gyldige verdier.');
    return;
  }

  const tax = gross * (taxRate / 100);
  const net = gross - tax;

  document.getElementById('grossToNetTax').textContent = tax.toFixed(2);
  document.getElementById('grossToNetNet').textContent = net.toFixed(2);
  document.getElementById('grossToNetCalculation').textContent =
    `${gross.toFixed(2)} - (${gross.toFixed(2)} × ${taxRate.toFixed(2)}%) = ${net.toFixed(2)}`;

  triggerResultFeedback([
    document.getElementById('grossToNetTax'),
    document.getElementById('grossToNetNet'),
  ]);
}

function calculateTaxEstimate() {
  const income = parseFloat(document.getElementById('taxEstimateIncome').value);
  const deduction = parseFloat(document.getElementById('taxEstimateDeduction').value);
  const rate = parseFloat(document.getElementById('taxEstimateRate').value);

  if (isNaN(income) || isNaN(deduction) || isNaN(rate) || income < 0 || deduction < 0 || rate < 0) {
    alert('Vennligst fyll inn gyldige verdier.');
    return;
  }

  const taxableBase = Math.max(0, income - deduction);
  const annualTax = taxableBase * (rate / 100);
  const monthlyNet = (income - annualTax) / 12;

  document.getElementById('taxEstimateBase').textContent = taxableBase.toFixed(2);
  document.getElementById('taxEstimateTax').textContent = annualTax.toFixed(2);
  document.getElementById('taxEstimateMonthlyNet').textContent = monthlyNet.toFixed(2);
  document.getElementById('taxEstimateCalculation').textContent =
    `max(0, ${income.toFixed(2)} - ${deduction.toFixed(2)}) × ${rate.toFixed(2)}% = ${annualTax.toFixed(2)} i skatt per år`;

  triggerResultFeedback([
    document.getElementById('taxEstimateBase'),
    document.getElementById('taxEstimateTax'),
    document.getElementById('taxEstimateMonthlyNet'),
  ]);
}

function calculateOvertime() {
  const monthlySalary = parseFloat(document.getElementById('overtimeMonthlySalary').value);
  const weeklyHoursInput = document.getElementById('overtimeWeeklyHours').value;
  const weeklyHours = weeklyHoursInput.trim() === '' ? 37.5 : parseFloat(weeklyHoursInput);
  const overtimeHours = parseFloat(document.getElementById('overtimeHours').value);
  const overtimeRate = parseFloat(document.getElementById('overtimeRate').value);

  if (
    isNaN(monthlySalary) ||
    isNaN(weeklyHours) ||
    isNaN(overtimeHours) ||
    isNaN(overtimeRate) ||
    monthlySalary < 0 ||
    weeklyHours <= 0 ||
    overtimeHours < 0 ||
    overtimeRate < 0
  ) {
    alert('Vennligst fyll inn gyldige verdier.');
    return;
  }

  const annualSalary = monthlySalary * 12;
  const hourlyRate = annualSalary / (weeklyHours * 52);
  const overtimeHourly = hourlyRate * (1 + overtimeRate / 100);
  const overtimeTotal = overtimeHourly * overtimeHours;

  document.getElementById('overtimeHourly').textContent = hourlyRate.toFixed(2);
  document.getElementById('overtimeHourlyWithRate').textContent = overtimeHourly.toFixed(2);
  document.getElementById('overtimeTotal').textContent = overtimeTotal.toFixed(2);
  document.getElementById('overtimeCalculation').textContent =
    `${hourlyRate.toFixed(2)} × (1 + ${overtimeRate.toFixed(2)}%) × ${overtimeHours.toFixed(2)} = ${overtimeTotal.toFixed(2)}`;

  triggerResultFeedback([
    document.getElementById('overtimeHourly'),
    document.getElementById('overtimeHourlyWithRate'),
    document.getElementById('overtimeTotal'),
  ]);
}

function calculateEmployerCost() {
  const salary = parseFloat(document.getElementById('employerSalary').value);
  const agaRate = parseFloat(document.getElementById('employerAgaRate').value);
  const otpRate = parseFloat(document.getElementById('employerOtpRate').value);
  const otherCost = parseFloat(document.getElementById('employerOtherCost').value);

  if (
    isNaN(salary) ||
    isNaN(agaRate) ||
    isNaN(otpRate) ||
    isNaN(otherCost) ||
    salary < 0 ||
    agaRate < 0 ||
    otpRate < 0 ||
    otherCost < 0
  ) {
    alert('Vennligst fyll inn gyldige verdier.');
    return;
  }

  const agaAmount = salary * (agaRate / 100);
  const otpAmount = salary * (otpRate / 100);
  const totalCost = salary + agaAmount + otpAmount + otherCost;

  document.getElementById('employerAgaAmount').textContent = agaAmount.toFixed(2);
  document.getElementById('employerOtpAmount').textContent = otpAmount.toFixed(2);
  document.getElementById('employerTotalCost').textContent = totalCost.toFixed(2);
  document.getElementById('employerCostCalculation').textContent =
    `${salary.toFixed(2)} + ${agaAmount.toFixed(2)} + ${otpAmount.toFixed(2)} + ${otherCost.toFixed(2)} = ${totalCost.toFixed(2)}`;

  triggerResultFeedback([
    document.getElementById('employerAgaAmount'),
    document.getElementById('employerOtpAmount'),
    document.getElementById('employerTotalCost'),
  ]);
}

// Initialize calculation on page load
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('principalAmount')) calculateInterest();
});

// Neon wand cursor with tail
(function initWandCursor() {
  if (!window.matchMedia || !window.matchMedia('(pointer: fine)').matches) {
    return;
  }

  const canvas = document.createElement('canvas');
  canvas.className = 'lava-cursor';
  const ctx = canvas.getContext('2d');
  document.body.appendChild(canvas);

  const wand = document.createElement('div');
  wand.className = 'wand-cursor';
  document.body.appendChild(wand);

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize);

  const trailLength = 28;
  const tailStartDistance = 22;
  const pointer = {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  };
  const direction = { x: 1, y: 0 };
  const target = {
    x: pointer.x - direction.x * tailStartDistance,
    y: pointer.y - direction.y * tailStartDistance,
  };
  const trail = Array.from({ length: trailLength }, () => ({ ...target }));

  window.addEventListener('mousemove', (event) => {
    const deltaX = event.clientX - pointer.x;
    const deltaY = event.clientY - pointer.y;
    const distance = Math.hypot(deltaX, deltaY);

    if (distance > 1) {
      direction.x = deltaX / distance;
      direction.y = deltaY / distance;
    }

    pointer.x = event.clientX;
    pointer.y = event.clientY;
    target.x = pointer.x - direction.x * tailStartDistance;
    target.y = pointer.y - direction.y * tailStartDistance;
  });

  const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Keep the start of the tail behind the pointer's movement direction.
    trail[0].x = target.x;
    trail[0].y = target.y;
    for (let i = 1; i < trail.length; i += 1) {
      trail[i].x += (trail[i - 1].x - trail[i].x) * 0.25;
      trail[i].y += (trail[i - 1].y - trail[i].y) * 0.25;
    }

    // Draw neon tail as a glowing line
    ctx.lineCap = 'round';
    for (let i = trail.length - 1; i >= 1; i -= 1) {
      const t = i / trail.length;
      const alpha = Math.max(0, 0.9 - t * 0.85);
      const width = 3.5 * (1 - t) + 0.75;
      ctx.strokeStyle = `rgba(149, 240, 169, ${alpha})`;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(trail[i].x, trail[i].y);
      ctx.lineTo(trail[i - 1].x, trail[i - 1].y);
      ctx.stroke();
    }

    // Move wand element
    wand.style.transform = `translate(${trail[0].x}px, ${trail[0].y}px) rotate(-20deg)`;

    requestAnimationFrame(draw);
  };

  draw();
})();

// Prosent av prosent
function calculatePercentOfPercent() {
  const basePercent = parseFloat(
    document.getElementById('basePercent').value
  );
  const percentOfPercent = parseFloat(
    document.getElementById('percentOfPercent').value
  );

  if (isNaN(basePercent) || isNaN(percentOfPercent)) {
    alert('Vennligst fyll inn begge prosenter');
    return;
  }

  const result = (basePercent * percentOfPercent) / 100;
  document.getElementById('percentOfPercentResult').textContent =
    result.toFixed(2).replace(/\.00$/, '');
  document.getElementById('percentOfPercentCalculation').textContent =
    `${percentOfPercent}% av ${basePercent}% = ${result.toFixed(2)}%`;

  triggerResultFeedback(
    document.getElementById('percentOfPercentResult')
  );
}

function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const temp = y;
    y = x % y;
    x = temp;
  }
  return x;
}

function formatDecimal(value) {
  const fixed = value.toFixed(6).replace(/0+$/, '').replace(/\.$/, '');
  return fixed.replace('.', ',');
}

// Prosent til desimal og brøk
function calculatePercentToDecimalFraction() {
  const rawValue = document.getElementById('percentInput').value;
  const normalized = rawValue.replace(',', '.');
  const percent = parseFloat(normalized);

  if (isNaN(percent)) {
    alert('Vennligst fyll inn en prosentverdi');
    return;
  }

  const decimal = percent / 100;
  const decimalText = formatDecimal(decimal);

  const decimalPlaces = normalized.includes('.')
    ? normalized.split('.')[1].length
    : 0;
  const scale = Math.pow(10, decimalPlaces);
  const numerator = Math.round(percent * scale);
  const denominator = 100 * scale;
  const divisor = gcd(numerator, denominator) || 1;
  const simplifiedNumerator = numerator / divisor;
  const simplifiedDenominator = denominator / divisor;

  document.getElementById('percentDecimalResult').textContent = decimalText;
  document.getElementById('percentFractionResult').textContent =
    `${simplifiedNumerator}/${simplifiedDenominator}`;
  document.getElementById('percentToFractionCalculation').textContent =
    `${percent}% = ${decimalText} = ${simplifiedNumerator}/${simplifiedDenominator}`;

  triggerResultFeedback([
    document.getElementById('percentDecimalResult'),
    document.getElementById('percentFractionResult'),
  ]);
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

let sequentialQuizState = null;

function addPedagogicalExamples() {
  const examples = {
    'trekk-fra-prosent-på-et-beløp': {
      task: 'En vare koster 500 kr og settes ned med 15 %. Hva blir den nye prisen?',
      method: 'Finn først avslaget: 500 × 15 / 100 = 75 kr. Trekk deretter avslaget fra prisen: 500 kr − 75 kr = 425 kr.',
      alternative: 'Et avslag på 15 % betyr at 85 % av prisen gjenstår. Regn derfor 500 kr × 0,85 = 425 kr.',
    },
    'prosentøkning-fra-verdi-a-til-verdi-b': {
      task: 'En verdi øker fra 200 til 250. Hvor mange prosent er økningen?',
      method: 'Finn først forskjellen: 250 − 200 = 50. Sammenlign så økningen med startverdien: 50 / 200 × 100 = 25 %.',
      alternative: 'Del sluttverdien på startverdien: 250 / 200 = 1,25. Faktoren 1,25 betyr 25 % økning.',
    },
    'prosentnedgang-fra-verdi-a-til-verdi-b': {
      task: 'En verdi går ned fra 250 til 200. Hvor mange prosent er nedgangen?',
      method: 'Finn først forskjellen: 250 − 200 = 50. Del deretter nedgangen på startverdien: 50 / 250 × 100 = 20 %.',
      alternative: '200 er 80 % av 250. Da er resten, 100 % − 80 %, en nedgang på 20 %.',
    },
    'hvor-mye-må-verdien-stige-for-å-hente-inn-et-fall': {
      task: 'En verdi faller med 20 %. Hvor mye må den øke for å komme tilbake til utgangspunktet?',
      method: 'Tenk deg at verdien starter på 100. Etter et fall på 20 % er den 80. Den må da øke 20 fra 80 til 100: 20 / 80 × 100 = 25 %.',
      alternative: 'Bruk formelen nedgang / (100 − nedgang) × 100: 20 / 80 × 100 = 25 %.',
    },
    'finn-total-fra-prosent-omvendt-prosent': {
      task: 'En pris på 625 kr inkluderer en økning på 25 %. Hva var prisen før økningen?',
      method: '25 % økning betyr at 625 kr er 125 % av den opprinnelige prisen. Del derfor på 1,25: 625 / 1,25 = 500 kr.',
      alternative: 'Prøv baklengs: 25 % av 500 kr er 125 kr. Da gir 500 kr + 125 kr = 625 kr.',
    },
    'finn-prosentandel-av-totalen': {
      task: '45 av 180 skal uttrykkes i prosent. Hvor stor andel er det?',
      method: 'Del delen på totalen og gang med 100: 45 / 180 × 100 = 25 %.',
      alternative: '180 delt i fire like deler er 45. Én av fire like deler er en fjerdedel, altså 25 %.',
    },
    'hvordan-regne-ut-rabatt': {
      task: 'En vare koster 1 000 kr og har 25 % rabatt. Hva blir den nye prisen?',
      method: 'Finn rabatten først: 1 000 × 25 / 100 = 250 kr. Trekk så rabatten fra prisen: 1 000 kr − 250 kr = 750 kr.',
      alternative: 'Etter 25 % rabatt gjenstår 75 % av prisen. Regn derfor 1 000 kr × 0,75 = 750 kr.',
    },
    'finn-delen-av-tallet': {
      task: 'Hva er 15 % av 200?',
      method: 'Gjør prosenten om til desimaltall: 15 % = 0,15. Regn deretter 200 × 0,15 = 30.',
      alternative: 'Finn 10 % og 5 % hver for seg: 10 % av 200 er 20, og 5 % er 10. Til sammen er 15 % lik 30.',
    },
    'prosentpoeng-endring': {
      task: 'En andel øker fra 20 % til 27 %. Hva er endringen i prosentpoeng?',
      method: 'Prosentpoeng er den direkte forskjellen mellom prosentene: 27 % − 20 % = 7 prosentpoeng.',
      alternative: 'Skal du finne relativ prosentvis endring i stedet, regner du 7 / 20 × 100 = 35 %. Prosentpoeng og prosentvis endring er altså ikke det samme.',
    },
    'prosentfordeling': {
      task: 'Tre verdier er 30, 50 og 20. Hvor stor prosentandel utgjør hver verdi?',
      method: 'Finn totalen først: 30 + 50 + 20 = 100. Del så hver verdi på totalen: 30 / 100 = 30 %, 50 / 100 = 50 % og 20 / 100 = 20 %.',
      alternative: 'Når totalen er 100, er hver verdi allerede den samme som prosentandelen. Dette er en rask kontroll av svaret.',
    },
    'prosent-av-prosent': {
      task: 'Hva er 20 % av 15 %?',
      method: 'Gang prosentene og del på 100: 15 × 20 / 100 = 3 %. Resultatet er en del av den opprinnelige helheten.',
      alternative: 'Skriv prosentene som desimaltall: 0,15 × 0,20 = 0,03. Desimaltallet 0,03 er 3 %.',
    },
    'prosent-til-desimal-og-brøk': {
      task: 'Gjør 12,5 % om til både desimaltall og brøk.',
      method: 'Del prosenten på 100: 12,5 / 100 = 0,125. Som brøk blir det 125 / 1 000, som kan forkortes til 1 / 8.',
      alternative: 'Flytt desimaltegnet to plasser til venstre: 12,5 % blir 0,125. Deretter kan du skrive 0,125 som en brøk.',
    },
    'påslag-og-marginkalkulator': {
      task: 'En vare har innkjøpspris 100 kr og skal ha 25 % påslag. Hva blir salgsprisen?',
      method: 'Finn påslaget først: 100 × 25 / 100 = 25 kr. Legg påslaget til innkjøpsprisen: 100 kr + 25 kr = 125 kr.',
      alternative: 'Bruk vekstfaktor: 100 kr × 1,25 = 125 kr. Husk at påslag regnes av innkjøpsprisen, mens margin regnes av salgsprisen.',
    },
    'mva-kalkulator': {
      task: 'Et beløp uten MVA er 1 000 kr. Hva blir beløpet med 25 % MVA?',
      method: 'Finn MVA-beløpet først: 1 000 × 25 / 100 = 250 kr. Legg det til: 1 000 kr + 250 kr = 1 250 kr.',
      alternative: '25 % MVA gir faktoren 1,25. Regn derfor 1 000 kr × 1,25 = 1 250 kr.',
    },
    'feriepengekalkulator': {
      task: 'Feriepengegrunnlaget (lønnen i fjor) er 660 000 kr og satsen er 12 %. Hvor mye blir feriepengene før eventuelle lønnstrekk?',
      method: 'Regn feriepengene først: 660 000 × 12 / 100 = 79 200 kr. Eventuelt trekk i månedslønn vises separat, slik at du ser forskjellen på brutto feriepenger og netto utbetaling.',
      alternative: 'Bruk desimalformen 0,12: 660 000 kr × 0,12 = 79 200 kr. Fjern avmerkingen for lønnstrekk hvis du bare vil se feriepengene.',
    },
    'lånekalkulator': {
      task: 'Du låner 2 500 000 kr med 4,5 % rente over 25 år. Hva blir den omtrentlige månedlige kostnaden?',
      method: 'Kalkulatoren deler den årlige renten i månedlige renter og fordeler lånet over 25 × 12 = 300 betalinger. Hver betaling dekker både renter og avdrag.',
      alternative: 'Bruk effektiv rente når du sammenligner lån. Den tar hensyn til hvor ofte renten legges til, mens månedskostnaden beregnes fra den nominelle renten.',
    },
    'renters-rente-kalkulator': {
      task: 'Du setter inn 100 000 kr til 5 % rente i 10 år, med månedlig rentetilskriving. Hvor mye vokser beløpet til?',
      method: 'Månedsrenten er 5 % / 12. Den legges til 12 × 10 = 120 ganger, slik at du også får rente på tidligere opptjent rente.',
      alternative: 'Med årlig tilskriving kan du tenke 100 000 × 1,05^10. Månedlig tilskriving gir litt høyere beløp fordi renten legges til oftere.',
    },
    'månedssparing': {
      task: 'Du starter med 50 000 kr og sparer 2 000 kr hver måned i 10 år, med 6 % årlig avkastning. Hvor mye kan sparingen vokse til?',
      method: 'Startbeløpet får avkastning gjennom hele perioden. Hver månedlige innbetaling får også avkastning, men i ulikt antall måneder.',
      alternative: 'Del årsrenten på 12 for å få månedlig rente. Kalkulatoren legger til månedssparingen etter hver måned, slik at den får rente frem til sluttdatoen.',
    },
    'sparemål': {
      task: 'Du vil ha 500 000 kr om 8 år. Du har 50 000 kr fra før og forventer 5 % årlig avkastning. Hvor mye må du spare hver måned?',
      method: 'Først beregnes hva startbeløpet kan vokse til. Resten av målet fordeles deretter på månedlige innbetalinger som også får avkastning.',
      alternative: 'Uten avkastning deler du manglende beløp på antall måneder. Med avkastning blir nødvendig månedsbeløp lavere fordi pengene får vokse underveis.',
    },
    'break-even-kalkulator-dekningspunkt': {
      task: 'Faste kostnader er 120 000 kr. Salgspris er 500 kr og variable kostnader er 300 kr per enhet. Hvor mange enheter må selges?',
      method: 'Finn dekningsbidraget først: 500 kr − 300 kr = 200 kr per enhet. Del så faste kostnader på dekningsbidraget: 120 000 / 200 = 600 enheter.',
      alternative: 'Kontroller svaret: 600 enheter × 200 kr i dekningsbidrag = 120 000 kr. Da er de faste kostnadene dekket.',
    },
    'lønnsøkning-i-kroner-og-prosent': {
      task: 'Årslønnen øker fra 550 000 kr til 590 000 kr. Hvor stor er lønnsøkningen?',
      method: 'Finn økningen i kroner først: 590 000 kr − 550 000 kr = 40 000 kr. Del så på gammel lønn: 40 000 / 550 000 × 100 = 7,27 %.',
      alternative: 'Del ny lønn på gammel lønn: 590 000 / 550 000 = 1,0727. Faktoren over 1 viser en økning på 7,27 %.',
    },
    'avkastning-kalkulator': {
      task: 'En investering øker fra 100 000 kr til 124 000 kr. Hva er avkastningen?',
      method: 'Finn gevinsten først: 124 000 kr − 100 000 kr = 24 000 kr. Del gevinsten på startverdien: 24 000 / 100 000 × 100 = 24 %.',
      alternative: 'Sluttverdien er 1,24 ganger startverdien: 124 000 / 100 000 = 1,24. Det tilsvarer 24 % avkastning.',
    },
    'cagr-kalkulator-årlig-vekstrate': {
      task: 'En investering vokser fra 100 000 kr til 180 000 kr på 8 år. Hva er gjennomsnittlig årlig vekst?',
      method: 'Finn total vekstfaktor: 180 000 / 100 000 = 1,8. Finn så den årlige faktoren: 1,8^(1/8), trekk fra 1 og gang med 100.',
      alternative: 'Ikke del samlet vekst på 80 % rett på 8. CAGR tar hensyn til renters rente og gir derfor et mer riktig årlig gjennomsnitt.',
    },
    'effektiv-rente-kalkulator': {
      task: 'Nominell rente er 6 % og renten legges til hver måned. Hva blir effektiv årlig rente?',
      method: 'Månedsrenten er 6 % / 12 = 0,5 %. La den vokse i 12 måneder: (1 + 0,005)^12 − 1. Resultatet er den effektive årlige renten.',
      alternative: 'Effektiv rente er best når du sammenligner lån og sparing, fordi den inkluderer virkningen av at renten legges til flere ganger i året.',
    },
    'inflasjonskalkulator': {
      task: 'Et beløp på 10 000 kr påvirkes av 2,5 % årlig inflasjon i 5 år. Hva tilsvarer beløpet om fem år?',
      method: 'Hvert år ganges beløpet med 1,025. Over fem år blir det 10 000 × 1,025^5.',
      alternative: 'Du kan også regne år for år: start med 10 000 kr, legg til 2,5 %, og bruk det nye beløpet som utgangspunkt neste år.',
    },
    'prisjustering-kpi': {
      task: 'En pris på 5 000 kr skal justeres når KPI går fra 120 til 135,5. Hva blir den justerte prisen?',
      method: 'Finn endringsfaktoren ved å dele ny KPI på gammel KPI: 135,5 / 120. Gang deretter prisen med denne faktoren.',
      alternative: 'Finn først prosentendringen i KPI: (135,5 − 120) / 120 × 100. Legg så den samme prosentvise økningen til prisen.',
    },
    'årslønn-til-månedslønn-og-timeslønn': {
      task: 'Årslønnen er 720 000 kr og arbeidsuken er 37,5 timer. Hva tilsvarer det per måned og time, før og etter skatt?',
      method: 'Månedslønn er årslønn delt på 12: 720 000 / 12 = 60 000 kr. Timelønn finnes ved å dele på 37,5 × 52 arbeidstimer i året.',
      alternative: 'Regn først antall timer i året: 37,5 × 52 = 1 950. Del deretter 720 000 kr på 1 950 for å finne timelønnen.',
    },
    'brutto-til-netto': {
      task: 'Bruttolønnen er 55 000 kr og skatten er 30 %. Hva blir nettolønnen?',
      method: 'Finn skatten først: 55 000 × 30 / 100 = 16 500 kr. Trekk skatten fra bruttolønnen: 55 000 kr − 16 500 kr = 38 500 kr.',
      alternative: 'Etter 30 % skatt gjenstår 70 %. Regn derfor 55 000 kr × 0,70 = 38 500 kr.',
    },
    'skattekalkulator-forenklet': {
      task: 'Årsinntekten er 720 000 kr, fradraget er 100 000 kr og skattesatsen er 32 %. Hva blir et forenklet skatteestimat?',
      method: 'Finn skattegrunnlaget først: 720 000 kr − 100 000 kr = 620 000 kr. Skatten er så 620 000 × 32 / 100 = 198 400 kr.',
      alternative: 'Trekk estimert skatt fra inntekten og del på 12 for et anslag på netto per måned. Kalkulatoren er forenklet og erstatter ikke et offisielt skatteoppgjør.',
    },
    'overtidskalkulator': {
      task: 'Månedslønnen er 50 000 kr, arbeidsuken er 37,5 timer, du jobber 12 overtidstimer og tillegget er 50 %. Hva blir overtidsbetalingen?',
      method: 'Finn først timelønn fra årslønn og arbeidstimer per år. Legg så til 50 % på timelønnen og gang den nye satsen med 12 overtidstimer.',
      alternative: 'Ved 50 % tillegg er overtidssatsen 1,5 ganger vanlig timelønn. Du kan derfor regne timelønn × 1,5 × antall overtidstimer.',
    },
    'arbeidsgiverkostnad': {
      task: 'Årslønnen er 650 000 kr. Arbeidsgiveravgiften er 14,1 %, OTP er 2 % og andre kostnader er 15 000 kr. Hva koster medarbeideren totalt?',
      method: 'Regn arbeidsgiveravgift og OTP hver for seg av lønnen. Legg deretter lønn, arbeidsgiveravgift, OTP og andre kostnader sammen.',
      alternative: 'Se på kostnaden som lønn × (1 + 0,141 + 0,02), og legg deretter til øvrige kostnader. Da blir det tydelig hvilke deler som er prosentbaserte.',
    },
  };

  Object.entries(examples).forEach(([calculatorId, example]) => {
    const calculator = document.getElementById(calculatorId);
    const exampleBody = calculator?.querySelector('.example-body');
    const applyButton = exampleBody?.querySelector('.example-apply');
    if (!exampleBody || !applyButton) return;

    exampleBody.querySelectorAll('.example-text').forEach((paragraph) => {
      paragraph.remove();
    });

    [
      ['Oppgave:', example.task],
      ['Slik regner du:', example.method],
      ['Alternativ metode:', example.alternative],
    ].forEach(([label, text]) => {
      const paragraph = document.createElement('p');
      const strong = document.createElement('strong');
      strong.textContent = label;
      paragraph.className = 'example-text';
      paragraph.append(strong, document.createTextNode(` ${text}`));
      exampleBody.insertBefore(paragraph, applyButton);
    });
  });

  document.querySelectorAll('details.example > summary').forEach((summary) => {
    summary.textContent = 'Se forklart eksempel';
  });
}

function formatPedagogicalNumber(value) {
  if (!Number.isFinite(value)) return '';

  // Små tall som faktorer (0,102 og 1,025) trenger flere desimaler for å stemme.
  const decimals = Math.abs(value) < 10 ? 4 : 2;
  return value
    .toLocaleString('nb-NO', {
      maximumFractionDigits: decimals,
      minimumFractionDigits: 0,
    })
    .replace(/\u00A0/g, ' ');
}

function getPedagogicalCalculation(calculatorId) {
  // Feltene viser tall med mellomrom og komma («600 000», «12,5»), så de må normaliseres.
  const value = (id) => {
    const rawValue = document.getElementById(id)?.value;
    if (rawValue === undefined || rawValue.trim() === '') return Number.NaN;
    const normalized = normalizeNumericString(rawValue);
    return /^-?\d+(?:\.\d+)?$/.test(normalized) ? Number(normalized) : Number.NaN;
  };
  const number = formatPedagogicalNumber;
  const calculation = (simple, alternative) => ({ simple, alternative });

  switch (calculatorId) {
    case 'legg-til-prosent-på-et-beløp': {
      const amount = value('addPercentAmount');
      const percent = value('addPercentRate');
      if (!Number.isFinite(amount) || !Number.isFinite(percent)) return null;
      const change = amount * percent / 100;
      const result = amount + change;
      return calculation(
        `Finn ${number(percent)} % av ${number(amount)} kr: ${number(amount)} × ${number(percent)} / 100 = ${number(change)} kr. Legg til: ${number(amount)} kr + ${number(change)} kr = ${number(result)} kr.`,
        `${number(percent)} % mer betyr ${number(100 + percent)} % av beløpet: ${number(amount)} kr × ${number(1 + percent / 100)} = ${number(result)} kr.`
      );
    }
    case 'trekk-fra-prosent-på-et-beløp': {
      const amount = value('subtractPercentAmount');
      const percent = value('subtractPercentRate');
      if (!Number.isFinite(amount) || !Number.isFinite(percent)) return null;
      const change = amount * percent / 100;
      const result = amount - change;
      return calculation(
        `Finn ${number(percent)} % av ${number(amount)} kr: ${number(amount)} × ${number(percent)} / 100 = ${number(change)} kr. Trekk fra: ${number(amount)} kr − ${number(change)} kr = ${number(result)} kr.`,
        `${number(percent)} % mindre betyr at ${number(100 - percent)} % blir igjen: ${number(amount)} kr × ${number(1 - percent / 100)} = ${number(result)} kr.`
      );
    }
    case 'prosentøkning-fra-verdi-a-til-verdi-b': {
      const from = value('increaseInitialValue');
      const to = value('increaseFinalValue');
      if (!Number.isFinite(from) || !Number.isFinite(to) || from === 0) return null;
      const change = to - from;
      const result = change / from * 100;
      return calculation(
        `${number(to)} − ${number(from)} = ${number(change)}. Deretter: ${number(change)} / ${number(from)} × 100 = ${number(result)} %.`,
        `${number(to)} / ${number(from)} = ${number(to / from)}. Faktoren over 1 gir ${number(result)} % økning.`
      );
    }
    case 'prosentnedgang-fra-verdi-a-til-verdi-b': {
      const from = value('decreaseInitialValue');
      const to = value('decreaseFinalValue');
      if (!Number.isFinite(from) || !Number.isFinite(to) || from === 0) return null;
      const change = from - to;
      const result = change / from * 100;
      return calculation(
        `${number(from)} − ${number(to)} = ${number(change)}. Deretter: ${number(change)} / ${number(from)} × 100 = ${number(result)} %.`,
        `${number(to)} / ${number(from)} = ${number(to / from)}. Det betyr at ${number(100 - result)} % gjenstår, altså ${number(result)} % nedgang.`
      );
    }
    case 'hvor-mye-må-verdien-stige-for-å-hente-inn-et-fall': {
      const drop = value('recoveryDropPercent');
      if (!Number.isFinite(drop) || drop < 0 || drop >= 100) return null;
      const remaining = 100 - drop;
      const recovery = drop / remaining * 100;
      return calculation(
        `Start med 100. Etter ${number(drop)} % nedgang er verdien ${number(remaining)}. ${number(drop)} / ${number(remaining)} × 100 = ${number(recovery)} %.`,
        `Gjenopprettingsfaktoren er 100 / ${number(remaining)} = ${number(100 / remaining)}. Det tilsvarer ${number(recovery)} % økning.`
      );
    }
    case 'finn-total-fra-prosent-omvendt-prosent': {
      const finalValue = value('reverseFinalValue');
      const percent = value('reversePercent');
      if (!Number.isFinite(finalValue) || !Number.isFinite(percent)) return null;
      const factor = reversePercentMode === 'increaseIncluded'
        ? 1 + percent / 100
        : 1 - percent / 100;
      if (factor <= 0) return null;
      const original = finalValue / factor;
      const operation = reversePercentMode === 'increaseIncluded' ? '+' : '−';
      return calculation(
        `${number(percent)} % betyr faktoren ${number(factor)}. ${number(finalValue)} / ${number(factor)} = ${number(original)}.`,
        `${number(finalValue)} / (1 ${operation} ${number(percent)} / 100) = ${number(original)}.`
      );
    }
    case 'finn-prosentandel-av-totalen': {
      const part = value('partValue');
      const total = value('totalValue');
      if (!Number.isFinite(part) || !Number.isFinite(total) || total === 0) return null;
      const result = part / total * 100;
      return calculation(
        `Del delen på totalen: ${number(part)} / ${number(total)} = ${number(part / total)}. Gang deretter med 100: ${number(result)} %.`,
        `${number(part)} / ${number(total)} × 100 = ${number(result)} %.`
      );
    }
    case 'hvordan-regne-ut-rabatt': {
      const price = value('originalPrice');
      const percent = value('discountPercentage');
      if (!Number.isFinite(price) || !Number.isFinite(percent)) return null;
      const discount = price * percent / 100;
      const result = price - discount;
      return calculation(
        `${number(price)} × ${number(percent)} / 100 = ${number(discount)}. Deretter: ${number(price)} − ${number(discount)} = ${number(result)}.`,
        `Etter ${number(percent)} % rabatt gjenstår ${number(100 - percent)} %. ${number(price)} × ${number(1 - percent / 100)} = ${number(result)}.`
      );
    }
    case 'finn-delen-av-tallet': {
      const whole = value('baseNumber');
      const percent = value('percentageValue');
      if (!Number.isFinite(whole) || !Number.isFinite(percent)) return null;
      const result = whole * percent / 100;
      return calculation(
        `${number(percent)} / 100 = ${number(percent / 100)}. Deretter: ${number(whole)} × ${number(percent / 100)} = ${number(result)}.`,
        `${number(whole)} × ${number(percent)} / 100 = ${number(result)}.`
      );
    }
    case 'prosentpoeng-endring': {
      const from = value('initialPercentage');
      const to = value('finalPercentage');
      if (!Number.isFinite(from) || !Number.isFinite(to)) return null;
      const points = to - from;
      const relative = from === 0 ? 0 : points / Math.abs(from) * 100;
      return calculation(
        `Prosentpoeng er forskjellen: ${number(to)} % − ${number(from)} % = ${number(points)} prosentpoeng.`,
        `Relativ endring er noe annet: ${number(points)} / ${number(from)} × 100 = ${number(relative)} %.`
      );
    }
    case 'prosentfordeling': {
      const values = [...document.querySelectorAll('#prosentfordeling .value-input')]
        .map((input) => Number(input.value));
      if (!values.length || values.some((current) => !Number.isFinite(current))) return null;
      const total = values.reduce((sum, current) => sum + current, 0);
      if (total === 0) return null;
      const shares = values.map((current) => current / total * 100);
      return calculation(
        `Legg først sammen verdiene: ${values.map(number).join(' + ')} = ${number(total)}. Del så hver verdi på ${number(total)} og gang med 100.`,
        `${values.map((current, index) => `${number(current)} / ${number(total)} × 100 = ${number(shares[index])} %`).join('. ')}.`
      );
    }
    case 'prosent-av-prosent': {
      const first = value('basePercent');
      const second = value('percentOfPercent');
      if (!Number.isFinite(first) || !Number.isFinite(second)) return null;
      const result = first * second / 100;
      return calculation(
        `${number(first)} × ${number(second)} / 100 = ${number(result)} %.`,
        `${number(first / 100)} × ${number(second / 100)} = ${number(result / 100)}, som er ${number(result)} %.`
      );
    }
    case 'prosent-til-desimal-og-brøk': {
      const percent = value('percentInput');
      if (!Number.isFinite(percent)) return null;
      const decimal = percent / 100;
      return calculation(
        `Del på 100: ${number(percent)} / 100 = ${number(decimal)}.`,
        `Flytt desimaltegnet to plasser til venstre: ${number(percent)} % = ${number(decimal)}.`
      );
    }
    case 'påslag-og-marginkalkulator': {
      const cost = value('costPrice');
      const percent = value('percentageInput');
      if (!Number.isFinite(cost) || !Number.isFinite(percent)) return null;
      if (calculationType === 'margin') {
        const factor = 1 - percent / 100;
        if (factor <= 0) return null;
        const price = cost / factor;
        return calculation(
          `Ved ${number(percent)} % margin utgjør innkjøpsprisen ${number(100 - percent)} % av salgsprisen. ${number(cost)} / ${number(factor)} = ${number(price)}.`,
          `${number(cost)} / (1 − ${number(percent / 100)}) = ${number(price)}.`
        );
      }
      const gain = cost * percent / 100;
      const price = cost + gain;
      return calculation(
        `${number(cost)} × ${number(percent)} / 100 = ${number(gain)}. Deretter: ${number(cost)} + ${number(gain)} = ${number(price)}.`,
        `${number(cost)} × ${number(1 + percent / 100)} = ${number(price)}.`
      );
    }
    case 'mva-kalkulator': {
      const amount = value('baseAmount');
      const selectedRate = document.getElementById('taxRate')?.value;
      const rate = selectedRate === 'custom' ? value('customTaxRate') : Number(selectedRate);
      if (!Number.isFinite(amount) || !Number.isFinite(rate)) return null;
      const factor = 1 + rate / 100;
      if (taxCalculationType === 'removeTax') {
        const excl = amount / factor;
        return calculation(
          `${number(amount)} kr inkluderer ${number(rate)} % MVA. Del på ${number(factor)}: ${number(amount)} / ${number(factor)} = ${number(excl)}.`,
          `${number(amount)} / (1 + ${number(rate)} / 100) = ${number(excl)}.`
        );
      }
      const tax = amount * rate / 100;
      const incl = amount + tax;
      return calculation(
        `${number(amount)} × ${number(rate)} / 100 = ${number(tax)}. Deretter: ${number(amount)} + ${number(tax)} = ${number(incl)}.`,
        `${number(amount)} × ${number(factor)} = ${number(incl)}.`
      );
    }
    case 'feriepengekalkulator': {
      const base = value('holidayBase');
      const selectedRate = document.getElementById('holidayRate')?.value;
      const rate = selectedRate === 'custom' ? value('holidayCustomRate') : Number(selectedRate);
      if (!Number.isFinite(base) || !Number.isFinite(rate)) return null;
      const result = base * rate / 100;
      if (document.getElementById('holidayOver60')?.checked) {
        const sixG = value('holidaySixG');
        const extraBase = Number.isFinite(sixG) ? Math.min(base, sixG) : base;
        const extra = extraBase * 2.3 / 100;
        return calculation(
          `${number(base)} × ${number(rate)} / 100 = ${number(result)}. Ekstra for 60 år og eldre: ${number(extraBase)} × 2,3 / 100 = ${number(extra)}. Til sammen ${number(result + extra)} kr i feriepenger.`,
          `${number(base)} × ${number(rate / 100)} + ${number(extraBase)} × 0,023 = ${number(result + extra)}.`
        );
      }
      return calculation(
        `${number(base)} × ${number(rate)} / 100 = ${number(result)} i feriepenger før eventuelt lønnstrekk.`,
        `${number(base)} × ${number(rate / 100)} = ${number(result)}.`
      );
    }
    case 'lånekalkulator': {
      const principal = value('principalAmount');
      const rate = value('interestRate');
      const years = value('timePeriod');
      if (!Number.isFinite(principal) || !Number.isFinite(rate) || !Number.isFinite(years)) return null;
      const nominalRate = loanRateType === 'effective' ? effectiveToNominalRate(rate) : rate;
      const monthlyRate = nominalRate / 100 / 12;
      const payments = years * 12;
      const payment = monthlyRate === 0
        ? principal / payments
        : principal * (monthlyRate * Math.pow(1 + monthlyRate, payments)) / (Math.pow(1 + monthlyRate, payments) - 1);
      return calculation(
        `Lånet fordeles over ${number(payments)} måneder. Månedlig rente er ${number(monthlyRate * 100)} %, og månedsbeløpet blir ${number(payment)} kr.`,
        `Annuitetsformel med månedsrente r = ${number(nominalRate / 100)} / 12: ${number(principal)} × r × (1 + r)^${number(payments)} / ((1 + r)^${number(payments)} − 1) = ${number(payment)}.`
      );
    }
    case 'renters-rente-kalkulator': {
      const principal = value('compoundPrincipal');
      const rate = value('compoundRate');
      const years = value('compoundYears');
      const frequency = value('compoundFrequency');
      if (![principal, rate, years, frequency].every(Number.isFinite) || frequency <= 0) return null;
      const periodRate = rate / 100 / frequency;
      const periods = frequency * years;
      const result = principal * Math.pow(1 + periodRate, periods);
      return calculation(
        `Renten per periode er ${number(rate)} / ${number(frequency)} = ${number(periodRate * 100)} %. Den legges til ${number(periods)} ganger.`,
        `${number(principal)} × (1 + ${number(periodRate)})^${number(periods)} = ${number(result)}.`
      );
    }
    case 'månedssparing': {
      const start = value('monthlySavingsStart');
      const monthly = value('monthlySavingsAmount');
      const rate = value('monthlySavingsRate');
      const years = value('monthlySavingsYears');
      if (![start, monthly, rate, years].every(Number.isFinite) || start < 0 || monthly < 0 || rate < 0 || years <= 0) return null;
      const months = Math.round(years * 12);
      const monthlyRate = rate / 100 / 12;
      const growthFactor = Math.pow(1 + monthlyRate, months);
      const result = start * growthFactor + (monthlyRate === 0
        ? monthly * months
        : monthly * ((growthFactor - 1) / monthlyRate));
      return calculation(
        `Årlig avkastning på ${number(rate)} % gir ${number(monthlyRate * 100)} % per måned. Sparingen varer i ${number(months)} måneder.`,
        `${number(start)} × ${number(growthFactor)} + månedlige innbetalinger = ${number(result)} kr.`
      );
    }
    case 'sparemål': {
      const goal = value('savingsGoalAmount');
      const start = value('savingsGoalStart');
      const rate = value('savingsGoalRate');
      const years = value('savingsGoalYears');
      if (![goal, start, rate, years].every(Number.isFinite) || goal < 0 || start < 0 || rate < 0 || years <= 0) return null;
      const months = Math.round(years * 12);
      const monthlyRate = rate / 100 / 12;
      const growthFactor = Math.pow(1 + monthlyRate, months);
      const grownStart = start * growthFactor;
      const monthly = grownStart >= goal
        ? 0
        : monthlyRate === 0
          ? (goal - start) / months
          : (goal - grownStart) * monthlyRate / (growthFactor - 1);
      return calculation(
        `Startbeløpet på ${number(start)} kr vokser til ${number(grownStart)} kr på ${number(months)} måneder.`,
        `For å nå ${number(goal)} kr må du spare ${number(monthly)} kr hver måned.`
      );
    }
    case 'break-even-kalkulator-dekningspunkt': {
      const fixed = value('breakEvenFixedCosts');
      const price = value('breakEvenPrice');
      const variable = value('breakEvenVariableCost');
      if (![fixed, price, variable].every(Number.isFinite)) return null;
      const contribution = price - variable;
      if (contribution <= 0) return null;
      const rawUnits = fixed / contribution;
      return calculation(
        `${number(price)} − ${number(variable)} = ${number(contribution)} i dekningsbidrag per enhet. Deretter: ${number(fixed)} / ${number(contribution)} = ${number(rawUnits)} enheter.`,
        `Avrund opp fordi du ikke kan selge en del av en enhet: ${number(rawUnits)} blir ${number(Math.ceil(rawUnits))} enheter.`
      );
    }
    case 'lønnsøkning-i-kroner-og-prosent': {
      const oldSalary = value('salaryOld');
      const newSalary = value('salaryNew');
      if (![oldSalary, newSalary].every(Number.isFinite) || oldSalary === 0) return null;
      const increase = newSalary - oldSalary;
      const percent = increase / oldSalary * 100;
      return calculation(
        `${number(newSalary)} − ${number(oldSalary)} = ${number(increase)}. Deretter: ${number(increase)} / ${number(oldSalary)} × 100 = ${number(percent)} %.`,
        `${number(newSalary)} / ${number(oldSalary)} = ${number(newSalary / oldSalary)}. Faktoren over 1 gir ${number(percent)} % økning.`
      );
    }
    case 'avkastning-kalkulator': {
      const start = value('returnStart');
      const end = value('returnEnd');
      if (![start, end].every(Number.isFinite) || start === 0) return null;
      const gain = end - start;
      const percent = gain / start * 100;
      return calculation(
        `${number(end)} − ${number(start)} = ${number(gain)}. Deretter: ${number(gain)} / ${number(start)} × 100 = ${number(percent)} %.`,
        `${number(end)} / ${number(start)} = ${number(end / start)}. Faktoren over 1 gir ${number(percent)} % avkastning.`
      );
    }
    case 'cagr-kalkulator-årlig-vekstrate': {
      const start = value('cagrStart');
      const end = value('cagrEnd');
      const years = value('cagrYears');
      if (![start, end, years].every(Number.isFinite) || start <= 0 || years <= 0) return null;
      const factor = end / start;
      const annualFactor = Math.pow(factor, 1 / years);
      const result = (annualFactor - 1) * 100;
      return calculation(
        `Total vekstfaktor er ${number(end)} / ${number(start)} = ${number(factor)}. Den årlige faktoren er ${number(factor)}^(1/${number(years)}) = ${number(annualFactor)}.`,
        `(${number(end)} / ${number(start)})^(1/${number(years)}) − 1 = ${number(result)} % per år.`
      );
    }
    case 'effektiv-rente-kalkulator': {
      const nominal = value('effectiveNominalRate');
      const periods = value('effectivePeriods');
      if (![nominal, periods].every(Number.isFinite) || periods <= 0) return null;
      const periodRate = nominal / 100 / periods;
      const result = (Math.pow(1 + periodRate, periods) - 1) * 100;
      return calculation(
        `Renten per periode er ${number(nominal)} / ${number(periods)} = ${number(periodRate * 100)} %. La den vokse i ${number(periods)} perioder.`,
        `(1 + ${number(periodRate)})^${number(periods)} − 1 = ${number(result)} %.`
      );
    }
    case 'inflasjonskalkulator': {
      const amount = value('inflationAmount');
      const rate = value('inflationRate');
      const years = value('inflationYears');
      if (![amount, rate, years].every(Number.isFinite)) return null;
      const factor = Math.pow(1 + rate / 100, years);
      const result = amount * factor;
      return calculation(
        `${number(rate)} % inflasjon gir vekstfaktoren ${number(1 + rate / 100)} hvert år. Over ${number(years)} år blir faktoren ${number(factor)}.`,
        `${number(amount)} × ${number(1 + rate / 100)}^${number(years)} = ${number(result)}.`
      );
    }
    case 'prisjustering-kpi': {
      const price = value('kpiPrice');
      const oldKpi = value('kpiOld');
      const newKpi = value('kpiNew');
      if (![price, oldKpi, newKpi].every(Number.isFinite) || oldKpi === 0) return null;
      const factor = newKpi / oldKpi;
      const result = price * factor;
      return calculation(
        `Finn først KPI-faktoren: ${number(newKpi)} / ${number(oldKpi)} = ${number(factor)}. Gang så prisen med faktoren.`,
        `${number(price)} × ${number(factor)} = ${number(result)}.`
      );
    }
    case 'årslønn-til-månedslønn-og-timeslønn': {
      const annual = value('salaryAnnual');
      const weekly = value('salaryWeeklyHours') || 37.5;
      if (![annual, weekly].every(Number.isFinite) || weekly === 0) return null;
      const monthly = annual / 12;
      const yearlyHours = weekly * 52;
      const hourly = annual / yearlyHours;
      const tax = estimateWageTax(annual);
      const net = annual - tax.total;
      return calculation(
        `Månedslønn: ${number(annual)} / 12 = ${number(monthly)} kr. Timelønn: ${number(annual)} / (${number(weekly)} × 52) = ${number(hourly)} kr. Etter skatt: ${number(annual)} − ${number(tax.total)} = ${number(net)} kr i året, eller ${number(net / 12)} kr i måneden.`,
        `Skatten (estimat): 22 % av ${number(tax.taxableIncome)} kr (lønn minus minstefradrag ${number(tax.minimumDeduction)} kr og personfradrag ${number(tax.personalAllowance)} kr) = ${number(tax.generalTax)} kr, trygdeavgift ${number(tax.socialSecurity)} kr og trinnskatt ${number(tax.bracketTax)} kr. Til sammen ${number(tax.total)} kr.`
      );
    }
    case 'brutto-til-netto': {
      const gross = value('grossToNetGross');
      const rate = value('grossToNetRate');
      if (![gross, rate].every(Number.isFinite)) return null;
      const tax = gross * rate / 100;
      const net = gross - tax;
      return calculation(
        `${number(gross)} × ${number(rate)} / 100 = ${number(tax)} i skatt. Deretter: ${number(gross)} − ${number(tax)} = ${number(net)}.`,
        `Etter skatt gjenstår ${number(100 - rate)} %. ${number(gross)} × ${number(1 - rate / 100)} = ${number(net)}.`
      );
    }
    case 'skattekalkulator-forenklet': {
      const income = value('taxEstimateIncome');
      const deduction = value('taxEstimateDeduction');
      const rate = value('taxEstimateRate');
      if (![income, deduction, rate].every(Number.isFinite)) return null;
      const base = Math.max(0, income - deduction);
      const tax = base * rate / 100;
      return calculation(
        `${number(income)} − ${number(deduction)} = ${number(base)} i skattegrunnlag. Deretter: ${number(base)} × ${number(rate)} / 100 = ${number(tax)} i skatt.`,
        `${number(income)} − ${number(tax)} = ${number(income - tax)} etter estimert skatt. Del på 12 for månedsbeløpet.`
      );
    }
    case 'overtidskalkulator': {
      const monthly = value('overtimeMonthlySalary');
      const weekly = value('overtimeWeeklyHours') || 37.5;
      const hours = value('overtimeHours');
      const rate = value('overtimeRate');
      if (![monthly, weekly, hours, rate].every(Number.isFinite) || weekly === 0) return null;
      const hourly = monthly * 12 / (weekly * 52);
      const overtimeHourly = hourly * (1 + rate / 100);
      const result = overtimeHourly * hours;
      return calculation(
        `Timelønn: ${number(monthly)} × 12 / (${number(weekly)} × 52) = ${number(hourly)}. Med tillegg blir satsen ${number(hourly)} × ${number(1 + rate / 100)} = ${number(overtimeHourly)}.`,
        `${number(overtimeHourly)} × ${number(hours)} overtidstimer = ${number(result)}.`
      );
    }
    case 'arbeidsgiverkostnad': {
      const salary = value('employerSalary');
      const agaRate = value('employerAgaRate');
      const otpRate = value('employerOtpRate');
      const other = value('employerOtherCost');
      if (![salary, agaRate, otpRate, other].every(Number.isFinite)) return null;
      const aga = salary * agaRate / 100;
      const otp = salary * otpRate / 100;
      const total = salary + aga + otp + other;
      return calculation(
        `Arbeidsgiveravgift: ${number(salary)} × ${number(agaRate)} / 100 = ${number(aga)}. OTP: ${number(salary)} × ${number(otpRate)} / 100 = ${number(otp)}.`,
        `${number(salary)} + ${number(aga)} + ${number(otp)} + ${number(other)} = ${number(total)}.`
      );
    }
    default:
      return null;
  }
}

function initPedagogicalCalculations() {
  const calculationTargets = [
    ['legg-til-prosent-på-et-beløp', 'addPercentCalculationDetails', 'addPercentAlternativeCalculationDetails'],
    ['trekk-fra-prosent-på-et-beløp', 'subtractPercentCalculationDetails'],
    ['prosentøkning-fra-verdi-a-til-verdi-b', 'increaseCalculationDetails'],
    ['prosentnedgang-fra-verdi-a-til-verdi-b', 'decreaseCalculationDetails'],
    ['hvor-mye-må-verdien-stige-for-å-hente-inn-et-fall', 'recoveryCalculationDetails'],
    ['finn-total-fra-prosent-omvendt-prosent', 'reverseCalculationDetails'],
    ['finn-prosentandel-av-totalen', 'calculationDetai'],
    ['hvordan-regne-ut-rabatt', 'Utregning'],
    ['finn-delen-av-tallet', 'calculationD'],
    ['prosentpoeng-endring', 'pointCalculationDetails'],
    ['prosentfordeling', null, null, 'totalSum'],
    ['prosent-av-prosent', 'percentOfPercentCalculation'],
    ['prosent-til-desimal-og-brøk', 'percentToFractionCalculation'],
    ['påslag-og-marginkalkulator', 'calculation'],
    ['mva-kalkulator', 'taxCalculation'],
    ['feriepengekalkulator', 'holidayCalculation'],
    ['lånekalkulator', 'interestCalculation'],
    ['renters-rente-kalkulator', 'compoundCalculation'],
    ['månedssparing', 'monthlySavingsCalculation'],
    ['sparemål', 'savingsGoalCalculation'],
    ['break-even-kalkulator-dekningspunkt', 'breakEvenCalculation'],
    ['lønnsøkning-i-kroner-og-prosent', 'salaryIncreaseCalculation'],
    ['avkastning-kalkulator', 'returnCalculation'],
    ['cagr-kalkulator-årlig-vekstrate', 'cagrCalculation'],
    ['effektiv-rente-kalkulator', 'effectiveRateCalculation'],
    ['inflasjonskalkulator', 'inflationCalculation'],
    ['prisjustering-kpi', 'kpiCalculation'],
    ['årslønn-til-månedslønn-og-timeslønn', 'salaryBreakdownCalculation'],
    ['brutto-til-netto', 'grossToNetCalculation'],
    ['skattekalkulator-forenklet', 'taxEstimateCalculation'],
    ['overtidskalkulator', 'overtimeCalculation'],
    ['arbeidsgiverkostnad', 'employerCostCalculation'],
  ];

  calculationTargets.forEach(([calculatorId, primaryId, alternativeId, watchId]) => {
    const calculator = document.getElementById(calculatorId);
    if (!calculator) return;

    let primary = primaryId ? document.getElementById(primaryId) : null;
    let primaryHeading = primary?.closest('h3');

    if (!primary) {
      primaryHeading = document.createElement('h3');
      primary = document.createElement('span');
      primary.id = `${calculatorId}Calculation`;
      primaryHeading.append('Enkel utregning: ', primary);
      calculator.querySelector('.distribution-results')?.after(primaryHeading);
    } else if (primaryHeading) {
      const label = [...primaryHeading.childNodes].find(
        (node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim()
      );
      if (label) {
        label.textContent = 'Enkel utregning: ';
      } else {
        primaryHeading.prepend('Enkel utregning: ');
      }
    }

    let alternative = alternativeId ? document.getElementById(alternativeId) : null;
    if (!alternative) {
      const alternativeHeading = document.createElement('h3');
      alternative = document.createElement('span');
      alternative.id = `${primary.id}Alternative`;
      alternativeHeading.append('Alternativ utregning: ', alternative);
      primaryHeading?.after(alternativeHeading);
    } else {
      alternative.closest('h3')?.firstChild && (alternative.closest('h3').firstChild.textContent = 'Alternativ utregning: ');
    }

    const update = () => {
      const details = getPedagogicalCalculation(calculatorId);
      if (!details) return;
      if (primary.textContent !== details.simple) {
        primary.textContent = details.simple;
      }
      if (alternative.textContent !== details.alternative) {
        alternative.textContent = details.alternative;
      }
    };

    const watchedElement = watchId ? document.getElementById(watchId) : primary;
    if (watchedElement) {
      new MutationObserver(update).observe(watchedElement, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    }

    calculator.querySelectorAll('input, select').forEach((input) => {
      input.addEventListener('input', update);
      input.addEventListener('change', update);
    });

    if (primary.textContent.trim()) {
      update();
    }
  });
}

document.addEventListener('DOMContentLoaded', addPedagogicalExamples);
document.addEventListener('DOMContentLoaded', initPedagogicalCalculations);

// Apply example values per calculator
function applyExample(type) {
  switch (type) {
    case 'percentageIncrease': {
      document.getElementById('increaseInitialValue').value = 200;
      document.getElementById('increaseFinalValue').value = 250;
      calculatePercentageIncrease();
      break;
    }
    case 'percentageDecrease': {
      document.getElementById('decreaseInitialValue').value = 250;
      document.getElementById('decreaseFinalValue').value = 200;
      calculatePercentageDecrease();
      break;
    }
    case 'recoveryAfterDrop': {
      document.getElementById('recoveryDropPercent').value = 20;
      calculateRecoveryAfterDrop();
      break;
    }
    case 'reversePercent': {
      setReversePercentMode('increaseIncluded');
      document.getElementById('reverseFinalValue').value = 625;
      document.getElementById('reversePercent').value = 25;
      calculateReversePercent();
      break;
    }
    case 'addPercent': {
      document.getElementById('addPercentAmount').value = 500;
      document.getElementById('addPercentRate').value = 12;
      calculateAddPercent();
      break;
    }
    case 'subtractPercent': {
      document.getElementById('subtractPercentAmount').value = 500;
      document.getElementById('subtractPercentRate').value = 15;
      calculateSubtractPercent();
      break;
    }
    case 'percentageOfTotal': {
      document.getElementById('partValue').value = 45;
      document.getElementById('totalValue').value = 180;
      calculatePercentageOfTotal();
      break;
    }
    case 'discount': {
      document.getElementById('originalPrice').value = 1000;
      document.getElementById('discountPercentage').value = 25;
      calculateDiscount();
      break;
    }
    case 'percentageOfNumber': {
      document.getElementById('baseNumber').value = 200;
      document.getElementById('percentageValue').value = 15;
      calculatePercentageOfNumber();
      break;
    }
    case 'percentagePoints': {
      document.getElementById('initialPercentage').value = 20;
      document.getElementById('finalPercentage').value = 27;
      calculatePercentagePointChange();
      break;
    }
    case 'distribution': {
      const inputs = document.querySelectorAll('.value-input');
      if (inputs[0]) inputs[0].value = 30;
      if (inputs[1]) inputs[1].value = 50;
      if (inputs[2]) inputs[2].value = 20;
      for (let i = 3; i < inputs.length; i += 1) {
        inputs[i].value = '';
      }
      calculateDistribution();
      break;
    }
    case 'markup': {
      setCalculationType('markup');
      document.getElementById('costPrice').value = 100;
      document.getElementById('percentageInput').value = 25;
      calculatePrice();
      break;
    }
    case 'tax': {
      setTaxCalculationType('addTax');
      document.getElementById('baseAmount').value = 1000;
      const taxRateSelect = document.getElementById('taxRate');
      taxRateSelect.value = '25';
      taxRateSelect.dispatchEvent(new Event('change'));
      calculateTax();
      break;
    }
    case 'holiday': {
      document.getElementById('holidayBase').value = 660000;
      const holidayRate = document.getElementById('holidayRate');
      holidayRate.value = '12';
      holidayRate.dispatchEvent(new Event('change'));
      document.getElementById('holidayMonthly').value = 55000;
      const subtract = document.getElementById('holidaySubtractSalary');
      subtract.checked = true;
      subtract.dispatchEvent(new Event('change'));
      const over60 = document.getElementById('holidayOver60');
      over60.checked = false;
      over60.dispatchEvent(new Event('change'));
      calculateHolidayPay();
      break;
    }
    case 'loan': {
      const principal = 2500000;
      const rate = 4.5;
      const years = 25;
      document.getElementById('principalAmount').value = principal;
      document.getElementById('interestRate').value = rate;
      document.getElementById('timePeriod').value = years;
      updatePrincipal(principal);
      updateInterestRate(rate);
      updateTimePeriod(years);
      break;
    }
    case 'compoundInterest': {
      document.getElementById('compoundPrincipal').value = 100000;
      document.getElementById('compoundRate').value = 5;
      document.getElementById('compoundYears').value = 10;
      document.getElementById('compoundFrequency').value = 12;
      calculateCompoundInterest();
      break;
    }
    case 'monthlySavings': {
      document.getElementById('monthlySavingsStart').value = 50000;
      document.getElementById('monthlySavingsAmount').value = 2000;
      document.getElementById('monthlySavingsRate').value = 6;
      document.getElementById('monthlySavingsYears').value = 10;
      calculateMonthlySavings();
      break;
    }
    case 'savingsGoal': {
      document.getElementById('savingsGoalAmount').value = 500000;
      document.getElementById('savingsGoalStart').value = 50000;
      document.getElementById('savingsGoalRate').value = 5;
      document.getElementById('savingsGoalYears').value = 8;
      calculateSavingsGoal();
      break;
    }
    case 'return': {
      document.getElementById('returnStart').value = 100000;
      document.getElementById('returnEnd').value = 124000;
      calculateReturn();
      break;
    }
    case 'cagr': {
      document.getElementById('cagrStart').value = 100000;
      document.getElementById('cagrEnd').value = 180000;
      document.getElementById('cagrYears').value = 8;
      calculateCagr();
      break;
    }
    case 'effectiveRate': {
      document.getElementById('effectiveNominalRate').value = 6;
      document.getElementById('effectivePeriods').value = 12;
      calculateEffectiveRateCalculator();
      break;
    }
    case 'inflation': {
      document.getElementById('inflationAmount').value = 10000;
      document.getElementById('inflationRate').value = 2.5;
      document.getElementById('inflationYears').value = 5;
      calculateInflation();
      break;
    }
    case 'kpiAdjustment': {
      document.getElementById('kpiPrice').value = 5000;
      document.getElementById('kpiOld').value = 120.0;
      document.getElementById('kpiNew').value = 135.5;
      calculateKpiAdjustment();
      break;
    }
    case 'breakEven': {
      document.getElementById('breakEvenFixedCosts').value = 120000;
      document.getElementById('breakEvenPrice').value = 500;
      document.getElementById('breakEvenVariableCost').value = 300;
      calculateBreakEven();
      break;
    }
    case 'salaryIncrease': {
      document.getElementById('salaryOld').value = 550000;
      document.getElementById('salaryNew').value = 590000;
      calculateSalaryIncrease();
      break;
    }
    case 'salaryBreakdown': {
      document.getElementById('salaryAnnual').value = 720000;
      document.getElementById('salaryWeeklyHours').value = 37.5;
      calculateSalaryBreakdown();
      break;
    }
    case 'grossToNet': {
      document.getElementById('grossToNetGross').value = 55000;
      document.getElementById('grossToNetRate').value = 30;
      calculateGrossToNet();
      break;
    }
    case 'taxEstimate': {
      document.getElementById('taxEstimateIncome').value = 720000;
      document.getElementById('taxEstimateDeduction').value = 100000;
      document.getElementById('taxEstimateRate').value = 32;
      calculateTaxEstimate();
      break;
    }
    case 'overtime': {
      document.getElementById('overtimeMonthlySalary').value = 50000;
      document.getElementById('overtimeWeeklyHours').value = 37.5;
      document.getElementById('overtimeHours').value = 12;
      document.getElementById('overtimeRate').value = 50;
      calculateOvertime();
      break;
    }
    case 'employerCost': {
      document.getElementById('employerSalary').value = 650000;
      document.getElementById('employerAgaRate').value = 14.1;
      document.getElementById('employerOtpRate').value = 2;
      document.getElementById('employerOtherCost').value = 15000;
      calculateEmployerCost();
      break;
    }
    case 'percentOfPercent': {
      document.getElementById('basePercent').value = 15;
      document.getElementById('percentOfPercent').value = 20;
      calculatePercentOfPercent();
      break;
    }
    case 'percentToFraction': {
      document.getElementById('percentInput').value = 12.5;
      calculatePercentToDecimalFraction();
      break;
    }
    case 'fractionToPercent': {
      document.getElementById('fractionInput').value = '3/8';
      calculateFractionToPercent();
      break;
    }
    case 'percentDifference': {
      document.getElementById('percentDiffA').value = 80;
      document.getElementById('percentDiffB').value = 120;
      calculatePercentDifference();
      break;
    }
    case 'hourlyToSalary': {
      document.getElementById('hourlyWage').value = 250;
      document.getElementById('hourlyWeeklyHours').value = '37,5';
      calculateHourlyToSalary();
      break;
    }
    case 'rateChange': {
      document.getElementById('rateChangeLoan').value = '3 000 000';
      document.getElementById('rateChangeYears').value = 25;
      document.getElementById('rateChangeOld').value = 5;
      document.getElementById('rateChangeNew').value = '5,25';
      calculateRateChange();
      break;
    }
    case 'borrowingCapacity': {
      document.getElementById('borrowIncome').value = '800 000';
      document.getElementById('borrowEquity').value = '400 000';
      document.getElementById('borrowOtherDebt').value = '';
      document.getElementById('borrowDebtRatio').value = 5;
      document.getElementById('borrowEquityRequirement').value = 10;
      calculateBorrowingCapacity();
      break;
    }
    default:
      break;
  }
}

function renderQuizOutcome(correctCount, totalQuestions) {
  const result = document.getElementById('quizResult');
  const codeBox = document.getElementById('quizCode');
  if (!result) return;

  result.textContent = `Du fikk ${correctCount} av ${totalQuestions} riktige.`;
  triggerResultFeedback(result);

  if (correctCount === totalQuestions) {
    const unlockCode = getRpgUnlockCode();
    if (codeBox) {
      codeBox.textContent = `Kode for redningsoppdraget: ${unlockCode}`;
      triggerResultFeedback(codeBox);
    }
    localStorage.setItem('rpgUnlockCode', unlockCode);

    const rpgSection = document.getElementById('rpgSection');
    if (rpgSection) {
      rpgSection.classList.remove('hidden');
    }

    const rpgStatus = document.getElementById('rpgStatus');
    if (rpgStatus) {
      rpgStatus.textContent =
        'Mørket våkner. Skriv inn koden for å redde Gunnar. Du går videre på eget ansvar.';
      triggerResultFeedback(rpgStatus);
    }
  } else if (codeBox) {
    codeBox.textContent = 'Få alle riktige for å låse opp redningsoppdraget.';
  }
}

function initSequentialQuiz() {
  const form = document.getElementById('quizForm');
  if (!form) return;

  const questions = Array.from(form.querySelectorAll('.quiz-question'));
  if (!questions.length) return;

  sequentialQuizState = {
    currentIndex: 0,
    answered: 0,
    correct: 0,
    done: false,
    questions,
  };

  questions.forEach((question, index) => {
    question.classList.toggle('hidden', index !== 0);

    const options = question.querySelectorAll('input[type="radio"]');
    options.forEach((option) => {
      option.checked = false;
      option.disabled = false;
      if (option.dataset.seqBound === 'true') return;
      option.dataset.seqBound = 'true';
      option.addEventListener('change', () => {
        const state = sequentialQuizState;
        if (!state || state.done || state.currentIndex !== index) return;

        const selected = question.querySelector('input[type="radio"]:checked');
        if (!selected) return;

        const correctOption = question.querySelector(
          'input[type="radio"][data-correct="true"]'
        );

        options.forEach((currentOption) => {
          currentOption.disabled = true;
          const label = currentOption.closest('.quiz-option');
          if (!label) return;
          label.classList.remove('correct', 'incorrect');
          if (currentOption.dataset.correct === 'true') {
            label.classList.add('correct');
          } else if (currentOption === selected) {
            label.classList.add('incorrect');
          }
        });

        state.answered += 1;
        if (correctOption && selected === correctOption) {
          state.correct += 1;
        }

        if (state.currentIndex < state.questions.length - 1) {
          setTimeout(() => {
            question.classList.add('hidden');
            state.currentIndex += 1;
            state.questions[state.currentIndex].classList.remove('hidden');
          }, 320);
          return;
        }

        state.done = true;
        renderQuizOutcome(state.correct, state.questions.length);
      });
    });
  });
}

document.addEventListener('DOMContentLoaded', initSequentialQuiz);

function checkQuiz() {
  const form = document.getElementById('quizForm');
  if (!form) return;

  const questions = form.querySelectorAll('.quiz-question');
  let correctCount = 0;
  let allAnswered = true;

  questions.forEach((question) => {
    const selected = question.querySelector('input[type="radio"]:checked');
    const options = question.querySelectorAll('input[type="radio"]');

    options.forEach((option) => {
      const label = option.closest('.quiz-option');
      if (label) {
        label.classList.remove('correct', 'incorrect');
      }
    });

    if (!selected) {
      allAnswered = false;
      return;
    }

    const correctOption = question.querySelector(
      'input[type="radio"][data-correct="true"]'
    );

    if (correctOption && selected === correctOption) {
      correctCount += 1;
    }

    options.forEach((option) => {
      const label = option.closest('.quiz-option');
      if (!label) return;

      if (option.dataset.correct === 'true') {
        label.classList.add('correct');
      } else if (selected === option) {
        label.classList.add('incorrect');
      }
    });
  });

  const result = document.getElementById('quizResult');
  if (!result) return;

  if (!allAnswered) {
    result.textContent = 'Velg svar på alle spørsmål.';
    const codeBox = document.getElementById('quizCode');
    if (codeBox) codeBox.textContent = '';
    triggerResultFeedback(result);
    return;
  }

  renderQuizOutcome(correctCount, questions.length);
}

function resetQuiz() {
  const form = document.getElementById('quizForm');
  if (!form) return;

  form.reset();

  form.querySelectorAll('.quiz-option').forEach((label) => {
    label.classList.remove('correct', 'incorrect');
  });

  const result = document.getElementById('quizResult');
  if (result) {
    result.textContent = '';
  }

  const codeBox = document.getElementById('quizCode');
  if (codeBox) {
    codeBox.textContent = '';
  }

  const rpgSection = document.getElementById('rpgSection');
  if (rpgSection) {
    rpgSection.classList.add('hidden');
  }

  initSequentialQuiz();
}

function getRpgUnlockCode() {
  return 'NATT-2026';
}

const rpgQuestions = [
  {
    question: 'Port 1: Hva er 20% av 150?',
    options: ['25', '30', '35'],
    correct: 1,
    success: 'Riktig! Et ekko svarer fra Singulariteten. Litt gåsehud.',
    fail: 'Feil. Læreren hvisker: “Prøv igjen.”',
  },
  {
    question: 'Port 2: 45 av 180 er hvor mange prosent?',
    options: ['20%', '25%', '30%'],
    correct: 1,
    success: 'Riktig! Hunden bjeffer i det fjerne. Du er på sporet.',
    fail: 'Feil. En kald bris slukker lyset. Prøv igjen.',
  },
  {
    question: 'Port 3: 12% MVA av 2 500 kr er:',
    options: ['250 kr', '300 kr', '350 kr'],
    correct: 1,
    success: 'Riktig! Undulaten kvitrer svakt. Lyd av håp.',
    fail: 'Feil. Det knitrer i veggene. Oops.',
  },
  {
    question: 'Port 4: Et beløp går fra 800 til 680. Nedgang i prosent?',
    options: ['10%', '15%', '20%'],
    correct: 2,
    success: 'Riktig! En lenke sprekker. Du ser et glimt av utgangen.',
    fail: 'Feil. Tallene glipper fra deg. Fokus!',
  },
  {
    question: 'Port 5: 5% av 4 000 er:',
    options: ['150', '200', '250'],
    correct: 1,
    success: 'Riktig! Et lys tegner en sirkel på gulvet. Glow‑up.',
    fail: 'Feil. Singulæriteten pulserer. Ikke la den vinne.',
  },
  {
    question: 'Port 6: 30% av 90 er:',
    options: ['24', '27', '30'],
    correct: 1,
    success: 'Riktig! Læreren får tilbake stemmen. “Du klarer dette.”',
    fail: 'Feil. En svak skygge passerer. Litt creepy.',
  },
  {
    question: 'Port 7: 18 av 240 er hvor mange prosent?',
    options: ['5%', '7.5%', '10%'],
    correct: 1,
    success: 'Riktig! Hunden nærmer seg døråpningen. Good boy.',
    fail: 'Feil. Et metallisk hyl. Skjerpings.',
  },
  {
    question: 'Port 8: 2 000 kr med 25% MVA gir:',
    options: ['2 250 kr', '2 500 kr', '2 600 kr'],
    correct: 1,
    success: 'Riktig! Du ser konturen av læreren. Nesten der.',
    fail: 'Feil. Døren slamrer igjen. Ikke gi opp.',
  },
  {
    question: 'Port 9: Økning fra 120 til 156 er hvor mange prosent?',
    options: ['20%', '25%', '30%'],
    correct: 2,
    success: 'Riktig! En siste lås gir etter. Heartbeat ↑',
    fail: 'Feil. Tallene forvrenges. Pust og prøv igjen.',
  },
  {
    question: 'Port 10: 12% feriepenger av 300 000 kr er:',
    options: ['30 000 kr', '36 000 kr', '42 000 kr'],
    correct: 1,
    success: 'Riktig! Du syr læreren ut av Singulariteten. GG!',
    fail: 'Feil. Du må holde fokus. En siste innsats.',
  },
];

const rpgState = {
  index: -1,
  score: 0,
  started: false,
  unlocked: false,
};

function unlockRpgQuiz() {
  const input = document.getElementById('rpgCodeInput');
  const status = document.getElementById('rpgStatus');
  if (!input || !status) return;

  const savedCode = localStorage.getItem('rpgUnlockCode') || '';
  const expectedCode = savedCode || getRpgUnlockCode();
  const value = input.value.trim().toUpperCase();

  if (value === expectedCode) {
    rpgState.unlocked = true;
    status.textContent = 'Oppdraget er låst opp. Trykk start.';
    triggerResultFeedback(status);
    return;
  }

  status.textContent = 'Feil kode. Fullfør quizen for å få riktig kode.';
  triggerResultFeedback(status);
}

function renderRpgQuestion(message) {
  const status = document.getElementById('rpgStatus');
  const question = document.getElementById('rpgQuestion');
  const choices = document.getElementById('rpgChoices');
  const bar = document.getElementById('rpgBar');

  if (!status || !question || !choices || !bar) return;

  if (rpgState.index >= rpgQuestions.length) {
    question.textContent = 'Oppdrag fullført.';
    choices.innerHTML = '';
    bar.style.width = '100%';
    status.textContent = `Du reddet den gamle matematikklæreren. ${rpgState.score} av ${rpgQuestions.length} riktige. GG!`;
    triggerResultFeedback(status);
    return;
  }

  const progress = Math.max(0, rpgState.index) / rpgQuestions.length;
  bar.style.width = `${Math.round(progress * 100)}%`;

  const current = rpgQuestions[rpgState.index];
  question.textContent = current.question;
  choices.innerHTML = current.options
    .map(
      (option, index) => `
        <label class="rpg-choice">
          <input type="radio" name="rpgChoice" value="${index}" /> ${option}
        </label>
      `
    )
    .join('');

  if (message) {
    status.textContent = message;
    triggerResultFeedback(status);
  }
}

function startRpgQuiz() {
  if (!rpgState.unlocked) {
    const status = document.getElementById('rpgStatus');
    if (status) {
      status.textContent = 'Skriv inn kode for å låse opp oppdraget.';
      triggerResultFeedback(status);
    }
    return;
  }
  rpgState.index = 0;
  rpgState.score = 0;
  rpgState.started = true;
  renderRpgQuestion('Du hører en svak bankelyd bak en dør.');
}

function submitRpgAnswer() {
  const status = document.getElementById('rpgStatus');
  if (!rpgState.started) {
    startRpgQuiz();
    return;
  }

  const selected = document.querySelector('input[name="rpgChoice"]:checked');
  if (!selected) {
    if (status) {
      status.textContent = 'Velg et svar før du låser opp.';
      triggerResultFeedback(status);
    }
    return;
  }

  const current = rpgQuestions[rpgState.index];
  const selectedIndex = Number(selected.value);
  if (selectedIndex === current.correct) {
    rpgState.score += 1;
    rpgState.index += 1;
    renderRpgQuestion(current.success);
  } else {
    if (status) {
      status.textContent = current.fail;
      triggerResultFeedback(status);
    }
  }
}

function resetRpgQuiz() {
  rpgState.index = -1;
  rpgState.score = 0;
  rpgState.started = false;

  const status = document.getElementById('rpgStatus');
  const question = document.getElementById('rpgQuestion');
  const choices = document.getElementById('rpgChoices');
  const bar = document.getElementById('rpgBar');

  if (status) {
    status.textContent = 'Trykk start for å begynne oppdraget.';
  }
  if (question) {
    question.textContent = '';
  }
  if (choices) {
    choices.innerHTML = '';
  }
  if (bar) {
    bar.style.width = '0%';
  }
}

function initHelpTypewriter() {
  return;
}

document.addEventListener('DOMContentLoaded', initHelpTypewriter);

      /* Prosent-trener */
      const trainerQuestions = {
        easy: [
          { question: 'Hva er 25% av 200?', answer: 50 },
          { question: 'Pris 800 kr med 10% rabatt?', answer: 720 },
          { question: 'Økning fra 50 til 65 i prosent?', answer: 30 },
          { question: '12 av 80 er hvor mange prosent?', answer: 15 },
          { question: '15% av 400?', answer: 60 },
          { question: 'Pris 1200 kr med 25% rabatt?', answer: 900 },
          { question: 'Pris inkl. 25% MVA er 1250. Eks MVA?', answer: 1000 },
          { question: 'Nedgang fra 900 til 765 i prosent?', answer: 15 },
          { question: '20% av 15% er', answer: 3 },
          { question: '0,4 som prosent?', answer: 40 },
        ],
        hard: [
          { question: 'Faller 20% og stiger 25%. Total endring i prosent?', answer: 0 },
          { question: 'Rabatt 30% og deretter 20%. Samlet rabatt?', answer: 44 },
          { question: 'Påslag 25% på kost 100. Margin i prosent?', answer: 20 },
          { question: '1% per måned effektiv årlig vekst?', answer: 12.68 },
          { question: 'Pris inkl. 25% MVA er 625. Eks MVA?', answer: 500 },
          { question: '12% årlig i to år. Total vekst i prosent?', answer: 25.44 },
          { question: 'Øker 10% tre ganger. Samlet prosentøkning?', answer: 33.1 },
          { question: 'Fra 18% til 27% er økningen i prosentpoeng?', answer: 9 },
          { question: '5% nominell kvartalsvis. Effektiv årlig prosent?', answer: 5.1 },
          { question: 'Markedsandel 12% til 9%. Prosentvis endring?', answer: -25 },
        ],
      };

      const trainerState = {
        mode: 'easy',
        pool: [],
        index: 0,
        score: 0,
        streak: 0,
        timer: null,
        timeLeft: 120,
        started: false,
      };

      function shuffle(array) {
        const copy = [...array];
        for (let i = copy.length - 1; i > 0; i -= 1) {
          const j = Math.floor(Math.random() * (i + 1));
          [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
      }

      function setTrainerMode(mode) {
        trainerState.mode = mode;
        document.getElementById('trainerModeLabel').textContent =
          mode === 'easy' ? 'Lett' : 'Vanskelig';
        document.getElementById('trainerEasy').classList.toggle('active', mode === 'easy');
        document.getElementById('trainerHard').classList.toggle('active', mode === 'hard');
        resetTrainer(false);
      }

      function resetTrainer(keepMode) {
        if (trainerState.timer) {
          clearInterval(trainerState.timer);
          trainerState.timer = null;
        }
        trainerState.score = 0;
        trainerState.streak = 0;
        trainerState.timeLeft = 120;
        trainerState.started = false;
        trainerState.pool = shuffle(trainerQuestions[trainerState.mode]);
        trainerState.index = 0;
        document.getElementById('trainerTimer').textContent = trainerState.timeLeft;
        document.getElementById('trainerScore').textContent = trainerState.score;
        document.getElementById('trainerStreak').textContent = trainerState.streak;
        document.getElementById('trainerFeedback').textContent = '';
        document.getElementById('trainerSummary').textContent = '';
        document.getElementById('trainerAnswer').value = '';
        if (!keepMode) {
          document.getElementById('trainerQuestion').textContent = 'Trykk start for å begynne';
        }
      }

      function startTrainer() {
        resetTrainer(true);
        trainerState.started = true;
        document.getElementById('trainerSummary').textContent = '';
        nextTrainerQuestion();
        trainerState.timer = setInterval(() => {
          trainerState.timeLeft -= 1;
          if (trainerState.timeLeft <= 0) {
            trainerState.timeLeft = 0;
            updateTrainerMeta();
            endTrainer();
            return;
          }
          updateTrainerMeta();
        }, 1000);
      }

      function updateTrainerMeta() {
        document.getElementById('trainerTimer').textContent = trainerState.timeLeft;
        document.getElementById('trainerScore').textContent = trainerState.score;
        document.getElementById('trainerStreak').textContent = trainerState.streak;
      }

      function nextTrainerQuestion() {
        if (trainerState.index >= trainerState.pool.length) {
          trainerState.pool = shuffle(trainerQuestions[trainerState.mode]);
          trainerState.index = 0;
        }
        const current = trainerState.pool[trainerState.index];
        document.getElementById('trainerQuestion').textContent = current.question;
        document.getElementById('trainerFeedback').textContent = '';
        document.getElementById('trainerAnswer').value = '';
        document.getElementById('trainerAnswer').focus();
      }

      function nearlyEqual(expected, value) {
        const tolerance = Math.max(0.05, Math.abs(expected) * 0.01);
        return Math.abs(expected - value) <= tolerance;
      }

      function submitTrainerAnswer() {
        if (!trainerState.started) {
          startTrainer();
          return;
        }

        const current = trainerState.pool[trainerState.index];
        const raw = document.getElementById('trainerAnswer').value.trim();
        const given = parseFloat(raw.replace(',', '.'));

        if (isNaN(given)) {
          document.getElementById('trainerFeedback').textContent = 'Skriv et tall.';
          return;
        }

        if (nearlyEqual(current.answer, given)) {
          trainerState.score += 1;
          trainerState.streak += 1;
          document.getElementById('trainerFeedback').textContent = 'Riktig!';
        } else {
          trainerState.streak = 0;
          document.getElementById('trainerFeedback').textContent = `Feil. Riktig svar: ${current.answer}`;
        }

        trainerState.index += 1;
        updateTrainerMeta();
        triggerResultFeedback(document.getElementById('trainerFeedback'));
        nextTrainerQuestion();
      }

      function skipTrainerQuestion() {
        if (!trainerState.started) {
          startTrainer();
          return;
        }
        trainerState.streak = 0;
        trainerState.index += 1;
        updateTrainerMeta();
        nextTrainerQuestion();
      }

      function endTrainer() {
        if (trainerState.timer) {
          clearInterval(trainerState.timer);
          trainerState.timer = null;
        }
        trainerState.started = false;
        const totalAsked = trainerState.index;
        const summary = `Tid ute. Poeng: ${trainerState.score} av ${totalAsked}.`;
        document.getElementById('trainerSummary').textContent = summary;
        triggerResultFeedback(document.getElementById('trainerSummary'));
      }

        const trainerMounted = !!document.getElementById('trainerQuestion');
        if (trainerMounted) {
          document.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') {
              submitTrainerAnswer();
            }
            if (event.key === ' ' && document.activeElement !== document.getElementById('trainerAnswer')) {
              startTrainer();
            }
          });

          resetTrainer(false);
        }

        /* Pedagogiske tilnærminger for hoderegning */
        const approaches = [
          {
            title: '10%-trikset + skalering',
            summary: 'Finn 10% raskt (del på 10) og skaler opp eller ned.',
            steps: [
              'Del tallet på 10 for å få 10%.',
              'Gang 10%-tallet med 2 for 20%, med 5 for 50%, eller del på 2 for 5%.',
              'Kombiner: 15% = 10% + 5%, 25% = 20% + 5%.'
            ],
            hint: 'Fungerer ekstra godt på runde tall (ender på 0).'
          },
          {
            title: 'Faktor-forskyvning',
            summary: 'Bruk (1 ± p/100) som faktor i hodet.',
            steps: [
              '20% ned = gang med 0,8. 20% opp = gang med 1,2.',
              'Del opp faktoren: 1,12 = 1 + 0,1 + 0,02 → legg på 10% og så 2%.',
              'For små prosenter: 3% ≈ legg til 3 per 100, eller 30 per 1000.'
            ],
            hint: 'Bruk når du kjenner faktorene (0,8, 1,25, 1,12, etc.).'
          },
          {
            title: 'Bytt rekkefølge for enklere tall',
            summary: 'Utnytt kommutativitet: p% av n = n% av p.',
            steps: [
              '12% av 50 = 50% av 12 = 6.',
              '18% av 200 = 200% av 18 ÷ 2 = 36.',
              '25% av 64 = 64% av 25 = 16.'
            ],
            hint: 'Snu brøken når ett av tallene er “snilt”.'
          },
          {
            title: 'Halver og legg til',
            summary: 'Spesielt for 15%, 12,5% og 7,5%.',
            steps: [
              '15% = 10% + halvparten av 10%.',
              '12,5% = 1/8: del på 2, del på 2, del på 2 igjen.',
              '7,5% = 15% ÷ 2: ta 10%, halvér, legg til 2,5%.'
            ],
            hint: 'Bra når tallet er lett å halvere flere ganger.'
          },
          {
            title: 'Brøkblikk',
            summary: 'Se prosenten som brøk og bruk divisjoner i hodet.',
            steps: [
              '25% = 1/4 → del tallet på 4.',
              '20% = 1/5 → del på 5 (f.eks. 1/5 av 150 = 30).',
              '12,5% = 1/8 → del på 2 tre ganger.'
            ],
            hint: 'Bruk når prosenten er en kjent brøk.'
          }
        ];

        let approachIndex = 0;

        function renderApproach(index) {
          const title = document.getElementById('approachTitle');
          const summary = document.getElementById('approachSummary');
          const steps = document.getElementById('approachSteps');
          const hint = document.getElementById('approachHint');
          if (!title || !summary || !steps || !hint) return;

          const item = approaches[index];
          title.textContent = item.title;
          summary.textContent = item.summary;
          steps.innerHTML = item.steps
            .map((step) => `<li>${step}</li>`)
            .join('');
          hint.textContent = item.hint;
        }

        function nextApproach() {
          approachIndex = (approachIndex + 1) % approaches.length;
          renderApproach(approachIndex);
        }

        function previousApproach() {
          approachIndex = (approachIndex - 1 + approaches.length) % approaches.length;
          renderApproach(approachIndex);
        }

        function shuffleApproach() {
          const current = approachIndex;
          while (approaches.length > 1 && approachIndex === current) {
            approachIndex = Math.floor(Math.random() * approaches.length);
          }
          renderApproach(approachIndex);
        }

        document.addEventListener('DOMContentLoaded', () => {
          renderApproach(approachIndex);
        });

        /* FAQ toggle: show/hide extra questions */
        document.addEventListener('DOMContentLoaded', () => {
          const toggle = document.getElementById('faqToggle');
          const extraItems = Array.from(document.querySelectorAll('.faq-item.faq-extra'));
          const label = toggle ? toggle.querySelector('h4') : null;

          if (!toggle || extraItems.length === 0) return;

          const setExpanded = (expanded) => {
            extraItems.forEach((item) => item.classList.toggle('hidden', !expanded));
            toggle.dataset.expanded = expanded ? 'true' : 'false';
            if (label) {
              label.textContent = expanded ? 'Se færre' : 'Se flere';
            }
          };

          setExpanded(false);

          toggle.addEventListener('click', () => {
            const expanded = toggle.dataset.expanded === 'true';
            setExpanded(!expanded);
          });
        });


      /* lavaAnimation */

      window.lavaAnimation = (function () {
        "use strict";
        var t,
          i = {
            screen: {
              elem: null,
              callback: null,
              ctx: null,
              width: 0,
              height: 0,
              left: 0,
              init: function (t, i, s) {
                return (
                  (this.elem = document.getElementById(t)),
                  (this.callback = i || null),
                  "CANVAS" == this.elem.tagName &&
                    (this.ctx = this.elem.getContext("2d")),
                  window.addEventListener(
                    "resize",
                    function () {
                      this.resize();
                    }.bind(this),
                    !1
                  ),
                  (this.elem.onselectstart = function () {
                    return !1;
                  }),
                  (this.elem.ondrag = function () {
                    return !1;
                  }),
                  s && this.resize(),
                  this
                );
              },
              resize: function () {
                var t = this.elem;
                for (
                  this.width = t.offsetWidth,
                    this.height = t.offsetHeight,
                    this.left = 0,
                    this.top = 0;
                  null != t;
                  t = t.offsetParent
                )
                  (this.left += t.offsetLeft), (this.top += t.offsetTop);
                this.ctx &&
                  ((this.elem.width = this.width),
                  (this.elem.height = this.height)),
                  this.callback && this.callback();
              },
            },
          },
          s = function (t, i) {
            (this.x = t),
              (this.y = i),
              (this.magnitude = t * t + i * i),
              (this.computed = 0),
              (this.force = 0);
          };
        s.prototype.add = function (t) {
          return new s(this.x + t.x, this.y + t.y);
        };
        var h = function (t) {
          var i = 0.14,
            h = 0.95;
          (this.vel = new s(
            (Math.random() > 0.5 ? 1 : -1) * (0.03 + 0.07 * Math.random()),
            (Math.random() > 0.5 ? 1 : -1) * (0.03 + 0.15 * Math.random())
          )),
            (this.pos = new s(
              0.2 * t.width + Math.random() * t.width * 0.6,
              0.2 * t.height + Math.random() * t.height * 0.6
            )),
            (this.size =
              t.wh / 22 + (Math.random() * (h - i) + i) * (t.wh / 18)),
            (this.width = t.width),
            (this.height = t.height);
        };
        h.prototype.move = function () {
          this.pos.x >= this.width - this.size
            ? (this.vel.x > 0 && (this.vel.x = -this.vel.x),
              (this.pos.x = this.width - this.size))
            : this.pos.x <= this.size &&
              (this.vel.x < 0 && (this.vel.x = -this.vel.x),
              (this.pos.x = this.size)),
            this.pos.y >= this.height - this.size
              ? (this.vel.y > 0 && (this.vel.y = -this.vel.y),
                (this.pos.y = this.height - this.size))
              : this.pos.y <= this.size &&
                (this.vel.y < 0 && (this.vel.y = -this.vel.y),
                (this.pos.y = this.size)),
            (this.pos = this.pos.add(this.vel));
        };
        var e = function (t, i, e, n, a) {
          (this.step = 5),
            (this.width = t),
            (this.height = i),
            (this.wh = Math.min(t, i)),
            (this.sx = Math.floor(this.width / this.step)),
            (this.sy = Math.floor(this.height / this.step)),
            (this.paint = !1),
            (this.metaFill = r(t, i, t, n, a)),
            (this.plx = [0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 0, 0, 0, 0]),
            (this.ply = [0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 1, 0, 1, 0, 1]),
            (this.mscases = [0, 3, 0, 3, 1, 3, 0, 3, 2, 2, 0, 2, 1, 1, 0]),
            (this.ix = [
              1, 0, -1, 0, 0, 1, 0, -1, -1, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 1,
            ]),
            (this.grid = []),
            (this.balls = []),
            (this.iter = 0),
            (this.sign = 1);
          for (var o = 0; o < (this.sx + 2) * (this.sy + 2); o++)
            this.grid[o] = new s(
              (o % (this.sx + 2)) * this.step,
              Math.floor(o / (this.sx + 2)) * this.step
            );
          for (var l = 0; e > l; l++) this.balls[l] = new h(this);
        };
        (e.prototype.computeForce = function (t, i, s) {
          var h,
            e = s || t + i * (this.sx + 2);
          if (0 === t || 0 === i || t === this.sx || i === this.sy)
            h = 0.6 * this.sign;
          else {
            h = 0;
            for (var r, n = this.grid[e], a = 0; (r = this.balls[a++]); )
              h +=
                (r.size * r.size) /
                (-2 * n.x * r.pos.x -
                  2 * n.y * r.pos.y +
                  r.pos.magnitude +
                  n.magnitude);
            h *= this.sign;
          }
          return (this.grid[e].force = h), h;
        }),
          (e.prototype.marchingSquares = function (t) {
            var i = t[0],
              s = t[1],
              h = t[2],
              e = i + s * (this.sx + 2);
            if (this.grid[e].computed === this.iter) return !1;
            for (var r, n = 0, a = 0; 4 > a; a++) {
              var l =
                  i + this.ix[a + 12] + (s + this.ix[a + 16]) * (this.sx + 2),
                d = this.grid[l].force;
              ((d > 0 && this.sign < 0) || (0 > d && this.sign > 0) || !d) &&
                (d = this.computeForce(
                  i + this.ix[a + 12],
                  s + this.ix[a + 16],
                  l
                )),
                Math.abs(d) > 1 && (n += Math.pow(2, a));
            }
            if (15 === n) return [i, s - 1, !1];
            5 === n
              ? (r = 2 === h ? 3 : 1)
              : 10 === n
              ? (r = 3 === h ? 0 : 2)
              : ((r = this.mscases[n]), (this.grid[e].computed = this.iter));
            var p =
              this.step /
              (Math.abs(
                Math.abs(
                  this.grid[
                    i +
                      this.plx[4 * r + 2] +
                      (s + this.ply[4 * r + 2]) * (this.sx + 2)
                  ].force
                ) - 1
              ) /
                Math.abs(
                  Math.abs(
                    this.grid[
                      i +
                        this.plx[4 * r + 3] +
                        (s + this.ply[4 * r + 3]) * (this.sx + 2)
                    ].force
                  ) - 1
                ) +
                1);
            return (
              o.lineTo(
                this.grid[
                  i + this.plx[4 * r] + (s + this.ply[4 * r]) * (this.sx + 2)
                ].x +
                  this.ix[r] * p,
                this.grid[
                  i +
                    this.plx[4 * r + 1] +
                    (s + this.ply[4 * r + 1]) * (this.sx + 2)
                ].y +
                  this.ix[r + 4] * p
              ),
              (this.paint = !0),
              [i + this.ix[r + 4], s + this.ix[r + 8], r]
            );
          }),
          (e.prototype.renderMetaballs = function () {
            for (var t, i = 0; (t = this.balls[i++]); ) t.move();

            this.iter++,
              (this.sign = -this.sign),
              (this.paint = !1),
              // Setting up shadow
              (o.shadowColor = "rgba(0, 0, 0, 0.2)");
            o.shadowBlur = 10;
            o.shadowOffsetX = 2;
            o.shadowOffsetY = 2;

            (o.fillStyle = this.metaFill), o.beginPath(), (i = 0);

            for (; (t = this.balls[i++]); ) {
              var s = [
                Math.round(t.pos.x / this.step),
                Math.round(t.pos.y / this.step),
                !1,
              ];
              do s = this.marchingSquares(s);
              while (s);
              this.paint &&
                (o.fill(), o.closePath(), o.beginPath(), (this.paint = !1));
            }
          });

        var r = function (t, i, s, h, e) {
          var r = o.createRadialGradient(t / 1, i / 1, 0, t / 1, i / 1, s);
          return r.addColorStop(0, h), r.addColorStop(1, e), r;
        };
        if (document.getElementById("lamp-anim")) {
          var n = function () {
              requestAnimationFrame(n),
                o.clearRect(0, 0, a.width, a.height),
                t.renderMetaballs();
            },
            a = i.screen.init("lamp-anim", null, !0),
            o = a.ctx;
          a.resize(), (t = new e(a.width, a.height, 26, "#ffe88b", "#ffe88b"));
        }
        return { run: n };
      })();

      if (document.getElementById("lamp-anim")) {
        lavaAnimation.run();
      }

      /* ---------- Svar mens man skriver ---------- */
      // Hver kalkulator har data-calculate="funksjonsnavn". Utregningen kjøres
      // automatisk når et felt endres – det finnes ingen «Regn ut»-knapp.
      function initLiveCalculation() {
        document.querySelectorAll(".calculator[data-calculate]").forEach((calculator) => {
          const functionName = calculator.dataset.calculate;
          let timer = null;

          // Startverdiene til resultatfeltene, så de kan nullstilles når et felt tømmes.
          const resultElements = Array.from(calculator.querySelectorAll("[id]")).filter(
            (element) =>
              element.childElementCount === 0 &&
              !element.matches("input, select, textarea, button, option")
          );
          const initialText = new Map(resultElements.map((element) => [element, element.textContent]));

          const fields = Array.from(calculator.querySelectorAll(".field"));
          const message = document.createElement("p");
          message.className = "live-message";
          message.setAttribute("role", "status");
          message.hidden = true;
          const fieldGroup = fields.length ? fields[fields.length - 1].parentElement : null;
          (fieldGroup || calculator.querySelector("h2, h1"))?.after(message);

          const showMessage = (text) => {
            message.textContent = text || "";
            message.hidden = !text;
            calculator.classList.toggle("live-invalid", Boolean(text));
          };
          const resetResults = () => {
            initialText.forEach((text, element) => {
              if (!element.isConnected || element.textContent === text) return;
              if (text === "") element.replaceChildren();
              else element.textContent = text;
            });
          };

          const isOptional = (input) =>
            input.id === "holidayMonthly" || /valgfri/i.test(input.closest(".field")?.textContent || "");
          const hasMissingInput = () =>
            Array.from(calculator.querySelectorAll(".field input")).some(
              (input) => input.offsetParent !== null && !isOptional(input) && input.value.trim() === ""
            );

          const run = () => {
            if (typeof window[functionName] !== "function") return;
            if (hasMissingInput()) {
              showMessage("");
              resetResults();
              return;
            }
            const originalAlert = window.alert;
            let alertText = "";
            window.alert = (text) => {
              alertText = String(text || "");
            };
            try {
              window[functionName]();
            } catch (error) {
              alertText = alertText || "Sjekk tallene du har skrevet inn.";
            } finally {
              window.alert = originalAlert;
            }
            if (alertText) resetResults();
            showMessage(alertText);
          };
          const schedule = () => {
            clearTimeout(timer);
            timer = setTimeout(run, 250);
          };

          calculator.addEventListener("input", (event) => {
            if (event.target.matches("input:not([type='radio']), select")) schedule();
          });
          calculator.addEventListener("change", (event) => {
            if (event.target.matches("select, input[type='checkbox'], input[type='radio']")) schedule();
          });
          calculator.addEventListener("click", (event) => {
            if (event.target.closest("button[onclick^='set']")) schedule();
            // «Bruk eksempel» fyller inn feltene og regner ut selv.
            if (event.target.closest(".example-apply")) setTimeout(() => showMessage(""), 0);
          });
          calculator.classList.add("live-calculation");
        });
      }

      document.addEventListener("DOMContentLoaded", initLiveCalculation);

      /* ---------- Hurtigregning ---------- */
      // «Hva er [p] % av [tall]?» – svaret og pluss/minus oppdateres mens man skriver.
      function initQuickCalculator() {
        const percentInput = document.getElementById("quickPercent");
        const baseInput = document.getElementById("quickBase");
        if (!percentInput || !baseInput) return;
        const format = (value) =>
          value.toLocaleString("nb-NO", { maximumFractionDigits: 2 });
        const set = (id, text) => {
          document.getElementById(id).textContent = text;
        };
        // Hundrerutenettet: 100 ruter er det hele, én rute er 1 %.
        // Mørke ruter = svaret, lyse ruter = resten. Over 100 % er alle rutene
        // fylt, og det overskytende står på en lapp midt på. Negative prosenter
        // vises som tomme, innrammede ruter.
        const grid = document.getElementById("quickGrid");
        const gridExtra = document.getElementById("quickGridExtra");
        const cells = grid
          ? Array.from({ length: 100 }, () => {
              const cell = document.createElement("span");
              cell.className = "qc-cell";
              grid.insertBefore(cell, gridExtra);
              return cell;
            })
          : [];
        const updateGrid = (percent) => {
          if (!grid) return;
          const valid = !isNaN(percent);
          const negative = valid && percent < 0;
          const size = valid ? Math.abs(percent) : 0;
          const shown = Math.min(size, 100);
          // Negative prosenter: hele, innrammede ruter (ingen delvis fylte)
          const full = negative ? Math.ceil(shown) : Math.floor(shown);
          const partial = negative ? 0 : shown - full;
          cells.forEach((cell, index) => {
            cell.classList.toggle("is-filled", index < full);
            cell.style.setProperty("--partial", index === full && partial > 0 ? `${partial * 100}%` : "0%");
          });
          grid.classList.toggle("is-negative", negative);
          const extra = size > 100;
          if (gridExtra) {
            gridExtra.hidden = !extra;
            gridExtra.textContent = extra ? `+\u00a0${format(size - 100)}\u00a0%` : "";
          }
          grid.setAttribute(
            "aria-label",
            !valid
              ? "Skriv inn en prosent"
              : extra
                ? `Alle 100 ruter er fylt, og ${format(size - 100)} % til`
                : `${format(shown)} av 100 ruter er ${negative ? "trukket fra" : "fylt"}`
          );
        };

        // Feltene er «blanke» i en setning: akkurat så brede som innholdet
        const fitBlank = (input) => {
          const length = Math.max(String(input.value || "").length, 2);
          input.style.width = `calc(${length}ch + 24px)`;
        };
        [percentInput, baseInput].forEach((input) => {
          ["input", "blur", "focus"].forEach((type) =>
            input.addEventListener(type, () => {
              fitBlank(input);
              fitLayout();
            })
          );
        });

        // Får ikke feltene og svaret plass på én linje, flyttes «= svar» ned
        // (i stedet for at feltene brytes midt i regnestykket).
        const quickCard = percentInput.closest(".quick-calc");
        const mainExpr = percentInput.closest(".qc-expr");
        const fitMainLine = () => {
          if (!quickCard || !mainExpr) return;
          quickCard.classList.remove("qc-split");
          if (mainExpr.offsetHeight > percentInput.offsetHeight * 1.5) {
            quickCard.classList.add("qc-split");
          }
        };
        // Svært lange tall på smale skjermer: krymp teksten akkurat nok til at alt får plass
        const quickCalc = quickCard?.querySelector(".qc-calc");
        const fitWidth = () => {
          if (!quickCard || !quickCalc) return;
          quickCard.style.removeProperty("--qc-scale");
          let scale = 1;
          for (let i = 0; i < 4 && quickCalc.scrollWidth > quickCalc.clientWidth + 1; i += 1) {
            scale = Math.max(0.55, scale * (quickCalc.clientWidth / quickCalc.scrollWidth) * 0.98);
            quickCard.style.setProperty("--qc-scale", scale.toFixed(3));
          }
        };
        const fitLayout = () => {
          fitMainLine();
          fitWidth();
        };
        window.addEventListener("resize", fitLayout);

        const update = () => {
          const percent = parseFloat(percentInput.value);
          const base = parseFloat(baseInput.value);
          const p = isNaN(percent) ? "…" : format(percent);
          const b = isNaN(base) ? "…" : format(base);
          // Fast mellomrom etter fortegnet: brytes linjen, blir det oppstilt regning
          set("quickMinusLabel", `${b} −\u00a0${p}\u00a0%`);
          set("quickPlusLabel", `${b} +\u00a0${p}\u00a0%`);
          // Den lyse delen av ringen er «resten» bare når prosenten er 0–100
          const card = percentInput.closest(".quick-calc");
          card?.classList.toggle("qc-out-of-range", isNaN(percent) || percent < 0 || percent > 100);
          card?.classList.toggle("qc-negative", percent < 0);
          fitBlank(percentInput);
          fitBlank(baseInput);
          updateGrid(percent);
          if (isNaN(percent) || isNaN(base)) {
            ["quickPart", "quickPlus", "quickMinus"].forEach((id) => set(id, "–"));
          } else {
            const part = (base * percent) / 100;
            set("quickPart", format(part));
            set("quickPlus", format(base + part));
            set("quickMinus", format(base - part));
          }
          // Måles etter at svarene er skrevet inn – de bestemmer hvor mye plass feltene får
          fitLayout();
        };
        [percentInput, baseInput].forEach((input) => {
          input.addEventListener("input", update);
          // Eksempeltallene markeres, så det man skriver erstatter dem.
          // Uten tidsforsinkelse: markér ved fokus, og hindre at klikket/trykket
          // som ga fokus fjerner markeringen igjen.
          let keepSelection = false;
          input.addEventListener("focus", () => {
            input.select();
            keepSelection = true;
          });
          input.addEventListener("pointerup", (event) => {
            if (keepSelection) {
              event.preventDefault();
              input.select();
            }
            keepSelection = false;
          });
          input.addEventListener("mouseup", (event) => {
            if (keepSelection) event.preventDefault();
          });
          input.addEventListener("keydown", () => {
            keepSelection = false;
          });
        });
        // Plassen måles bare når kortet vises; mål på nytt når kategorien byttes.
        document.addEventListener("hubFilterChanged", () => requestAnimationFrame(update));
        update();
      }

      document.addEventListener("DOMContentLoaded", initQuickCalculator);

      /* ---------- Søk bak et forstørrelsesglass ---------- */
      function initSearchToggle() {
        const toggle = document.getElementById("searchToggle");
        const row = document.querySelector(".search-row");
        const input = document.getElementById("calculatorSearch");
        if (!toggle || !row || !input) return;

        const setOpen = (open) => {
          row.classList.toggle("search-open", open);
          toggle.setAttribute("aria-expanded", String(open));
          toggle.setAttribute("aria-label", open ? "Lukk søk" : "Søk");
          if (open) {
            input.focus();
          } else if (input.value) {
            input.value = "";
            input.dispatchEvent(new Event("input", { bubbles: true }));
          }
        };

        toggle.addEventListener("click", () => setOpen(!row.classList.contains("search-open")));
        input.addEventListener("keydown", (event) => {
          if (event.key === "Escape") {
            setOpen(false);
            toggle.focus();
          } else if (event.key === "Enter") {
            setTimeout(() => setOpen(false), 0);
          }
        });
        // Når man velger et treff, lukkes søket.
        document.getElementById("calculatorSearchMatches")?.addEventListener("click", (event) => {
          if (event.target.closest("a")) setTimeout(() => setOpen(false), 0);
        });
      }

      document.addEventListener("DOMContentLoaded", initSearchToggle);

      // Viser en myk kant når det finnes flere kategoriknapper å sveipe til.
      function initHubFade() {
        const menu = document.querySelector(".search-replace .hub-menu");
        if (!menu) return;
        const update = () => {
          const more = menu.scrollLeft + menu.clientWidth < menu.scrollWidth - 2;
          menu.classList.toggle("has-more", more);
          menu.classList.toggle("has-less", menu.scrollLeft > 2);
        };
        menu.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        update();
      }

      document.addEventListener("DOMContentLoaded", initHubFade);

/* ==========================================================
   Nye kalkulatorer (desember 2026)
   ========================================================== */

// Tall med norsk formatering og inntil «decimals» desimaler (uten avsluttende nuller).
function formatPlain(value, decimals = 2) {
  return value
    .toLocaleString('nb-NO', { maximumFractionDigits: decimals })
    .replace(/\u00A0/g, ' ')
    .replace(/\u2212/g, '−');
}

// Kronebeløp: hele kroner uten desimaler, ellers alltid to desimaler (17 537,70).
function formatMoney(value) {
  const rounded = Math.round(value * 100) / 100;
  const decimals = Number.isInteger(rounded) ? 0 : 2;
  return rounded
    .toLocaleString('nb-NO', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
    .replace(/\u00A0/g, ' ')
    .replace(/\u2212/g, '−');
}

function setResult(id, text) {
  const element = document.getElementById(id);
  if (!element) return;
  element.textContent = text;
  element.classList.remove('result-pop');
  void element.offsetWidth;
  element.classList.add('result-pop');
}

function parseNumberText(text) {
  const normalized = normalizeNumericString(String(text || ''));
  return /^-?\d+(?:\.\d+)?$/.test(normalized) ? Number(normalized) : NaN;
}

// Brøk eller desimaltall til prosent: «3/8», «1 1/2», «0,375»
function calculateFractionToPercent() {
  const raw = document.getElementById('fractionInput').value.trim();
  if (!raw) return;
  // Halvferdig brøk eller tall mens man skriver: vent stille.
  if (/[\/,.]$/.test(raw)) return;

  let value;
  let simple;
  let alternative;
  const mixed = raw.match(/^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  const fraction = raw.match(/^(-?\d+(?:[.,]\d+)?)\s*\/\s*(-?\d+(?:[.,]\d+)?)$/);

  if (mixed) {
    const whole = Number(mixed[1]);
    const numerator = Number(mixed[2]);
    const denominator = Number(mixed[3]);
    if (denominator === 0) {
      alert('Nevneren kan ikke være 0.');
      return;
    }
    value = whole + Math.sign(whole || 1) * (numerator / denominator);
    simple = `${whole} + ${numerator} / ${denominator} = ${formatPlain(value, 4)}. Deretter: ${formatPlain(value, 4)} × 100 = ${formatPlain(value * 100)} %`;
    alternative = `Gjør om til uekte brøk: ${whole * denominator + numerator} / ${denominator}. Så 100 / ${denominator} × ${whole * denominator + numerator} = ${formatPlain(value * 100)} %`;
  } else if (fraction) {
    const numerator = Number(fraction[1].replace(',', '.'));
    const denominator = Number(fraction[2].replace(',', '.'));
    if (denominator === 0) {
      alert('Nevneren kan ikke være 0.');
      return;
    }
    value = numerator / denominator;
    simple = `${formatPlain(numerator, 4)} / ${formatPlain(denominator, 4)} = ${formatPlain(value, 4)}. Deretter: ${formatPlain(value, 4)} × 100 = ${formatPlain(value * 100)} %`;
    alternative = `Del 100 på nevneren og gang med telleren: 100 / ${formatPlain(denominator, 4)} × ${formatPlain(numerator, 4)} = ${formatPlain(value * 100)} %`;
  } else {
    value = parseNumberText(raw);
    if (isNaN(value)) {
      alert('Skriv en brøk som 3/8 eller et desimaltall som 0,375.');
      return;
    }
    simple = `${formatPlain(value, 4)} × 100 = ${formatPlain(value * 100)} %`;
    alternative = `Flytt kommaet to plasser til høyre: ${formatPlain(value, 4)} → ${formatPlain(value * 100)} %`;
  }

  setResult('fractionPercentResult', formatPlain(value * 100));
  setResult('fractionDecimalResult', formatPlain(value, 4));
  document.getElementById('fractionCalculation').textContent = simple;
  document.getElementById('fractionCalculationAlternative').textContent = alternative;
}

// Prosentvis forskjell: |A − B| / snittet × 100
function calculatePercentDifference() {
  const a = parseFloat(document.getElementById('percentDiffA').value);
  const b = parseFloat(document.getElementById('percentDiffB').value);
  if (isNaN(a) || isNaN(b)) {
    alert('Fyll inn begge tallene.');
    return;
  }
  const average = (a + b) / 2;
  if (average === 0) {
    alert('Snittet av tallene kan ikke være 0.');
    return;
  }
  const difference = Math.abs(a - b);
  const percent = (difference / Math.abs(average)) * 100;

  setResult('percentDiffResult', formatPlain(percent));
  let relative = 'B er lik A';
  let alternative = 'A og B er like, så forskjellen er 0 %.';
  if (a !== 0 && a !== b) {
    const change = ((b - a) / Math.abs(a)) * 100;
    relative = `B er ${formatPlain(Math.abs(change))} % ${change > 0 ? 'høyere' : 'lavere'} enn A`;
    alternative = `Sett mot A i stedet for snittet: (${formatPlain(b)} − ${formatPlain(a)}) / ${formatPlain(Math.abs(a))} × 100 = ${formatPlain(change)} %`;
  } else if (a === 0 && b !== 0) {
    relative = 'Kan ikke sammenlignes med A når A er 0';
    alternative = 'Når A er 0, gir prosentvis endring fra A ingen mening. Bruk forskjellen sett mot snittet.';
  }
  setResult('percentDiffRelative', relative);
  document.getElementById('percentDiffCalculation').textContent =
    `|${formatPlain(a)} − ${formatPlain(b)}| = ${formatPlain(difference)}. Snitt: (${formatPlain(a)} + ${formatPlain(b)}) / 2 = ${formatPlain(average)}. ${formatPlain(difference)} / ${formatPlain(Math.abs(average))} × 100 = ${formatPlain(percent)} %`;
  document.getElementById('percentDiffCalculationAlternative').textContent = alternative;
}

// Timelønn til månedslønn og årslønn (52 uker i året)
function calculateHourlyToSalary() {
  const hourly = parseFloat(document.getElementById('hourlyWage').value);
  const hoursInput = document.getElementById('hourlyWeeklyHours').value;
  const hours = hoursInput.trim() === '' ? 37.5 : parseFloat(hoursInput);
  if (isNaN(hourly) || hourly < 0 || isNaN(hours) || hours <= 0) {
    alert('Fyll inn timelønn og timer per uke.');
    return;
  }
  const yearly = hourly * hours * 52;
  const monthly = yearly / 12;
  const monthlyHours = (hours * 52) / 12;

  setResult('hourlyMonthlyResult', formatMoney(monthly));
  setResult('hourlyYearlyResult', formatMoney(yearly));
  document.getElementById('hourlyCalculation').textContent =
    `Årslønn: ${formatMoney(hourly)} × ${formatPlain(hours)} timer × 52 uker = ${formatMoney(yearly)} kr. Månedslønn: ${formatMoney(yearly)} / 12 = ${formatMoney(monthly)} kr.`;
  document.getElementById('hourlyCalculationAlternative').textContent =
    `${formatPlain(hours)} timer i uka er ${formatPlain(monthlyHours)} timer i måneden: ${formatMoney(hourly)} × ${formatPlain(monthlyHours)} = ${formatMoney(monthly)} kr.`;
}

// Månedsbeløp for annuitetslån
function annuityPayment(principal, yearlyRatePercent, years) {
  const months = years * 12;
  const monthlyRate = yearlyRatePercent / 100 / 12;
  if (monthlyRate === 0) return principal / months;
  return (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));
}

// Renteendring: forskjell i månedsbeløp ved ny rente
function calculateRateChange() {
  const loan = parseFloat(document.getElementById('rateChangeLoan').value);
  const years = parseFloat(document.getElementById('rateChangeYears').value);
  const oldRate = parseFloat(document.getElementById('rateChangeOld').value);
  const newRate = parseFloat(document.getElementById('rateChangeNew').value);
  if ([loan, years, oldRate, newRate].some(isNaN) || loan <= 0 || years <= 0 || oldRate < 0 || newRate < 0) {
    alert('Fyll inn lånebeløp, antall år og begge rentene.');
    return;
  }
  const oldPayment = annuityPayment(loan, oldRate, years);
  const newPayment = annuityPayment(loan, newRate, years);
  const difference = newPayment - oldPayment;
  const sign = difference > 0 ? '+' : difference < 0 ? '−' : '';
  const firstMonthInterest = ((newRate - oldRate) / 100) * loan / 12;

  setResult('rateChangeOldPayment', formatMoney(oldPayment));
  setResult('rateChangeNewPayment', formatMoney(newPayment));
  setResult('rateChangeDiffMonth', `${sign}${formatMoney(Math.abs(difference))}`);
  setResult('rateChangeDiffYear', `${sign}${formatMoney(Math.abs(difference * 12))}`);
  document.getElementById('rateChangeCalculation').textContent =
    `Annuitetslån over ${formatPlain(years * 12, 0)} måneder: ${formatMoney(oldPayment)} kr med ${formatPlain(oldRate)} % og ${formatMoney(newPayment)} kr med ${formatPlain(newRate)} %. Forskjellen er ${sign}${formatMoney(Math.abs(difference))} kr i måneden.`;
  document.getElementById('rateChangeCalculationAlternative').textContent =
    `Tommelfingerregel for rentene første måned: ${formatPlain(newRate - oldRate)} prosentpoeng × ${formatMoney(loan)} / 12 = ${formatMoney(firstMonthInterest)} kr. Månedsbeløpet endres mindre, fordi endringen fordeles over hele nedbetalingstiden.`;
}

// Hvor mye kan jeg låne? Gjeldsgrad og egenkapitalkrav
function calculateBorrowingCapacity() {
  const income = parseFloat(document.getElementById('borrowIncome').value);
  const equity = parseFloat(document.getElementById('borrowEquity').value);
  const otherInput = document.getElementById('borrowOtherDebt').value;
  const otherDebt = otherInput.trim() === '' ? 0 : parseFloat(otherInput);
  const ratio = parseFloat(document.getElementById('borrowDebtRatio').value);
  const requirement = parseFloat(document.getElementById('borrowEquityRequirement').value);
  if ([income, equity, otherDebt, ratio, requirement].some(isNaN) || income < 0 || equity < 0 || otherDebt < 0 || ratio <= 0) {
    alert('Fyll inn inntekt og egenkapital.');
    return;
  }
  if (requirement <= 0 || requirement >= 100) {
    alert('Kravet til egenkapital må være mellom 0 og 100 %.');
    return;
  }
  const byIncome = Math.max(0, ratio * income - otherDebt);
  const maxPriceByEquity = equity / (requirement / 100);
  const byEquity = Math.max(0, maxPriceByEquity - equity);
  const maxLoan = Math.min(byIncome, byEquity);
  const maxPrice = maxLoan + equity;
  const limit = byIncome < byEquity ? 'Inntekten (og annen gjeld)' : byEquity < byIncome ? 'Egenkapitalen' : 'Inntekt og egenkapital like mye';

  setResult('borrowMaxLoan', formatPlain(maxLoan, 0));
  setResult('borrowMaxPrice', formatPlain(maxPrice, 0));
  setResult('borrowByIncome', formatPlain(byIncome, 0));
  setResult('borrowByEquity', formatPlain(byEquity, 0));
  setResult('borrowLimit', limit);
  const otherText = otherDebt > 0 ? ` − ${formatPlain(otherDebt, 0)} i annen gjeld` : '';
  document.getElementById('borrowCalculation').textContent =
    `Etter inntekt: ${formatPlain(ratio)} × ${formatPlain(income, 0)}${otherText} = ${formatPlain(byIncome, 0)} kr. Etter egenkapital: ${formatPlain(equity, 0)} kr er ${formatPlain(requirement)} % av en bolig til ${formatPlain(maxPriceByEquity, 0)} kr, så lånet kan være ${formatPlain(byEquity, 0)} kr.`;
  document.getElementById('borrowCalculationAlternative').textContent =
    `Du kan låne det laveste av de to: ${formatPlain(maxLoan, 0)} kr. Med egenkapitalen blir boligprisen ${formatPlain(maxLoan, 0)} + ${formatPlain(equity, 0)} = ${formatPlain(maxPrice, 0)} kr.`;
}

/* ==========================================================
   Estimert skatt på lønnsinntekt, inntektsåret 2026
   Kilder: Skatteetaten og regjeringen.no (skattesatser 2026).
   Oppdater tallene her når nye satser vedtas.
   ========================================================== */
const WAGE_TAX_2026 = {
  generalRate: 0.22,              // skatt på alminnelig inntekt
  personalAllowance: 114540,      // personfradrag
  minimumDeductionRate: 0.46,     // minstefradrag i lønn
  minimumDeductionMax: 95700,
  socialSecurityRate: 0.076,      // trygdeavgift på lønn
  socialSecurityLowerLimit: 99650,
  socialSecurityPhaseIn: 0.25,    // opptrappingssats over nedre grense
  brackets: [                     // trinnskatt: [innslagspunkt, sats]
    [226100, 0.017],
    [318300, 0.04],
    [725050, 0.137],
    [980100, 0.168],
    [1467200, 0.178],
  ],
};

function estimateWageTax(annualSalary, rules = WAGE_TAX_2026) {
  const income = Math.max(0, annualSalary);
  const minimumDeduction = Math.min(income * rules.minimumDeductionRate, rules.minimumDeductionMax);
  const generalIncome = Math.max(0, income - minimumDeduction);
  const taxableIncome = Math.max(0, generalIncome - rules.personalAllowance);
  const generalTax = taxableIncome * rules.generalRate;

  const socialSecurity = income <= rules.socialSecurityLowerLimit
    ? 0
    : Math.min(
        income * rules.socialSecurityRate,
        (income - rules.socialSecurityLowerLimit) * rules.socialSecurityPhaseIn
      );

  let bracketTax = 0;
  rules.brackets.forEach(([threshold, rate], index) => {
    const next = rules.brackets[index + 1]?.[0] ?? Infinity;
    if (income > threshold) bracketTax += (Math.min(income, next) - threshold) * rate;
  });

  return {
    minimumDeduction,
    personalAllowance: rules.personalAllowance,
    taxableIncome,
    generalTax,
    socialSecurity,
    bracketTax,
    total: generalTax + socialSecurity + bracketTax,
  };
}

/* ==========================================================
   Lær om prosent
   ========================================================== */
function learnFormat(value, decimals = 4) {
  return formatPlain(value, decimals);
}

// Brøk for en prosent: 12,5 % = 125/1000 = 1/8
function percentAsFraction(percent) {
  const text = String(percent);
  const decimals = text.includes('.') ? Math.min(text.split('.')[1].length, 4) : 0;
  const scale = Math.pow(10, decimals);
  const numerator = Math.round(percent * scale);
  const denominator = 100 * scale;
  const divisor = gcd(numerator, denominator) || 1;
  return {
    raw: `${numerator}/${denominator}`,
    numerator: numerator / divisor,
    denominator: denominator / divisor,
    simplified: divisor > 1,
  };
}

/* ---------- Hva er prosent? (hundrerutenett) ---------- */
function initHundredGrid() {
  const grid = document.getElementById('hundredGrid');
  const input = document.getElementById('hundredPercent');
  const slider = document.getElementById('hundredSlider');
  if (!grid || !input || !slider) return;

  const cells = Array.from({ length: 100 }, () => {
    const cell = document.createElement('span');
    cell.className = 'hundred-cell';
    grid.append(cell);
    return cell;
  });

  const everyday = (p) => {
    const known = {
      0: 'Ingenting av det hele',
      10: 'Én av ti',
      20: 'Én av fem',
      25: 'Et kvarter er 25 % av en time',
      50: 'Halvparten',
      75: 'Tre kvarter er 75 % av en time',
      100: 'Alt – det hele',
      12.5: 'En åttedel',
    };
    if (known[p] !== undefined) return known[p];
    if (p > 100) return `Mer enn det hele: ${learnFormat(p / 100)} ganger så mye`;
    if (p < 0) return 'Mindre enn ingenting – brukes om nedgang';
    if (Math.abs(p - 100 / 3) < 0.5) return 'Omtrent en tredjedel';
    return `${learnFormat(p, 2)} øre av en krone`;
  };

  const render = (percent) => {
    const valid = !isNaN(percent);
    const p = valid ? percent : 0;
    const shown = Math.min(Math.max(p, 0), 100);
    const full = Math.floor(shown);
    const partial = shown - full;
    cells.forEach((cell, index) => {
      cell.classList.toggle('is-filled', index < full);
      cell.style.setProperty('--partial', index === full && partial > 0 ? `${partial * 100}%` : '0%');
    });
    const fraction = percentAsFraction(p);
    document.getElementById('hundredOf').textContent = valid ? `${learnFormat(p, 2)} av 100` : '–';
    document.getElementById('hundredFraction').textContent = !valid
      ? '–'
      : p === 0
        ? '0/100 = 0'
        : fraction.simplified
        ? `${fraction.raw} = ${fraction.numerator}/${fraction.denominator}`
        : fraction.raw;
    document.getElementById('hundredDecimal').textContent = valid ? learnFormat(p / 100) : '–';
    document.getElementById('hundredEveryday').textContent = valid ? everyday(p) : '–';
    grid.setAttribute('aria-label', valid ? `${learnFormat(shown, 2)} av 100 ruter er fylt` : 'Ingen ruter er fylt');
  };

  input.addEventListener('input', () => {
    const value = parseFloat(input.value);
    if (!isNaN(value)) slider.value = String(Math.min(Math.max(Math.round(value), 0), 100));
    render(value);
  });
  slider.addEventListener('input', () => {
    input.value = slider.value;
    render(Number(slider.value));
  });
  render(parseFloat(input.value));
}

/* ---------- Fire måter å regne ut prosent på ---------- */
function initMethods() {
  const percentInput = document.getElementById('methodPercent');
  const baseInput = document.getElementById('methodBase');
  if (!percentInput || !baseInput) return;

  const list = (id, steps) => {
    const element = document.getElementById(id);
    element.replaceChildren(...steps.map((step) => {
      const item = document.createElement('li');
      item.textContent = step;
      return item;
    }));
  };
  const fitBlank = (input) => {
    input.style.width = `calc(${Math.max(String(input.value || '').length, 2)}ch + 24px)`;
  };

  const render = () => {
    fitBlank(percentInput);
    fitBlank(baseInput);
    const p = parseFloat(percentInput.value);
    const n = parseFloat(baseInput.value);
    const ids = ['methodOne', 'methodTen', 'methodDecimal', 'methodFraction'];
    if (isNaN(p) || isNaN(n) || p < 0) {
      ids.forEach((id) => list(id, [isNaN(p) || isNaN(n) ? 'Skriv inn prosent og tall.' : 'Bruk en prosent som er 0 eller mer.']));
      document.getElementById('methodAnswerText').textContent = 'Svaret kommer her';
      document.getElementById('methodAnswer').textContent = '';
      return;
    }
    const P = learnFormat(p);
    const N = learnFormat(n);
    const answer = (n * p) / 100;
    const one = n / 100;
    const ten = n / 10;

    list('methodOne', [
      `Finn 1 %: ${N} / 100 = ${learnFormat(one)}`,
      `Gang med ${P}: ${learnFormat(one)} × ${P} = ${learnFormat(answer)}`,
    ]);

    const tens = Math.floor(p / 10);
    const rest = Math.round((p - tens * 10) * 10000) / 10000;
    const tenSteps = [`Finn 10 %: ${N} / 10 = ${learnFormat(ten)}`];
    const parts = [];
    if (tens > 1) {
      tenSteps.push(`${tens * 10} % er ${tens} × 10 %: ${tens} × ${learnFormat(ten)} = ${learnFormat(tens * ten)}`);
    }
    if (tens >= 1) parts.push(tens * ten);
    if (rest === 5) {
      tenSteps.push(`5 % er halvparten av 10 %: ${learnFormat(ten)} / 2 = ${learnFormat(ten / 2)}`);
      parts.push(ten / 2);
    } else if (rest > 0) {
      tenSteps.push(`${learnFormat(rest)} % er ${learnFormat(rest)} × 1 %: ${learnFormat(rest)} × ${learnFormat(one)} = ${learnFormat(rest * one)}`);
      parts.push(rest * one);
    }
    if (parts.length > 1) {
      tenSteps.push(`Legg sammen: ${parts.map((v) => learnFormat(v)).join(' + ')} = ${learnFormat(answer)}`);
    }
    list('methodTen', tenSteps);

    list('methodDecimal', [
      `${P} % = ${P} / 100 = ${learnFormat(p / 100)}`,
      `${N} × ${learnFormat(p / 100)} = ${learnFormat(answer)}`,
    ]);

    const f = percentAsFraction(p);
    if (f.denominator === 1) {
      list('methodFraction', [
        `${P} % = ${f.raw} = ${f.numerator}`,
        `${N} × ${f.numerator} = ${learnFormat(answer)}`,
      ]);
    } else {
      list('methodFraction', [
        f.simplified ? `${P} % = ${f.raw} = ${f.numerator}/${f.denominator}` : `${P} % = ${f.raw}`,
        `Del på ${f.denominator}: ${N} / ${f.denominator} = ${learnFormat(n / f.denominator)}`,
        `Gang med ${f.numerator}: ${learnFormat(n / f.denominator)} × ${f.numerator} = ${learnFormat(answer)}`,
      ]);
    }

    document.getElementById('methodAnswerText').textContent = `${P} % av ${N} er`;
    document.getElementById('methodAnswer').textContent = learnFormat(answer);
  };

  [percentInput, baseInput].forEach((input) => input.addEventListener('input', render));
  render();
}

/* ---------- Prosentutfordringen ---------- */
const percentGame = {
  randomInt: (min, max) => Math.floor(Math.random() * (max - min + 1)) + min,
  pick: (list) => list[Math.floor(Math.random() * list.length)],
};

function makePercentQuestion(level) {
  const { randomInt, pick } = percentGame;
  const f = (v) => learnFormat(v, 2);
  const partHints = {
    5: 'Finn 10 % (del på 10) og ta halvparten.',
    10: 'Del på 10.',
    20: 'Finn 10 % og doble.',
    25: 'Del på 4.',
    50: 'Del på 2.',
    75: 'Finn 25 % (del på 4) og gang med 3.',
    15: 'Finn 10 %, ta halvparten av det for 5 %, og legg sammen.',
    30: 'Finn 10 % og gang med 3.',
    35: 'Finn 10 % × 3 og legg til 5 % (halvparten av 10 %).',
    40: 'Finn 10 % og gang med 4.',
    60: 'Finn 10 % og gang med 6.',
    12.5: '12,5 % er en åttedel: del på 8.',
    2.5: 'Finn 10 %, del på 4.',
    120: 'Ta hele tallet og legg til 20 %.',
  };
  const part = (p, n) => ({
    text: `Hva er ${f(p)} % av ${f(n)}?`,
    answer: (n * p) / 100,
    unit: '',
    hint: partHints[p] || `Del på 100 og gang med ${f(p)}.`,
    explanation: `${f(n)} × ${f(p)} / 100 = ${f((n * p) / 100)}.`,
  });

  const types = {
    1: [
      () => part(pick([5, 10, 20, 25, 50, 75]), 20 * randomInt(1, 20)),
      () => {
        const b = pick([10, 20, 25, 50]);
        const a = randomInt(1, b - 1);
        const q = (a / b) * 100;
        return {
          text: `Hvor mange prosent er ${a} av ${b}?`,
          answer: q,
          unit: '%',
          hint: `Gjør om til hundredeler: ${a}/${b} = ?/100. Gang teller og nevner med ${100 / b}.`,
          explanation: `${a} / ${b} × 100 = ${f(q)} %.`,
        };
      },
    ],
    2: [
      () => part(pick([15, 30, 35, 40, 60, 12.5, 2.5, 120]), 40 * randomInt(1, 25)),
      () => {
        const b = pick([40, 80, 200, 400]);
        const q = pick([5, 10, 12.5, 15, 20, 25, 30, 40, 60, 75]);
        const a = (b * q) / 100;
        return {
          text: `Hvor mange prosent er ${f(a)} av ${f(b)}?`,
          answer: q,
          unit: '%',
          hint: 'Del delen på det hele, og gang med 100.',
          explanation: `${f(a)} / ${f(b)} × 100 = ${f(q)} %.`,
        };
      },
      () => {
        const p = pick([10, 15, 20, 25, 30]);
        const n = 20 * randomInt(5, 50);
        const up = Math.random() < 0.5;
        const result = n * (1 + (up ? p : -p) / 100);
        return {
          text: up
            ? `En vare koster ${f(n)} kr og blir ${p} % dyrere. Hva blir den nye prisen?`
            : `En vare koster ${f(n)} kr og settes ned med ${p} %. Hva blir den nye prisen?`,
          answer: result,
          unit: 'kr',
          hint: up ? `Gang med ${f(1 + p / 100)}.` : `Det blir igjen ${100 - p} %: gang med ${f(1 - p / 100)}.`,
          explanation: `${f(n)} × ${f(1 + (up ? p : -p) / 100)} = ${f(result)} kr.`,
        };
      },
    ],
    3: [
      () => {
        const p = pick([10, 20, 25, 40, 50]);
        const original = 20 * randomInt(5, 60);
        const after = original * (1 - p / 100);
        return {
          text: `Etter ${p} % rabatt koster en vare ${f(after)} kr. Hva kostet den før rabatten?`,
          answer: original,
          unit: 'kr',
          hint: `${f(after)} kr er ${100 - p} % av den gamle prisen. Del på ${f(1 - p / 100)}.`,
          explanation: `${f(after)} / ${f(1 - p / 100)} = ${f(original)} kr.`,
        };
      },
      () => {
        const from = 20 * randomInt(5, 50);
        const q = pick([5, 10, 15, 20, 25, 30, 40, 50, -10, -20, -25, -40]);
        const to = from * (1 + q / 100);
        return {
          text: q > 0
            ? `Prisen går fra ${f(from)} kr til ${f(to)} kr. Hvor mange prosent økte den?`
            : `Prisen går fra ${f(from)} kr til ${f(to)} kr. Hvor mange prosent ble den satt ned?`,
          answer: Math.abs(q),
          unit: '%',
          hint: 'Finn forskjellen, og del den på startprisen.',
          explanation: `${f(Math.abs(to - from))} / ${f(from)} × 100 = ${f(Math.abs(q))} %.`,
        };
      },
      () => {
        const p = pick([10, 20, 25, 50]);
        const q = pick([20, 40, 60, 80]);
        return {
          text: `Hva er ${p} % av ${q} %?`,
          answer: (p * q) / 100,
          unit: '%',
          hint: `Regn ${p} % av tallet ${q}.`,
          explanation: `${q} × ${p} / 100 = ${f((p * q) / 100)} %.`,
        };
      },
      () => {
        const p = pick([10, 20, 50]);
        const total = ((1 + p / 100) * (1 - p / 100) - 1) * 100;
        return {
          text: `En verdi går først ${p} % opp og så ${p} % ned. Hvor mange prosent har den endret seg totalt? (Bruk minus for nedgang.)`,
          answer: total,
          unit: '%',
          hint: `Gang vekstfaktorene: ${f(1 + p / 100)} × ${f(1 - p / 100)}.`,
          explanation: `${f(1 + p / 100)} × ${f(1 - p / 100)} = ${f(1 + total / 100)}, altså ${f(total)} %.`,
        };
      },
      () => {
        const original = 40 * randomInt(2, 50);
        const withVat = original * 1.25;
        return {
          text: `En vare koster ${f(withVat)} kr med 25 % MVA. Hva er prisen uten MVA?`,
          answer: original,
          unit: 'kr',
          hint: 'Ikke trekk fra 25 % – del på 1,25.',
          explanation: `${f(withVat)} / 1,25 = ${f(original)} kr.`,
        };
      },
    ],
  };
  return pick(types[level])();
}

function initPercentGame() {
  const card = document.getElementById('prosentutfordringen');
  const form = document.getElementById('gameForm');
  if (!card || !form) return;

  const els = {
    question: document.getElementById('gameQuestion'),
    answer: document.getElementById('gameAnswer'),
    unitLabel: document.getElementById('gameUnitLabel'),
    submit: document.getElementById('gameSubmit'),
    hint: document.getElementById('gameHint'),
    feedback: document.getElementById('gameFeedback'),
    streak: document.getElementById('gameStreak'),
    best: document.getElementById('gameBest'),
    correct: document.getElementById('gameCorrect'),
    stars: document.getElementById('gameStars'),
    board: card.querySelector('.game-board'),
    levels: Array.from(card.querySelectorAll('.game-level')),
  };
  const praise = ['Riktig!', 'Rett i blinken!', 'Knallbra!', 'Helt riktig!', 'Sterkt!', 'Sånn ja!'];
  const state = { level: 1, streak: 0, correct: 0, total: 0, answered: false, question: null };

  const bestKey = (level) => `prosentutfordringen-rekord-${level}`;
  const readBest = (level) => {
    try {
      return Number(localStorage.getItem(bestKey(level))) || 0;
    } catch {
      return 0;
    }
  };
  const saveBest = (level, value) => {
    try {
      localStorage.setItem(bestKey(level), String(value));
    } catch {
      // Rekorden gjelder da bare denne økten.
    }
  };
  const setButtonText = (button, text) => {
    const heading = button.querySelector('h4');
    (heading || button).textContent = text;
  };
  const starCount = (streak) => (streak >= 10 ? 3 : streak >= 6 ? 2 : streak >= 3 ? 1 : 0);
  const flash = (className) => {
    els.board.classList.remove('is-correct', 'is-wrong');
    void els.board.offsetWidth;
    els.board.classList.add(className);
  };

  const renderStats = () => {
    els.streak.textContent = String(state.streak);
    els.best.textContent = String(readBest(state.level));
    els.correct.textContent = `${state.correct} av ${state.total}`;
    const stars = starCount(state.streak);
    els.stars.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    els.stars.setAttribute('aria-label', `${stars} av 3 stjerner`);
  };

  const nextQuestion = () => {
    state.question = makePercentQuestion(state.level);
    state.answered = false;
    els.question.textContent = state.question.text;
    els.unitLabel.textContent = state.question.unit ? `Ditt svar (${state.question.unit})` : 'Ditt svar';
    els.answer.value = '';
    els.feedback.textContent = '';
    els.feedback.className = 'game-feedback';
    els.board.classList.remove('is-correct', 'is-wrong');
    setButtonText(els.submit, 'Svar');
    els.hint.disabled = false;
  };

  const check = () => {
    const raw = els.answer.value.trim();
    if (!raw) {
      els.feedback.textContent = 'Skriv inn et svar først.';
      els.feedback.className = 'game-feedback';
      els.answer.focus();
      return;
    }
    const given = parseFloat(raw);
    const right = !isNaN(given) && Math.abs(given - state.question.answer) < 0.011;
    state.total += 1;
    state.answered = true;
    if (right) {
      state.correct += 1;
      state.streak += 1;
      if (state.streak > readBest(state.level)) saveBest(state.level, state.streak);
      const milestone = {
        3: ' 3 på rad – første stjerne! ⭐',
        6: ' 6 på rad – to stjerner! ⭐⭐',
        10: ' 10 på rad – alle tre stjernene! Klar for neste nivå? ⭐⭐⭐',
      }[state.streak] || (state.streak > 1 ? ` ${state.streak} på rad 🔥` : '');
      els.feedback.textContent = percentGame.pick(praise) + milestone;
      els.feedback.className = 'game-feedback is-correct';
      flash('is-correct');
    } else {
      state.streak = 0;
      els.feedback.textContent = `Ikke helt. Riktig svar er ${learnFormat(state.question.answer, 2)}${state.question.unit ? ' ' + state.question.unit : ''}.`;
      const formula = document.createElement('span');
      formula.className = 'game-formula';
      // Hold tall og operander samlet; tillat linjeskift bare etter «=» og «,»
      formula.textContent = state.question.explanation.replace(/(?<![,=]) /g, '\u00a0');
      els.feedback.appendChild(formula);
      els.feedback.className = 'game-feedback is-wrong';
      flash('is-wrong');
    }
    setButtonText(els.submit, 'Neste oppgave');
    els.hint.disabled = true;
    renderStats();
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (state.answered) {
      nextQuestion();
      els.answer.focus();
    } else {
      check();
    }
  });
  els.hint.addEventListener('click', () => {
    if (state.answered || !state.question) return;
    els.feedback.textContent = `Hint: ${state.question.hint}`;
    els.feedback.className = 'game-feedback is-hint';
    els.answer.focus();
  });
  els.levels.forEach((button) => {
    button.addEventListener('click', () => {
      state.level = Number(button.dataset.level);
      state.streak = 0;
      state.correct = 0;
      state.total = 0;
      els.levels.forEach((b) => {
        const active = b === button;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      nextQuestion();
      renderStats();
    });
  });

  nextQuestion();
  renderStats();
}

document.addEventListener('DOMContentLoaded', initHundredGrid);
document.addEventListener('DOMContentLoaded', initMethods);
document.addEventListener('DOMContentLoaded', initPercentGame);
