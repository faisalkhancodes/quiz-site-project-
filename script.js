// DOM Elements
const cardContainer = document.getElementById('card-container');
const flashcard = document.getElementById('flashcard');
const questionEl = document.getElementById('card-question');
const answerEl = document.getElementById('card-answer');
const currentCardNumEl = document.getElementById('current-card-num');
const totalCardsNumEl = document.getElementById('total-cards-num');
const emptyState = document.getElementById('empty-state');
const navigationControls = document.getElementById('navigation-controls');

// Buttons
const addCardBtn = document.getElementById('add-card-btn');
const clearAllBtn = document.getElementById('clear-all-btn');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const flipBtn = document.getElementById('flip-btn');

// Modal Elements
const modal = document.getElementById('modal');
const closeModal = document.getElementById('close-modal');
const cancelBtn = document.getElementById('cancel-btn');
const cardForm = document.getElementById('card-form');
const questionInput = document.getElementById('question-input');
const answerInput = document.getElementById('answer-input');
const editModeInput = document.getElementById('edit-mode');
const editIdInput = document.getElementById('edit-id');
const modalTitle = document.getElementById('modal-title');

// Initialize State
let cardsData = [];
let currentCardIndex = 0;

// Default starter cards if none exist
const defaultCards = [
    { id: generateID(), question: "What does HTML stand for?", answer: "Hyper Text Markup Language" },
    { id: generateID(), question: "What does CSS stand for?", answer: "Cascading Style Sheets" },
    { id: generateID(), question: "What is JavaScript primarily used for?", answer: "Adding interactivity and logic to web pages" }
];

// Helper: Generate random ID
function generateID() {
    return Math.random().toString(36).substring(2, 9);
}

// Load Cards from LocalStorage
function loadCards() {
    const savedCards = JSON.parse(localStorage.getItem('flashcards'));
    if (savedCards && savedCards.length > 0) {
        cardsData = savedCards;
    } else if (savedCards === null) {
        // Only load defaults if array is explicitly null (first visit)
        cardsData = [...defaultCards];
        saveCards();
    } else {
        cardsData = []; // User explicitly cleared all cards
    }

    currentCardIndex = 0;
    updateUI();
}

// Save Cards to LocalStorage
function saveCards() {
    localStorage.setItem('flashcards', JSON.stringify(cardsData));
}

// Update UI based on state
function updateUI() {
    totalCardsNumEl.textContent = cardsData.length;

    if (cardsData.length === 0) {
        // Show empty state
        cardContainer.style.display = 'none';
        navigationControls.style.display = 'none';
        emptyState.style.display = 'flex';
        currentCardNumEl.textContent = `Card 0`;
        clearAllBtn.style.display = 'none';
    } else {
        // Show cards
        cardContainer.style.display = 'block';
        navigationControls.style.display = 'flex';
        emptyState.style.display = 'none';
        clearAllBtn.style.display = 'inline-block';

        // Ensure index is within bounds
        if (currentCardIndex >= cardsData.length) {
            currentCardIndex = cardsData.length - 1;
        }

        displayCard();
        updateNavigationButtons();
    }
}

// Display specific card
function displayCard() {
    flashcard.classList.remove('flipped'); // Reset flip state
    flipBtn.innerHTML = '<i class="fa-solid fa-rotate"></i> Show Answer';

    const currentCard = cardsData[currentCardIndex];
    questionEl.textContent = currentCard.question;
    answerEl.textContent = currentCard.answer;
    currentCardNumEl.textContent = `Card ${currentCardIndex + 1}`;

    // Update listeners for edit/delete buttons inside the current card
    setupCardActions(currentCard.id);
}

// Setup Edit/Delete Handlers for the currently visibly card
function setupCardActions(id) {
    const editBtn = document.querySelector('.edit-btn');
    const deleteBtn = document.querySelector('.delete-btn');

    // Clone and replace to remove old event listeners
    const newEditBtn = editBtn.cloneNode(true);
    const newDeleteBtn = deleteBtn.cloneNode(true);

    editBtn.parentNode.replaceChild(newEditBtn, editBtn);
    deleteBtn.parentNode.replaceChild(newDeleteBtn, deleteBtn);

    newEditBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevents flipping the card
        openEditModal(id);
    });

    newDeleteBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevents flipping the card
        deleteCard(id);
    });
}

// Update Next/Prev Button states
function updateNavigationButtons() {
    prevBtn.disabled = currentCardIndex === 0;
    nextBtn.disabled = currentCardIndex === cardsData.length - 1;
}

// Flip Card
function toggleFlip() {
    if (cardsData.length === 0) return;

    flashcard.classList.toggle('flipped');
    if (flashcard.classList.contains('flipped')) {
        flipBtn.innerHTML = '<i class="fa-solid fa-rotate-left"></i> Show Question';
    } else {
        flipBtn.innerHTML = '<i class="fa-solid fa-rotate"></i> Show Answer';
    }
}

// Navigation Logic
function nextCard() {
    if (currentCardIndex < cardsData.length - 1) {
        currentCardIndex++;
        displayCard();
        updateNavigationButtons();
    }
}

function prevCard() {
    if (currentCardIndex > 0) {
        currentCardIndex--;
        displayCard();
        updateNavigationButtons();
    }
}

// Clear All Logic
function clearAllCards() {
    if (confirm("Are you sure you want to delete ALL flashcards? This cannot be undone.")) {
        cardsData = [];
        saveCards();
        updateUI();
    }
}

// Modal Logic
function openAddModal() {
    modalTitle.textContent = "Add New Flashcard";
    cardForm.reset();
    editModeInput.value = "false";
    editIdInput.value = "";
    modal.classList.add('active');
    questionInput.focus();
}

function openEditModal(id) {
    const cardToEdit = cardsData.find(c => c.id === id);
    if (cardToEdit) {
        modalTitle.textContent = "Edit Flashcard";
        questionInput.value = cardToEdit.question;
        answerInput.value = cardToEdit.answer;
        editModeInput.value = "true";
        editIdInput.value = id;
        modal.classList.add('active');
    }
}

function closeCardModal() {
    modal.classList.remove('active');
    cardForm.reset();
}

// Add or Edit Card Submit
cardForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const q = questionInput.value.trim();
    const a = answerInput.value.trim();
    const isEdit = editModeInput.value === "true";
    const editId = editIdInput.value;

    if (q && a) {
        if (isEdit) {
            // Update existing
            const index = cardsData.findIndex(c => c.id === editId);
            if (index !== -1) {
                cardsData[index].question = q;
                cardsData[index].answer = a;
            }
        } else {
            // Add new
            const newCard = { id: generateID(), question: q, answer: a };
            cardsData.push(newCard);
            // Navigate to the newly created card
            currentCardIndex = cardsData.length - 1;
        }

        saveCards();
        updateUI();
        closeCardModal();
    }
});

// Delete specific card
function deleteCard(id) {
    if (confirm("Delete this flashcard?")) {
        cardsData = cardsData.filter(c => c.id !== id);

        // Adjust index if we deleted the last card or the current one
        if (currentCardIndex >= cardsData.length) {
            currentCardIndex = Math.max(0, cardsData.length - 1);
        }

        saveCards();
        updateUI();
    }
}

// Event Listeners
flipBtn.addEventListener('click', toggleFlip);
flashcard.addEventListener('click', toggleFlip);
nextBtn.addEventListener('click', nextCard);
prevBtn.addEventListener('click', prevCard);

addCardBtn.addEventListener('click', openAddModal);
clearAllBtn.addEventListener('click', clearAllCards);
closeModal.addEventListener('click', closeCardModal);
cancelBtn.addEventListener('click', closeCardModal);

// Close modal when clicking outside
modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        closeCardModal();
    }
});

// Initial Load
loadCards();
