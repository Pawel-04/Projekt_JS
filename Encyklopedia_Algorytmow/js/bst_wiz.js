let historySteps = [];
let currentStep = -1;
const MAX_DEPTH = 4;

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('addBtn').addEventListener('click', startAddingNumber);
    document.getElementById('resetBtn').addEventListener('click', resetTree);
    document.getElementById('prevStep').addEventListener('click', () => showStep(currentStep - 1));
    document.getElementById('nextStep').addEventListener('click', () => showStep(currentStep + 1));
});

/**
 * Inicjuje proces dodawania nowej liczby do drzewa BST.
 * Pobiera ostatni stan drzewa z historii i uruchamia symulację wstawiania.
 */
function startAddingNumber() {
    const input = document.getElementById('bstInput');
    const val = parseInt(input.value);

    if (isNaN(val)) {
        alert("Podaj liczbę!");
        return;
    }
    input.value = ''; // Czyścimy pole

    // ZAWSZE pobieramy stan z SAMEGO KOŃCA historii.
    let lastTreeState = null;
    if (historySteps.length > 0) {
        lastTreeState = JSON.parse(JSON.stringify(historySteps[historySteps.length - 1].tree));
        cleanHighlights(lastTreeState);
    }

    // Zapamiętujemy moment, w którym zaczyna się nowa akcja
    const firstStepOfAction = historySteps.length; 

    // Pokazujemy panel sterowania
    document.getElementById('animControls').classList.remove('hidden');

    //Uruchamiamy symulację (dopisuje nowe kroki do historySteps)
    if (lastTreeState === null) {
        const newRoot = { value: val, left: null, right: null, status: 'new' };
        recordStep(newRoot, `Drzewo puste. Wstawiam korzeń: ${val}`);
        newRoot.status = '';
        recordStep(newRoot, `Gotowe. Korzeń ${val} wstawiony.`);
    } else {
        simulateInsertion(lastTreeState, val, 1);
    }

    // Ustawiamy widok na początek NOWEJ akcji
    showStep(firstStepOfAction);
}

/**
 * Symuluje proces wstawiania wartości do drzewa BST (bez rekurencji lub z kontrolowanym zejściem).
 * Zapisuje kroki "myślenia" algorytmu (porównania, decyzje lewo/prawo).
 * * @param {Object} rootNode - Korzeń drzewa (lub poddrzewa).
 * @param {number} val - Wartość do wstawienia.
 * @param {number} depth - Aktualna głębokość (używana do limitu MAX_DEPTH).
 */
function simulateInsertion(rootNode, val, depth) {
    let current = rootNode;
    let currentDepth = depth;

    // Pętla "wędrująca" w dół drzewa
    while (true) {
        //Podświetlamy, że tu jesteśmy
        current.status = 'active';
        recordStep(rootNode, `Jestem w ${current.value}. Porównuję: ${val} vs ${current.value}`);

        // Zaraz zdejmiemy podświetlenie, żeby przejść dalej
        current.status = '';

        if (val === current.value) {
            recordStep(rootNode, `Liczba ${val} już istnieje! Duplikatów nie dodajemy.`);
            return;
        }

        if (val < current.value) {
            // IDZIEMY W LEWO
            recordStep(rootNode, `${val} < ${current.value}, więc idę w LEWO.`);

            if (current.left === null) {
                // Sprawdzamy limit głębokości przed wstawieniem
                if (currentDepth >= MAX_DEPTH) {
                    alert(`Osiągnięto limit głębokości (${MAX_DEPTH})!`);
                    recordStep(rootNode, `Brak miejsca (limit głębokości).`);
                    return;
                }

                // Mamy miejsce
                current.left = { value: val, left: null, right: null, status: 'new' };
                recordStep(rootNode, `Znalazłem wolne miejsce. Wstawiam ${val}.`);
                current.left.status = ''; // Czyścimy status na przyszłość
                return;
            }

            // Schodzimy niżej
            current = current.left;
            currentDepth++;
        }
        else {
            // IDZIEMY W PRAWO
            recordStep(rootNode, `${val} > ${current.value}, więc idę w PRAWO.`);

            if (current.right === null) {
                // Sprawdzamy limit
                if (currentDepth >= MAX_DEPTH) {
                    alert(`Osiągnięto limit głębokości (${MAX_DEPTH})!`);
                    recordStep(rootNode, `Brak miejsca (limit głębokości).`);
                    return;
                }

                // Mamy miejsce
                current.right = { value: val, left: null, right: null, status: 'new' };
                recordStep(rootNode, `Znalazłem wolne miejsce. Wstawiam ${val}.`);
                current.right.status = '';
                return;
            }

            // Schodzimy niżej
            current = current.right;
            currentDepth++;
        }
    }
}


/**
 * Zapisuje stan drzewa do historii kroków.
 * * @param {Object} treeState - Obiekt reprezentujący strukturę drzewa.
 * @param {string} message - Komentarz do danego kroku.
 */
function recordStep(treeState, message) {
    // Robimy głęboką kopię drzewa (snapshot)
    const snapshot = JSON.parse(JSON.stringify(treeState));
    historySteps.push({
        tree: snapshot,
        msg: message
    });
}

function cleanHighlights(node) {
    if (!node) return;
    node.status = ''; // Usuwamy kolory (active/new)
    cleanHighlights(node.left);
    cleanHighlights(node.right);
}

// --- RYSOWANIE HTML (Wyświetlanie klatki) ---

function showStep(index) {
    if (index < 0 || index >= historySteps.length) return;

    currentStep = index;
    const step = historySteps[index];

    // Aktualizacja UI
    document.getElementById('stepInfo').innerText = step.msg;
    document.getElementById('prevStep').disabled = (index === 0);
    document.getElementById('nextStep').disabled = (index === historySteps.length - 1);

    renderTreeHTML(step.tree);
}

/**
 * Generuje kod HTML dla drzewa binarnego (zagnieżdżone listy UL/LI)
 * na podstawie przekazanego obiektu korzenia.
 * * @param {Object} treeRoot - Korzeń drzewa do wyrenderowania.
 */
function renderTreeHTML(treeRoot) {
    const container = document.getElementById('tree-container');
    container.innerHTML = '';

    if (!treeRoot) {
        container.innerHTML = '<div class="message">Drzewo puste.</div>';
        return;
    }

    const treeDiv = document.createElement('div');
    treeDiv.className = 'tree';
    const ul = document.createElement('ul');

    ul.appendChild(buildLiRecursive(treeRoot));
    treeDiv.appendChild(ul);
    container.appendChild(treeDiv);
}

/**
 * Rekurencyjna funkcja budująca strukturę DOM dla pojedynczego węzła i jego dzieci.
 * * @param {Object} node - Węzeł drzewa.
 * @returns {HTMLElement} - Element LI reprezentujący węzeł.
 */
function buildLiRecursive(node) {
    const li = document.createElement('li');

    const span = document.createElement('span');
    span.className = 'node-circle';

    // Dodajemy klasy kolorów jeśli są w danych
    if (node.status === 'active') span.classList.add('active'); // Pomarańczowy
    if (node.status === 'new') span.classList.add('new-node'); // Zielony

    span.innerText = node.value;
    li.appendChild(span);

    if (node.left || node.right) {
        const ul = document.createElement('ul');

        if (node.left) {
            ul.appendChild(buildLiRecursive(node.left));
        } else {
            if (node.right) { // Placeholder
                const emptyLi = document.createElement('li');
                emptyLi.innerHTML = '&nbsp;';
                emptyLi.style.visibility = 'hidden';
                ul.appendChild(emptyLi);
            }
        }

        if (node.right) {
            ul.appendChild(buildLiRecursive(node.right));
        } else {
            if (node.left) { // Placeholder
                const emptyLi = document.createElement('li');
                emptyLi.innerHTML = '&nbsp;';
                emptyLi.style.visibility = 'hidden';
                ul.appendChild(emptyLi);
            }
        }
        li.appendChild(ul);
    }
    return li;
}

function resetTree() {
    historySteps = [];
    currentStep = -1;
    document.getElementById('tree-container').innerHTML = '<div class="message">Drzewo puste.</div>';
    document.getElementById('animControls').classList.add('hidden');
    document.getElementById('bstInput').value = '';
}