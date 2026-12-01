const container = document.querySelector("#cards");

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
    <article class="card ${pokemon.types[0]}">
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
    container.innerHTML = pokemon.map(createCard).join("");
  } catch (error) {
    container.innerHTML = "<p>Could not load the Pokémon.</p>";
    console.error(error);
  }
}

init();