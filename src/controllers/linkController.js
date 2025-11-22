import express from "express";
import {
  createNewLink,
  listLinks,
  linkStats,
  removeLink,
} from "../controllers/linkController.js";

const router = express.Router();

// Page to create a new short link
router.get("/create", (req, res) => {
  res.render("create");
});

// API route to create a link
router.post("/create", createNewLink);

// List all links
router.get("/links", listLinks);

// Stats page for a shortcode
router.get("/code/:shortcode", linkStats);

// Delete a link
router.delete("/links/:shortcode", removeLink);

export default router;
