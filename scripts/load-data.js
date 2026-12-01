const container = document.querySelector("#pokedex");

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

async function loadPokemon() {
  const response = await fetch("data.json");
  return await response.json();
}

function createCard(pokemon) {
  const typeBadges = pokemon.types
    .map((type) => `<span class="type ${type}">${type}</span>`)
    .join("");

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
    const pokemon = await loadPokemon();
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