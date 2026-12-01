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
    <span class="type ${type}">
      <picture>
        <source srcset="${typeInfo.image.avif}" type="image/avif">
        <source srcset="${typeInfo.image.webp}" type="image/webp">
        <img src="${typeInfo.image.png}" alt="" width="20" height="20">
      </picture>
      ${type}
    </span>
  `;
}

function createCard(pokemon) {
  const typeBadges = pokemon.types.map(createTypeBadge).join("");

  const index = String(pokemon.id).padStart(4, "0");

  return `
    <article class="card ${pokemon.types[0]} ${pokemon.types[1] || ''}">
      <picture>
        <source srcset="${pokemon.image.avif}" type="image/avif">
        <source srcset="${pokemon.image.webp}" type="image/webp">
        <img src="${pokemon.image.png}" alt="" width="475" height="475" loading="lazy">
      </picture>
      <p class="index">#${index}</p>
      <h2>${pokemon.name}</h2>
      <div class="types">${typeBadges}</div>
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