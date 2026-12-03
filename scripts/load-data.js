const container = document.querySelector("#pokedex");

let typeData = [];

const generationNames = {
  1: "Kanto",
  2: "Johto",
  3: "Hoenn",
  4: "Sinnoh",
  5: "Unova",
  6: "Kalos",
  7: "Alola",
  8: "Galar",
  9: "Paldea"
};

async function loadData() {
  const [pokemonResponse, typesResponse] = await Promise.all([
    fetch("../json/data.json"),
    fetch("../json/types.json")
  ]);

  const pokemon = await pokemonResponse.json();
  typeData = await typesResponse.json();

  return pokemon;
}

function createTypeBadge(type) {
  const typeInfo = typeData.find((t) => t.name === type);

  return `
    <div class="type ${type}">
      <picture>
        <source srcset="${typeInfo.image.avif}" type="image/avif">
        <source srcset="${typeInfo.image.webp}" type="image/webp">
        <img src="${typeInfo.image.png}" alt="" width="20" height="20">
      </picture>
      <span>${type}</span>
    </div>
  `;
}


function createCard(pokemon) {
  const index = String(pokemon.id).padStart(4, "0");

  const variants = [
    {
      name: "Default",
      types: pokemon.types,
      image: pokemon.image
    },
    ...(pokemon.forms || [])
  ];

  const slides = variants.map((variant, i) => {
    const typeBadges = variant.types.map(createTypeBadge).join("");

    return `
      <div class="carousel-slide" ${i !== 0 ? "hidden" : ""}>
        <div class="image ${variant.types[0]}">
          <svg class="bg-svg" width="193" height="165" viewBox="0 0 193 165" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M171.457 117.978C159.583 159.387 116.388 183.331 74.9784 171.457C33.569 159.583 9.62575 116.388 21.4997 74.9784C33.3737 33.569 76.5684 9.62575 117.978 21.4997C159.387 33.3737 183.331 76.5684 171.457 117.978Z" stroke-width="12"/>
            <path d="M21.4997 74.9784L68.6015 88.4847M124.355 104.472L171.457 117.978" stroke-width="12"/>
            <path d="M123.393 104.196C119.131 119.061 103.625 127.656 88.7603 123.393C73.8954 119.131 65.3004 103.625 69.5628 88.7603C73.8253 73.8953 89.331 65.3003 104.196 69.5628C119.061 73.8252 127.656 89.331 123.393 104.196Z" stroke-width="12"/>
          </svg>

          <picture>
            <source srcset="${variant.image.avif}" type="image/avif">
            <source srcset="${variant.image.webp}" type="image/webp">
            <img class="pokemon" src="${variant.image.png}" alt="${pokemon.name} ${variant.name}" width="250" height="250" loading="lazy">
          </picture>

          ${variants.length > 1 ? `
            <div class="carousel-controls">
              <button type="button" data-carousel="prev">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" viewBox="0 0 256 256">
                  <path d="M165.66,202.34a8,8,0,0,1-11.32,11.32l-80-80a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,11.32L91.31,128Z"></path>
                </svg>
              </button>
              <button type="button" data-carousel="next">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" viewBox="0 0 256 256">
                  <path d="M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z"></path>
                </svg>
              </button>
            </div>
          ` : ""}
        </div>

        <header>
          <div class="wrapper">
            <h2>${variant.name === "Default" ? pokemon.name : variant.name}</h2>
            <div class="types">${typeBadges}</div>
          </div>
        </header>
      </div>
    `;
  }).join("");

  return `
    <article class="card">
      <span class="index">#${index}</span>

      <div class="carousel">
        ${slides}
      </div>
    </article>
  `;
}

container.addEventListener("click", (event) => {
  const button = event.target.closest("[data-carousel]");

  if (!button) return;

  const card = button.closest(".card");
  const slides = [...card.querySelectorAll(".carousel-slide")];
  const counter = card.querySelector(".carousel-counter");

  let current = slides.findIndex(slide => !slide.hidden);

  if (button.dataset.carousel === "next") {
    current = (current + 1) % slides.length;
  } else {
    current = (current - 1 + slides.length) % slides.length;
  }

  slides.forEach((slide, i) => {
    slide.hidden = i !== current;
  });

  counter.textContent = `${current + 1} / ${slides.length}`;
});

async function init() {
  try {
    const pokemon = await loadData();
    const generations = {};

    pokemon.forEach((p) => {
      if (!generations[p.generation]) {
        generations[p.generation] = [];
      }

      generations[p.generation].push(p);
    });

    container.innerHTML = Object.entries(generations)
      .map(([generation, pokemon]) => `
        <section class="generation">
          <h2>Generation ${generation} - ${generationNames[generation]}</h2>
          <div class="cards">
            ${pokemon.map(createCard).join("")}
          </div>
        </section>
      `)
      .join("");

  } catch (error) {
    container.innerHTML = "<p>Could not load the Pokémon.</p>";
    console.error(error);
  }
}

init();