const router = require("express").Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const SECRET = "12345";

router.post("/register", async (req, res) => {
  const { email, password } = req.body;

  const hash = await bcrypt.hash(password, 10);

  const user = await User.create({
    email,
    password: hash,
  });

  res.json(user);
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (!user) return res.json("No user");

  const ok = await bcrypt.compare(password, user.password);

  if (!ok) return res.json("Wrong");

  const token = jwt.sign({ id: user._id }, SECRET);

  res.json({ token, email });
});

module.exports = router;