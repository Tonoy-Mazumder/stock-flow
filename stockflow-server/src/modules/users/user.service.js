import bcrypt from "bcryptjs";
import User from "../auth/auth.model.js";

const fail = (message, statusCode) => Object.assign(new Error(message), { statusCode });

export const getStaffService = () => User.find({ role: "staff" }).sort({ createdAt: -1 });

export const createStaffService = async ({ name, email, password }) => {
  if (!password || password.length < 6) throw fail("Password must be at least 6 characters", 400);

  const user = await User.create({ name, email, password: await bcrypt.hash(password, 12), role: "staff" });
  return { _id: user._id, name: user.name, email: user.email, role: user.role };
};

// The role condition means an admin account can never be deleted here
export const deleteStaffService = async (id) => {
  const user = await User.findOneAndDelete({ _id: id, role: "staff" });
  if (!user) throw fail("Staff member not found", 404);
};
