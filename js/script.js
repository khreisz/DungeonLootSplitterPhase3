const STORAGE_KEY = "lootSplitterState";

let loot = [];
let partySize = 1;

const partySizeInput = document.getElementById("partySize");
const lootNameInput = document.getElementById("lootName");
const lootValueInput = document.getElementById("lootValue");
const lootQuantityInput = document.getElementById("lootQuantity");
const addLootBtn = document.getElementById("addLootBtn");
const splitLootBtn = document.getElementById("splitLootBtn");
const resetBtn = document.getElementById("resetBtn");
const errorMessage = document.getElementById("errorMessage");

const noLootMessage = document.getElementById("noLootMessage");
const lootTable = document.getElementById("lootTable");
const lootRows = document.getElementById("lootRows");
const runningTotalRow = document.getElementById("runningTotalRow");
const totalLootDisplay = document.getElementById("totalLoot");

const splitResults = document.getElementById("splitResults");
const splitTotalDisplay = document.getElementById("splitTotal");
const lootPerMemberDisplay = document.getElementById("lootPerMember");

// --- LIFECYCLE FUNCTIONS ---

function saveState() {
    const state = {
        loot: loot,
        partySize: partySize
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function restoreState() {
    const savedData = localStorage.getItem(STORAGE_KEY);
    
    if (!savedData) return;

    try {
        const parsed = JSON.parse(savedData);
        
        // Validate party size
        if (parsed.partySize && Number.isInteger(parsed.partySize) && parsed.partySize >= 1) {
            partySize = parsed.partySize;
        }

        // Validate loot array
        if (Array.isArray(parsed.loot)) {
            for (let i = 0; i < parsed.loot.length; i++) {
                const item = parsed.loot[i];
                if (item.name && 
                    !isNaN(item.value) && item.value >= 0 && 
                    Number.isInteger(item.quantity) && item.quantity >= 1) {
                    loot.push(item);
                }
            }
        }
        
        // Sync the input field to the valid restored party size
        partySizeInput.value = partySize;

    } catch (e) {
        // If JSON is malformed, fall back to defaults (already set at top)
        loot = [];
        partySize = 1;
        partySizeInput.value = 1;
    }
}

function resetAll() {
    loot = [];
    partySize = 1;
    partySizeInput.value = 1;
    localStorage.removeItem(STORAGE_KEY);
    updateUI();
}

// MUTATION & RENDERING FUNCTIONS 

function addLoot() {
    const name = lootNameInput.value.trim();
    const value = Number(lootValueInput.value);
    const quantity = Number(lootQuantityInput.value);

    errorMessage.textContent = "";

    if (name === "") {
        errorMessage.textContent = "Please enter a loot name.";
        return;
    }
    if (isNaN(value) || value < 0) {
        errorMessage.textContent = "Value must be a valid nonnegative number.";
        return;
    }
    if (isNaN(quantity) || quantity < 1 || !Number.isInteger(quantity)) {
        errorMessage.textContent = "Quantity must be a whole number of at least 1.";
        return;
    }

    loot.push({ name: name, value: value, quantity: quantity });
    
    lootNameInput.value = "";
    lootValueInput.value = "";
    lootQuantityInput.value = "";
    lootNameInput.focus();

    saveState(); // Save before rendering
    updateUI();
}

function removeLoot(index) {
    loot.splice(index, 1);
    saveState(); 
    updateUI();
}

function updateUI() {
    // Calculate totals
    let total = 0;
    for (let i = 0; i < loot.length; i++) {
        total += loot[i].value * loot[i].quantity;
    }

    // Render loot list
    lootRows.innerHTML = "";
    if (loot.length === 0) {
        noLootMessage.classList.remove("hidden");
        lootTable.classList.add("hidden");
        runningTotalRow.classList.add("hidden");
    } else {
        noLootMessage.classList.add("hidden");
        lootTable.classList.remove("hidden");
        runningTotalRow.classList.remove("hidden");
        totalLootDisplay.textContent = total.toFixed(2);

        for (let i = 0; i < loot.length; i++) {
            let row = document.createElement("div");
            row.className = "loot-row";

            let nameCell = document.createElement("div");
            nameCell.className = "loot-cell";
            nameCell.innerText = loot[i].name;

            let valueCell = document.createElement("div");
            valueCell.className = "loot-cell";
            valueCell.innerText = loot[i].value.toFixed(2);

            let quantityCell = document.createElement("div");
            quantityCell.className = "loot-cell";
            quantityCell.innerText = loot[i].quantity;

            let actionCell = document.createElement("div");
            actionCell.className = "loot-cell loot-actions";

            let removeBtn = document.createElement("button");
            removeBtn.innerText = "Remove";
            removeBtn.addEventListener("click", function () {
                removeLoot(i);
            });

            actionCell.appendChild(removeBtn);
            row.appendChild(nameCell);
            row.appendChild(valueCell);
            row.appendChild(quantityCell);
            row.appendChild(actionCell);
            lootRows.appendChild(row);
        }
    }

    // Calculate split
    let validPartySize = false;
    if (!isNaN(partySize) && partySize >= 1 && Number.isInteger(partySize)) {
        validPartySize = true;
    }

    // Enable/disable Split button
    if (loot.length > 0 && validPartySize) {
        splitLootBtn.disabled = false;
    } else {
        splitLootBtn.disabled = true;
    }

    // Show/hide results
    if (validPartySize && loot.length > 0) {
        splitResults.classList.remove("hidden");
        splitTotalDisplay.textContent = total.toFixed(2);
        lootPerMemberDisplay.textContent = (total / partySize).toFixed(2);
    } else {
        splitResults.classList.add("hidden");
    }
}

// EVENT LISTENERS 

addLootBtn.addEventListener("click", addLoot);
splitLootBtn.addEventListener("click", updateUI);
resetBtn.addEventListener("click", resetAll);

// Handle party size changes (Only save if valid)
partySizeInput.addEventListener("input", function() {
    const val = Number(partySizeInput.value);
    if (!isNaN(val) && val >= 1 && Number.isInteger(val)) {
        partySize = val;
        saveState();
    }
    updateUI();
});

// // Run restoration before the first UI render so saved data appears automatically
restoreState();
updateUI();