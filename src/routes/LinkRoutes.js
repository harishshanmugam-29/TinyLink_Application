// src/routes/linkRoutes.js
import express from "express";
import db from "../config/db.js";
import { nanoid } from "nanoid";

const router = express.Router();

// ----------------------------
// NORMAL WEB PAGES
// ----------------------------

// Home page: list all links
router.get("/", async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM links ORDER BY created_at DESC");
    res.render("home", { links: result.rows });
  } catch (err) {
    console.error(err);
    res.render("error", { message: "Unable to load homepage" });
  }
});

router.post("/create", async (req, res) => {
  const { targeturl, shortcode } = req.body;
  const sc = shortcode?.trim() || nanoid(6);

  // Check duplicate
  const existing = await db.query("SELECT * FROM links WHERE shortcode=$1", [sc]);
  if (existing.rowCount > 0) {
    const links = await db.query("SELECT * FROM links ORDER BY created_at DESC");
    return res.render("create", { message: "Shortcode exists", links: links.rows });
  }

  await db.query("INSERT INTO links (shortcode, targeturl) VALUES ($1, $2)", [sc, targeturl]);

  // Redirect back to /create so table shows updated links
  res.redirect("/create");
});


// Stats page: show clicks for a shortcode
router.get("/code/:shortcode", async (req, res) => {
  const { shortcode } = req.params;
  try {
    const result = await db.query("SELECT * FROM links WHERE shortcode=$1", [shortcode]);
    if (result.rowCount === 0) return res.render("error", { message: "Link not found" });

    res.render("stats", { link: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.render("error", { message: "Server error" });
  }
});

// ----------------------------
// API ROUTES
// ----------------------------

// List all links (JSON)
router.get("/api/links", async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM links ORDER BY created_at DESC");
    res.json({ links: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
});

// Create new short link
router.post("/api/links", async (req, res) => {
  try {
    const { targeturl, shortcode } = req.body;
    if (!targeturl) return res.status(400).json({ error: "targeturl required" });

    const sc = shortcode?.trim() || nanoid(6);

    // Check duplicate
    const existing = await db.query("SELECT * FROM links WHERE shortcode=$1", [sc]);
    if (existing.rowCount > 0) return res.status(409).json({ error: "Shortcode already exists" });

    const insert = await db.query(
      "INSERT INTO links (shortcode, targeturl) VALUES ($1, $2) RETURNING *",
      [sc, targeturl]
    );

    res.status(201).json(insert.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
});

// Delete a link by ID
router.delete("/api/links/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const del = await db.query("DELETE FROM links WHERE id=$1 RETURNING *", [id]);

    if (del.rowCount === 0) return res.status(404).json({ error: "Link not found" });

    res.json({ message: "Deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
});

// ----------------------------
// REDIRECT ROUTE
// ----------------------------

router.get("/:shortcode", async (req, res) => {
  const { shortcode } = req.params;
  try {
    const result = await db.query("SELECT * FROM links WHERE shortcode=$1", [shortcode]);
    if (result.rowCount === 0) return res.render("error", { message: "Short link not found" });

    const link = result.rows[0];

    // Increment clicks
    await db.query(
      "UPDATE links SET clicks=clicks+1, last_clicked=NOW() WHERE shortcode=$1",
      [shortcode]
    );

    res.redirect(link.targeturl);
  } catch (err) {
    console.error(err);
    res.render("error", { message: "Server error" });
  }
});

export default router;
