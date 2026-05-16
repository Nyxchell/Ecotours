import crypto from "crypto";

export const generateSalt = () => {
  return crypto.randomBytes(32).toString("hex");
};

export const generatePasswordHash = (password, salt) => {
  return crypto
    .pbkdf2Sync(password, salt, 100000, 64, "sha512")
    .toString("hex");
};

export const comparePassword = (password, hash, salt) => {
  return (
    crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex") ===
    hash
  );
};
