let storeData = [];
let locationData = [];
let isStoreDataLoaded = false;
let isLocationDataLoaded = false;

let briefSummary = "This is the initial brief summary.";
const PASSWORD = "zxcvb12345"; 

async function loadCSV(filename) {
    try {
        const response = await fetch(filename);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const text = await response.text();
        const rows = text.split("\n").map((row) => row.split(","));
        return rows.slice(1);
    } catch (error) {
        console.error(`Error loading or parsing ${filename}:`, error);
        document.getElementById("loading").textContent =
            `Error loading ${filename}. Please refresh the page.`;
        return [];
    }
}

async function initializeData() {
    const storeRows = await loadCSV("StoreDetailed.csv");
    storeData = storeRows.map((row) => ({
        storeName: row[0],
        storeNumber: row[1],
        grid6And13Position: row[2],
        producePosition: row[3],
        produceGrids: row[4],
        chillGridsPosition: row[5],
        entertainment: row[6],
        chillLane: row[7],
        nonP: row[8],
    }));
    isStoreDataLoaded = true;

    const locationRows = await loadCSV("LocationOnly.csv");
    locationData = locationRows.map((row) => ({
        location: row[0],
        checkDigit: row[1],
    }));
    isLocationDataLoaded = true;

    document.getElementById("storeSearchInput").disabled = false;
    document.getElementById("storeSearchButton").disabled = false;
    document.getElementById("locationSearchInput").disabled = false;
    document.getElementById("locationSearchButton").disabled = false;
    document.getElementById("loading").style.display = "none";
    console.log(`Total stores loaded: ${storeData.length}`);

    // Retrieve brief summary from localStorage
    try {
        const savedSummary = localStorage.getItem('briefSummary');
        briefSummary = savedSummary || "This is the initial brief summary.";
        document.getElementById('briefSummaryContent').innerText = briefSummary;
        console.log("Brief summary retrieved successfully:", briefSummary);
    } catch (error) {
        console.error("Error retrieving brief summary from localStorage:", error);
    }
}

function searchStores() {
    if (!isStoreDataLoaded) {
        alert("Store data is still loading. Please wait.");
        return;
    }
    const query = document.getElementById("storeSearchInput").value.toLowerCase().trim();
    if (!query) {
        return;
    }

    console.log(`Searching for: "${query}"`);

    const queryWords = query.split(/\s+/);

    const results = storeData.map(item => {
        const storeName = (item.storeName || "").toLowerCase();
        const storeNumber = (item.storeNumber || "").toLowerCase();
        const entertainment = (item.entertainment || "").toLowerCase();

        let score = 0;

        // Increase score for exact matches
        if (storeName === query || storeNumber === query || entertainment === query) {
            score += 100;
        }

        // Increase score for exact word matches
        queryWords.forEach(word => {
            if (storeName.includes(word)) score += 20;
            if (storeNumber.includes(word)) score += 20;
            if (entertainment.includes(word)) score += 20;
        });

        // Increase score for starts-with matches
        if (storeName.startsWith(query) || storeNumber.startsWith(query) || entertainment.startsWith(query)) {
            score += 50;
        }

        // Increase score for partial matches
        if (storeName.includes(query) || storeNumber.includes(query) || entertainment.includes(query)) {
            score += 10;
        }

        return { ...item, score };
    }).filter(item => item.score > 0); // Only keep items with a score greater than 0

    // Sort results by score in descending order, then alphabetically by store name
    results.sort((a, b) => {
        if (b.score !== a.score) {
            return b.score - a.score;
        }
        return (a.storeName || "").localeCompare(b.storeName || "");
    });

    // Limit the results to the top 10 matches
    const topResults = results.slice(0, 10);

    console.log(`Found ${results.length} matching stores. Displaying top ${topResults.length}:`);
    topResults.forEach((item, index) => {
        console.log(`${index + 1}. ${item.storeName} (Score: ${item.score})`);
    });

    displayStoreResults(topResults);
}

function searchLocations() {
    if (!isLocationDataLoaded) {
        alert("Location data is still loading. Please wait.");
        return;
    }
    const query = document
        .getElementById("locationSearchInput")
        .value.toLowerCase();
    if (!query) {
        return;
    }
    const results = locationData.filter(
        (item) =>
            (item.location && item.location.toLowerCase().includes(query)) ||
            (item.checkDigit && item.checkDigit.toLowerCase().includes(query)),
    );
    displayLocationResults(results);
}

function displayField(label, value) {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
        const p = document.createElement("p");
        p.textContent = `${label}: ${value}`;
        return p;
    }
    return null;
}

function displayStoreResults(results) {
    const resultsDiv = document.getElementById("storeResults");
    resultsDiv.innerHTML = "";

    if (results.length === 0) {
        resultsDiv.innerHTML = '<div style="display: flex; justify-content: center; align-items: center; height: 100%;"><img src="bj.jpg" alt="No results found" style="max-width: 100%; max-height: 100%;"></div>';
        return;
    }

    results.forEach((item) => {
        const resultItem = document.createElement("div");
        
        const h3 = document.createElement("h3");
        h3.textContent = item.storeName || "Unnamed Store";
        resultItem.appendChild(h3);
        
        [
            displayField("Store Number", item.storeNumber),
            displayField("Grid 6 & 13 Position", item.grid6And13Position),
            displayField("Produce Position", item.producePosition),
            displayField("Chill Grids Position", item.chillGridsPosition),
            displayField("Produce Grids", item.produceGrids),
            displayField("Entertainment", item.entertainment),
            displayField("Chill Lane", item.chillLane),
            displayField("Non-P", item.nonP)
        ].forEach(field => {
            if (field) resultItem.appendChild(field);
        });
        
        resultsDiv.appendChild(resultItem);
    });
}

function displayLocationResults(results) {
    const resultsDiv = document.getElementById("locationResults");
    resultsDiv.innerHTML = "";

    if (results.length === 0) {
        resultsDiv.innerHTML = '<div style="display: flex; justify-content: center; align-items: center; height: 100%;"><img src="bj.jpg" alt="No results found" style="max-width: 100%; max-height: 100%;"></div>';
        return;
    }

    results.forEach((item) => {
        const resultItem = document.createElement("div");
        
        [
            displayField("Location", item.location),
            displayField("Check Digit", item.checkDigit)
        ].forEach(field => {
            if (field) resultItem.appendChild(field);
        });
        
        resultsDiv.appendChild(resultItem);
    });
}

function promptPassword() {
    document.getElementById('passwordModal').style.display = 'block';
}

function checkPassword() {
    const password = document.getElementById('passwordInput').value;
    if (password === PASSWORD) {
        document.getElementById('passwordModal').style.display = 'none';
        openEditModal();
    } else {
        alert('Incorrect password');
    }
    document.getElementById('passwordInput').value = '';
}

function openEditModal() {
    document.getElementById('editSummaryInput').value = briefSummary;
    document.getElementById('editModal').style.display = 'block';
}

function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
}

function saveSummary() {
    briefSummary = document.getElementById('editSummaryInput').value;
    document.getElementById('briefSummaryContent').innerText = briefSummary;
    closeEditModal();
    updateLocalSummary(briefSummary);
}

function updateLocalSummary(summary) {
    console.log("Attempting to update local summary with:", summary);
    try {
        localStorage.setItem('briefSummary', summary);
        console.log("Summary updated successfully in localStorage");
        alert("Summary updated successfully!");
    } catch (error) {
        console.error("Error updating summary in localStorage:", error);
        alert("Error updating summary. Please try again.");
    }
}

function closePasswordModal() {
    document.getElementById('passwordModal').style.display = 'none';
}

function togglePasswordVisibility() {
    const passwordInput = document.getElementById('passwordInput');
    const togglePassword = document.getElementById('togglePassword');
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        togglePassword.classList.remove('fa-eye');
        togglePassword.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        togglePassword.classList.remove('fa-eye-slash');
        togglePassword.classList.add('fa-eye');
    }
}

// Initialize event listeners and load data when the page loads
document.addEventListener("DOMContentLoaded", function () {
    document
        .getElementById("storeSearchInput")
        .addEventListener("keyup", function (event) {
            if (event.key === "Enter") {
                searchStores();
            }
        });
    document
        .getElementById("locationSearchInput")
        .addEventListener("keyup", function (event) {
            if (event.key === "Enter") {
                searchLocations();
            }
        });
    document
        .getElementById("storeSearchButton")
        .addEventListener("click", searchStores);
    document
        .getElementById("locationSearchButton")
        .addEventListener("click", searchLocations);
    initializeData();
});
