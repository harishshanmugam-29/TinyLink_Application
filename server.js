import express from "express";
import { engine } from "express-handlebars";
import path from "path";
import dotenv from "dotenv";
import linkRoutes from "./src/routes/LinkRoutes.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(process.cwd(), "src/public")));

// HBS setup
app.engine(
  "hbs",
  engine({
    extname: ".hbs",
    defaultLayout: "main",
    layoutsDir: path.join(process.cwd(), "src/views/layouts"),
  })
);
app.set("view engine", "hbs");
app.set("views", path.join(process.cwd(), "src/views"));

// Routes
app.use("/", linkRoutes);

// Start server
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
