import * as THREE from
    "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js";

console.log("Three.js está conectado:", THREE);


/* ==================================================
   1. CONFIGURACIÓN INICIAL
================================================== */

/* Creamos la escena 3D */
const escena = new THREE.Scene();

/* Grupo que contendrá todos los recuerdos */
const grupoRecuerdos = new THREE.Group();

/* Grupo independiente para las conexiones */
const grupoConexiones = new THREE.Group();

/* Grupo independiente para las estrellas 3D */
const grupoEstrellas3D = new THREE.Group();
escena.add(grupoEstrellas3D);

/* Grupo independiente para las nebulosas */
const grupoNebulosas = new THREE.Group();
escena.add(grupoNebulosas);

/* Velocidad de movimiento de las estrellas */
let paralajeX = 0;
let paralajeY = 0;

/* Incorporamos los grupos a la escena */
escena.add(grupoRecuerdos);
escena.add(grupoConexiones);

/* Herramienta para cargar fotografías */
const cargadorTexturas = new THREE.TextureLoader();


/* ==================================================
   2. DATOS Y DISTRIBUCIÓN DE FOTOGRAFÍAS
================================================== */

/* Lista de fotografías */
const archivosFotos = [
    "foto1.png",
    "foto2.png",
    "foto3.png",
    "foto4.png"
];

/* Información de cada recuerdo */
const fechasRecuerdos = [
    "Fecha del primer recuerdo",
    "Fecha del segundo recuerdo",
    "Fecha del tercer recuerdo",
    "Fecha del cuarto recuerdo"
];

const descripcionesRecuerdos = [
    "La historia de nuestro primer recuerdo.",
    "Un momento que merece permanecer.",
    "Otro instante especial de nuestra historia.",
    "Un recuerdo más para nuestro universo."
];

/* Guardamos las posiciones de los recuerdos */
const posicionesFotos = [];

/* Guardamos el radio de conexión de cada recuerdo */
const radiosConexiones = [];

/* Guardamos los marcos completos de los recuerdos */
const marcosRecuerdos = [];

/* Lista exclusiva de fotografías para detectar con el cursor */
const fotografiasInteractuables = [];

/* Guardamos la dirección de cada fotografía */
const fuentesFotos = [];

/* Registramos las conexiones que ya fueron creadas */
const conexionesRegistradas = new Set();

/* Radio de distribución */
const radioFotos = 14;

/* ==================================================
   DISTRIBUCIÓN ESFÉRICA DE LOS RECUERDOS
================================================== */

function calcularPosicionRecuerdo(indice) {

    /* Mejor posición encontrada */
    let mejorPosicion = null;
    let mejorDistancia = -1;

    /* Distancia mínima deseada entre fotografías */
    const distanciaMinima = 4.6;

    /* Probamos más lugares para encontrar mejores posiciones */
    const cantidadCandidatos = 700;

    for (let intento = 0; intento < cantidadCandidatos; intento++) {

        /* Generamos una posición aleatoria sobre la esfera */
        const y = Math.random() * 2 - 1;

        const angulo = Math.random() * Math.PI * 2;

        const radioHorizontal = Math.sqrt(1 - y * y);

        const x = Math.cos(angulo) * radioHorizontal;
        const z = Math.sin(angulo) * radioHorizontal;

        /* Creamos la posición tridimensional */
        const posicion = new THREE.Vector3(
            x * radioFotos,
            y * radioFotos,
            z * radioFotos
        );

        /* Medimos la distancia respecto a los demás recuerdos */
        let distanciaMasCercana = Infinity;

        for (const posicionExistente of posicionesFotos) {

            if (!posicionExistente) {
                continue;
            }

            const distancia = posicion.distanceTo(
                posicionExistente
            );

            if (distancia < distanciaMasCercana) {
                distanciaMasCercana = distancia;
            }
        }

        /* Elegimos el lugar que tenga más espacio libre */
        if (distanciaMasCercana > mejorDistancia) {

            mejorDistancia = distanciaMasCercana;

            mejorPosicion = {
                x,
                y,
                z,
                posicion
            };
        }

        /* Si encontramos suficiente espacio, terminamos */
        if (distanciaMasCercana >= distanciaMinima) {
            break;
        }
    }

    return mejorPosicion;
}

/* Almacenamos las partículas que recorren las conexiones */
const particulasEnergia = [];

/* Almacenamos los destellos de energía */
const destellosEnergia = [];

/* Contamos las fotografías que ya se cargaron */
let fotosCargadas = 0;




/* ==================================================
   3. FUNCIONES PARA CREAR DECORACIONES
================================================== */


/* Geometría compartida para todas las partículas */
const geometriaParticula = new THREE.SphereGeometry(
    0.045,
    8,
    8
);

/* Creamos partículas que recorren las conexiones */
function crearParticulasConexion(puntos) {

    /* Una partícula por recorrido */
    const cantidad = 1;

    for (let i = 0; i < cantidad; i++) {

        const material = new THREE.MeshBasicMaterial({
            color: Math.random() < 0.5 ? 0xb69cff : 0x67e8f9,
            transparent: true,
            opacity: 0.8
        });

        const particula = new THREE.Mesh(
            geometriaParticula,
            material
        );

        grupoConexiones.add(particula);

        particulasEnergia.push({
            objeto: particula,
            puntos: puntos,
            progreso: Math.random(),
            velocidad: 0.0004 + Math.random() * 0.0006,
            fase: Math.random() * Math.PI * 2,
            intensidad: 0.8 + Math.random() * 0.2
        });
    }
}


/* Creamos pequeños destellos sobre las conexiones */
function crearDestellosConexion(puntos) {

    /* Cantidad de destellos por conexión */
    const cantidad = 2;

    for (let i = 0; i < cantidad; i++) {

        /* Creamos la pequeña esfera luminosa */
        const geometria = new THREE.SphereGeometry(
            0.035,
            12,
            12
        );

        const material = new THREE.MeshBasicMaterial({
            color: 0xe9ddff,
            transparent: true,
            opacity: 0,
            depthWrite: false
        });

        const destello = new THREE.Mesh(
            geometria,
            material
        );

        grupoConexiones.add(destello);

        /* Guardamos sus datos */
        destellosEnergia.push({
            objeto: destello,
            puntos: puntos,
            progreso: Math.random(),
            tiempo: 0,
            duracion: 20 + Math.random() * 30,
            espera: Math.random() * 100,
            velocidad: 0.002 + Math.random() * 0.002
        });
    }
}


/* Actualizamos el movimiento de los destellos */
function actualizarDestellos() {

    for (const destello of destellosEnergia) {

        /* Esperamos antes de activar el destello */
        if (destello.espera > 0) {

            destello.espera--;

            destello.objeto.material.opacity = 0;

            continue;
        }

        /* Avanzamos por la conexión */
        destello.progreso += destello.velocidad;

        /* Cuando llega al final, reiniciamos */
        if (destello.progreso >= 1) {

            destello.progreso = 0;
            destello.tiempo = 0;

            destello.espera = 50 + Math.random() * 120;

            destello.objeto.material.opacity = 0;

            continue;
        }

        /* Calculamos su posición */
        const posicion = destello.progreso * (
            destello.puntos.length - 1
        );

        const indice = Math.floor(posicion);

        const siguiente = Math.min(
            indice + 1,
            destello.puntos.length - 1
        );

        const mezcla = posicion - indice;

        destello.objeto.position.lerpVectors(
            destello.puntos[indice],
            destello.puntos[siguiente],
            mezcla
        );

        /* Animamos el brillo */
        destello.tiempo++;

        const brillo = (
            Math.sin(
                (destello.tiempo / destello.duracion) *
                Math.PI * 2
            ) + 1
        ) / 2;

        destello.objeto.material.opacity =
            0.2 + brillo * 0.8;

        /* Variamos su tamaño */
        const escala = 0.7 + brillo * 0.8;

        destello.objeto.scale.setScalar(escala);
    }
}


/* Textura compartida para todas las estrellas */
let texturaEstrellaCompartida = null;

function obtenerTexturaEstrella() {

    if (!texturaEstrellaCompartida) {

        /* Utilizamos la textura compartida */
        const texturaEstrella = obtenerTexturaEstrella();
    }

    return texturaEstrellaCompartida;
}

/* Creamos una nube de estrellas en 3D */
function crearNubeEstrellas(cantidad, radioMinimo, radioMaximo, tamano, opacidad) {

    const posiciones = [];

    for (let i = 0; i < cantidad; i++) {

        /* Dirección aleatoria en el espacio */
        const angulo = Math.random() * Math.PI * 2;

        const inclinacion = Math.acos(
            2 * Math.random() - 1
        );

        /* Distancia aleatoria desde el centro */
        const radio = radioMinimo +
            Math.random() * (radioMaximo - radioMinimo);

        const x = radio * Math.sin(inclinacion) * Math.cos(angulo);
        const y = radio * Math.sin(inclinacion) * Math.sin(angulo);
        const z = radio * Math.cos(inclinacion);

        posiciones.push(x, y, z);
    }

    /* Guardamos las posiciones de las estrellas */
    const geometria = new THREE.BufferGeometry();

    geometria.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(posiciones, 3)
    );

    /* Material luminoso */
    /* Creamos una textura circular para las estrellas */
const canvas = document.createElement("canvas");
canvas.width = 64;
canvas.height = 64;

const contexto = canvas.getContext("2d");

/* Dibujamos un brillo radial */
const brillo = contexto.createRadialGradient(
    32, 32, 0,
    32, 32, 32
);

brillo.addColorStop(0, "rgba(255, 255, 255, 1)");
brillo.addColorStop(0.2, "rgba(220, 210, 255, 0.9)");
brillo.addColorStop(0.5, "rgba(160, 130, 255, 0.35)");
brillo.addColorStop(1, "rgba(120, 90, 255, 0)");

contexto.fillStyle = brillo;
contexto.fillRect(0, 0, 64, 64);

/* Convertimos el dibujo en una textura */
const texturaEstrella = new THREE.CanvasTexture(canvas);

/* Material de las estrellas */
const material = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.45,
    map: texturaEstrella,
    transparent: true,
    opacity: 0.9,
    sizeAttenuation: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
});

    /* Creamos la capa de estrellas */
    const estrellas = new THREE.Points(
        geometria,
        material
    );

    /* Guardamos su distancia */
    estrellas.userData.distancia = radioMaximo;

    /* Guardamos su velocidad de paralaje */
    estrellas.userData.velocidadParalaje =
        1 - (radioMaximo / 220);

    /* Añadimos la capa al universo */
    grupoEstrellas3D.add(estrellas);
}

/* Creamos estrellas especiales con movimiento 3D */
function crearEstrellasViajeras(cantidad) {

    const posiciones = [];
    const velocidades = [];
    const fases = [];

    for (let i = 0; i < cantidad; i++) {

        /* Distribución espacial */
        const angulo = Math.random() * Math.PI * 2;
        const inclinacion = Math.acos(2 * Math.random() - 1);

        const radio = 30 + Math.random() * 120;

        const x = radio * Math.sin(inclinacion) * Math.cos(angulo);
        const y = radio * Math.sin(inclinacion) * Math.sin(angulo);
        const z = radio * Math.cos(inclinacion);

        posiciones.push(x, y, z);

        /* Cada estrella tendrá una velocidad diferente */
        const velocidad = 0.004 + Math.random() * 0.018;

        /* Creamos una dirección aleatoria en 3D */
        const direccion = new THREE.Vector3(
            Math.random() - 0.5,
            Math.random() - 0.5,
            Math.random() - 0.5
        ).normalize();

        /* Guardamos su velocidad en los tres ejes */
        velocidades.push(
            direccion.x * velocidad,
            direccion.y * velocidad,
            direccion.z * velocidad
        );

        fases.push(Math.random() * Math.PI * 2);
    }

    const geometria = new THREE.BufferGeometry();

    geometria.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(posiciones, 3)
    );

    /* Material personalizado para estrellas circulares */
    const material = new THREE.ShaderMaterial({

        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,

        uniforms: {
            colorEstrella: {
                value: new THREE.Color(0xded7ff)
            }
        },

        /* Controlamos el tamaño de cada punto */
        vertexShader: `
            void main() {

                vec4 posicionVista = modelViewMatrix * vec4(position, 1.0);

                gl_Position = projectionMatrix * posicionVista;

                gl_PointSize = max(
                    2.0,
                    5.0 * (15.0 / -posicionVista.z)
                );
            }
        `,

        /* Dibujamos un círculo con brillo */
        fragmentShader: `
            uniform vec3 colorEstrella;

            void main() {

                /* Distancia desde el centro del punto */
                float distancia = distance(
                    gl_PointCoord,
                    vec2(0.5, 0.5)
                );

                /* Eliminamos las esquinas */
                if (distancia > 0.5) {
                    discard;
                }

                /* Centro luminoso */
                float brillo = 1.0 - smoothstep(
                    0.0,
                    0.5,
                    distancia
                );

                /* Suavizamos la transparencia */
                float opacidad = 1.0 - smoothstep(
                    0.25,
                    0.5,
                    distancia
                );

                gl_FragColor = vec4(
                    colorEstrella * (0.4 + brillo),
                    opacidad
                );
            }
        `
    });
    
    const estrellas = new THREE.Points(geometria, material);

    grupoEstrellas3D.add(estrellas);

    return {
    objeto: estrellas,
    velocidades: velocidades,
    fases: fases,
    intensidades: Array.from(
        { length: cantidad },
        () => 0.5 + Math.random() * 0.5
    )
};
}

/* Actualizamos el movimiento de las estrellas viajeras */
function actualizarEstrellasViajeras() {

    const posiciones =
        estrellasViajeras.objeto.geometry.attributes.position;

    /* Distancia máxima antes de reposicionar una estrella */
    const radioLimite = 180;

    for (let i = 0; i < posiciones.count; i++) {

        const indice = i * 3;

        /* Movemos la estrella en las tres dimensiones */
        posiciones.array[indice] +=
            estrellasViajeras.velocidades[indice];

        posiciones.array[indice + 1] +=
            estrellasViajeras.velocidades[indice + 1];

        posiciones.array[indice + 2] +=
            estrellasViajeras.velocidades[indice + 2];

        /* Obtenemos su posición actual */
        const x = posiciones.array[indice];
        const y = posiciones.array[indice + 1];
        const z = posiciones.array[indice + 2];

        /* Calculamos su distancia desde el centro */
        const distancia = Math.sqrt(
            x * x + y * y + z * z
        );

        /* Si se aleja demasiado, la hacemos reaparecer */
        if (distancia > radioLimite) {

            /* Conservamos su velocidad */
            const velocidad = Math.sqrt(
                estrellasViajeras.velocidades[indice] ** 2 +
                estrellasViajeras.velocidades[indice + 1] ** 2 +
                estrellasViajeras.velocidades[indice + 2] ** 2
            );

            /* Creamos una nueva posición aleatoria en 3D */
            const angulo = Math.random() * Math.PI * 2;
            const inclinacion = Math.acos(
                2 * Math.random() - 1
            );

            const nuevoRadio = 160 + Math.random() * 20;

            /* Distribuimos la estrella alrededor del universo */
            posiciones.array[indice] =
                nuevoRadio * Math.sin(inclinacion) * Math.cos(angulo);

            posiciones.array[indice + 1] =
                nuevoRadio * Math.sin(inclinacion) * Math.sin(angulo);

            posiciones.array[indice + 2] =
                nuevoRadio * Math.cos(inclinacion);

            /* Hacemos que viaje hacia el centro */
            estrellasViajeras.velocidades[indice] =
                -(posiciones.array[indice] / nuevoRadio) * velocidad;

            estrellasViajeras.velocidades[indice + 1] =
                -(posiciones.array[indice + 1] / nuevoRadio) * velocidad;

            estrellasViajeras.velocidades[indice + 2] =
                -(posiciones.array[indice + 2] / nuevoRadio) * velocidad;
        }

        /* Actualizamos su fase */
        estrellasViajeras.fases[i] += 0.01;

        /* Hacemos que cada estrella respire con su brillo */
        const brillo = (
            Math.sin(estrellasViajeras.fases[i] * 2) + 1
        ) / 2;

        /* Variamos su tamaño suavemente */
        const tamano =
            0.7 + brillo * 0.6;

        const intensidades =
            estrellasViajeras.intensidades[i];

        /* Animamos la intensidad de cada estrella */
        const opacidad =
            intensidades * (0.4 + brillo * 0.6);
            }

    /* Avisamos a Three.js que las posiciones cambiaron */
    posiciones.needsUpdate = true;
}

/* Creamos los adornos de las esquinas */
function crearAdorno(grupo, x, y, rotacion, materialBrillo) {

    const forma = new THREE.Shape();

    forma.moveTo(0, 0);

    forma.bezierCurveTo(
        0.12, 0.02,
        0.12, 0.22,
        0.34, 0.22
    );

    forma.bezierCurveTo(
        0.18, 0.34,
        0.02, 0.28,
        0, 0
    );

    const geometria = new THREE.ShapeGeometry(forma);

    const adorno = new THREE.Mesh(
        geometria,
        materialBrillo
    );

    adorno.position.set(x, y, 0.045);
    adorno.rotation.z = rotacion;

    grupo.add(adorno);
}


/* Creamos pequeños corazones decorativos */
function crearCorazon(grupo, x, y, materialBrillo) {

    const forma = new THREE.Shape();

    forma.moveTo(0, -0.08);

    forma.bezierCurveTo(
        -0.18, 0.08,
        -0.22, 0.25,
        0, 0.18
    );

    forma.bezierCurveTo(
        0.22, 0.25,
        0.18, 0.08,
        0, -0.08
    );

    const geometria = new THREE.ShapeGeometry(forma);

    const corazon = new THREE.Mesh(
        geometria,
        materialBrillo
    );

    corazon.position.set(x, y, 0.05);

    grupo.add(corazon);
}


/* ==================================================
   4. DISEÑOS ORNAMENTALES DE LOS RECUERDOS
================================================== */

function decorarRecuerdo(marcoRecuerdo, indice, materialLuz) {

    /* Seleccionamos el diseño según la fotografía */
    const diseño = indice % 4;

    /* Diseño 1: corazones tecnológicos */
    if (diseño === 0) {

        crearCorazon(marcoRecuerdo, 0, 1.08, materialLuz);
        crearCorazon(marcoRecuerdo, 0, -1.08, materialLuz);

        crearAdorno(marcoRecuerdo, -1.12, 1.02, 0, materialLuz);
        crearAdorno(marcoRecuerdo, 1.12, 1.02, Math.PI / 2, materialLuz);
        crearAdorno(marcoRecuerdo, 1.12, -1.02, Math.PI, materialLuz);
        crearAdorno(marcoRecuerdo, -1.12, -1.02, Math.PI * 1.5, materialLuz);
    }

    /* Diseño 2: pétalos */
    else if (diseño === 1) {

        for (let i = 0; i < 4; i++) {

            const angulo = i * Math.PI / 2;

            crearAdorno(
                marcoRecuerdo,
                Math.cos(angulo) * 1.05,
                Math.sin(angulo) * 1.05,
                angulo,
                materialLuz
            );
        }
    }

    /* Diseño 3: esquinas geométricas */
    else if (diseño === 2) {

        const posiciones = [
            [-1.05, 1.05],
            [1.05, 1.05],
            [1.05, -1.05],
            [-1.05, -1.05]
        ];

        posiciones.forEach((posicion) => {

            const punta = new THREE.Mesh(
                new THREE.OctahedronGeometry(0.13, 0),
                materialLuz
            );

            punta.position.set(
                posicion[0],
                posicion[1],
                0.06
            );

            marcoRecuerdo.add(punta);
        });
    }

    /* Diseño 4: estrellas celestiales */
    else {

        for (let i = 0; i < 4; i++) {

            const estrella = new THREE.Mesh(
                new THREE.OctahedronGeometry(0.12, 0),
                materialLuz
            );

            const angulo = i * Math.PI / 2;

            estrella.position.set(
                Math.cos(angulo) * 1.08,
                Math.sin(angulo) * 1.08,
                0.06
            );

            marcoRecuerdo.add(estrella);
        }

        crearCorazon(marcoRecuerdo, 0, 1.08, materialLuz);
    }
}

/* ==================================================
   RECURSOS COMPARTIDOS DEL RESPLANDOR
================================================== */

let geometriaResplandorCompartida = null;
let texturaBrilloCompartida = null;

function obtenerRecursosResplandor() {

    if (!geometriaResplandorCompartida) {
        geometriaResplandorCompartida =
            new THREE.PlaneGeometry(2.85, 2.85);
    }

    if (!texturaBrilloCompartida) {

        const lienzoBrillo = document.createElement("canvas");
        lienzoBrillo.width = 512;
        lienzoBrillo.height = 512;

        const contextoBrillo = lienzoBrillo.getContext("2d");

        function dibujarBordeLuminoso(
            margen, grosor, color, intensidad, difuminado
        ) {
            contextoBrillo.shadowColor = color;
            contextoBrillo.shadowBlur = difuminado;
            contextoBrillo.strokeStyle =
                color.replace("INTENSIDAD", intensidad);

            contextoBrillo.lineWidth = grosor;

            contextoBrillo.strokeRect(
                margen,
                margen,
                512 - margen * 2,
                512 - margen * 2
            );
        }

        dibujarBordeLuminoso(
            55, 22, "rgba(255, 0, 55, INTENSIDAD)", 0.25, 65
        );

        dibujarBordeLuminoso(
            55, 12, "rgba(255, 20, 65, INTENSIDAD)", 0.55, 35
        );

        dibujarBordeLuminoso(
            55, 5, "rgba(255, 100, 130, INTENSIDAD)", 0.95, 15
        );

        texturaBrilloCompartida = new THREE.CanvasTexture(lienzoBrillo);
        texturaBrilloCompartida.colorSpace = THREE.SRGBColorSpace;
    }

    return {
        geometria: geometriaResplandorCompartida,
        textura: texturaBrilloCompartida
    };
}

/* ==================================================
   5. FUNCIÓN PARA CREAR CUALQUIER RECUERDO
================================================== */

function crearRecuerdo(
    archivo,
    i,
    posicion,
    x,
    y,
    z,
    rutaFoto
) {

    /* Guardamos la posición del recuerdo */
    posicionesFotos[i] = posicion.clone();

    /* Cargamos la fotografía */
    cargadorTexturas.load(
        rutaFoto,
        (textura) => {

            /* Creamos la fotografía */
            const geometria = new THREE.PlaneGeometry(2, 2);

            const material = new THREE.MeshBasicMaterial({
                map: textura,
                side: THREE.DoubleSide
            });

            const fotografia = new THREE.Mesh(
                geometria,
                material
            );

            /* Identificamos este objeto como una fotografía */
            fotografia.userData.esFotografia = true;

            /* Guardamos el índice de esta fotografía */
            fotografia.userData.indice = i;

            /* Registramos la fotografía para la detección del cursor */
            fotografiasInteractuables.push(fotografia);

            /* Guardamos su color original */
            fotografia.userData.colorOriginal = material.color.clone();

            /* Grupo para el marco y sus adornos */
            const marcoRecuerdo = new THREE.Group();

            marcoRecuerdo.add(fotografia);

            /* Parte trasera del marco */
            const geometriaTrasera = new THREE.PlaneGeometry(
                2.25,
                2.25
            );

            /* Material oscuro para la parte posterior */
            const materialTrasero = new THREE.MeshBasicMaterial({
                color: 0x3b1025,
                side: THREE.DoubleSide
            });

            /* Creamos la tapa trasera */
            const parteTrasera = new THREE.Mesh(
                geometriaTrasera,
                materialTrasero
            );

            /* La colocamos detrás de la fotografía */
            parteTrasera.position.z = -0.065;

            marcoRecuerdo.add(parteTrasera);

            
            /* Dimensiones del marco */
            const anchoMarco = 2.25;
            const altoMarco = 2.25;

            /* Material carmesí */
            const materialMarco = new THREE.MeshBasicMaterial({
                color: 0xb51f45,
                side: THREE.DoubleSide
            });

            /* Material para los detalles luminosos */
            const materialBrillo = new THREE.MeshBasicMaterial({
                color: 0xff315b,
                side: THREE.DoubleSide
            });

            /* Creamos el contorno exterior */
                    
            /* ==================================================
            FORMA PRINCIPAL DEL MARCO
            ================================================== */

            const formaMarco = new THREE.Shape();

            /* Dimensiones exteriores */
            const mitadAncho = anchoMarco / 2;
            const mitadAlto = altoMarco / 2;

            /* Radio de las esquinas */
            const radioExterior = 0.22;

            /* Esquina inferior izquierda */
            formaMarco.moveTo(
                -mitadAncho + radioExterior,
                -mitadAlto
            );

            /* Borde inferior */
            formaMarco.lineTo(
                mitadAncho - radioExterior,
                -mitadAlto
            );

            /* Esquina inferior derecha */
            formaMarco.quadraticCurveTo(
                mitadAncho,
                -mitadAlto,
                mitadAncho,
                -mitadAlto + radioExterior
            );

            /* Borde derecho */
            formaMarco.lineTo(
                mitadAncho,
                mitadAlto - radioExterior
            );

            /* Esquina superior derecha */
            formaMarco.quadraticCurveTo(
                mitadAncho,
                mitadAlto,
                mitadAncho - radioExterior,
                mitadAlto
            );

            /* Borde superior */
            formaMarco.lineTo(
                -mitadAncho + radioExterior,
                mitadAlto
            );

            /* Esquina superior izquierda */
            formaMarco.quadraticCurveTo(
                -mitadAncho,
                mitadAlto,
                -mitadAncho,
                mitadAlto - radioExterior
            );

            /* Borde izquierdo */
            formaMarco.lineTo(
                -mitadAncho,
                -mitadAlto + radioExterior
            );

            /* Cerramos la forma */
            formaMarco.quadraticCurveTo(
                -mitadAncho,
                -mitadAlto,
                -mitadAncho + radioExterior,
                -mitadAlto
            );


            /* ==================================================
            ABERTURA INTERIOR
            ================================================== */

            const agujeroMarco = new THREE.Path();

            const radioInterior = 0.10;
            const limiteInterior = 1.04;

            /* Comenzamos por la parte inferior */
            agujeroMarco.moveTo(
                -limiteInterior + radioInterior,
                -limiteInterior
            );

            /* Borde izquierdo */
            agujeroMarco.lineTo(
                -limiteInterior,
                limiteInterior - radioInterior
            );

            /* Esquina superior izquierda */
            agujeroMarco.quadraticCurveTo(
                -limiteInterior,
                limiteInterior,
                -limiteInterior + radioInterior,
                limiteInterior
            );

            /* Borde superior */
            agujeroMarco.lineTo(
                limiteInterior - radioInterior,
                limiteInterior
            );

            /* Esquina superior derecha */
            agujeroMarco.quadraticCurveTo(
                limiteInterior,
                limiteInterior,
                limiteInterior,
                limiteInterior - radioInterior
            );

            /* Borde derecho */
            agujeroMarco.lineTo(
                limiteInterior,
                -limiteInterior + radioInterior
            );

            /* Esquina inferior derecha */
            agujeroMarco.quadraticCurveTo(
                limiteInterior,
                -limiteInterior,
                limiteInterior - radioInterior,
                -limiteInterior
            );

            /* Borde inferior */
            agujeroMarco.lineTo(
                -limiteInterior + radioInterior,
                -limiteInterior
            );

            agujeroMarco.closePath();

            formaMarco.holes.push(agujeroMarco);


            /* ==================================================
            CAPAS DEL MARCO
            ================================================== */

            /* Creamos la geometría */
            const geometriaMarco = new THREE.ShapeGeometry(
                formaMarco,
                16
            );

            /* Primera capa: base carmesí */
            const baseMarco = new THREE.Mesh(
                geometriaMarco,
                materialMarco
            );

            baseMarco.position.z = 0.025;
            baseMarco.renderOrder = 2;

            marcoRecuerdo.add(baseMarco);

            /* Segunda capa: brillo interior */
            const bordeInterior = new THREE.Mesh(
                geometriaMarco,
                materialBrillo
            );

            bordeInterior.scale.set(0.985, 0.985, 1);
            bordeInterior.position.z = 0.035;
            bordeInterior.renderOrder = 3;

            marcoRecuerdo.add(bordeInterior);

            /* Tercera capa: contorno delicado */
            const geometriaContorno = new THREE.EdgesGeometry(
                geometriaMarco,
                1
            );

            const materialContorno = new THREE.LineBasicMaterial({
                color: 0xff668f,
                transparent: true,
                opacity: 0.75
            });

            const contornoMarco = new THREE.LineSegments(
                geometriaContorno,
                materialContorno
            );

            contornoMarco.position.z = 0.045;
            contornoMarco.renderOrder = 4;

            marcoRecuerdo.add(contornoMarco);

            /* ==================================================
            ADORNOS FLORALES ORNAMENTALES
            ================================================== */

            
            /* ==================================================
            SISTEMA ORNAMENTAL DEL MARCO
            ================================================== */

            /* Grupo general de los adornos */
            const grupoOrnamentos = new THREE.Group();

            grupoOrnamentos.position.z = 0.06;
            marcoRecuerdo.add(grupoOrnamentos);

            /* Grupo que representa una esquina */
            const grupoEsquina = new THREE.Group();


            /* ==================================================
            MATERIALES ORNAMENTALES
            ================================================== */

            /* Halo carmesí exterior */
            const materialHaloOrnamental = new THREE.MeshBasicMaterial({
                color: 0xff174f,
                transparent: true,
                opacity: 0.30,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
                toneMapped: false
            });

            /* Línea principal rosada */
            const materialLineaOrnamental = new THREE.MeshBasicMaterial({
                color: 0xffe4ed,
                transparent: true,
                opacity: 0.98,
                depthWrite: false,
                toneMapped: false
            });

            /* Detalles interiores */
            const materialDetalleOrnamental = new THREE.MeshBasicMaterial({
                color: 0xffa9c4,
                transparent: true,
                opacity: 0.95,
                depthWrite: false,
                toneMapped: false
            });


            /* ==================================================
            FUNCIÓN PARA CREAR CURVAS LUMINOSAS
            ================================================== */

            function crearTrazoOrnamental(puntos, grosor, material) {

                const curva = new THREE.CatmullRomCurve3(
                    puntos.map(p =>
                        new THREE.Vector3(p[0], p[1], 0)
                    )
                );

                /* Halo exterior */
                const geometriaHalo = new THREE.TubeGeometry(
                    curva,
                    24,
                    grosor * 2.8,
                    5,
                    false
                );

                const halo = new THREE.Mesh(
                    geometriaHalo,
                    materialHaloOrnamental
                );

                halo.renderOrder = 5;
                grupoEsquina.add(halo);

                /* Línea interior */
                const geometriaLinea = new THREE.TubeGeometry(
                    curva,
                    24,
                    grosor,
                    5,
                    false
                );

                const linea = new THREE.Mesh(
                    geometriaLinea,
                    material
                );

                linea.position.z = 0.008;
                linea.renderOrder = 6;

                grupoEsquina.add(linea);
            }


            /* ==================================================
            FUNCIÓN PARA CREAR HOJAS LUMINOSAS
            ================================================== */

            function crearHoja(puntos, nervadura) {

                const curvaHoja = new THREE.CatmullRomCurve3(
                    puntos.map(p =>
                        new THREE.Vector3(p[0], p[1], 0)
                    ),
                    true
                );

                /* Halo exterior de la hoja */
                const geometriaHaloHoja = new THREE.TubeGeometry(
                    curvaHoja,
                    24,
                    0.028,
                    5,
                    true
                );

                const haloHoja = new THREE.Mesh(
                    geometriaHaloHoja,
                    materialHaloOrnamental
                );

                haloHoja.renderOrder = 5;
                grupoEsquina.add(haloHoja);

                /* Contorno luminoso */
                const geometriaContorno = new THREE.TubeGeometry(
                    curvaHoja,
                    24,
                    0.012,
                    5,
                    true
                );

                const contorno = new THREE.Mesh(
                    geometriaContorno,
                    materialLineaOrnamental
                );

                contorno.position.z = 0.008;
                contorno.renderOrder = 6;

                grupoEsquina.add(contorno);

                /* Nervadura central */
                crearTrazoOrnamental(
                    nervadura,
                    0.005,
                    materialDetalleOrnamental
                );
            }


            /* ==================================================
            RAMAS PRINCIPALES EN FORMA DE L
            ================================================== */

            /* Rama horizontal */
            crearTrazoOrnamental([
                [0, 0],
                [0.10, 0.005],
                [0.22, 0.008],
                [0.36, 0.015],
                [0.50, 0.025],
                [0.65, 0.055],
                [0.78, 0.10],
                [0.88, 0.15],
                [0.96, 0.22]
            ], 0.014, materialLineaOrnamental);

            /* Rama vertical */
            crearTrazoOrnamental([
                [0, 0],
                [-0.005, -0.10],
                [-0.012, -0.23],
                [-0.020, -0.37],
                [-0.035, -0.51],
                [-0.075, -0.66],
                [-0.13, -0.81],
                [-0.19, -0.93]
            ], 0.014, materialLineaOrnamental);


            /* ==================================================
            HOJAS FLORALES
            ================================================== */

            /* Hoja superior izquierda */
            crearHoja(
                [
                    [-0.03, 0.02],
                    [-0.15, 0.16],
                    [-0.20, 0.34],
                    [-0.12, 0.29],
                    [-0.03, 0.16]
                ],
                [
                    [-0.03, 0.02],
                    [-0.11, 0.16],
                    [-0.17, 0.29]
                ]
            );

            /* Hoja superior */
            crearHoja(
                [
                    [-0.02, 0.03],
                    [-0.04, 0.20],
                    [0.02, 0.38],
                    [0.09, 0.22],
                    [0.06, 0.08]
                ],
                [
                    [-0.02, 0.03],
                    [0.015, 0.19],
                    [0.02, 0.34]
                ]
            );

            /* Hoja izquierda */
            crearHoja(
                [
                    [-0.04, 0.02],
                    [-0.21, 0.07],
                    [-0.37, 0.02],
                    [-0.22, -0.06],
                    [-0.09, -0.03]
                ],
                [
                    [-0.04, 0.02],
                    [-0.21, 0.015],
                    [-0.33, 0.02]
                ]
            );

            /* Hoja alargada horizontal */
            crearHoja(
                [
                    [0.13, 0.025],
                    [0.32, 0.13],
                    [0.55, 0.17],
                    [0.43, 0.08],
                    [0.25, 0.025]
                ],
                [
                    [0.13, 0.025],
                    [0.34, 0.085],
                    [0.51, 0.15]
                ]
            );

            /* Hoja alargada vertical */
            crearHoja(
                [
                    [-0.025, -0.12],
                    [-0.13, -0.31],
                    [-0.16, -0.53],
                    [-0.08, -0.40],
                    [-0.035, -0.23]
                ],
                [
                    [-0.025, -0.12],
                    [-0.10, -0.32],
                    [-0.14, -0.49]
                ]
            );


            /* ==================================================
            REMOLINOS DECORATIVOS
            ================================================== */

            /* Remolino horizontal */
            crearTrazoOrnamental([
                [0.48, 0.025],
                [0.55, -0.005],
                [0.64, -0.012],
                [0.71, 0.025],
                [0.74, 0.075],
                [0.71, 0.12],
                [0.65, 0.125],
                [0.62, 0.095],
                [0.65, 0.075]
            ], 0.011, materialLineaOrnamental);

            /* Remolino vertical */
            crearTrazoOrnamental([
                [-0.055, -0.49],
                [0.005, -0.56],
                [0.025, -0.65],
                [0.005, -0.73],
                [-0.045, -0.77],
                [-0.10, -0.74],
                [-0.12, -0.68],
                [-0.09, -0.64],
                [-0.07, -0.68]
            ], 0.011, materialLineaOrnamental);


            /* ==================================================
            PEQUEÑOS DETALLES LUMINOSOS
            ================================================== */

            const posicionesPuntos = [
                [0.27, 0.045],
                [0.33, 0.06],
                [0.39, 0.075],
                [0.45, 0.09],
                [-0.045, -0.28],
                [-0.055, -0.34],
                [-0.065, -0.40]
            ];

            posicionesPuntos.forEach(posicion => {

                /* Halo del punto */
                const haloPunto = new THREE.Mesh(
                    new THREE.SphereGeometry(0.028, 12, 12),
                    materialHaloOrnamental
                );

                haloPunto.position.set(
                    posicion[0],
                    posicion[1],
                    0.01
                );

                grupoEsquina.add(haloPunto);

                /* Centro luminoso */
                const punto = new THREE.Mesh(
                    new THREE.SphereGeometry(0.014, 12, 12),
                    materialLineaOrnamental
                );

                punto.position.set(
                    posicion[0],
                    posicion[1],
                    0.02
                );

                grupoEsquina.add(punto);
            });


            /* ==================================================
            DISTRIBUCIÓN EN LAS CUATRO ESQUINAS
            ================================================== */

            const posicionesEsquinas = [
                [-mitadAncho, mitadAlto, 0],
                [mitadAncho, mitadAlto, -Math.PI / 2],
                [mitadAncho, -mitadAlto, -Math.PI],
                [-mitadAncho, -mitadAlto, -Math.PI * 1.5]
            ];

            posicionesEsquinas.forEach(datos => {

                const esquina = grupoEsquina.clone();

                esquina.position.set(
                    datos[0],
                    datos[1],
                    0
                );

                esquina.rotation.z = datos[2];

                grupoOrnamentos.add(esquina);
            });



            
            /* Obtenemos los recursos compartidos del resplandor */
            const recursosResplandor = obtenerRecursosResplandor();

            const geometriaResplandor = recursosResplandor.geometria;
            const texturaBrillo = recursosResplandor.textura;

            /* Material del resplandor */
            const materialResplandor = new THREE.MeshBasicMaterial({
                map: texturaBrillo,
                transparent: true,
                opacity: 0.85,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
                side: THREE.DoubleSide,
                toneMapped: false
            });

            /* Creamos la superficie luminosa */
            const resplandorMarco = new THREE.Mesh(
                geometriaResplandor,
                materialResplandor
            );

            resplandorMarco.position.z = 0.018;
            resplandorMarco.renderOrder = 1;

            marcoRecuerdo.add(resplandorMarco);


            /* Guardamos el resplandor */
            marcoRecuerdo.userData.resplandorMarco = materialResplandor;
            marcoRecuerdo.userData.opacidadResplandorOriginal = 0.85;

            /* Guardamos también el objeto visual del resplandor */
            marcoRecuerdo.userData.objetoResplandor = resplandorMarco;


            /* Guardamos los materiales del marco */
            marcoRecuerdo.userData.materialMarco = materialMarco;
            marcoRecuerdo.userData.materialBrillo = materialBrillo;

            /* Guardamos los colores originales */
            marcoRecuerdo.userData.colorMarcoOriginal =
                materialMarco.color.clone();

            marcoRecuerdo.userData.colorBrilloOriginal =
                materialBrillo.color.clone();

            /* Todos los recuerdos tendrán el mismo tamaño */
        const escala = 1;

        marcoRecuerdo.scale.setScalar(escala);

        /* Registramos el tamaño del marco */
        radiosConexiones[i] = 1.15;

            /* Colocamos el recuerdo en su posición esférica */
            marcoRecuerdo.position.copy(posicion);

            fotografia.position.set(0, 0, 0);

            /* Orientamos el recuerdo hacia el exterior */
            marcoRecuerdo.lookAt(
                x * radioFotos * 2,
                y * radioFotos * 2,
                z * radioFotos * 2
            );

            /* Guardamos la dirección exterior para reutilizarla */
            marcoRecuerdo.userData.direccionExterior =
                new THREE.Vector3(0, 0, 1)
                    .applyQuaternion(marcoRecuerdo.quaternion)
                    .normalize();

            /* Guardamos la posición original del recuerdo */
            marcoRecuerdo.userData.posicionBase =
                marcoRecuerdo.position.clone();

            /* Distancia actual de elevación */
            marcoRecuerdo.userData.elevacion = 0;

            grupoRecuerdos.add(marcoRecuerdo);

            /* Guardamos la referencia del marco */
            marcosRecuerdos[i] = marcoRecuerdo;

            /* Registramos que una fotografía terminó de cargar */
            fotosCargadas++;

            /* Generamos las conexiones disponibles */
            generarConexiones();
        }
    );
}

/* ==================================================
   CARGA DE LOS RECUERDOS INICIALES
================================================== */

archivosFotos.forEach((archivo, i) => {

    const distribucion = calcularPosicionRecuerdo(i);

    const { x, y, z, posicion } = distribucion;

    fuentesFotos[i] = "../Recursos/Fotos/" + archivo;

    crearRecuerdo(
        archivo,
        i,
        posicion,
        x,
        y,
        z,
        fuentesFotos[i]
    );

});


/* ==================================================
   RECURSOS COMPARTIDOS DE LOS NODOS
================================================== */

const geometriaCentroConexion = new THREE.SphereGeometry(
    0.085,
    20,
    20
);

const materialCentroConexion = new THREE.MeshBasicMaterial({
    color: 0xd8c7ff
});

const geometriaHaloConexion = new THREE.SphereGeometry(
    0.18,
    20,
    20
);

const materialHaloConexion = new THREE.MeshBasicMaterial({
    color: 0x8b5cf6,
    transparent: true,
    opacity: 0.35,
    depthWrite: false
});


/* ==================================================
   NODOS LUMINOSOS DE LAS CONEXIONES
================================================== */

/* Creamos nodos luminosos en los extremos de las conexiones */
function crearNodoConexion(posicion) {

    const nodo = new THREE.Group();

    /* Núcleo luminoso */
    const centro = new THREE.Mesh(
        geometriaCentroConexion,
        materialCentroConexion
    );

    nodo.add(centro);

    /* Halo exterior */
    const halo = new THREE.Mesh(
        geometriaHaloConexion,
        materialHaloConexion
    );

    nodo.add(halo);

    nodo.position.copy(posicion);

    grupoConexiones.add(nodo);
}

/* ==================================================
   6. FUNCIONES PARA CREAR CONEXIONES
================================================== */

/* Calculamos los puntos donde las conexiones llegan
   a la parte trasera de las fotografías */
function separarExtremos(inicio, final, indiceInicio, indiceFinal) {

    const marcoInicio = marcosRecuerdos[indiceInicio];
    const marcoFinal = marcosRecuerdos[indiceFinal];

    grupoRecuerdos.updateWorldMatrix(true, false);

    marcoInicio.updateWorldMatrix(true, false);
    marcoFinal.updateWorldMatrix(true, false);

    /* Calculamos el punto central de la parte trasera */
    function calcularParteTrasera(marco) {

        /* La fotografía está centrada en el marco */
        const puntoLocal = new THREE.Vector3(
            0,
            0,
            -0.25
        );

        /* Convertimos el punto al espacio global */
        const puntoMundo = marco.localToWorld(puntoLocal);

        /* Lo convertimos al espacio del grupo de recuerdos */
        return grupoRecuerdos.worldToLocal(puntoMundo);
    }

    const nuevoInicio = calcularParteTrasera(marcoInicio);
    const nuevoFinal = calcularParteTrasera(marcoFinal);

    return {
        inicio: nuevoInicio,
        final: nuevoFinal
    };
}

/* Creamos pequeñas ramificaciones de energía */
function crearRamificaciones(puntos) {

    /* No todas las conexiones tendrán ramificaciones */
    if (Math.random() > 0.4) return;

    /* Elegimos un punto intermedio de la conexión */
    const indice = Math.floor(
        20 + Math.random() * (puntos.length - 40)
    );

    const inicio = puntos[indice].clone();

    /* Calculamos la dirección de la conexión */
    const direccion = new THREE.Vector3()
        .subVectors(
            puntos[indice + 1],
            puntos[indice - 1]
        )
        .normalize();

    /* Calculamos hacia dónde saldrá la ramificación */
    let lateral = new THREE.Vector3()
        .crossVectors(direccion, new THREE.Vector3(0, 0, 1));

    if (lateral.length() < 0.01) {
        lateral.crossVectors(
            direccion,
            new THREE.Vector3(0, 1, 0)
        );
    }

    lateral.normalize();

    /* Elegimos un lado aleatorio */
    lateral.multiplyScalar(
        (Math.random() < 0.5 ? -1 : 1) *
        (0.45 + Math.random() * 0.45)
    );

    const final = inicio.clone().add(lateral);

    /* Punto de control para darle una curva */
    const control = inicio.clone()
        .lerp(final, 0.5);

    control.addScaledVector(direccion, 0.2);

    const curva = new THREE.QuadraticBezierCurve3(
        inicio,
        control,
        final
    );

    const geometria = new THREE.BufferGeometry()
        .setFromPoints(curva.getPoints(20));

    const material = new THREE.LineBasicMaterial({
        color: Math.random() < 0.5 ? 0x9b7cff : 0x38bdf8,
        transparent: true,
        opacity: 0.55,
        depthWrite: false
    });

    const ramificacion = new THREE.Line(
        geometria,
        material
    );

    grupoConexiones.add(ramificacion);
}


function crearConexion(inicio, final, control, indiceInicio, indiceFinal) {

    const extremos = separarExtremos(
        inicio,
        final,
        indiceInicio,
        indiceFinal
    );

    inicio = extremos.inicio;
    final = extremos.final;

    const direccion = new THREE.Vector3()
        .subVectors(final, inicio);

    const perpendicular = new THREE.Vector3(
        -direccion.y,
        direccion.x,
        direccion.z
    ).normalize();

    /* Creamos dos recorridos en lugar de tres */
    for (let i = 0; i < 2; i++) {

        const desplazamiento = (i - 0.5) * 0.14;

        const nuevoControl = control.clone();

        nuevoControl.addScaledVector(
            perpendicular,
            desplazamiento
        );

        const curva = new THREE.QuadraticBezierCurve3(
            inicio,
            nuevoControl,
            final
        );

        /* Reducimos los puntos de la curva */
        const puntos = curva.getPoints(40);

        crearParticulasConexion(puntos);

        const geometria = new THREE.BufferGeometry()
            .setFromPoints(puntos);

        const material = new THREE.LineBasicMaterial({
            color: i === 0 ? 0x9b7cff : 0x38bdf8,
            transparent: true,
            opacity: i === 0 ? 0.75 : 0.4,
            depthWrite: false
        });

        const linea = new THREE.Line(
            geometria,
            material
        );

        grupoConexiones.add(linea);
    }

    /* Menos ramificaciones */
    if (Math.random() < 0.25) {
        crearRamificaciones(
            new THREE.QuadraticBezierCurve3(
                inicio,
                control,
                final
            ).getPoints(40)
        );
    }

    crearNodoConexion(inicio);
    crearNodoConexion(final);
}




function crearConexionOndulada(
    inicio,
    final,
    indiceInicio,
    indiceFinal
) {

    const extremos = separarExtremos(
        inicio,
        final,
        indiceInicio,
        indiceFinal
    );

    inicio = extremos.inicio;
    final = extremos.final;

    const direccion = new THREE.Vector3()
        .subVectors(final, inicio);

    const perpendicular = new THREE.Vector3(
        -direccion.y,
        direccion.x,
        direccion.z
    ).normalize();

    /* Dos haces ondulados */
    for (let i = 0; i < 2; i++) {

        const desplazamiento = (i - 0.5) * 0.14;

        const puntos = [];

        /* Menos puntos para reducir cálculos */
        for (let j = 0; j <= 40; j++) {

            const t = j / 40;

            const punto = new THREE.Vector3().lerpVectors(
                inicio,
                final,
                t
            );

            const onda = Math.sin(t * Math.PI * 4) * 0.35;

            punto.addScaledVector(
                perpendicular,
                onda + desplazamiento
            );

            puntos.push(punto);
        }

        crearParticulasConexion(puntos);

        const geometria = new THREE.BufferGeometry()
            .setFromPoints(puntos);

        const material = new THREE.LineBasicMaterial({
            color: i === 0 ? 0x9b7cff : 0x38bdf8,
            transparent: true,
            opacity: i === 0 ? 0.75 : 0.4,

            /* Permitimos que las fotografías oculten las conexiones */
            depthTest: true,
            depthWrite: false
        });

        const linea = new THREE.Line(
            geometria,
            material
        );

        /* Dibujamos las conexiones antes que los elementos superiores */
        linea.renderOrder = -1;

        grupoConexiones.add(linea);
    }

    crearNodoConexion(inicio);
    crearNodoConexion(final);
}

/* Actualizamos el movimiento de las partículas */
function actualizarParticulas() {

    for (const particula of particulasEnergia) {

        /* Avanzamos por el recorrido */
        particula.progreso += particula.velocidad;

        /* Cuando llega al final, vuelve a comenzar */
        if (particula.progreso >= 1) {
            particula.progreso = 0;
        }

        /* Calculamos su posición actual */
        const posicion = particula.progreso * (
            particula.puntos.length - 1
        );

        const indice = Math.floor(posicion);

        const siguiente = Math.min(
            indice + 1,
            particula.puntos.length - 1
        );

        const mezcla = posicion - indice;

        particula.objeto.position.lerpVectors(
            particula.puntos[indice],
            particula.puntos[siguiente],
            mezcla
        );

        /* Animamos el brillo de la partícula */
        particula.fase += 0.035;

        const brillo = (
            Math.sin(particula.fase) + 1
        ) / 2;

        /* Variamos su intensidad */
        particula.objeto.material.opacity =
            0.35 + brillo * particula.intensidad * 0.65;

        /* Hacemos que aumente y disminuya de tamaño */
        const escala = 0.8 + brillo * 0.45;

        particula.objeto.scale.setScalar(escala);

    }
}

/* Generamos conexiones entre los recuerdos */
/* Generamos conexiones onduladas entre los recuerdos */
function generarConexiones() {

    /* Registramos cuántas conexiones tiene cada recuerdo */
    const cantidadConexiones = new Array(
        posicionesFotos.length
    ).fill(0);

    /* Recuperamos las conexiones existentes */
    for (const identificador of conexionesRegistradas) {

        const [i, j] = identificador.split("-").map(Number);

        cantidadConexiones[i]++;
        cantidadConexiones[j]++;
    }

    /* Guardamos las parejas disponibles */
    const parejas = [];

    for (let i = 0; i < posicionesFotos.length; i++) {

        if (!marcosRecuerdos[i]) continue;

        for (let j = i + 1; j < posicionesFotos.length; j++) {

            if (!marcosRecuerdos[j]) continue;

            const identificador = `${i}-${j}`;

            if (conexionesRegistradas.has(identificador)) {
                continue;
            }

            const distancia = posicionesFotos[i].distanceTo(
                posicionesFotos[j]
            );

            /* Solo consideramos recuerdos cercanos */
            if (distancia < 10.5) {

                parejas.push({
                    i,
                    j,
                    distancia,
                    identificador
                });
            }
        }
    }

    /* Priorizamos las fotografías más cercanas */
    parejas.sort((a, b) => a.distancia - b.distancia);

    /* Creamos únicamente conexiones onduladas */
    for (const pareja of parejas) {

        const { i, j, identificador } = pareja;

        /* Máximo dos conexiones por recuerdo */
        if (
            cantidadConexiones[i] >= 2 ||
            cantidadConexiones[j] >= 2
        ) {
            continue;
        }

        const inicio = posicionesFotos[i];
        const final = posicionesFotos[j];

        /* Todas las conexiones tendrán forma ondulada */
        crearConexionOndulada(
            inicio,
            final,
            i,
            j
        );

        /* Registramos la conexión */
        conexionesRegistradas.add(identificador);

        cantidadConexiones[i]++;
        cantidadConexiones[j]++;
    }
}

/* ==================================================
   7. INTERACCIÓN CON EL RATÓN O PANTALLA
================================================== */

/* Buscamos el lienzo HTML */
const lienzo = document.getElementById("lienzo3d");


/* ==================================================
   MOVIMIENTO Y ZOOM TÁCTIL
================================================== */

/* Variables para controlar el movimiento */
let arrastrando = false;

let ratonAnteriorX = 0;
let ratonAnteriorY = 0;

let velocidadX = 0;
let velocidadY = 0;

/* Registramos los dedos o punteros activos */
const punterosActivos = new Map();

/* Distancia anterior entre dos dedos */
let distanciaAnterior = 0;

/* Calculamos la distancia entre dos dedos */
function calcularDistanciaDedos() {

    const puntos = [...punterosActivos.values()];

    const diferenciaX = puntos[0].x - puntos[1].x;
    const diferenciaY = puntos[0].y - puntos[1].y;

    return Math.sqrt(
        diferenciaX * diferenciaX +
        diferenciaY * diferenciaY
    );
}

/* Cuando presionamos el ratón o la pantalla */
lienzo.addEventListener("pointerdown", (evento) => {

    lienzo.setPointerCapture(evento.pointerId);

    punterosActivos.set(evento.pointerId, {
        x: evento.clientX,
        y: evento.clientY
    });

    if (punterosActivos.size === 1) {

        arrastrando = true;

        ratonAnteriorX = evento.clientX;
        ratonAnteriorY = evento.clientY;

    } else if (punterosActivos.size === 2) {

        /* Desactivamos la rotación mientras usamos dos dedos */
        arrastrando = false;

        velocidadX = 0;
        velocidadY = 0;

        distanciaAnterior = calcularDistanciaDedos();
    }

});

/* Cuando movemos el ratón o los dedos */
window.addEventListener("pointermove", (evento) => {

    if (!punterosActivos.has(evento.pointerId)) return;

    /* Actualizamos la posición del puntero */
    punterosActivos.set(evento.pointerId, {
        x: evento.clientX,
        y: evento.clientY
    });

    /* ZOOM CON DOS DEDOS */
    if (punterosActivos.size === 2) {

        const distanciaActual = calcularDistanciaDedos();

        if (distanciaAnterior > 0) {

            const factorZoom =
                distanciaAnterior / distanciaActual;

            camara.position.z *= factorZoom;

            camara.position.z = THREE.MathUtils.clamp(
                camara.position.z,
                zoomMinimo,
                zoomMaximo
            );
        }

        distanciaAnterior = distanciaActual;

        return;
    }

    /* ROTACIÓN CON UN DEDO O RATÓN */
    if (!arrastrando) return;

    const movimientoX = evento.clientX - ratonAnteriorX;
    const movimientoY = evento.clientY - ratonAnteriorY;

    velocidadY = movimientoX * 0.001;
    velocidadX = movimientoY * 0.001;

    /* Las estrellas reaccionan más suavemente */
    paralajeY = movimientoX * 0.0005;
    paralajeX = movimientoY * 0.0005;

    ratonAnteriorX = evento.clientX;
    ratonAnteriorY = evento.clientY;

});

/* Cuando soltamos el ratón o los dedos */
function finalizarMovimiento(evento) {

    punterosActivos.delete(evento.pointerId);

    if (punterosActivos.size === 0) {

        arrastrando = false;
        distanciaAnterior = 0;

    } else if (punterosActivos.size === 1) {

        /* Volvemos a preparar la rotación con un dedo */
        const punto = [...punterosActivos.values()][0];

        ratonAnteriorX = punto.x;
        ratonAnteriorY = punto.y;

        distanciaAnterior = 0;
        arrastrando = true;
    }
}

window.addEventListener("pointerup", finalizarMovimiento);
window.addEventListener("pointercancel", finalizarMovimiento);



/* ==================================================
   8. CÁMARA Y RENDERIZADOR
================================================== */

/* Creamos la cámara */
const camara = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);


/* Detector de fotografías */
const raycaster = new THREE.Raycaster();

/* Posición del cursor */
const puntero = new THREE.Vector2();

/* Fotografía actualmente seleccionada */
let recuerdoSeleccionado = null;

/* Controlamos el pulso del resplandor */
let tiempoResplandor = 0;

/* Detectamos las fotografías bajo el cursor */

function detectarRecuerdo(evento) {

    const rectangulo = lienzo.getBoundingClientRect();

    /* Convertimos la posición del mouse a coordenadas 3D */
    puntero.x =
        ((evento.clientX - rectangulo.left) / rectangulo.width) * 2 - 1;

    puntero.y =
        -((evento.clientY - rectangulo.top) / rectangulo.height) * 2 + 1;

    /* Lanzamos el rayo desde la cámara */
    raycaster.setFromCamera(puntero, camara);

    /* Buscamos los objetos que toca */
    const intersecciones = raycaster.intersectObjects(
        fotografiasInteractuables,
        false
    );

    /* Buscamos una fotografía visible desde la cámara */
    const nuevaSeleccion = intersecciones.find(
        (interseccion) => {

            const objeto = interseccion.object;

            if (!objeto.userData.esFotografia) {
                return false;
            }

            /* Dirección hacia la cámara */
            const direccionCamara = new THREE.Vector3()
                .subVectors(
                    camara.position,
                    objeto.getWorldPosition(new THREE.Vector3())
                )
                .normalize();

            /* Dirección hacia donde mira la fotografía */
            const direccionFoto = new THREE.Vector3(0, 0, 1);

            objeto.getWorldDirection(direccionFoto);

            /* Solo aceptamos fotografías orientadas hacia la cámara */
            return direccionFoto.dot(direccionCamara) > 0.3;
        }
    );

    const fotografia = nuevaSeleccion
        ? nuevaSeleccion.object
        : null;

    /* Evitamos repetir el mismo efecto */
    if (fotografia === recuerdoSeleccionado) return;

    /* Restauramos la fotografía anterior */
    if (recuerdoSeleccionado) {

        recuerdoSeleccionado.material.color.copy(
            recuerdoSeleccionado.userData.colorOriginal
        );

        const marcoAnterior = recuerdoSeleccionado.parent;

        /* Restauramos el color del marco */
        marcoAnterior.userData.materialMarco.color.copy(
            marcoAnterior.userData.colorMarcoOriginal
        );

        marcoAnterior.userData.materialBrillo.color.copy(
            marcoAnterior.userData.colorBrilloOriginal
        );

        /* Restauramos la intensidad del resplandor */
        marcoAnterior.userData.resplandorMarco.opacity =
            marcoAnterior.userData.opacidadResplandorOriginal;
    }

    recuerdoSeleccionado = fotografia;

    /* Iluminamos la fotografía y su marco */
    if (recuerdoSeleccionado) {

        /* Iluminamos la fotografía */
        recuerdoSeleccionado.material.color
            .copy(recuerdoSeleccionado.userData.colorOriginal)
            .multiplyScalar(1.35);

        const marcoActual = recuerdoSeleccionado.parent;

        /* Intensificamos el color carmesí */
        marcoActual.userData.materialMarco.color.set(0xff315b);

        /* Iluminamos los detalles */
        marcoActual.userData.materialBrillo.color.set(0xffb3d1);

        /* Aumentamos el resplandor exterior */
        marcoActual.userData.resplandorMarco.opacity = 1;
    }
}


/* Acercamos la fotografía seleccionada */
function actualizarElevacionRecuerdos() {

    marcosRecuerdos.forEach((marco) => {

        if (
            !marco ||
            !marco.userData.posicionBase ||
            !marco.userData.direccionExterior
        ) {
            return;
        }

        /* Comprobamos si este marco está seleccionado */
        const seleccionado =
            recuerdoSeleccionado &&
            recuerdoSeleccionado.parent === marco;

        /* Distancia que queremos alcanzar */
        const objetivo = seleccionado ? 0.8 : 0;

        /* Movimiento suave hacia la posición objetivo */
        marco.userData.elevacion +=
            (objetivo - marco.userData.elevacion) * 0.12;

        /* Aplicamos el acercamiento usando la dirección guardada */
        marco.position.copy(
            marco.userData.posicionBase
        );

        marco.position.addScaledVector(
            marco.userData.direccionExterior,
            marco.userData.elevacion
        );
    });
}

/* Detectamos el movimiento del cursor */
lienzo.addEventListener(
    "pointermove",
    detectarRecuerdo
);

/* ==================================================
   VISOR DE RECUERDOS
================================================== */

/* Elementos del visor HTML */
const visorRecuerdo = document.getElementById("visor-recuerdo");

const fotografiaAmpliada = document.getElementById("fotografia-ampliada");

const fechaRecuerdo = document.getElementById("fecha-recuerdo");

const descripcionRecuerdo = document.getElementById("descripcion-recuerdo");

const botonCerrarVisor = document.getElementById("cerrar-visor");

const botonRecuerdoAnterior = document.getElementById("recuerdo-anterior");

const botonRecuerdoSiguiente = document.getElementById("recuerdo-siguiente");

/* Índice de la fotografía mostrada */
let indiceRecuerdoActual = 0;


/* Mostramos la información de un recuerdo */
function mostrarRecuerdo(indice) {

    /* Evitamos salir del rango de fotografías */
    indiceRecuerdoActual =
        (indice + archivosFotos.length) % archivosFotos.length;

    /* Cambiamos la fotografía */
    fotografiaAmpliada.src =
    fuentesFotos[indiceRecuerdoActual];

    /* Actualizamos la fecha */
    fechaRecuerdo.textContent =
        fechasRecuerdos[indiceRecuerdoActual];

    /* Actualizamos la descripción */
    descripcionRecuerdo.textContent =
        descripcionesRecuerdos[indiceRecuerdoActual];
}


/* Abrimos el visor */
function abrirVisor(fotografia) {

    const indice = fotografia.userData.indice;

    if (indice === undefined) return;

    /* Mostramos el recuerdo seleccionado */
    mostrarRecuerdo(indice);

    /* Detenemos cualquier arrastre */
    arrastrando = false;

    velocidadX = 0;
    velocidadY = 0;

    /* Abrimos la ventana */
    visorRecuerdo.classList.add("activo");
}


/* Cerramos el visor */
function cerrarVisor() {

    visorRecuerdo.classList.remove("activo");
}


/* Abrimos una fotografía al hacer clic */
lienzo.addEventListener("click", (evento) => {

    /* Detectamos qué fotografía está debajo del cursor */
    detectarRecuerdo(evento);

    /* Abrimos el recuerdo seleccionado */
    if (recuerdoSeleccionado) {
        abrirVisor(recuerdoSeleccionado);
    }
});


/* Botón para cerrar */
botonCerrarVisor.addEventListener(
    "click",
    cerrarVisor
);


/* Recuerdo anterior */
botonRecuerdoAnterior.addEventListener("click", () => {

    mostrarRecuerdo(indiceRecuerdoActual - 1);

});


/* Recuerdo siguiente */
botonRecuerdoSiguiente.addEventListener("click", () => {

    mostrarRecuerdo(indiceRecuerdoActual + 1);

});


/* Controles del teclado */
window.addEventListener("keydown", (evento) => {

    if (!visorRecuerdo.classList.contains("activo")) return;

    if (evento.key === "Escape") {
        cerrarVisor();
    }

    if (evento.key === "ArrowLeft") {
        mostrarRecuerdo(indiceRecuerdoActual - 1);
    }

    if (evento.key === "ArrowRight") {
        mostrarRecuerdo(indiceRecuerdoActual + 1);
    }

});

/* Alejamos la cámara del centro */
camara.position.z = 35;

/* ==================================================
   ZOOM DE LA CÁMARA
================================================== */

/* Distancia mínima y máxima de acercamiento */
const zoomMinimo = 3;
const zoomMaximo = 65;

/* Sensibilidad del zoom */
const sensibilidadZoom = 0.8;

/* Detectamos el movimiento de la rueda del ratón */
lienzo.addEventListener("wheel", (evento) => {

    evento.preventDefault();

    /* Calculamos el acercamiento o alejamiento */
    const movimiento = evento.deltaY * 0.15;

    camara.position.z += movimiento;

    /* Limitamos la distancia */
    camara.position.z = THREE.MathUtils.clamp(
        camara.position.z,
        zoomMinimo,
        zoomMaximo
    );

}, { passive: false });

/* Creamos el renderizador */
const renderizador = new THREE.WebGLRenderer({
    canvas: lienzo,
    antialias: true,
    alpha: true
});

/* Ajustamos la calidad */
renderizador.setSize(
    window.innerWidth,
    window.innerHeight
);

renderizador.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
);


/* ==================================================
   9. ANIMACIÓN DEL UNIVERSO
================================================== */

function animar() {

    requestAnimationFrame(animar);

    /* La esfera solo gira cuando no hay una fotografía seleccionada */
    if (!recuerdoSeleccionado) {

        /* Rotación automática */
        if (!arrastrando) {
            grupoRecuerdos.rotation.y += 0.002;
            grupoRecuerdos.rotation.x += 0.0008;

            grupoConexiones.rotation.y += 0.002;
            grupoConexiones.rotation.x += 0.0008;
        }

        /* Movimiento por arrastre e inercia */
        grupoRecuerdos.rotation.y += velocidadY;
        grupoRecuerdos.rotation.x += velocidadX;

        grupoConexiones.rotation.y += velocidadY;
        grupoConexiones.rotation.x += velocidadX;

        velocidadX *= 0.95;
        velocidadY *= 0.95;

    } else {

        /* Evitamos que quede inercia pendiente */
        velocidadX = 0;
        velocidadY = 0;
    }

    /* Actualizamos el movimiento de las partículas */
    actualizarParticulas();

    /* Actualizamos los destellos */
    actualizarDestellos();

    actualizarNebulosas();
    /* Movimiento de profundidad de las nebulosas */
    grupoNebulosas.rotation.y += paralajeY * 0.12;
    grupoNebulosas.rotation.x += paralajeX * 0.12;

    actualizarEstrellasViajeras();

    actualizarElevacionRecuerdos();
    
    /* =========================================
    PULSACIÓN DEL RESPLANDOR CARMESÍ
    ========================================= */

    tiempoResplandor += 0.045;

    marcosRecuerdos.forEach((marco) => {

        if (!marco || !marco.userData.resplandorMarco) return;

        const resplandor = marco.userData.resplandorMarco;

        /* Calculamos el pulso */
        const pulso = (Math.sin(tiempoResplandor) + 1) / 2;

        /* Valores normales */
        let intensidad = 0.25 + pulso * 0.55;
        let crecimiento = 1 + pulso * 0.06;

        /* Efecto más intenso al pasar el cursor */
        if (
            recuerdoSeleccionado &&
            recuerdoSeleccionado.parent === marco
        ) {
            intensidad = 0.75 + pulso * 0.25;
            crecimiento = 1.06 + pulso * 0.10;
        }

        /* Aplicamos el brillo */
        resplandor.opacity = intensidad;

        /* Actualizamos directamente el resplandor */
        marco.userData.objetoResplandor.scale.set(
            crecimiento,
            crecimiento,
            1
        );

    });/*****/



    /* Movimiento suave según la profundidad */
    grupoEstrellas3D.children.forEach((capa) => {

        const velocidad =
            capa.userData.velocidadParalaje ?? 1;

        capa.rotation.y += paralajeY * velocidad * 0.35;
        capa.rotation.x += paralajeX * velocidad * 0.35;

    });



    /* Reducimos suavemente el movimiento */
    paralajeX *= 0.96;
    paralajeY *= 0.96;

    renderizador.render(escena, camara);
}

/* Creamos una textura irregular de nebulosa */
function crearTexturaNebulosa(color) {

    const lienzo = document.createElement("canvas");
    lienzo.width = 512;
    lienzo.height = 512;

    const contexto = lienzo.getContext("2d");

    /* Fondo transparente */
    contexto.clearRect(0, 0, 512, 512);

    /* Creamos varias nubes difuminadas */
    for (let i = 0; i < 45; i++) {

        const x = 256 + (Math.random() - 0.5) * 300;
        const y = 256 + (Math.random() - 0.5) * 250;

        const radio = 30 + Math.random() * 100;

        const degradado = contexto.createRadialGradient(
            x, y, 0,
            x, y, radio
        );

        degradado.addColorStop(0, color);
        degradado.addColorStop(0.3, color);
        degradado.addColorStop(1, "rgba(0, 0, 0, 0)");

        contexto.fillStyle = degradado;

        contexto.beginPath();
        contexto.arc(x, y, radio, 0, Math.PI * 2);
        contexto.fill();
    }

    return new THREE.CanvasTexture(lienzo);
}

/* Creamos una nube de nebulosa */
function crearNebulosa(color, cantidad, radioMinimo, radioMaximo) {

    const textura = crearTexturaNebulosa(color);

    const material = new THREE.SpriteMaterial({
        map: textura,
        transparent: true,
        opacity: 0.075,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });

    for (let i = 0; i < cantidad; i++) {

        const nebulosa = new THREE.Sprite(material.clone());

        /* Distribuimos la nebulosa en el espacio 3D */
        const angulo = Math.random() * Math.PI * 2;
        const inclinacion = Math.acos(2 * Math.random() - 1);

        const radio = radioMinimo +
            Math.random() * (radioMaximo - radioMinimo);

        const x = radio * Math.sin(inclinacion) * Math.cos(angulo);
        const y = radio * Math.sin(inclinacion) * Math.sin(angulo);
        const z = radio * Math.cos(inclinacion);

        nebulosa.position.set(x, y, z);

        /* Variamos su tamaño */
        const tamano = 140 + Math.random() * 120;

        nebulosa.scale.set(
            tamano * (1.2 + Math.random() * 0.8),
            tamano * (0.8 + Math.random() * 0.6),
            1
        );

        /* Guardamos su posición y tamaño inicial */
        nebulosa.userData.posicionBase = nebulosa.position.clone();
        nebulosa.userData.escalaBase = nebulosa.scale.clone();

        //* Guardamos información para animar la nebulosa */
        nebulosa.userData.fase = Math.random() * Math.PI * 2;

        nebulosa.userData.velocidad =
            0.0003 + Math.random() * 0.0004;

        nebulosa.userData.opacidadBase = 0.12;

        nebulosa.userData.tamanoBase = tamano;

        /* Guardamos su velocidad de paralaje */
        nebulosa.userData.velocidadParalaje =
            0.12 + Math.random() * 0.18;

        grupoNebulosas.add(nebulosa);

    }
}

/* Animamos suavemente las nebulosas */
function actualizarNebulosas() {

    grupoNebulosas.children.forEach((nebulosa) => {

        nebulosa.userData.fase +=
            nebulosa.userData.velocidad;

        const fase = nebulosa.userData.fase;

        /* Variamos suavemente el brillo */
        const brillo = (Math.sin(fase) + 1) / 2;

        nebulosa.material.opacity =
        0.045 + brillo * 0.035;

        /* Hacemos que respiren ligeramente */
        const escala = 1 + Math.sin(fase * 0.5) * 0.025;

        nebulosa.scale.set(
            nebulosa.userData.escalaBase.x * escala,
            nebulosa.userData.escalaBase.y * escala,
            1
        );

        /* Movimiento lento y orgánico */
        const movimientoX =
            Math.sin(fase * 0.4) * 1.2;

        const movimientoY =
            Math.cos(fase * 0.3) * 1.2;

        /* Movimiento orgánico y paralaje */
        nebulosa.position.x =
            nebulosa.userData.posicionBase.x +
            movimientoX;

        nebulosa.position.y =
            nebulosa.userData.posicionBase.y +
            movimientoY;
    });
}

/* Estrellas cercanas: más visibles */
crearNubeEstrellas(
    700,
    25,
    45,
    0.22,
    0.95
);

/* Estrellas de distancia media */
crearNubeEstrellas(
    1800,
    45,
    75,
    0.15,
    0.8
);

/* Estrellas lejanas */
crearNubeEstrellas(
    3000,
    75,
    120,
    0.11,
    0.65
);

/* Estrellas muy lejanas */
crearNubeEstrellas(
    4500,
    120,
    180,
    0.08,
    0.5
);

/* Nebulosas violetas */
crearNebulosa(
    "rgba(130, 55, 220, 0.45)",
    5,
    100,
    180
);

/* Nebulosas azules */
crearNebulosa(
    "rgba(35, 110, 230, 0.4)",
    4,
    110,
    190
);

/* Nebulosas rosadas */
crearNebulosa(
    "rgba(230, 65, 150, 0.35)",
    3,
    120,
    200
);

/* Creamos estrellas que se desplazan por el espacio */
const estrellasViajeras = crearEstrellasViajeras(120);

/* Iniciamos la animación */
animar();


/* ==================================================
   10. AJUSTE DEL TAMAÑO DE LA VENTANA
================================================== */

window.addEventListener("resize", () => {

    camara.aspect = window.innerWidth / window.innerHeight;

    camara.updateProjectionMatrix();

    renderizador.setSize(
        window.innerWidth,
        window.innerHeight
    );

    renderizador.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );
});


/* ==================================================
   11. ESTRELLAS Y TRANSICIÓN DE ENTRADA
================================================== */

window.addEventListener("load", () => {

    const transicion = document.getElementById("transicion");

    /* Dejamos que el navegador muestre primero el destello */
    requestAnimationFrame(() => {

        requestAnimationFrame(() => {

            transicion.classList.add("revelar");
            
        });
    });
});


/* ==================================================
   12. AÑADIR NUEVOS RECUERDOS
================================================== */

/* Buscamos los elementos HTML */
const botonAgregarFoto = document.getElementById("agregar-foto");
const selectorFotos = document.getElementById("selector-fotos");

/* Abrimos el selector al pulsar el botón */
botonAgregarFoto.addEventListener("click", () => {

    selectorFotos.click();

});

/* Procesamos las fotografías seleccionadas */
selectorFotos.addEventListener("change", (evento) => {

    const archivosSeleccionados = evento.target.files;

    /* Recorremos todas las imágenes elegidas */
    for (const archivo of archivosSeleccionados) {

        /* Comprobamos que sea una imagen */
        if (!archivo.type.startsWith("image/")) {
            continue;
        }

        /* Obtenemos el índice del nuevo recuerdo */
        const indice = archivosFotos.length;

        /* Creamos una dirección temporal para la imagen */
        const rutaFoto = URL.createObjectURL(archivo);

        /* Guardamos la información del recuerdo */
        archivosFotos.push(archivo.name);

        fuentesFotos[indice] = rutaFoto;

        fechasRecuerdos.push(
            new Date().toLocaleDateString("es-PE")
        );

        descripcionesRecuerdos.push(
            "Un nuevo recuerdo añadido a nuestro universo."
        );

        /* Calculamos la posición del nuevo recuerdo */
        const distribucion = calcularPosicionRecuerdo(indice);

        const { x, y, z, posicion } = distribucion;


        console.log("Nueva fotografía:", archivo.name);
        console.log("Posición:", posicion);
        console.log("Ruta:", rutaFoto);

        /* Incorporamos el nuevo recuerdo al universo */
        crearRecuerdo(
            archivo.name,
            indice,
            posicion,
            x,
            y,
            z,
            rutaFoto
        );
    }

    /* Permitimos volver a seleccionar la misma imagen */
    selectorFotos.value = "";

});
