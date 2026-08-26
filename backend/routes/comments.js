const express = require("express");
const db = require("../db");

const router = express.Router();

console.log("COMMENTS ROUTE LOADED");


// ==========================================
// GET COMMENTS
// ==========================================

router.get("/:postId", (req, res) => {

    const postId = req.params.postId;

    const sql = `
        SELECT
            comments.id,
            comments.post_id,
            comments.user_id,
            comments.comment,
            comments.created_at,
            users.name AS author_name
        FROM comments
        JOIN users
            ON comments.user_id = users.id
        WHERE comments.post_id = ?
        ORDER BY comments.created_at ASC
    `;

    db.query(sql, [postId], (err, results) => {

        if (err) {

            console.error("Get comments error:", err);

            return res.status(500).json({
                message: "Database error",
                error: err.message
            });

        }

        res.json(results);

    });

});


// ==========================================
// ADD COMMENT
// ==========================================

router.post("/", (req, res) => {

    const { post_id, user_id, comment } = req.body;

    console.log("Add comment:", {
        post_id,
        user_id,
        comment
    });

    if (!post_id || !user_id || !comment) {

        return res.status(400).json({
            message: "All fields are required"
        });

    }

    // Check post exists
    const checkPost = `
        SELECT id
        FROM posts
        WHERE id = ?
    `;

    db.query(checkPost, [post_id], (err, posts) => {

        if (err) {

            console.error("Post check error:", err);

            return res.status(500).json({
                message: "Database error",
                error: err.message
            });

        }

        if (posts.length === 0) {

            return res.status(404).json({
                message: "Post not found"
            });

        }

        // Check user exists
        const checkUser = `
            SELECT id
            FROM users
            WHERE id = ?
        `;

        db.query(checkUser, [user_id], (err, users) => {

            if (err) {

                console.error("User check error:", err);

                return res.status(500).json({
                    message: "Database error",
                    error: err.message
                });

            }

            if (users.length === 0) {

                return res.status(404).json({
                    message: "User not found"
                });

            }

            const sql = `
                INSERT INTO comments
                (post_id, user_id, comment)
                VALUES (?, ?, ?)
            `;

            db.query(
                sql,
                [post_id, user_id, comment],
                (err, result) => {

                    if (err) {

                        console.error(
                            "Add comment error:",
                            err
                        );

                        return res.status(500).json({
                            message: "Failed to add comment",
                            error: err.message
                        });

                    }

                    res.status(201).json({

                        message:
                            "Comment added successfully",

                        commentId:
                            result.insertId

                    });

                }
            );

        });

    });

});


// ==========================================
// UPDATE COMMENT
// ==========================================

router.put("/:id", (req, res) => {

    const commentId = req.params.id;

    const { user_id, comment } = req.body;

    if (!user_id || !comment) {

        return res.status(400).json({
            message: "User ID and comment are required"
        });

    }

    const sql = `
        UPDATE comments
        SET comment = ?
        WHERE id = ? AND user_id = ?
    `;

    db.query(
        sql,
        [comment, commentId, user_id],
        (err, result) => {

            if (err) {

                console.error(
                    "Update comment error:",
                    err
                );

                return res.status(500).json({
                    message: "Failed to update comment",
                    error: err.message
                });

            }

            if (result.affectedRows === 0) {

                return res.status(404).json({
                    message:
                        "Comment not found or you are not the owner"
                });

            }

            res.json({
                message: "Comment updated successfully"
            });

        }
    );

});


// ==========================================
// DELETE COMMENT
// ==========================================

router.delete("/:id", (req, res) => {

    const commentId = req.params.id;

    const { user_id } = req.body;

    if (!user_id) {

        return res.status(400).json({
            message: "User ID is required"
        });

    }

    const sql = `
        DELETE FROM comments
        WHERE id = ? AND user_id = ?
    `;

    db.query(
        sql,
        [commentId, user_id],
        (err, result) => {

            if (err) {

                console.error(
                    "Delete comment error:",
                    err
                );

                return res.status(500).json({
                    message: "Failed to delete comment",
                    error: err.message
                });

            }

            if (result.affectedRows === 0) {

                return res.status(404).json({
                    message:
                        "Comment not found or you are not the owner"
                });

            }

            res.json({
                message: "Comment deleted successfully"
            });

        }
    );

});


module.exports = router;
