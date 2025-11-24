const inputEntrada = document.querySelector('#inputBuscador');
const botonBuscar = document.querySelector('#boton');
const botonAleatorio = document.querySelector('#botonAleatorio');
const nombre = document.querySelector('#nombrePokemon');
const juegos = document.querySelector('#juegosApariciones');
const tipos = document.querySelector('#tiposPokemon');
const imagen = document.querySelector('#imagenPokemon');
const textError = document.querySelector('#text');
const selectPokemon = document.querySelector('#selectPokemon');
const stronger = document.querySelector('#stronger');
const weak = document.querySelector('#weak');
const resistencia = document.querySelector('#resistencia');
const inmune = document.querySelector('#inmune');
const regiones = document.querySelector('#regiones');

let spritesActuales = null;
let pokemonActual = null;

// Mapa de colores por tipo
const coloresTipo = {
    fire: '#FF6B6B',
    water: '#4ECDC4',
    grass: '#95E1D3',
    electric: '#FFE66D',
    ice: '#B4E7FF',
    fighting: '#FF9AA2',
    poison: '#E599FF',
    ground: '#D4A574',
    flying: '#C1B7FF',
    psychic: '#FF99E8',
    bug: '#A8E6CF',
    rock: '#C7CEEA',
    ghost: '#B19CD9',
    dragon: '#A0D995',
    dark: '#696969',
    steel: '#B0B0B0',
    fairy: '#FFB3E6',
    normal: '#A8A878'
};

botonBuscar.addEventListener("click", buscarPokemon);
botonAleatorio.addEventListener("click", buscarPokemonAleatorio);
inputEntrada.addEventListener("keypress", (e) => {
    if (e.key === 'Enter') buscarPokemon();
});
selectPokemon.addEventListener('change', cambiarPokemon);

async function buscarPokemon() {
    resetearResultados();
    const nombrePokemon = inputEntrada.value.toLowerCase().trim();

    if (!nombrePokemon) {
        mostrarError('Por favor, ingresa el nombre de un Pokémon');
        return;
    }

    try {
        const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${nombrePokemon}`);
        if (!response.ok) throw new Error('Pokemon no encontrado');

        const respuesta = await response.json();
        pokemonActual = respuesta;

        // Mostrar nombre
        nombre.textContent = respuesta.name;

        // Mostrar juegos donde aparece
        juegos.innerHTML = '';
        if (respuesta.game_indices && respuesta.game_indices.length > 0) {
            respuesta.game_indices.forEach(gameIndex => {
                const badge = document.createElement('span');
                badge.className = 'juego-badge';
                badge.textContent = gameIndex.version.name;
                juegos.appendChild(badge);
            });
        } else {
            juegos.innerHTML = '<span class="juego-badge">Sin datos</span>';
        }

        // Mostrar tipos con colores
        tipos.innerHTML = '';
        respuesta.types.forEach(tipo => {
            const badge = document.createElement('span');
            badge.className = 'tipo-badge';
            badge.textContent = tipo.type.name;
            badge.style.backgroundColor = coloresTipo[tipo.type.name] || '#667eea';
            tipos.appendChild(badge);
        });

        spritesActuales = respuesta.sprites;
        imagen.src = spritesActuales.front_default || spritesActuales.front_shiny;
        imagen.alt = `Imagen de ${respuesta.name}`;

        // Cargar información de debilidades, fortalezas y regiones
        await cargarInfoTipo(respuesta.types);
        await cargarRegiones(respuesta.id);

    } catch (error) {
        mostrarError('No se encontró un Pokémon válido. Ingresa los datos de nuevo o puedes probar aleatorio.');
        console.error(error);
    }
}

async function buscarPokemonAleatorio() {
    resetearResultados();
    const numeroPokemon = Math.floor(Math.random() * 1025) + 1;

    try {
        const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${numeroPokemon}`);
        if (!response.ok) throw new Error('Pokemon no encontrado');

        const respuesta = await response.json();
        pokemonActual = respuesta;

        // Mostrar nombre
        nombre.textContent = respuesta.name;

        // Mostrar juegos donde aparece
        juegos.innerHTML = '';
        if (respuesta.game_indices && respuesta.game_indices.length > 0) {
            respuesta.game_indices.forEach(gameIndex => {
                const badge = document.createElement('span');
                badge.className = 'juego-badge';
                badge.textContent = gameIndex.version.name;
                juegos.appendChild(badge);
            });
        } else {
            juegos.innerHTML = '<span class="juego-badge">Sin datos</span>';
        }

        // Mostrar tipos con colores
        tipos.innerHTML = '';
        respuesta.types.forEach(tipo => {
            const badge = document.createElement('span');
            badge.className = 'tipo-badge';
            badge.textContent = tipo.type.name;
            badge.style.backgroundColor = coloresTipo[tipo.type.name] || '#667eea';
            tipos.appendChild(badge);
        });

        spritesActuales = respuesta.sprites;
        imagen.src = spritesActuales.front_default || spritesActuales.front_shiny;
        imagen.alt = `Imagen de ${respuesta.name}`;

        // Cargar información de debilidades, fortalezas y regiones
        await cargarInfoTipo(respuesta.types);
        await cargarRegiones(respuesta.id);

    } catch (error) {
        mostrarError('Error al buscar Pokémon aleatorio. Intenta de nuevo.');
        console.error(error);
    }
}

async function cargarInfoTipo(tipos) {
    try {
        stronger.innerHTML = '';
        weak.innerHTML = '';
        resistencia.innerHTML = '';
        inmune.innerHTML = '';

        const tiposInfo = [];
        for (const tipo of tipos) {
            const response = await fetch(tipo.type.url);
            tiposInfo.push(await response.json());
        }

        // Acumular todos los datos de daño
        let superEfectivo = new Set(); // double_damage_to
        let debilidadesTotales = new Set(); // double_damage_from
        let resistencias = new Set(); // half_damage_from
        let inmunidades = new Set(); // no_damage_from

        tiposInfo.forEach(tipoInfo => {
            const damageRelations = tipoInfo.damage_relations;

            // Super efectivo (tipos contra los que hace daño)
            damageRelations.double_damage_to.forEach(t => {
                superEfectivo.add(t.name);
            });

            // Debilidades (tipos de los que recibe daño)
            damageRelations.double_damage_from.forEach(t => {
                debilidadesTotales.add(t.name);
            });

            // Resistencias (tipos contra los que resiste)
            damageRelations.half_damage_from.forEach(t => {
                resistencias.add(t.name);
            });

            // Inmunidades (tipos contra los que es inmune)
            damageRelations.no_damage_from.forEach(t => {
                inmunidades.add(t.name);
            });
        });

        // Mostrar super efectivo
        if (superEfectivo.size > 0) {
            superEfectivo.forEach(tipo => {
                const badge = document.createElement('span');
                badge.className = 'badge';
                badge.textContent = tipo;
                badge.style.backgroundColor = coloresTipo[tipo] || '#4caf50';
                stronger.appendChild(badge);
            });
        } else {
            stronger.innerHTML = '<span class="badge" style="background: #666;">Sin información</span>';
        }

        // Mostrar debilidades
        if (debilidadesTotales.size > 0) {
            debilidadesTotales.forEach(tipo => {
                const badge = document.createElement('span');
                badge.className = 'badge';
                badge.textContent = tipo;
                badge.style.backgroundColor = coloresTipo[tipo] || '#ff6b6b';
                weak.appendChild(badge);
            });
        } else {
            weak.innerHTML = '<span class="badge" style="background: #666;">Sin información</span>';
        }

        // Mostrar resistencias
        if (resistencias.size > 0) {
            resistencias.forEach(tipo => {
                const badge = document.createElement('span');
                badge.className = 'badge';
                badge.textContent = tipo;
                badge.style.backgroundColor = coloresTipo[tipo] || '#2196f3';
                resistencia.appendChild(badge);
            });
        } else {
            resistencia.innerHTML = '<span class="badge" style="background: #666;">Sin resistencias</span>';
        }

        // Mostrar inmunidades
        if (inmunidades.size > 0) {
            inmunidades.forEach(tipo => {
                const badge = document.createElement('span');
                badge.className = 'badge';
                badge.textContent = tipo;
                badge.style.backgroundColor = coloresTipo[tipo] || '#ffd700';
                inmune.appendChild(badge);
            });
        } else {
            inmune.innerHTML = '<span class="badge" style="background: #666;">Sin inmunidades</span>';
        }

    } catch (error) {
        console.error('Error cargando tipos:', error);
        stronger.innerHTML = '<span class="badge" style="background: #ff6b6b;">Error</span>';
        weak.innerHTML = '<span class="badge" style="background: #ff6b6b;">Error</span>';
    }
}

async function cargarRegiones(pokemonId) {
    try {
        const encountersResponse = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemonId}/encounters`);
        const encounters = await encountersResponse.json();

        regiones.innerHTML = '';

        if (encounters && encounters.length > 0) {
            const locations = [];
            for (const encounter of encounters.slice(0, 8)) {
                const locationName = encounter.location_area.name
                    .replace(/-/g, ' ')
                    .replace(/\b\w/g, l => l.toUpperCase());
                locations.push(locationName);
            }

            if (locations.length > 0) {
                locations.forEach(loc => {
                    const badge = document.createElement('span');
                    badge.className = 'badge';
                    badge.textContent = loc;
                    badge.style.backgroundColor = '#9c27b0';
                    regiones.appendChild(badge);
                });
            } else {
                regiones.innerHTML = '<span class="badge" style="background: #666;">Sin ubicaciones</span>';
            }
        } else {
            regiones.innerHTML = '<span class="badge" style="background: #666;">Sin ubicaciones disponibles</span>';
        }
    } catch (error) {
        console.error('Error cargando regiones:', error);
        regiones.innerHTML = '<span class="badge" style="background: #666;">Error cargando datos</span>';
    }
}

function cambiarPokemon() {
    if (!spritesActuales) return;
    const valorSelect = selectPokemon.value;
    const newSrc = valorSelect === 'shiny'
        ? (spritesActuales.front_shiny || spritesActuales.front_default)
        : spritesActuales.front_default;
    imagen.src = newSrc;
}

function resetearResultados() {
    nombre.textContent = '';
    juegos.innerHTML = '';
    tipos.innerHTML = '';
    imagen.src = '';
    textError.textContent = '';
    selectPokemon.value = 'normal';
    imagen.alt = '';
    stronger.innerHTML = '';
    weak.innerHTML = '';
    resistencia.innerHTML = '';
    inmune.innerHTML = '';
    regiones.innerHTML = '';
    spritesActuales = null;
    pokemonActual = null;
}

function mostrarError(mensaje) {
    textError.textContent = mensaje;
}