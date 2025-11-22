export default function validateUrl(req, res, next) {
  const { target_url } = req.body;

  try {
    new URL(target_url);
    next();
  } catch (e) {
    return res.status(400).json({ message: "Invalid URL" });
  }
}
