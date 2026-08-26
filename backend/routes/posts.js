const express = require("express");
const router = express.Router();

const db = require("../db");


// ======================================================
// GET ALL POSTS
// ======================================================

router.get("/", (req, res) => {

    const sql = `
        SELECT
            posts.id,
            posts.title,
            posts.content,
            posts.user_id,
            posts.created_at,
            users.name AS author
        FROM posts
        LEFT JOIN users
            ON posts.user_id = users.id
        ORDER BY posts.id DESC
    `;

    db.query(sql, (err, results) => {

        if (err) {

            console.error(
                "Get all posts error:",
                err
            );

            return res.status(500).json({
                message: "Failed to load posts",
                error: err.message
            });
        }

        res.json(results);

    });

});


// ======================================================
// GET POSTS BY USER
// IMPORTANT: THIS MUST COME BEFORE /:id
// ======================================================

router.get("/user/:userId", (req, res) => {

    const userId =
        Number(req.params.userId);


    if (
        !Number.isInteger(userId) ||
        userId <= 0
    ) {

        return res.status(400).json({
            message: "Invalid user ID"
        });

    }


    const sql = `
        SELECT
            posts.id,
            posts.title,
            posts.content,
            posts.user_id,
            posts.created_at,
            users.name AS author
        FROM posts
        LEFT JOIN users
            ON posts.user_id = users.id
        WHERE posts.user_id = ?
        ORDER BY posts.id DESC
    `;


    db.query(
        sql,
        [userId],
        (err, results) => {

            if (err) {

                console.error(
                    "Get user posts error:",
                    err
                );

                return res.status(500).json({
                    message:
                        "Failed to load user posts",
                    error:
                        err.message
                });

            }


            res.json(results);

        }
    );

});


// ======================================================
// GET SINGLE POST
// ======================================================

router.get("/:id", (req, res) => {

    const postId =
        Number(req.params.id);


    if (
        !Number.isInteger(postId) ||
        postId <= 0
    ) {

        return res.status(400).json({
            message: "Invalid post ID"
        });

    }


    const sql = `
        SELECT
            posts.id,
            posts.title,
            posts.content,
            posts.user_id,
            posts.created_at,
            users.name AS author
        FROM posts
        LEFT JOIN users
            ON posts.user_id = users.id
        WHERE posts.id = ?
    `;


    db.query(
        sql,
        [postId],
        (err, results) => {

            if (err) {

                console.error(
                    "Get single post error:",
                    err
                );

                return res.status(500).json({
                    message:
                        "Failed to load post",
                    error:
                        err.message
                });

            }


            if (results.length === 0) {

                return res.status(404).json({
                    message:
                        "Post not found"
                });

            }


            res.json(results[0]);

        }
    );

});


// ======================================================
// CREATE POST
// ======================================================

router.post("/", (req, res) => {

    const {
        title,
        content,
        user_id
    } = req.body;


    if (
        !title ||
        !content ||
        !user_id
    ) {

        return res.status(400).json({
            message:
                "Title, content and user_id are required"
        });

    }


    const numericUserId =
        Number(user_id);


    if (
        !Number.isInteger(numericUserId) ||
        numericUserId <= 0
    ) {

        return res.status(400).json({
            message:
                "Invalid user ID"
        });

    }


    const sql = `
        INSERT INTO posts
        (
            title,
            content,
            user_id
        )
        VALUES (?, ?, ?)
    `;


    db.query(
        sql,
        [
            title.trim(),
            content.trim(),
            numericUserId
        ],
        (err, result) => {

            if (err) {

                console.error(
                    "Create post error:",
                    err
                );

                return res.status(500).json({
                    message:
                        "Failed to create post",
                    error:
                        err.message
                });

            }


            res.status(201).json({

                message:
                    "Post created successfully",

                post_id:
                    result.insertId

            });

        }
    );

});


// ======================================================
// UPDATE POST
// ======================================================

router.put("/:id", (req, res) => {

    const postId =
        Number(req.params.id);


    const {
        title,
        content,
        user_id
    } = req.body;


    // Validate post ID

    if (
        !Number.isInteger(postId) ||
        postId <= 0
    ) {

        return res.status(400).json({
            message:
                "Invalid post ID"
        });

    }


    // Validate title/content/user

    if (
        !title ||
        !content ||
        !user_id
    ) {

        return res.status(400).json({
            message:
                "Title, content and user_id are required"
        });

    }


    const numericUserId =
        Number(user_id);


    if (
        !Number.isInteger(numericUserId) ||
        numericUserId <= 0
    ) {

        return res.status(400).json({
            message:
                "Invalid user ID"
        });

    }


    const sql = `
        UPDATE posts
        SET
            title = ?,
            content = ?
        WHERE
            id = ?
            AND user_id = ?
    `;


    db.query(
        sql,
        [
            title.trim(),
            content.trim(),
            postId,
            numericUserId
        ],
        (err, result) => {

            if (err) {

                console.error(
                    "Update post error:",
                    err
                );

                return res.status(500).json({
                    message:
                        "Failed to update post",
                    error:
                        err.message
                });

            }


            if (
                result.affectedRows === 0
            ) {

                return res.status(404).json({
                    message:
                        "Post not found or you are not the owner"
                });

            }


            res.json({
                message:
                    "Post updated successfully"
            });

        }
    );

});


// ======================================================
// DELETE POST
// ======================================================

router.delete("/:id", (req, res) => {

    const postId =
        Number(req.params.id);


    const {
        user_id
    } = req.body;


    // Validate post ID

    if (
        !Number.isInteger(postId) ||
        postId <= 0
    ) {

        return res.status(400).json({
            message:
                "Invalid post ID"
        });

    }


    // Validate user ID

    if (!user_id) {

        return res.status(400).json({
            message:
                "user_id is required"
        });

    }


    const numericUserId =
        Number(user_id);


    if (
        !Number.isInteger(numericUserId) ||
        numericUserId <= 0
    ) {

        return res.status(400).json({
            message:
                "Invalid user ID"
        });

    }


    const sql = `
        DELETE FROM posts
        WHERE
            id = ?
            AND user_id = ?
    `;


    db.query(
        sql,
        [
            postId,
            numericUserId
        ],
        (err, result) => {

            if (err) {

                console.error(
                    "Delete post error:",
                    err
                );

                return res.status(500).json({
                    message:
                        "Failed to delete post",
                    error:
                        err.message
                });

            }


            if (
                result.affectedRows === 0
            ) {

                return res.status(404).json({
                    message:
                        "Post not found or you are not the owner"
                });

            }


            res.json({
                message:
                    "Post deleted successfully"
            });

        }
    );

});


module.exports = router;
