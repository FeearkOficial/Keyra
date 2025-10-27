export const TEAM_PROFILES = {
  "Administrador": {
    description: "Acesso total ao sistema",
    permissions: {
      properties: ["view", "create", "edit", "delete", "export"],
      clients: ["view", "create", "edit", "delete", "export"],
      financial: ["view", "create", "edit", "delete", "export"],
      reports: ["view", "export"],
      portal: ["view", "create", "edit", "delete"],
      settings: ["view", "edit"],
      users: ["view", "create", "edit", "delete"],
    },
  },
  "Gestor Comercial": {
    description: "Gestão de imóveis, clientes e relatórios",
    permissions: {
      properties: ["view", "create", "edit", "delete"],
      clients: ["view", "create", "edit", "delete"],
      financial: [],
      reports: ["view"],
      portal: ["view"],
      settings: [],
      users: [],
    },
  },
  "Financeiro": {
    description: "Controle financeiro e relatórios",
    permissions: {
      properties: ["view"],
      clients: ["view"],
      financial: ["view", "create", "edit", "delete", "export"],
      reports: ["view", "export"],
      portal: [],
      settings: [],
      users: [],
    },
  },
  "Corretor": {
    description: "Visualização e edição parcial de imóveis e clientes",
    permissions: {
      properties: ["view", "edit"],
      clients: ["view", "create", "edit"],
      financial: [],
      reports: ["view"],
      portal: ["view"],
      settings: [],
      users: [],
    },
  },
};
