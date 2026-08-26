console.log("create-post.js loaded");

const postForm = document.getElementById("postForm");
const message = document.getElementById("message");

postForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const title = document.getElementById("title").value;
    const content = document.getElementById("content").value;

    const user = JSON.parse(
        localStorage.getItem("user")
    );

    if (!user) {

        alert("Please login first.");

        window.location.href = "login.html";

        return;
    }

    try {

        const response = await fetch(
            "http://localhost:5000/api/posts",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    user_id: user.id,
                    title: title,
                    content: content
                })
            }
        );

        const data = await response.json();

        message.textContent = data.message;

        if (response.ok) {

            postForm.reset();

            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 1000);

        }

    } catch (error) {

        console.error("Create post error:", error);

        message.textContent =
            "Unable to connect to the server.";

    }

});