const express = require("express");
const router = express.Router();
const { dataRole, dataUser } = require("../utils/data");

const nowISO = () => new Date().toISOString();

router.get("/", (req, res) => {
  res.json({ success: true, data: dataUser });
});

router.get("/:username", (req, res) => {
  const user = dataUser.find((u) => u.username === req.params.username);
  if (!user) return res.status(404).json({ success: false, message: "User not found" });
  res.json({ success: true, data: user });
});

router.post("/", (req, res) => {
  const { username, password, email, fullName, avatarUrl, status, loginCount, roleId } = req.body || {};
  if (!username || !password || !email) {
    return res.status(400).json({ success: false, message: "username, password, email are required" });
  }
  if (dataUser.some((u) => u.username === username)) {
    return res.status(409).json({ success: false, message: "Username already exists" });
  }

  let role = null;
  if (roleId) {
    const r = dataRole.find((x) => x.id === roleId);
    if (!r) return res.status(400).json({ success: false, message: "roleId is invalid" });
    role = { id: r.id, name: r.name, description: r.description };
  }

  const user = {
    username,
    password,
    email,
    fullName: fullName || "",
    avatarUrl: avatarUrl || "",
    status: status ?? true,
    loginCount: loginCount ?? 0,
    role,
    creationAt: nowISO(),
    updatedAt: nowISO(),
  };

  dataUser.push(user);
  res.status(201).json({ success: true, data: user });
});

router.put("/:username", (req, res) => {
  const user = dataUser.find((u) => u.username === req.params.username);
  if (!user) return res.status(404).json({ success: false, message: "User not found" });

  const { password, email, fullName, avatarUrl, status, loginCount, roleId } = req.body || {};

  if (password !== undefined) user.password = password;
  if (email !== undefined) user.email = email;
  if (fullName !== undefined) user.fullName = fullName;
  if (avatarUrl !== undefined) user.avatarUrl = avatarUrl;
  if (status !== undefined) user.status = status;
  if (loginCount !== undefined) user.loginCount = loginCount;

  if (roleId !== undefined) {
    if (roleId === null || roleId === "") {
      user.role = null;
    } else {
      const r = dataRole.find((x) => x.id === roleId);
      if (!r) return res.status(400).json({ success: false, message: "roleId is invalid" });
      user.role = { id: r.id, name: r.name, description: r.description };
    }
  }

  user.updatedAt = nowISO();
  res.json({ success: true, data: user });
});

router.delete("/:username", (req, res) => {
  const idx = dataUser.findIndex((u) => u.username === req.params.username);
  if (idx === -1) return res.status(404).json({ success: false, message: "User not found" });

  const deleted = dataUser.splice(idx, 1)[0];
  res.json({ success: true, data: deleted });
});

module.exports = router;