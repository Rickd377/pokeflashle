const container = document.querySelector("#pokedex");
const searchInput = document.querySelector("#pokemonSearch");
const showMoreBtn = document.querySelector("#showMoreBtn");
const showingLabel = document.querySelector("#showingCount");
const searchResultLabel = document.querySelector("#searchResultLabel");
const sortSelect = document.querySelector("#sortFilter");

let allPokemon = [];
let allTypes = new Map();
let currentResults = [];
let visibleCount = 0;
let PAGE_SIZE = 30;

const SORTERS = {
  "number-asc": (a, b) => a.pokemon.id - b.pokemon.id,
  "number-desc": (a, b) => b.pokemon.id - a.pokemon.id,
  "name-asc": (a, b) => a.pokemon.name.localeCompare(b.pokemon.name),
  "name-desc": (a, b) => b.pokemon.name.localeCompare(a.pokemon.name),
};

const GENERATION_NAMES = {
  1: "Kanto",
  2: "Johto",
  3: "Hoenn",
  4: "Sinnoh",
  5: "Unova",
  6: "Kalos",
  7: "Alola",
  8: "Galar",
  9: "Paldea",
};

const BACKGROUND_SVG = `
  <svg class="bg-svg" width="193" height="165" viewBox="0 0 193 165" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M171.457 117.978C159.583 159.387 116.388 183.331 74.9784 171.457C33.569 159.583 9.62575 116.388 21.4997 74.9784C33.3737 33.569 76.5684 9.62575 117.978 21.4997C159.387 33.3737 183.331 76.5684 171.457 117.978Z" stroke-width="12"/>
    <path d="M21.4997 74.9784L68.6015 88.4847M124.355 104.472L171.457 117.978" stroke-width="12"/>
    <path d="M123.393 104.196C119.131 119.061 103.625 127.656 88.7603 123.393C73.8954 119.131 65.3004 103.625 69.5628 88.7603C73.8253 73.8953 89.331 65.3003 104.196 69.5628C119.061 73.8252 127.656 89.331 123.393 104.196Z" stroke-width="12"/>
  </svg>
`;

const ARROW_PREV = `
  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" viewBox="0 0 256 256">
    <path d="M165.66,202.34a8,8,0,0,1-11.32,11.32l-80-80a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,11.32L91.31,128Z"></path>
  </svg>
`;

const ARROW_NEXT = `
  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" viewBox="0 0 256 256">
    <path d="M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z"></path>
  </svg>
`;

async function fetchJson(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to load ${url} (${response.status})`);
  }

  return response.json();
}

async function loadData() {
  const [pokemon, types] = await Promise.all([
    fetchJson("../json/data.json"),
    fetchJson("../json/types.json"),
  ]);

  return {
    pokemon,
    typesByName: new Map(types.map((type) => [type.name, type])),
  };
}

function refresh() {
  if (!allPokemon.length) return;

  const results = filterPokemon(allPokemon, searchInput.value);
  results.sort(SORTERS[sortSelect.value]);
  render(results);
}

searchInput.addEventListener("input", refresh);
sortSelect.addEventListener("change", refresh);

function getVariants(pokemon) {
  const defaultVariant = {
    title: pokemon.name,
    types: pokemon.types,
    image: pokemon.image,
  };

  const forms = (pokemon.forms || []).map((form) => ({
    title: form.name,
    types: form.types,
    image: form.image,
  }));

  return [defaultVariant, ...forms];
}


function createPicture(image, { alt = "", width, height, className = "", lazy = false }) {
  return `
    <picture>
      <source srcset="${image.avif}" type="image/avif">
      <source srcset="${image.webp}" type="image/webp">
      <img
        ${className ? `class="${className}"` : ""}
        src="${image.png}"
        alt="${alt}"
        width="${width}"
        height="${height}"
        ${lazy ? 'loading="lazy"' : ""}
      >
    </picture>
  `;
}

function createTypeBadge(type, typesByName) {
  const { image } = typesByName.get(type);

  return `
    <div class="type ${type}">
      ${createPicture(image, { width: 20, height: 20 })}
      <span>${type}</span>
    </div>
  `;
}

function createCarouselControls() {
  return `
    <div class="carousel-controls">
      <button type="button" data-carousel="prev" aria-label="Previous form">${ARROW_PREV}</button>
      <button type="button" data-carousel="next" aria-label="Next form">${ARROW_NEXT}</button>
    </div>
  `;
}

function createSlide({ variant, index, generation, hasControls, isHidden, typesByName }) {
  const typeBadges = variant.types
    .map((type) => createTypeBadge(type, typesByName))
    .join("");

  return `
    <div class="carousel-slide" ${isHidden ? "hidden" : ""}>
      <div class="image ${variant.types[0]}">
      <div class="generation">
        <span>Gen ${generation}</span>
        <div class="divider"></div>
        <span>${GENERATION_NAMES[generation]}</span>
      </div>
        <span class="index">#${index}</span>
        ${BACKGROUND_SVG}
        ${createPicture(variant.image, {
          className: "pokemon",
          alt: variant.title,
          width: 225,
          height: 225,
          lazy: true,
        })}
        ${hasControls ? createCarouselControls() : ""}
      </div>

      <header>
        <h2 title="${variant.title}">${variant.title}</h2>
        <div class="types">${typeBadges}</div>
      </header>
    </div>
  `;
}

function createCard(pokemon, typesByName, activeSlide = 0) {
  const index = String(pokemon.id).padStart(4, "0");
  const variants = getVariants(pokemon);
  const hasControls = variants.length > 1;

  const slides = variants
    .map((variant, i) =>
      createSlide({
        variant,
        index,
        generation: pokemon.generation,
        hasControls,
        isHidden: i !== activeSlide,
        typesByName,
      })
    )
    .join("");

  return `
    <article class="card">
      <div class="carousel">${slides}</div>
    </article>
  `;
}

function showSlide(slides, activeIndex) {
  slides.forEach((slide, i) => {
    slide.hidden = i !== activeIndex;
  });
}

container.addEventListener("click", (event) => {
  const button = event.target.closest("[data-carousel]");
  if (!button) return;

  const slides = [...button.closest(".card").querySelectorAll(".carousel-slide")];
  const current = slides.findIndex((slide) => !slide.hidden);
  const step = button.dataset.carousel === "next" ? 1 : -1;

  showSlide(slides, (current + step + slides.length) % slides.length);
});

function filterPokemon(list, query) {
  const text = query.trim().toLowerCase().replace(/^#/, "");
  const isNumber = /^\d+$/.test(text);
  const idText = isNumber ? String(Number(text)) : "";
  
  return list.flatMap((pokemon) => {
    if (!text) return [{ pokemon, slide: 0 }];
    if (isNumber && String(pokemon.id).includes(idText)) return [{ pokemon, slide: 0 }];

    const slide = getVariants(pokemon).findIndex((variant) =>
        variant.title.toLowerCase().includes(text)
    );

    return slide === -1 ? [] : [{ pokemon, slide }];
  });
}

function createCards(results) {
  return results
    .map(({ pokemon, slide }) => createCard(pokemon, allTypes, slide))
    .join("");
}

function render(results) {
  currentResults = results;
  visibleCount = Math.min(PAGE_SIZE, results.length);

  if (results.length === 0) {
    container.innerHTML = `<p>No Pokémon found.</p>`;
  } else {
    container.innerHTML = `
      <div class="cards">
        ${createCards(results.slice(0, visibleCount))}
      </div>
    `;
  }

  updateFooter();
}

function updateFooter() {
  const query = searchInput.value.trim();
  const total = currentResults.length;
  const format = (n) => n.toLocaleString("en-US");

  showingCount.hidden = total === 0;
  showingCount.textContent = `Showing ${format(visibleCount)} of ${format(total)} Pokémon`;

  searchResultLabel.textContent = query
    ? `${format(total)} ${total === 1 ? "result" : "results"} for “${query}”`
    : `${format(total)} Pokémon`;

  showMoreBtn.hidden = visibleCount >= total;
}

showMoreBtn.addEventListener("click", () => {
  const next = currentResults.slice(visibleCount, visibleCount + PAGE_SIZE);

  container.querySelector(".cards").insertAdjacentHTML("beforeend", createCards(next));
  visibleCount += next.length;
  updateFooter();
});

searchInput.addEventListener("input", () => {
  if (!allPokemon.length) return;
  render(filterPokemon(allPokemon, searchInput.value));
});

async function init() {
  try {
    const { pokemon, typesByName } = await loadData();
    allPokemon = pokemon;
    allTypes = typesByName;
    refresh();
  } catch (error) {
    container.innerHTML = `<p>Could not load the Pokémon.</p>`;
    console.error(error);
  }
}

init();