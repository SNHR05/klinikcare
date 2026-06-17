const express = require("express");
const path = require("path");
const session = require("express-session");
const routes = require("./routes");

const app = express();
const rootDir = path.join(__dirname, "..");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  session({
    secret: process.env.SESSION_SECRET || "fallback-session-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 8,
    },
  }),
);
app.use("/js", express.static(path.join(rootDir, "js")));

app.use("/", routes);
app.use(express.static(path.join(__dirname, "..", "public")));

module.exports = app;
