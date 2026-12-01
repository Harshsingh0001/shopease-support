import { Router } from "express";
import {
  handleSuperAdminLogin,
  handleGetSuperAdminStatus,
  handleSuperAdminToggle,
  handleToggleBypassKey,
  handleUpdateAnnouncement,
  handleSuperAdminLogout,
} from "../controllers/superAdminController.js";

const router = Router();

router.post("/login", handleSuperAdminLogin);
router.get("/status", handleGetSuperAdminStatus);
router.post("/toggle", handleSuperAdminToggle);
router.post("/toggle-bypass-key", handleToggleBypassKey);
router.post("/bypass-key", handleToggleBypassKey);
router.post("/announcement", handleUpdateAnnouncement);
router.post("/logout", handleSuperAdminLogout);

export default router;
