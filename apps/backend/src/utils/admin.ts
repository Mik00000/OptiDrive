// Fails closed: without ADMIN_EMAIL nobody is an admin.
export const isAdminEmail = (email: string): boolean => {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return !!adminEmail && email.toLowerCase() === adminEmail;
};
