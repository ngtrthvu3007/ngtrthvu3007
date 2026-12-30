// The repository is public, so the real address of the admin is only in the environment
export const adminPath = `/${process.env.NEXT_PUBLIC_ADMIN_PATH || "admin"}/`;

export const adminData = "/api/admin/";
// Asked for by the server page and by the browser, and only the same address is loaded once
export const startAddress = `${adminData}start/`;
