// ─── Constants ──────────────────────────────────────────────
const NUM_FILES = 3
const NUM_COLUMNES = 3
const MIDA_CASELLA = 200

// ─── Estat del joc ──────────────────────────────────────────
// Matriu 2D: 0 = casella buida, 1..8 = peces
let tauler = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 0]
]

// Estat resolt (per comparar quan acaba el joc)
const resolt = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 0]
]

let moviments = 0

// Diccionari amb les referències al DOM de cada fitxa (clau = número)
let fitxes = {}


// ─── Inicialització ─────────────────────────────────────────
function init() {
    barrejar()         // Primer barreja la matriu
    crearCaselles()    // Crea les zones de clic
    crearFitxes()      // Crea les peces ja a la posició barrejada
    actualitzarComptador()

    const refReset = document.getElementById("reset")
    refReset.addEventListener("click", reset)
}


// ─── Crea les 9 caselles (zones de clic en posicions fixes) ─
function crearCaselles() {
    const taulerDiv = document.getElementById("tauler")
    for (let f = 0; f < NUM_FILES; f++) {
        for (let c = 0; c < NUM_COLUMNES; c++) {
            const casella = document.createElement("div")
            casella.classList.add("casella")
            casella.style.left = (c * MIDA_CASELLA) + "px"
            casella.style.top = (f * MIDA_CASELLA) + "px"
            casella.addEventListener("click", () => clicCasella(f, c))
            taulerDiv.appendChild(casella)
        }
    }
}


// ─── Crea les 8 fitxes amb les imatges i les col·loca ───────
function crearFitxes() {
    const taulerDiv = document.getElementById("tauler")
    for (let n = 1; n <= 8; n++) {
        const fitxa = document.createElement("div")
        fitxa.classList.add("fitxa")

        const img = document.createElement("img")
        img.setAttribute("src", "imatges/" + n + ".png")
        fitxa.appendChild(img)

        taulerDiv.appendChild(fitxa)
        fitxes[n] = fitxa
    }
    actualitzarFitxes()
}


// ─── Mou cada fitxa a la seva posició actual al tauler ──────
function actualitzarFitxes() {
    for (let f = 0; f < NUM_FILES; f++) {
        for (let c = 0; c < NUM_COLUMNES; c++) {
            const valor = tauler[f][c]
            if (valor !== 0) {
                const x = c * MIDA_CASELLA
                const y = f * MIDA_CASELLA
                fitxes[valor].style.transform = "translate(" + x + "px, " + y + "px)"
            }
        }
    }
}


// ─── Busca on és la casella buida ───────────────────────────
function trobarBuit() {
    for (let f = 0; f < NUM_FILES; f++) {
        for (let c = 0; c < NUM_COLUMNES; c++) {
            if (tauler[f][c] === 0) {
                return { fila: f, columna: c }
            }
        }
    }
}


// ─── Comprova si dues caselles són adjacents ────────────────
// Distància Manhattan: |df| + |dc| === 1
function esAdjacent(fila1, columna1, fila2, columna2) {
    const df = fila1 - fila2
    const dc = columna1 - columna2
    return Math.abs(df) + Math.abs(dc) === 1
}


// ─── Gestiona el clic a una casella ─────────────────────────
function clicCasella(fila, columna) {
    const buit = trobarBuit()

    if (esAdjacent(fila, columna, buit.fila, buit.columna)) {
        // Intercanvia el valor de la casella clicada amb el buit
        tauler[buit.fila][buit.columna] = tauler[fila][columna]
        tauler[fila][columna] = 0

        moviments++
        actualitzarFitxes()
        actualitzarComptador()

        if (estaResolt()) {
            mostrarMissatge()
        }
    }
}


function actualitzarComptador() {
    document.getElementById("comptador").textContent = moviments
}


// ─── Comprova si el tauler està resolt ──────────────────────
function estaResolt() {
    for (let f = 0; f < NUM_FILES; f++) {
        for (let c = 0; c < NUM_COLUMNES; c++) {
            if (tauler[f][c] !== resolt[f][c]) {
                return false
            }
        }
    }
    return true
}


function mostrarMissatge() {
    const refMissatge = document.getElementById("missatge")
    refMissatge.textContent = "Resolt en " + moviments + " moviments!"
    refMissatge.classList.add("resolt")
}


// ─── Barreja el tauler ──────────────────────────────────────
// Fa N moviments legals aleatoris des de l'estat actual.
// Així s'asegura que el puzle sempre té solució.
function barrejar() {
    let buit = trobarBuit()
    const numBarrejes = 100

    for (let i = 0; i < numBarrejes; i++) {
        // Veïns possibles del buit
        const veins = []
        if (buit.fila > 0) {
            veins.push({ fila: buit.fila - 1, columna: buit.columna })
        }
        if (buit.fila < NUM_FILES - 1) {
            veins.push({ fila: buit.fila + 1, columna: buit.columna })
        }
        if (buit.columna > 0) {
            veins.push({ fila: buit.fila, columna: buit.columna - 1 })
        }
        if (buit.columna < NUM_COLUMNES - 1) {
            veins.push({ fila: buit.fila, columna: buit.columna + 1 })
        }

        // Tria un veí a l'atzar
        const indexAleatori = Math.floor(Math.random() * veins.length)
        const vei = veins[indexAleatori]

        // Intercanvia el buit amb el veí escollit
        tauler[buit.fila][buit.columna] = tauler[vei.fila][vei.columna]
        tauler[vei.fila][vei.columna] = 0
        buit = vei
    }
}


// ─── Botó Reset ─────────────────────────────────────────────
function reset() {
    moviments = 0

    const refMissatge = document.getElementById("missatge")
    refMissatge.textContent = ""
    refMissatge.classList.remove("resolt")

    barrejar()
    actualitzarFitxes()
    actualitzarComptador()
}
