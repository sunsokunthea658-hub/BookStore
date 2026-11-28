
// Get all category buttons
const categoryButtons = document.querySelectorAll("#categoryFilter button");

// Get all book cards
const books = document.querySelectorAll("#productList .col");

// Loop through category buttons
categoryButtons.forEach(button => {

    button.addEventListener("click", function () {

        // Get selected category
        const selectedCategory = this.dataset.category;

        // Loop through all books
        books.forEach(book => {

            // Get category name from book badge
            const bookCategory = book.querySelector(".badge").textContent.trim();

            // Check category
            if (selectedCategory === "All" || bookCategory === selectedCategory) {
                book.style.display = "block";
            } else {
                book.style.display = "none";
            }

        });

        // Change active button style
        categoryButtons.forEach(btn => {
            btn.classList.remove("btn-primary");
            btn.classList.add("btn-outline-primary");
        });

        this.classList.remove("btn-outline-primary");
        this.classList.add("btn-primary");

    });

});
