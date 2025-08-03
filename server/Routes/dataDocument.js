const express = require("express");
const router = express.Router();
const documentController = require("../Controllers/dataDocument");



// ✅ ดึงข้อมูลจาก `document` + `documentdetails`
router.get("/documents", documentController.getAllDocumentsWithDetails);

module.exports = router;