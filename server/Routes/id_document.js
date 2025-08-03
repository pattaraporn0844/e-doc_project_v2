const express = require("express");
const router = express.Router();
const id_document = require("../Controllers/ID_document");

// ✅ ดึงข้อมูลเอกสารตาม document_id
router.get("/documents/:id",id_document.getDocumentById);

module.exports = router;
