// ==========================================
// DASHBOARD.JS
// ==========================================

const API_URL = "http://localhost:5000";

console.log("DASHBOARD.JS LOADED");


// ==========================================
// CHECK LOGIN
// ==========================================

const userData = localStorage.getItem("user");

let user = null;

try {

    user = JSON.parse(userData);

} catch (error) {

    console.error(
        "Invalid user data:",
        error
    );

    localStorage.removeItem("user");

}


// ==========================================
// REDIRECT IF NOT LOGGED IN
// ==========================================

if (!user) {

    alert("Please login first.");

    window.location.href = "login.html";

}


// ==========================================
// SHOW LOGGED-IN USER
// ==========================================

if (user) {

    console.log(
        "LOGGED IN USER:",
        user
    );

}


// ==========================================
// LOAD ALL POSTS
// ==========================================

async function loadPosts() {

    console.log(
        "loadPosts() STARTED"
    );


    const postsContainer =
        document.getElementById(
            "postsContainer"
        );


    if (!postsContainer) {

        console.error(
            "postsContainer not found"
        );

        return;

    }


    postsContainer.innerHTML =
        "<p>Loading posts...</p>";


    try {

        console.log(
            "REQUEST:",
            API_URL + "/api/posts"
        );


        const response =
            await fetch(
                API_URL + "/api/posts"
            );


        console.log(
            "STATUS:",
            response.status
        );


        const data =
            await response.json();


        console.log(
            "POSTS:",
            data
        );


        if (!response.ok) {

            postsContainer.innerHTML =
                "<p>" +
                (
                    data.message ||
                    "Failed to load posts."
                ) +
                "</p>";

            return;

        }


        if (
            !Array.isArray(data) ||
            data.length === 0
        ) {

            postsContainer.innerHTML =
                "<p>No blog posts available.</p>";

            return;

        }


        postsContainer.innerHTML = "";


        data.forEach(function (post) {

            const postElement =
                document.createElement(
                    "div"
                );


            postElement.className =
                "post-card";


            postElement.innerHTML = `

                <h2>
                    ${escapeHTML(
                        post.title
                    )}
                </h2>

                <p>
                    ${escapeHTML(
                        post.content
                    )}
                </p>

                <p>
                    <strong>Author:</strong>
                    ${escapeHTML(
                        post.author ||
                        "Unknown"
                    )}
                </p>

                <p>
                    <strong>Created:</strong>
                    ${formatDate(
                        post.created_at
                    )}
                </p>

                <a href="post.html?id=${post.id}">
                    View Post
                </a>

            `;


            postsContainer.appendChild(
                postElement
            );

        });


        console.log(
            "POSTS DISPLAYED SUCCESSFULLY"
        );

    }

    catch (error) {

        console.error(
            "LOAD POSTS ERROR:",
            error
        );


        postsContainer.innerHTML =
            "<p>Unable to connect to server.</p>";

    }

}


// ==========================================
// FORMAT DATE
// ==========================================

function formatDate(dateValue) {

    if (!dateValue) {

        return "Unknown";

    }


    const date =
        new Date(dateValue);


    if (
        isNaN(
            date.getTime()
        )
    ) {

        return "Unknown";

    }


    return date.toLocaleString();

}


// ==========================================
// ESCAPE HTML
// ==========================================

function escapeHTML(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "";

    }


    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        String(value);


    return div.innerHTML;

}


// ==========================================
// LOGOUT
// ==========================================

function logout() {

    console.log(
        "LOGOUT CLICKED"
    );


    localStorage.removeItem(
        "user"
    );


    console.log(
        "USER REMOVED FROM LOCALSTORAGE"
    );


    alert(
        "Logged out successfully!"
    );


    window.location.href =
        "login.html";

}


// ==========================================
// START DASHBOARD
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        console.log(
            "DASHBOARD DOM LOADED"
        );


        if (user) {

            loadPosts();

        }

    }
);