
from flask import Flask, render_template, request, jsonify
from database import connect_db

app = Flask(__name__)

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/search")
def search():
    return render_template("search.html")

@app.route("/add_book", methods=["POST"])
def add_book():
    data = request.get_json()

    conn = connect_db()
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO books
        (book_name, author_name, isbn_number, category,
         book_condition, availability, issue_date,
         return_date, description)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        data["book_name"],
        data["author_name"],
        data["isbn_number"],
        data["category"],
        data["book_condition"],
        data["availability"],
        data["issue_date"],
        data["return_date"],
        data["description"]
    ))

    conn.commit()
    conn.close()

    return jsonify({"message": "Book saved successfully!"})

@app.route("/get_books")
def get_books():
    conn = connect_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM books")
    books = cursor.fetchall()
    conn.close()

    return jsonify(books)

@app.route("/search_books")
def search_books():
    query = request.args.get("q", "")

    conn = connect_db()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT * FROM books
        WHERE book_name LIKE ? OR author_name LIKE ?
    """, (f"%{query}%", f"%{query}%"))

    books = cursor.fetchall()
    conn.close()

    return jsonify(books)
@app.route("/view")
def view_books():
    return render_template("view.html")

@app.route("/delete_book/<int:book_id>", methods=["DELETE"])
def delete_book(book_id):
    conn = connect_db()
    cursor = conn.cursor()

    cursor.execute("DELETE FROM books WHERE id = ?", (book_id,))

    conn.commit()
    conn.close()

    return jsonify({"message": "Book deleted successfully!"})

@app.route("/update_book/<int:book_id>", methods=["POST"])
def update_book(book_id):
    data = request.get_json()

    conn = connect_db()
    cursor = conn.cursor()

    cursor.execute("""
        UPDATE books
        SET book_name = ?,
            author_name = ?,
            isbn_number = ?,
            category = ?,
            book_condition = ?,
            availability = ?,
            issue_date = ?,
            return_date = ?,
            description = ?
        WHERE id = ?
    """, (
        data["book_name"],
        data["author_name"],
        data["isbn_number"],
        data["category"],
        data["book_condition"],
        data["availability"],
        data["issue_date"],
        data["return_date"],
        data["description"],
        book_id
    ))

    conn.commit()
    conn.close()

    return jsonify({"message": "Book updated successfully!"})

@app.route("/book_statistics")
def book_statistics():
    conn = connect_db()
    cursor = conn.cursor()

    cursor.execute("SELECT COUNT(*) FROM books")
    total_books = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM books WHERE availability = 'Available'")
    available_books = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM books WHERE availability = 'Issued'")
    issued_books = cursor.fetchone()[0]

    conn.close()

    return jsonify({
        "total": total_books,
        "available": available_books,
        "issued": issued_books
    })

@app.route("/issue_book/<int:book_id>", methods=["POST"])
def issue_book(book_id):
    conn = connect_db()
    cursor = conn.cursor()

    cursor.execute("""
        UPDATE books
        SET availability = 'Issued'
        WHERE id = ? AND availability = 'Available'
    """, (book_id,))

    conn.commit()
    updated = cursor.rowcount
    conn.close()

    if updated:
        return jsonify({"message": "Book issued successfully!"})

    return jsonify({"message": "Book is not available!"}), 400
@app.route("/return_book/<int:book_id>", methods=["POST"])
def return_book(book_id):
    conn = connect_db()
    cursor = conn.cursor()

    cursor.execute("""
        UPDATE books
        SET availability = 'Available'
        WHERE id = ? AND availability = 'Issued'
    """, (book_id,))

    conn.commit()
    updated = cursor.rowcount
    conn.close()

    if updated:
        return jsonify({"message": "Book returned successfully!"})

    return jsonify({"message": "Book is not currently issued!"}), 400
if __name__ == "__main__":
    app.run(debug=True)
