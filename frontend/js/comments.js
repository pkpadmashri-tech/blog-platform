const API_URL = "http://localhost:5000";

console.log("COMMENTS.JS LOADED");


// ======================================================
// GET POST ID
// ======================================================

const params =
    new URLSearchParams(window.location.search);

const postId =
    Number(params.get("id"));

console.log("POST ID:", postId);


// ======================================================
// ELEMENTS
// ======================================================

const commentsContainer =
    document.getElementById("commentsContainer");

const commentText =
    document.getElementById("commentText");

const addCommentBtn =
    document.getElementById("addCommentBtn");

const commentMessage =
    document.getElementById("commentMessage");


// ======================================================
// GET CURRENT USER
// ======================================================

function getCurrentUser() {

    try {

        return JSON.parse(
            localStorage.getItem("user")
        );

    } catch (error) {

        console.error(
            "USER ERROR:",
            error
        );

        return null;
    }
}


// ======================================================
// ESCAPE HTML
// ======================================================

function escapeHTML(value) {

    return String(value || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


// ======================================================
// LOAD COMMENTS
// ======================================================

async function loadComments() {

    console.log("loadComments() STARTED");

    if (
        !postId ||
        !Number.isInteger(postId) ||
        postId <= 0
    ) {

        console.error(
            "Invalid post ID:",
            postId
        );

        if (commentsContainer) {

            commentsContainer.innerHTML =
                "<p>Invalid post ID.</p>";

        }

        return;
    }


    if (!commentsContainer) {

        console.error(
            "commentsContainer not found"
        );

        return;
    }


    commentsContainer.innerHTML =
        "<p>Loading comments...</p>";


    try {

        const response =
            await fetch(
                `${API_URL}/api/comments/${postId}`
            );


        console.log(
            "COMMENTS STATUS:",
            response.status
        );


        const data =
            await response.json();


        console.log(
            "COMMENTS DATA:",
            data
        );


        if (!response.ok) {

            throw new Error(
                data.message ||
                "Failed to load comments"
            );

        }


        if (
            !Array.isArray(data) ||
            data.length === 0
        ) {

            commentsContainer.innerHTML =
                "<p>No comments yet. Be the first to comment!</p>";

            return;
        }


        const currentUser =
            getCurrentUser();


        commentsContainer.innerHTML =
            data.map(comment => {

                const isOwner =
                    currentUser &&
                    Number(currentUser.id) ===
                    Number(comment.user_id);


                return `

                    <div
                        class="comment-card"
                        style="
                            border:1px solid #ddd;
                            padding:15px;
                            margin:15px 0;
                            border-radius:8px;
                        "
                    >

                        <strong>
                            ${escapeHTML(
                                comment.author_name ||
                                "Unknown User"
                            )}
                        </strong>

                        <br>

                        <small>
                            ${
                                comment.created_at
                                    ? new Date(
                                        comment.created_at
                                    ).toLocaleString()
                                    : ""
                            }
                        </small>

                        <p>
                            ${escapeHTML(
                                comment.comment
                            )}
                        </p>

                        ${
                            isOwner
                                ? `

                                    <button
                                        type="button"
                                        onclick="editComment(${comment.id})"
                                    >
                                        Edit
                                    </button>

                                    <button
                                        type="button"
                                        onclick="deleteComment(${comment.id})"
                                    >
                                        Delete
                                    </button>

                                  `
                                : ""
                        }

                    </div>

                `;

            }).join("");


        console.log(
            "COMMENTS DISPLAYED SUCCESSFULLY"
        );

    }
    catch (error) {

        console.error(
            "LOAD COMMENTS ERROR:",
            error
        );


        commentsContainer.innerHTML =
            `<p>Unable to load comments.</p>
             <p>${escapeHTML(error.message)}</p>`;

    }

}


// ======================================================
// ADD COMMENT
// ======================================================

async function addComment() {

    console.log(
        "ADD COMMENT CLICKED"
    );


    const user =
        getCurrentUser();


    if (!user) {

        alert(
            "Please login first."
        );

        window.location.href =
            "login.html";

        return;
    }


    const comment =
        commentText.value.trim();


    if (!comment) {

        commentMessage.textContent =
            "Please write a comment.";

        return;
    }


    commentMessage.textContent =
        "Adding comment...";


    try {

        const response =
            await fetch(
                `${API_URL}/api/comments`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({

                        post_id:
                            postId,

                        user_id:
                            Number(user.id),

                        comment:
                            comment

                    })
                }
            );


        const data =
            await response.json();


        console.log(
            "ADD COMMENT STATUS:",
            response.status
        );


        console.log(
            "ADD COMMENT RESPONSE:",
            data
        );


        if (!response.ok) {

            throw new Error(
                data.message ||
                "Failed to add comment"
            );

        }


        commentText.value = "";

        commentMessage.textContent =
            "Comment added successfully!";


        await loadComments();


        setTimeout(() => {

            commentMessage.textContent = "";

        }, 2000);

    }
    catch (error) {

        console.error(
            "ADD COMMENT ERROR:",
            error
        );


        commentMessage.textContent =
            error.message ||
            "Unable to add comment.";

    }

}


// ======================================================
// EDIT COMMENT
// ======================================================

async function editComment(commentId) {

    const user =
        getCurrentUser();


    if (!user) {

        alert(
            "Please login first."
        );

        return;
    }


    const newComment =
        prompt(
            "Edit your comment:"
        );


    if (newComment === null) {

        return;
    }


    const comment =
        newComment.trim();


    if (!comment) {

        alert(
            "Comment cannot be empty."
        );

        return;
    }


    try {

        const response =
            await fetch(
                `${API_URL}/api/comments/${commentId}`,
                {
                    method: "PUT",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({

                        user_id:
                            Number(user.id),

                        comment:
                            comment

                    })
                }
            );


        const data =
            await response.json();


        console.log(
            "EDIT COMMENT:",
            response.status,
            data
        );


        if (!response.ok) {

            alert(
                data.message ||
                "Failed to update comment"
            );

            return;
        }


        alert(
            "Comment updated successfully!"
        );


        loadComments();

    }
    catch (error) {

        console.error(
            "EDIT COMMENT ERROR:",
            error
        );


        alert(
            "Unable to update comment."
        );

    }

}


// ======================================================
// DELETE COMMENT
// ======================================================

async function deleteComment(commentId) {

    const user =
        getCurrentUser();


    if (!user) {

        alert(
            "Please login first."
        );

        return;
    }


    const confirmed =
        confirm(
            "Are you sure you want to delete this comment?"
        );


    if (!confirmed) {

        return;
    }


    try {

        const response =
            await fetch(
                `${API_URL}/api/comments/${commentId}`,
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
            "DELETE COMMENT:",
            response.status,
            data
        );


        if (!response.ok) {

            alert(
                data.message ||
                "Failed to delete comment"
            );

            return;
        }


        alert(
            "Comment deleted successfully!"
        );


        loadComments();

    }
    catch (error) {

        console.error(
            "DELETE COMMENT ERROR:",
            error
        );


        alert(
            "Unable to delete comment."
        );

    }

}


// ======================================================
// ADD COMMENT BUTTON
// ======================================================

if (addCommentBtn) {

    addCommentBtn.addEventListener(
        "click",
        addComment
    );

} else {

    console.error(
        "addCommentBtn not found"
    );

}


// ======================================================
// START
// ======================================================

loadComments();