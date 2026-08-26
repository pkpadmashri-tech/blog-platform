const API_URL = "http://localhost:5000";

console.log("MY-POSTS.JS LOADED");


// ======================================================
// ESCAPE HTML
// ======================================================

function escapeHTML(value) {

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


// ======================================================
// LOAD MY POSTS
// ======================================================

async function loadMyPosts() {

    console.log("loadMyPosts() STARTED");


    const container =
        document.getElementById("postsContainer");


    console.log(
        "CONTAINER:",
        container
    );


    if (!container) {

        console.error(
            "ERROR: postsContainer not found"
        );

        return;
    }


    const user =
        JSON.parse(
            localStorage.getItem("user")
        );


    console.log(
        "USER:",
        user
    );


    if (!user) {

        container.innerHTML =
            "<p>Please login first.</p>";

        return;
    }


    try {

        const url =
            `${API_URL}/api/posts/user/${user.id}`;


        console.log(
            "REQUEST:",
            url
        );


        const response =
            await fetch(url);


        console.log(
            "STATUS:",
            response.status
        );


        const posts =
            await response.json();


        console.log(
            "MY POSTS:",
            posts
        );


        if (!response.ok) {

            container.innerHTML = `
                <p>
                    ${escapeHTML(
                        posts.message ||
                        "Unable to load your posts."
                    )}
                </p>
            `;

            return;
        }


        if (
            !Array.isArray(posts) ||
            posts.length === 0
        ) {

            container.innerHTML = `
                <p>
                    You have not created any posts yet.
                </p>

                <br>

                <a href="create-post.html">
                    Create New Post
                </a>
            `;

            return;
        }


        container.innerHTML =
            posts.map(post => `

                <div
                    class="post-card"
                    style="
                        border:1px solid #ddd;
                        padding:20px;
                        margin:20px 0;
                        border-radius:10px;
                    "
                >

                    <h2>
                        ${escapeHTML(post.title)}
                    </h2>


                    <p>
                        ${escapeHTML(
                            post.content || ""
                        )}
                    </p>


                    <p>

                        <strong>
                            Published:
                        </strong>

                        ${new Date(
                            post.created_at
                        ).toLocaleDateString()}

                    </p>


                    <button
                        type="button"
                        onclick="viewPost(${post.id})"
                    >
                        View
                    </button>


                    <button
                        type="button"
                        onclick="editPost(${post.id})"
                    >
                        Edit
                    </button>


                    <button
                        type="button"
                        onclick="deletePost(${post.id})"
                    >
                        Delete
                    </button>


                </div>

            `).join("");


        console.log(
            "POSTS DISPLAYED SUCCESSFULLY"
        );

    }
    catch (error) {

        console.error(
            "LOAD MY POSTS ERROR:",
            error
        );


        container.innerHTML = `
            <p>
                Unable to connect to server.
            </p>

            <p>
                ${escapeHTML(error.message)}
            </p>
        `;

    }

}


// ======================================================
// VIEW POST
// ======================================================

function viewPost(postId) {

    console.log(
        "VIEW POST:",
        postId
    );


    window.location.href =
        `post.html?id=${postId}`;

}


// ======================================================
// EDIT POST
// ======================================================

function editPost(postId) {

    console.log(
        "EDIT POST:",
        postId
    );


    window.location.href =
        `edit-post.html?id=${postId}`;

}


// ======================================================
// DELETE POST
// ======================================================

async function deletePost(postId) {

    console.log(
        "DELETE POST:",
        postId
    );


    const user =
        JSON.parse(
            localStorage.getItem("user")
        );


    if (!user) {

        alert(
            "Please login first."
        );

        window.location.href =
            "login.html";

        return;
    }


    const confirmed =
        confirm(
            "Are you sure you want to delete this post?"
        );


    if (!confirmed) {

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
                            Number(user.id)
                    })
                }
            );


        const data =
            await response.json();


        console.log(
            "DELETE STATUS:",
            response.status
        );


        console.log(
            "DELETE RESPONSE:",
            data
        );


        if (!response.ok) {

            alert(
                data.message ||
                "Failed to delete post."
            );

            return;
        }


        alert(
            "Post deleted successfully!"
        );


        loadMyPosts();

    }
    catch (error) {

        console.error(
            "DELETE ERROR:",
            error
        );


        alert(
            "Unable to connect to server."
        );

    }

}


// ======================================================
// START
// ======================================================

document.addEventListener(
    "DOMContentLoaded",
    loadMyPosts
);