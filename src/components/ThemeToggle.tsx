import { useTheme } from "next-themes";
import { Moon, Sun, Monitor } from "lucide-react";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="space-y-4">
      <div>
        <Label className="text-base">Tema do Sistema</Label>
        <p className="text-sm text-muted-foreground mt-1">
          Escolha como o Rede Corretor deve aparecer
        </p>
      </div>

      <RadioGroup value={theme} onValueChange={setTheme}>
        <div className="grid gap-3">
          {/* Modo Claro */}
          <label
            htmlFor="theme-light"
            className="flex items-center justify-between rounded-lg border-2 border-muted p-4 hover:border-primary cursor-pointer transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary/5"
          >
            <div className="flex items-center gap-3">
              <Sun className="h-5 w-5" />
              <div>
                <div className="font-medium">Modo Claro</div>
                <div className="text-sm text-muted-foreground">
                  Interface clara e profissional
                </div>
              </div>
            </div>
            <RadioGroupItem value="light" id="theme-light" />
          </label>

          {/* Modo Escuro */}
          <label
            htmlFor="theme-dark"
            className="flex items-center justify-between rounded-lg border-2 border-muted p-4 hover:border-primary cursor-pointer transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary/5"
          >
            <div className="flex items-center gap-3">
              <Moon className="h-5 w-5" />
              <div>
                <div className="font-medium">Modo Escuro</div>
                <div className="text-sm text-muted-foreground">
                  Reduz o cansaço visual
                </div>
              </div>
            </div>
            <RadioGroupItem value="dark" id="theme-dark" />
          </label>

          {/* Modo Automático */}
          <label
            htmlFor="theme-system"
            className="flex items-center justify-between rounded-lg border-2 border-muted p-4 hover:border-primary cursor-pointer transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary/5"
          >
            <div className="flex items-center gap-3">
              <Monitor className="h-5 w-5" />
              <div>
                <div className="font-medium">Automático</div>
                <div className="text-sm text-muted-foreground">
                  Segue a preferência do sistema operacional
                </div>
              </div>
            </div>
            <RadioGroupItem value="system" id="theme-system" />
          </label>
        </div>
      </RadioGroup>

      <div className="rounded-lg bg-muted p-3 text-sm">
        <p className="text-muted-foreground">
          💡 <strong>Dica:</strong> O modo escuro é ideal para trabalhar à noite ou em ambientes com pouca luz.
        </p>
      </div>
    </div>
  );
}
