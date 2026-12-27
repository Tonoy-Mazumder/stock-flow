import { getStaffService, createStaffService, deleteStaffService } from "./user.service.js";

// Express 5 sends errors from async functions to the error middleware
export const getStaff = async (req, res) => {
  res.json({ success: true, data: await getStaffService() });
};

export const createStaff = async (req, res) => {
  res.status(201).json({ success: true, data: await createStaffService(req.body) });
};

export const deleteStaff = async (req, res) => {
  await deleteStaffService(req.params.id);
  res.json({ success: true, message: "Staff deleted" });
};
