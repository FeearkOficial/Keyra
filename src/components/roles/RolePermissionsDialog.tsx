import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Role } from "@/hooks/useRoles";
import { useRolePermissions } from "@/hooks/useRolePermissions";
import { ModuleName, PermissionAction } from "@/hooks/usePermissions";
import { Home, Users, DollarSign, FileText, Globe, Settings, UserCog } from "lucide-react";

const MODULES: Array<{
  name: ModuleName;
  label: string;
  icon: any;
  actions: Array<{ value: PermissionAction; label: string }>;
}> = [
  {
    name: "properties",
    label: "Imóveis",
    icon: Home,
    actions: [
      { value: "view", label: "Visualizar" },
      { value: "create", label: "Criar" },
      { value: "edit", label: "Editar" },
      { value: "delete", label: "Excluir" },
      { value: "export", label: "Exportar" },
    ],
  },
  {
    name: "clients",
    label: "Clientes",
    icon: Users,
    actions: [
      { value: "view", label: "Visualizar" },
      { value: "create", label: "Criar" },
      { value: "edit", label: "Editar" },
      { value: "delete", label: "Excluir" },
      { value: "export", label: "Exportar" },
    ],
  },
  {
    name: "financial",
    label: "Financeiro",
    icon: DollarSign,
    actions: [
      { value: "view", label: "Visualizar" },
      { value: "create", label: "Criar" },
      { value: "edit", label: "Editar" },
      { value: "delete", label: "Excluir" },
      { value: "export", label: "Exportar" },
    ],
  },
  {
    name: "reports",
    label: "Relatórios",
    icon: FileText,
    actions: [
      { value: "view", label: "Visualizar" },
      { value: "export", label: "Exportar" },
    ],
  },
  {
    name: "portal",
    label: "Portal",
    icon: Globe,
    actions: [
      { value: "view", label: "Visualizar" },
      { value: "edit", label: "Gerenciar" },
    ],
  },
  {
    name: "settings",
    label: "Configurações",
    icon: Settings,
    actions: [
      { value: "view", label: "Visualizar" },
      { value: "edit", label: "Editar" },
    ],
  },
  {
    name: "users",
    label: "Usuários",
    icon: UserCog,
    actions: [
      { value: "view", label: "Visualizar" },
      { value: "create", label: "Criar" },
      { value: "edit", label: "Editar" },
      { value: "delete", label: "Excluir" },
    ],
  },
];

export function RolePermissionsDialog({
  role,
  open,
  onOpenChange,
}: {
  role: Role;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { data: rolePermissions = [], updatePermissions } = useRolePermissions(role.id);
  const [permissions, setPermissions] = useState<
    Record<ModuleName, PermissionAction[]>
  >({} as any);

  useEffect(() => {
    if (rolePermissions.length > 0) {
      const permissionsMap: Record<ModuleName, PermissionAction[]> = {} as any;
      rolePermissions.forEach((rp) => {
        permissionsMap[rp.module as ModuleName] = rp.permissions;
      });
      setPermissions(permissionsMap);
    } else {
      // Initialize with empty arrays
      const emptyPermissions: Record<ModuleName, PermissionAction[]> = {} as any;
      MODULES.forEach((module) => {
        emptyPermissions[module.name] = [];
      });
      setPermissions(emptyPermissions);
    }
  }, [rolePermissions]);

  const togglePermission = (module: ModuleName, action: PermissionAction) => {
    setPermissions((prev) => {
      const modulePerms = prev[module] || [];
      const hasPermission = modulePerms.includes(action);

      return {
        ...prev,
        [module]: hasPermission
          ? modulePerms.filter((p) => p !== action)
          : [...modulePerms, action],
      };
    });
  };

  const handleSave = async () => {
    for (const module of MODULES) {
      await updatePermissions.mutateAsync({
        roleId: role.id,
        module: module.name,
        permissions: permissions[module.name] || [],
      });
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar Permissões: {role.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {MODULES.map((module) => {
            const Icon = module.icon;
            return (
              <div key={module.name} className="border-b pb-4 last:border-0">
                <div className="flex items-center gap-2 mb-3">
                  <Icon className="h-5 w-5" />
                  <h3 className="font-semibold">{module.label}</h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {module.actions.map((action) => (
                    <div key={action.value} className="flex items-center gap-2">
                      <Checkbox
                        id={`${module.name}-${action.value}`}
                        checked={
                          permissions[module.name]?.includes(action.value) || false
                        }
                        onCheckedChange={() =>
                          togglePermission(module.name, action.value)
                        }
                      />
                      <label
                        htmlFor={`${module.name}-${action.value}`}
                        className="text-sm cursor-pointer"
                      >
                        {action.label}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={updatePermissions.isPending}>
            {updatePermissions.isPending ? "Salvando..." : "Salvar Alterações"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
