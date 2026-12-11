
// ADD BOOK FUNCTION
const bookForm = document.getElementById("bookForm");

if (bookForm) {
    bookForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const book = {
            book_name: document.getElementById("book_name").value,
            author_name: document.getElementById("author_name").value,
            isbn_number: document.getElementById("isbn_number").value,
            category: document.getElementById("category").value,
            book_condition: document.getElementById("book_condition").value,
            availability: document.getElementById("availability").value,
            issue_date: document.getElementById("issue_date").value,
            return_date: document.getElementById("return_date").value,
            description: document.getElementById("description").value
        };

        try {
            const response = await fetch("/add_book", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(book)
            });

            const result = await response.json();

            document.getElementById("message").textContent = result.message;
            bookForm.reset();

        } catch (error) {
            document.getElementById("message").textContent =
                "Error saving book!";
        }
    });
}


// SEARCH BOOK FUNCTION
async function searchBooks() {
    const query = document.getElementById("searchInput").value;

    const response = await fetch(
        "/search_books?q=" + encodeURIComponent(query)
    );

    const books = await response.json();

    const results = document.getElementById("searchResults");
    results.innerHTML = "";

    if (books.length === 0) {
        results.textContent = "No books found.";
        return;
    }

    books.forEach(function(book) {
        const card = document.createElement("div");
        card.className = "book-card";

        const title = document.createElement("h3");
        title.textContent = book[1];

        const author = document.createElement("p");
        author.textContent = "Author: " + book[2];

        const category = document.createElement("p");
        category.textContent = "Category: " + book[4];

        const availability = document.createElement("p");
        availability.textContent = "Status: " + book[6];

        card.append(title, author, category, availability);
        results.appendChild(card);
    });
}

// DISPLAY ALL SAVED BOOKS
const allBooks = document.getElementById("allBooks");

if (allBooks) {
    fetch("/get_books")
        .then(response => response.json())
        .then(books => {
            allBooks.innerHTML = "";

            if (books.length === 0) {
                allBooks.textContent = "No books have been added yet.";
                return;
            }

            books.forEach(book => {
                const card = document.createElement("div");
                card.className = "book-card";

                const title = document.createElement("h3");
                title.textContent = book[1];

                const author = document.createElement("p");
                author.textContent = "Author: " + book[2];

                const isbn = document.createElement("p");
                isbn.textContent = "ISBN: " + book[3];

                const category = document.createElement("p");
                category.textContent = "Category: " + book[4];

                const status = document.createElement("p");
                status.textContent = "Availability: " + book[6];

 
const editButton = document.createElement("button");
editButton.textContent = "Edit Book";

editButton.onclick = async function() {
    const newName = prompt("Enter new book name:", book[1]);
    if (newName === null || newName.trim() === "") return;

    const newAuthor = prompt("Enter new author name:", book[2]);
    if (newAuthor === null || newAuthor.trim() === "") return;

    const updatedBook = {
        book_name: newName,
        author_name: newAuthor,
        isbn_number: book[3] || "",
        category: book[4] || "",
        book_condition: book[5] || "",
        availability: book[6] || "",
        issue_date: book[7] || "",
        return_date: book[8] || "",
        description: book[9] || ""
    };

    const response = await fetch("/update_book/" + book[0], {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(updatedBook)
    });

    if (response.ok) {
        alert("Book updated successfully!");
        location.reload();
    } else {
        alert("Unable to update book.");
    }
};
 
if (book[6] === "Available") {
    const issueButton = document.createElement("button");
    issueButton.textContent = "Issue Book";

    issueButton.onclick = async function() {
        const response = await fetch("/issue_book/" + book[0], {
            method: "POST"
        });

        const result = await response.json();

        alert(result.message);
        location.reload();
    };

    card.appendChild(issueButton);
}
if (book[6] === "Issued") {
    const returnButton = document.createElement("button");
    returnButton.textContent = "Return Book";

    returnButton.onclick = async function() {
        const response = await fetch("/return_book/" + book[0], {
            method: "POST"
        });

        const result = await response.json();

        alert(result.message);
        location.reload();
    };

    card.appendChild(returnButton);
}             
const deleteButton = document.createElement("button");
deleteButton.textContent = "Delete Book";

deleteButton.onclick = async function() {
    const response = await fetch("/delete_book/" + book[0], {
        method: "DELETE"
    });

    if (response.ok) {
        card.remove();
        alert("Book deleted successfully!");
    } else {
        alert("Unable to delete book.");
    }
};

card.append(title, author, isbn, category, status, editButton, deleteButton);

                allBooks.appendChild(card);
            });
        })
        .catch(error => {
            allBooks.textContent = "Unable to load books.";
        });
}

// LOAD DASHBOARD STATISTICS
const totalBooks = document.getElementById("totalBooks");

if (totalBooks) {
    fetch("/book_statistics")
        .then(response => response.json())
        .then(data => {
            document.getElementById("totalBooks").textContent = data.total;
            document.getElementById("availableBooks").textContent = data.available;
            document.getElementById("issuedBooks").textContent = data.issued;
        })
        .catch(error => {
            console.log("Unable to load statistics:", error);
        });
}

