const USER_ROLES = {
  USER: "user",
  ADMIN: "admin",
  EDITOR: "editor",
  MANAGER: "manager",
  INVENTORY_MANAGER: "inventoryManager",
  DELIVERY_MAN: "deliveryMan",
  ACCOUNTANT: "accountant",
};

const ROLE_VALUES = Object.values(USER_ROLES);

module.exports = {
  USER_ROLES,
  ROLE_VALUES,
};
