/**
 * Wskaźnik na pierwszy element listy (Głowę).
 * Początkowo null, co oznacza pustą listę.
 * @type {Object|null}
 */
let head = null; 

document.addEventListener('DOMContentLoaded', () => {
    const btnHead = document.getElementById('addHeadBtn').addEventListener('click', addHead);
    const btnTail = document.getElementById('addTailBtn').addEventListener('click', addTail);
    const btnRemove = document.getElementById('removeHeadBtn').addEventListener('click', removeHead);
});

/**
 * Dodaje nowy węzeł na początek listy (jako nową Głowę).
 * Aktualizuje wskaźnik head na nowy element.
 */
function addHead() {
    const val = getValueFromInput();
    if (val === null) return;

    //nowy węzeł
    const newNode = {
        value: val,
        next: head //Nowy wskazuje na starą głowę
    };
    
    //nowy węzeł staje się głową
    head = newNode;

    //odświeżamy widok
    renderList();
}

/**
 * Dodaje nowy węzeł na koniec listy (Ogon).
 * Przechodzi przez całą listę, aby znaleźć ostatni element i podpiąć nowy.
 */
function addTail() {
    const val = getValueFromInput();
    if (val === null) return;

    const newNode = {value: val, next: null};

    if (head === null) {
        head = newNode;
    } else {
        //szukamy końca listy
        let current = head;
        while (current.next !== null) {
            current = current.next;
        }
        current.next = newNode;
    }

    renderList();
}

/**
 * Usuwa pierwszy element listy (Głowę).
 * Przepina wskaźnik head na drugi element (head.next).
 */
function removeHead() {
    if (head === null) {
        alert("Lista jest już pusta!");
        return;
    }
    head = head.next;

    renderList();
}


/**
 * Pobiera wartość wpisaną przez użytkownika w polu input.
 * Waliduje, czy pole nie jest puste.
 * * @returns {string|null} - Wpisana wartość lub null w przypadku błędu.
 */
function getValueFromInput() {
    const input = document.getElementById('listValue');
    const text = input.value.trim();
    
    if (text === '') {
        alert("Wpisz jakąś wartość!");
        return null;
    }
    
    input.value = '';
    input.focus();
    return text;
}

/**
 * Renderuje wizualizację listy wiązanej w kontenerze HTML.
 * Czyści widok i rysuje pudełka (węzły) oraz strzałki na podstawie łańcucha referencji.
 */
function renderList() {
    const container = document.getElementById('list-container');
    container.innerHTML = ''; //czyścimy stary widok

    if (head === null) {
        container.innerHTML = '<div class="message">Lista jest pusta. Dodaj element!</div>';
        return;
    }

    let current = head;
    while (current !== null) {
        
        const wrapper = document.createElement('div');
        wrapper.className = 'node-wrapper';

        wrapper.innerHTML = `
            <div class="node-box">
                <div class="node-val">${current.value}</div>
                <div class="node-ptr">next</div>
            </div>
        `;
        
        container.appendChild(wrapper);

        const arrow = document.createElement('div');
        arrow.className = 'node-arrow';
        arrow.innerText = '→';
        container.appendChild(arrow);
        current = current.next;
    }

    //na końcu zawsze rysujemy NULL
    const nullBox = document.createElement('div');
    nullBox.className = 'node-null';
    nullBox.innerText = 'NULL';
    container.appendChild(nullBox);
}