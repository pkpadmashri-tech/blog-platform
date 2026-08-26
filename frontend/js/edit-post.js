console.log("EDIT POST JS LOADED");

const API_URL = "http://localhost:5000";

// Get post ID from URL
const params = new URLSearchParams(window.location.search);
const postId = params.get("id");

console.log("Post ID:", postId);

// Get logged-in user
const user = JSON.parse(localStorage.getItem("user"));

console.log("Logged in user:", user);

// Get HTML elements
const form = document.getElementById("editPostForm");
const titleInput = document.getElementById("title");
const contentInput = document.getElementById("content");
const message = document.getElementById("message");


// ==========================================
// CHECK USER
// ==========================================

if (!user) {

    message.textContent = "Please login first.";

    form.style.display = "none";

}


// ==========================================
// CHECK POST ID
// ==========================================

if (!postId) {

    message.textContent = "Post ID not found.";

    form.style.display = "none";

}


// ==========================================
// LOAD POST
// ==========================================

async function loadPost() {

    try {

        console.log(
            "Loading post:",
            `${API_URL}/api/posts/${postId}`
        );

        const response = await fetch(
            `${API_URL}/api/posts/${postId}`
        );

        console.log(
            "GET response status:",
            response.status
        );

        const data = await response.json();

        console.log(
            "Post data:",
            data
        );

        if (!response.ok) {

            message.textContent =
                data.message || "Unable to load post.";

            return;
        }

        titleInput.value =
            data.title;

        contentInput.value =
            data.content;

    } catch (error) {

        console.error(
            "LOAD POST ERROR:",
            error
        );

        message.textContent =
            "Unable to connect to server.";

    }

}


// ==========================================
// UPDATE POST
// ==========================================

form.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();

        console.log("UPDATE BUTTON CLICKED");

        const title =
            titleInput.value.trim();

        const content =
            contentInput.value.trim();

        console.log("Title:", title);
        console.log("Content:", content);
        console.log("User ID:", user?.id);
        console.log("Post ID:", postId);


        if (!title || !content) {

            message.textContent =
                "Title and content are required.";

            return;
        }


        try {

            console.log(
                "Sending PUT request..."
            );

            const response =
                await fetch(
                    `${API_URL}/api/posts/${postId}`,
                    {
                        method: "PUT",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({

                            title: title,

                            content: content,

                            user_id: user.id

                        })
                    }
                );


            console.log(
                "PUT response status:",
                response.status
            );


            const data =
                await response.json();


            console.log(
                "PUT response:",
                data
            );


            message.textContent =
                data.message;


            if (response.ok) {

                setTimeout(
                    function () {

                        window.location.href =
                            "my-posts.html";

                    },
                    1000
                );

            }

        } catch (error) {

            console.error(
                "UPDATE ERROR:",
                error
            );

            message.textContent =
                "Unable to update post.";

        }

    }
);


// ==========================================
// START
// ==========================================

if (user && postId) {

    loadPost();

}