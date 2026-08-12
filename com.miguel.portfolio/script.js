function promedio(arr){
    let cantidad = arr.length;
    let sumatoria = 0;
    for(elemento of arr){
        sumatoria += elemento;
    }
    return sumatoria/cantidad;
}

let array = [3.6,3.7,4.8];
console.log(promedio(array));

let palabra = 'oso';
function esPalindromo(texto){
    const limpio = texto.toLowerCase().replace(/[^a-z0-9]/g,'');
    const invertido = limpio.split('').reverse().join('');
    return limpio === invertido;
}

console.log(esPalindromo(palabra));

let proyectos = [{
    nombre: 'Mi Portafolio',
    descripcion: 'Proyecto de estudio.',
    tecnologias: ['HTML', 'CSS', 'JavaScript'],
    anio: 2026,
},
{
    nombre: 'Forty Five Jewelry',
    descripcion: 'E-commerce de joyeria.',
    tecnologias: ['TypeScript', 'Next.js', 'Node.js'],
    anio: 2026,
},
{
    nombre: 'Cine BMW',
    descripcion: 'Simulación de taquilla, facturación y administración de un cine.',
    tecnologias: ['Java', 'Maven'],
    anio: 2026,
},
{
    nombre: 'Red Social BMW',
    descripcion: 'Simulación de red social.',
    tecnologias: ['Java', 'Maven'],
    anio: 2026,
},]

function imprimirObjeto(obj){
    console.log(obj);
}
// Objetos completos
imprimirObjeto(proyectos);

// Nombres de proyectos
const nombres = proyectos.map(proyecto => proyecto.nombre);
console.log(nombres);

// Proyectos hechos con Java
const java = proyectos.filter(proyecto => proyecto.tecnologias.includes('Java'));
console.log(java);

// Cantidad de tecnologias utilizadas
const elementosUnicos = proyectos.reduce((acumulador, objetoActual) => {
    objetoActual.tecnologias.forEach(elemento => acumulador.add(elemento));
    return acumulador;
}, new Set());

const stack = elementosUnicos.size;
console.log(stack);

// Proyectos de un año en especifico
const anio = proyectos.filter(proyecto => proyecto.anio === 2026).map(proyecto => proyecto.nombre);
console.log(anio);

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        document.querySelector(this.getAttribute('href')).scrollIntoView({
            behavior: 'smooth'
        });
    });
});

// Mostrar proyectos en HTML
const contenedor = document.querySelector('#proyectos-container');

const html = proyectos.map(proyecto => `
    <div class="proyecto">
        <h3>${proyecto.nombre}</h3>
        <p>${proyecto.descripcion}</p>
        <p><em>${proyecto.tecnologias.join(', ')} — ${proyecto.anio}</em></p>
    </div>
`).join('');

contenedor.innerHTML = html;


// Filtros de proyectos
function renderizarProyectos(lista) {
    contenedor.innerHTML = lista.map(proyecto => `
        <div class="proyecto">
            <h3>${proyecto.nombre}</h3>
            <p>${proyecto.descripcion}</p>
        </div>
    `).join('');
}

document.querySelectorAll('.filtros button').forEach(boton => {
    boton.addEventListener('click', () => {
        const tech = boton.dataset.tech;
        if (tech === 'todos') {
            renderizarProyectos(proyectos);
        } else {
            renderizarProyectos(proyectos.filter(p => p.tecnologias.includes(tech)));
        }
    });
});

renderizarProyectos(proyectos); // render inicial

// Botón de cambio de tema oscuro/claro
const botonTema = document.querySelector('#theme-toggle');

// Al hacer clic, guarda la preferencia
botonTema.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
    const esClaro = document.body.classList.contains('light-mode');
    botonTema.textContent = esClaro ? '☀️' : '🌙';
    localStorage.setItem('tema', esClaro ? 'claro' : 'oscuro');
});

// Al cargar la página, revisa si había una preferencia guardada
if (localStorage.getItem('tema') === 'claro') {
    document.body.classList.add('light-mode');
    botonTema.textContent = '☀️';
}