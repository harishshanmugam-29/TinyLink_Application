import db from "../config/db.js";

export const createLink = async (shortcode, targetUrl) => {
  return db.query(
    "INSERT INTO links (shortcode, targeturl) VALUES ($1, $2) RETURNING *",
    [shortcode, targetUrl]
  );
};

export const findByShortcode = async (shortcode) => {
  return db.query("SELECT * FROM links WHERE shortcode = $1", [shortcode]);
};

export const deleteLink = async (shortcode) => {
  return db.query("DELETE FROM links WHERE shortcode = $1", [shortcode]);
};

export const getAllLinks = () => {
  return db.query("SELECT * FROM links ORDER BY created_at DESC");
};
