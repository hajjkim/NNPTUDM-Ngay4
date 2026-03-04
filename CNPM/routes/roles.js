const express = require("express");
const router = express.Router();
const { dataRole, dataUser } = require("../utils/data");

const nowISO = () => new Date().toISOString();

router.get("/", (req, res) => {
  res.json({ success: true, data: dataRole });
});

router.get("/:id", (req, res) => {
  const role = dataRole.find((r) => r.id === req.params.id);
  if (!role) return res.status(404).json({ success: false, message: "Role not found" });
  res.json({ success: true, data: role });
});

router.get("/:id/users", (req, res) => {
  const role = dataRole.find((r) => r.id === req.params.id);
  if (!role) return res.status(404).json({ success: false, message: "Role not found" });

  const users = dataUser.filter((u) => u.role?.id === role.id);
  res.json({ success: true, role, users, total: users.length });
});

router.post("/", (req, res) => {
  const { id, name, description } = req.body || {};
  if (!id || !name) return res.status(400).json({ success: false, message: "id and name are required" });

  if (dataRole.some((r) => r.id === id)) {
    return res.status(409).json({ success: false, message: "Role id already exists" });
  }

  const role = {
    id,
    name,
    description: description || "",
    creationAt: nowISO(),
    updatedAt: nowISO(),
  };
  dataRole.push(role);
  res.status(201).json({ success: true, data: role });
});

router.put("/:id", (req, res) => {
  const role = dataRole.find((r) => r.id === req.params.id);
  if (!role) return res.status(404).json({ success: false, message: "Role not found" });

  const { name, description } = req.body || {};
  if (name !== undefined) role.name = name;
  if (description !== undefined) role.description = description;
  role.updatedAt = nowISO();

  dataUser.forEach((u) => {
    if (u.role?.id === role.id) {
      u.role.name = role.name;
      u.role.description = role.description;
      u.updatedAt = nowISO();
    }
  });

  res.json({ success: true, data: role });
});

router.delete("/:id", (req, res) => {
  const idx = dataRole.findIndex((r) => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: "Role not found" });

  const deleted = dataRole.splice(idx, 1)[0];

  dataUser.forEach((u) => {
    if (u.role?.id === deleted.id) {
      u.role = null;
      u.updatedAt = nowISO();
    }
  });

  res.json({ success: true, data: deleted });
});

module.exports = router;