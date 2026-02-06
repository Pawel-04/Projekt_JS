/**
 * Główna tablica przechowująca historię wszystkich kroków algorytmu.
 * Każdy element to obiekt zawierający migawkę drzewa i wiadomość.
 * @type {Array<Object>}
 */
let stepsHistory = []; 

let currentStepIndex = -1;

let rootNode = null;

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('runMergeBtn').addEventListener('click', runAlgorithm);
    document.getElementById('resetMergeBtn').addEventListener('click', resetApp);
    document.getElementById('prevStep').addEventListener('click', () => showStep(currentStepIndex - 1));
    document.getElementById('nextStep').addEventListener('click', () => showStep(currentStepIndex + 1));
});

/**
 * Uruchamia proces wizualizacji sortowania.
 * Pobiera dane z inputu, waliduje je, tworzy strukturę początkową
 * i uruchamia rekurencyjne sortowanie w pamięci.
 */
function runAlgorithm() {
    const input = document.getElementById('mergeInput').value;
    
    //zamieniamy tekst "5, 2, 3" na tablicę liczb [5, 2, 3]
    const numbers = input.split(',').map(n => parseInt(n.trim())).filter(n => !isNaN(n));

    if (numbers.length === 0) {
        alert("Wpisz jakieś liczby!");
        return;
    }

    //resetujemy stan przed nowym uruchomieniem
    stepsHistory = [];
    currentStepIndex = -1;
    document.getElementById('animControls').classList.remove('hidden');

    //tworzymy pierwszy węzeł
    rootNode = {arr: numbers, left: null, right: null, status: 'normal' //możliwe: 'normal', 'active' (pomarańczowy), 'sorted' (zielony)
    };

    //Zapisujemy pierwszy krok
    saveStep("Start algorytmu");

    // Uruchamiamy rekurencję
    mergeSortRecursive(rootNode);

    // Po zakończeniu obliczeń, pokazujemy pierwszy krok
    showStep(0);
}

/**
 * Rekurencyjna funkcja realizująca algorytm Merge Sort.
 * Dzieli tablicę na połowy i scala je, zapisując stan drzewa w każdym kroku.
 * * @param {Object} node - Aktualny węzeł drzewa zawierający tablicę do posortowania.
 * @returns {Array<number>} - Posortowana tablica dla danego poziomu rekurencji.
 */
function mergeSortRecursive(node) {
    node.status = 'active';
    saveStep(`Analizuję zbiór: [${node.arr.join(', ')}]`);

    //jeśli mamy 1 element, to jest on już posortowany
    if (node.arr.length <= 1) {
        node.status = 'sorted'; //Zmieniamy na zielony
        saveStep(`Element [${node.arr[0]}] jest gotowy.`);
        return node.arr;
    }

    //podział na podzbiory
    const mid = Math.floor(node.arr.length / 2);
    const leftPart = node.arr.slice(0, mid);
    const rightPart = node.arr.slice(mid);

    //tworzymy dzieci w strukturze drzewa
    node.left = { arr: leftPart, left: null, right: null, status: 'normal' };
    node.right = { arr: rightPart, left: null, right: null, status: 'normal' };

    saveStep(`Dzielę na: [${leftPart}] i [${rightPart}]`);

    //rodzic przestaje być aktywny, schodzimy niżej
    node.status = 'normal'; 
    
    //wywołujemy siebie samych dla lewej i prawej strony
    const sortedLeft = mergeSortRecursive(node.left);
    const sortedRight = mergeSortRecursive(node.right);

    //scalanie
    node.status = 'active';
    saveStep(`Scalam: [${sortedLeft}] z [${sortedRight}]`);

    //algorytm scalania dwóch posortowanych tablic
    const merged = [];
    let i = 0, j = 0;
    while (i < sortedLeft.length && j < sortedRight.length) {
        if (sortedLeft[i] < sortedRight[j]) {
            merged.push(sortedLeft[i]);
            i++;
        } else {
            merged.push(sortedRight[j]);
            j++;
        }
    }
    //doklejamy resztę, jeśli coś zostało
    while (i < sortedLeft.length) merged.push(sortedLeft[i++]);
    while (j < sortedRight.length) merged.push(sortedRight[j++]);

    node.arr = merged;
    node.status = 'sorted';

    if(node.left) node.left.status = 'normal';
    if(node.right) node.right.status = 'normal';

    saveStep(`Wynik scalania: [${merged.join(', ')}]`);
    
    return merged;
}

/**
 * Tworzy "migawkę" (snapshot) aktualnego stanu drzewa i zapisuje ją w historii.
 * Używa JSON.parse(JSON.stringify(...)) do stworzenia głębokiej kopii obiektu.
 * * @param {string} message - Wiadomość opisująca aktualny krok algorytmu.
 */
function saveStep(message) {
//Żeby zapisać aktualny wygląd drzewa, zamieniamy obiekt na tekst (JSON),ma potem z powrotem na obiekt.
    const treeCopy = JSON.parse(JSON.stringify(rootNode));
    
    stepsHistory.push({
        treeSnapshot: treeCopy,
        msg: message
    });
}

/**
 * Wyświetla konkretny krok wizualizacji na podstawie indeksu w historii.
 * Czyści kontener i rysuje drzewo od nowa.
 * * @param {number} index - Indeks kroku do wyświetlenia (od 0 do stepsHistory.length - 1).
 */
function showStep(index) {
    //sprawdzamy, czy nie wychodzimy poza zakres
    if (index < 0 || index >= stepsHistory.length) return;

    currentStepIndex = index;
    const step = stepsHistory[index];

    //aktualizacja tekstów i przycisków
    document.getElementById('stepInfo').innerText = step.msg;
    document.getElementById('prevStep').disabled = (index === 0);
    document.getElementById('nextStep').disabled = (index === stepsHistory.length - 1);

    //czyścimy kontener
    const container = document.getElementById('merge-container');
    container.innerHTML = '';

    //rysujemy drzewo poziom po poziomie
    //tworzymy kolejkę do rysowania poziomów
    let levels = [];
    collectLevels(step.treeSnapshot, 0, levels);

    levels.forEach(levelNodes => {
        const rowDiv = document.createElement('div');
        rowDiv.className = 'level';
        rowDiv.style.display = 'flex';
        rowDiv.style.justifyContent = 'center';
        rowDiv.style.gap = '20px';

        levelNodes.forEach(node => {
            const box = document.createElement('div');
            box.className = 'group';
            
            if (node.status === 'active') box.classList.add('active');
            if (node.status === 'sorted') box.classList.add('sorted');
            
            box.innerText = `[ ${node.arr.join(', ')} ]`;
            rowDiv.appendChild(box);
        });

        container.appendChild(rowDiv);
    });
}

/**
 * Funkcja pomocnicza zbierająca węzły drzewa w poziomy (levels),
 * aby łatwiej było je wyrenderować w HTML wierszami.
 * * @param {Object} node - Aktualnie przetwarzany węzeł.
 * @param {number} depth - Aktualna głębokość (poziom) w drzewie.
 * @param {Array<Array<Object>>} levelsArr - Tablica tablic zbierająca węzły.
 */
function collectLevels(node, depth, levelsArr) {
    if (!node) return;
    
    if (!levelsArr[depth]) levelsArr[depth] = [];
    levelsArr[depth].push(node);

    //jeśli węzeł ma dzieci, idziemy głębiej
    if (node.left || node.right) {
        collectLevels(node.left, depth + 1, levelsArr);
        collectLevels(node.right, depth + 1, levelsArr);
    }
}

function resetApp() {
    document.getElementById('merge-container').innerHTML = '<div class="message">Gotowy do pracy.</div>';
    document.getElementById('animControls').classList.add('hidden');
    document.getElementById('mergeInput').value = '';
    stepsHistory = [];
}