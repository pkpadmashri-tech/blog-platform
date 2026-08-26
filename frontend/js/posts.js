console.log("posts.js loaded");

const API_URL = "http://localhost:5000";

const postsContainer =
    document.getElementById("postsContainer");

const user =
    JSON.parse(
        localStorage.getItem("user")
    );


// ==========================================
// LOAD ALL POSTS
// ==========================================

async function loadPosts() {

    try {

        console.log("Loading all posts...");

        const response =
            await fetch(
                `${API_URL}/api/posts`
            );

        console.log(
            "Response status:",
            response.status
        );

        const posts =
            await response.json();

        console.log(
            "Posts:",
            posts
        );

        if (!response.ok) {

            postsContainer.innerHTML =
                "<p>Unable to load posts.</p>";

            return;
        }

        if (!Array.isArray(posts) ||
            posts.length === 0) {

            postsContainer.innerHTML =
                "<p>No blog posts available.</p>";

            return;
        }

        postsContainer.innerHTML = "";

        posts.forEach((post) => {

            const div =
                document.createElement("div");

            div.innerHTML = `
                <h2>${post.title}</h2>

                <p>
                    By:
                    <strong>
                        ${post.author_name}
                    </strong>
                </p>

                <p>
                    ${post.content.substring(0, 150)}...
                </p>

                <p>
                    Published:
                    ${new Date(
                        post.created_at
                    ).toLocaleDateString()}
                </p>

                <button
                    onclick="viewPost(${post.id})">
                    View Post
                </button>

                <hr>
            `;

            postsContainer.appendChild(div);

        });

    } catch (error) {

        console.error(
            "Error loading posts:",
            error
        );

        postsContainer.innerHTML =
            "<p>Unable to connect to server.</p>";

    }

}


// ==========================================
// VIEW POST
// ==========================================

function viewPost(id) {

    console.log(
        "Opening post:",
        id
    );

    window.location.href =
        `post.html?id=${id}`;

}


// ==========================================
// LOGOUT
// ==========================================

const logoutButton =
    document.getElementById(
        "logoutButton"
    );

if (logoutButton) {

    logoutButton.addEventListener(
        "click",
        function () {

            localStorage.removeItem("user");

            window.location.href =
                "login.html";

        }
    );

}


// ==========================================
// WELCOME MESSAGE
// ==========================================

const welcomeMessage =
    document.getElementById(
        "welcomeMessage"
    );

if (welcomeMessage && user) {

    welcomeMessage.textContent =
        `Welcome, ${user.name}!`;

}


// ==========================================
// START
// ==========================================

loadPosts();