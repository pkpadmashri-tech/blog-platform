console.log("admin-dashboard.js loaded");

const API_URL = "http://localhost:5000";

const user =
    JSON.parse(
        localStorage.getItem("user")
    );

const container =
    document.getElementById(
        "adminPostsContainer"
    );

const welcomeMessage =
    document.getElementById(
        "welcomeMessage"
    );


// ==========================================
// CHECK LOGIN
// ==========================================

if (!user) {

    alert("Please login first.");

    window.location.href =
        "login.html";

}


// ==========================================
// CHECK ADMIN
// ==========================================

if (user && user.role !== "Admin") {

    alert("Access denied. Admin only.");

    window.location.href =
        "dashboard.html";

}


// ==========================================
// WELCOME MESSAGE
// ==========================================

if (user) {

    welcomeMessage.textContent =
        `Welcome Admin, ${user.name}!`;

}


// ==========================================
// LOAD ALL POSTS
// ==========================================

async function loadAdminPosts() {

    try {

        console.log(
            "Loading admin posts..."
        );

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
            "Admin posts:",
            posts
        );

        if (!response.ok) {

            container.innerHTML =
                "<p>Unable to load posts.</p>";

            return;

        }

        if (
            !Array.isArray(posts) ||
            posts.length === 0
        ) {

            container.innerHTML =
                "<p>No posts available.</p>";

            return;

        }

        container.innerHTML = "";

        posts.forEach((post) => {

            const div =
                document.createElement("div");

            div.innerHTML = `

                <h2>
                    ${post.title}
                </h2>

                <p>
                    Author:
                    <strong>
                        ${post.author_name}
                    </strong>
                </p>

                <p>
                    ${post.content}
                </p>

                <p>
                    Published:
                    ${
                        new Date(
                            post.created_at
                        ).toLocaleDateString()
                    }
                </p>

                <button
                    onclick="deletePost(${post.id})">
                    Delete Post
                </button>

                <hr>

            `;

            container.appendChild(div);

        });

    } catch (error) {

        console.error(
            "Admin posts error:",
            error
        );

        container.innerHTML =
            "<p>Unable to connect to server.</p>";

    }

}
// ==========================================
// DELETE POST
// ==========================================

async function deletePost(postId) {

    const confirmDelete =
        confirm(
            "Are you sure you want to delete this post?"
        );

    if (!confirmDelete) {

        return;

    }

    try {

        const response =
            await fetch(
                `${API_URL}/api/posts/${postId}`,
                {
                    method: "DELETE",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({

                        user_id:
                            user.id,

                        role:
                            user.role

                    })

                }
            );

        const data =
            await response.json();

        alert(data.message);

        if (response.ok) {

            loadAdminPosts();

        }

    } catch (error) {

        console.error(
            "Delete post error:",
            error
        );

        alert(
            "Unable to delete post."
        );

    }

}

// ==========================================
// LOGOUT
// ==========================================

document
    .getElementById("logoutButton")
    .addEventListener(
        "click",
        function () {

            localStorage.removeItem(
                "user"
            );

            window.location.href =
                "login.html";

        }
    );


// ==========================================
// START
// ==========================================

if (
    user &&
    user.role === "Admin"
) {

    loadAdminPosts();

}