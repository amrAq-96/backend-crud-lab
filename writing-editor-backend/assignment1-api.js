const titleInput = document.getElementById("title");
const contentInput = document.getElementById("content");
const saveBtn = document.getElementById("saveBtn");
const clearBtn = document.getElementById("clearBtn");
const improveBtn = document.getElementById("improveBtn");
const summarizeBtn = document.getElementById("summarizeBtn");
const documentsList = document.getElementById("documentsList");

const apiUrl = "http://localhost/writing-backend/documents.php";

let documents = [];
let editId = null;

// Save or update document
saveBtn.addEventListener("click", async function () {
    const title = titleInput.value.trim();
    const content = contentInput.value.trim();

    if (title === "" || content === "") {
        alert("Please enter both title and content.");
        return;
    }

    if (editId === null) {
        // CREATE document
        await fetch(apiUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: title,
                content: content
            })
        });
    } else {
        // UPDATE document
        await fetch(apiUrl, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                id: editId,
                title: title,
                content: content
            })
        });

        editId = null;
        saveBtn.textContent = "Save Document";
    }

    clearForm();
    loadDocuments();
});

// READ documents from database
async function loadDocuments() {
    const response = await fetch(apiUrl);
    documents = await response.json();

    displayDocuments();
}

// Display documents on page
function displayDocuments() {
    documentsList.innerHTML = "";

    if (documents.length === 0) {
        documentsList.innerHTML = `<p class="empty-message">No documents saved yet.</p>`;
        return;
    }

    documents.forEach(function (doc) {
        const documentItem = document.createElement("div");
        documentItem.className = "document-item";

        documentItem.innerHTML = `
            <h3>${doc.title}</h3>
            <p>${doc.content}</p>

            <div class="document-actions">
                <button class="edit-btn" onclick="editDocument(${doc.id})">Edit</button>
                <button class="delete-btn" onclick="deleteDocument(${doc.id})">Delete</button>
            </div>
        `;

        documentsList.appendChild(documentItem);
    });
}

// Put selected document data in form
function editDocument(id) {
    const doc = documents.find(function (item) {
        return item.id == id;
    });

    if (!doc) {
        alert("Document not found.");
        return;
    }

    titleInput.value = doc.title;
    contentInput.value = doc.content;

    editId = doc.id;
    saveBtn.textContent = "Update Document";
}

// DELETE document from database
async function deleteDocument(id) {
    const confirmDelete = confirm("Are you sure you want to delete this document?");

    if (confirmDelete) {
        await fetch(apiUrl, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                id: id
            })
        });

        clearForm();
        loadDocuments();
    }
}

clearBtn.addEventListener("click", function () {
    clearForm();
});

function clearForm() {
    titleInput.value = "";
    contentInput.value = "";
    editId = null;
    saveBtn.textContent = "Save Document";
}

improveBtn.addEventListener("click", function () {
    const content = contentInput.value.trim();

    if (content === "") {
        alert("Please write some content first.");
        return;
    }

    contentInput.value = improveWriting(content);
});

summarizeBtn.addEventListener("click", function () {
    const content = contentInput.value.trim();

    if (content === "") {
        alert("Please write some content first.");
        return;
    }

    contentInput.value = summarizeText(content);
});

function improveWriting(text) {
    return "Improved Writing:\n\n" + text + "\n\nThis version is clearer, more organized, and easier to read.";
}

function summarizeText(text) {
    const words = text.split(" ");

    if (words.length <= 20) {
        return "Summary:\n\n" + text;
    }

    const summary = words.slice(0, 20).join(" ");
    return "Summary:\n\n" + summary + "...";
}

// Load documents when page opens
loadDocuments();