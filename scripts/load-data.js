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
  const typeBadges = pokemon.types.map(createTypeBadge).join("");
  const index = String(pokemon.id).padStart(4, "0");

  return `
    <article class="card">
      <span class="index">#${index}</span>
      <div class="image ${pokemon.types[0]}">
        <svg width="193" height="165" viewBox="0 0 193 165" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M171.457 117.978C159.583 159.387 116.388 183.331 74.9784 171.457C33.569 159.583 9.62575 116.388 21.4997 74.9784C33.3737 33.569 76.5684 9.62575 117.978 21.4997C159.387 33.3737 183.331 76.5684 171.457 117.978Z" stroke-width="12"/>
          <path d="M21.4997 74.9784L68.6015 88.4847M124.355 104.472L171.457 117.978" stroke-width="12"/>
          <path d="M123.393 104.196C119.131 119.061 103.625 127.656 88.7603 123.393C73.8954 119.131 65.3004 103.625 69.5628 88.7603C73.8253 73.8953 89.331 65.3003 104.196 69.5628C119.061 73.8252 127.656 89.331 123.393 104.196Z" stroke-width="12"/>
        </svg>
        <picture>
          <source srcset="${pokemon.image.avif}" type="image/avif">
          <source srcset="${pokemon.image.webp}" type="image/webp">
          <img class="pokemon" src="${pokemon.image.png}" alt="" width="250" height="250" loading="lazy">
        </picture>
      </div>
      <header>
        <div class="wrapper">
          <h2>${pokemon.name}</h2>
          <div class="types">${typeBadges}</div>
        </div>
        <a href="#">-></a>
      </header>
    </article>
  `;
}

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
          <h1>Generation ${generation} - ${generationNames[generation]}</h1>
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