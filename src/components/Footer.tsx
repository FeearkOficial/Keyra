import { Link } from "react-router-dom";
import { Mail, Phone } from "lucide-react";
import keyraLogo from "@/assets/keyra-logo.png";

export default function Footer() {
  return (
    <footer className="bg-sidebar text-sidebar-foreground">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Sobre */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <img src={keyraLogo} alt="Keyra" className="h-6 w-auto" />
              <span className="text-lg font-bold">Keyra</span>
            </div>
            <p className="text-sidebar-foreground/80 text-sm">
              Plataforma completa de gestão imobiliária para corretores e imobiliárias.
            </p>
          </div>

          {/* Links Legais */}
          <div>
            <h3 className="text-sm font-semibold mb-4">Legal</h3>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/terms"
                  className="text-sidebar-foreground/80 hover:text-sidebar-foreground text-sm transition-colors"
                >
                  Termos de Serviço
                </Link>
              </li>
              <li>
                <Link
                  to="/privacy"
                  className="text-sidebar-foreground/80 hover:text-sidebar-foreground text-sm transition-colors"
                >
                  Política de Privacidade
                </Link>
              </li>
            </ul>
          </div>

          {/* Suporte */}
          <div>
            <h3 className="text-sm font-semibold mb-4">Suporte</h3>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/plans"
                  className="text-sidebar-foreground/80 hover:text-sidebar-foreground text-sm transition-colors"
                >
                  Planos e Preços
                </Link>
              </li>
              <li>
                <a
                  href="mailto:suporte@redecorretor.com"
                  className="text-sidebar-foreground/80 hover:text-sidebar-foreground text-sm transition-colors flex items-center gap-2"
                >
                  <Mail className="h-4 w-4" />
                  suporte@redecorretor.com
                </a>
              </li>
            </ul>
          </div>

          {/* Contato */}
          <div>
            <h3 className="text-sm font-semibold mb-4">Contato</h3>
            <ul className="space-y-2">
              {/* <li className="text-sidebar-foreground/80 text-sm flex items-center gap-2">
                <Phone className="h-4 w-4" />
                (11) 3000-0000
              </li> */}
              <li>
                <a
                  href="mailto:contato@redecorretor.com"
                  className="text-sidebar-foreground/80 hover:text-sidebar-foreground text-sm transition-colors flex items-center gap-2"
                >
                  <Mail className="h-4 w-4" />
                  contato@redecorretor.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-sidebar-border">
          <p className="text-sidebar-foreground/60 text-sm text-center">
            © {new Date().getFullYear()} Keyra. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
