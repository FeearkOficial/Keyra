import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import keyraLogo from "@/assets/keyra-logo.png";

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-secondary py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <img src={keyraLogo} alt="Keyra" className="h-12 w-auto mx-auto mb-4" />
          <h1 className="text-4xl font-bold mb-2">Termos de Serviço</h1>
          <p className="text-muted-foreground">Última atualização: {new Date().toLocaleDateString("pt-BR")}</p>
        </div>

        <Card className="mb-8">
          <CardContent className="pt-6 space-y-6">
            <section>
              <h2 className="text-2xl font-semibold mb-3">1. Introdução e Aceitação dos Termos</h2>
              <p className="text-muted-foreground">
                Bem-vindo à Keyra. Ao acessar e usar nossa plataforma, você concorda em cumprir e estar sujeito aos seguintes termos e condições de uso. Se você não concorda com qualquer parte destes termos, por favor, não use nossos serviços.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">2. Uso Permitido</h2>
              <p className="text-muted-foreground mb-2">
                Nossa plataforma fornece ferramentas para gestão imobiliária, incluindo:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                <li>Cadastro e gerenciamento de imóveis</li>
                <li>Gestão de clientes e leads</li>
                <li>Controle de contratos e documentos</li>
                <li>Gerenciamento financeiro e relatórios</li>
                <li>Ferramentas de comunicação e marketing</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">3. Responsabilidades do Usuário</h2>
              <p className="text-muted-foreground mb-2">
                Ao usar nossos serviços, você concorda em:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                <li>Fornecer informações corretas e atualizadas</li>
                <li>Manter a confidencialidade de suas credenciais de acesso</li>
                <li>Não violar direitos de terceiros ou leis aplicáveis</li>
                <li>Não usar a plataforma para fins ilegais ou fraudulentos</li>
                <li>Respeitar a propriedade intelectual da plataforma</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">4. Responsabilidades da Plataforma</h2>
              <p className="text-muted-foreground mb-2">
                Comprometemo-nos a:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                <li>Manter a disponibilidade do serviço na maior parte do tempo</li>
                <li>Proteger seus dados com medidas de segurança adequadas</li>
                <li>Fornecer suporte técnico conforme seu plano contratado</li>
                <li>Notificar sobre mudanças significativas no serviço</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">5. Política de Cobrança e Pagamento</h2>
              <p className="text-muted-foreground mb-2">
                <strong>Valores dos Planos:</strong> Os preços são estabelecidos conforme o plano escolhido e podem variar.
              </p>
              <p className="text-muted-foreground mb-2">
                <strong>Renovação Automática:</strong> As assinaturas são renovadas automaticamente no final de cada período de cobrança.
              </p>
              <p className="text-muted-foreground mb-2">
                <strong>Formas de Pagamento:</strong> Aceitamos cartões de crédito e outros métodos de pagamento especificados.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">6. Cancelamento e Reembolso</h2>
              <p className="text-muted-foreground mb-2">
                <strong>Como Cancelar:</strong> Você pode cancelar sua assinatura a qualquer momento através das configurações da conta.
              </p>
              <p className="text-muted-foreground mb-2">
                <strong>Política de Reembolso:</strong> Não oferecemos reembolsos para períodos já pagos, mas você pode continuar usando o serviço até o fim do período contratado.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">7. Propriedade Intelectual</h2>
              <p className="text-muted-foreground">
                Todos os direitos sobre o código, design, marca e conteúdo da plataforma são de propriedade exclusiva da Keyra. É proibida a cópia, modificação ou distribuição não autorizada de qualquer parte da plataforma.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">8. Limitação de Responsabilidade</h2>
              <p className="text-muted-foreground mb-2">
                A plataforma não se responsabiliza por:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                <li>Perda de dados causada por falhas técnicas ou ações do usuário</li>
                <li>Indisponibilidade temporária do serviço</li>
                <li>Decisões de negócios tomadas com base nos dados da plataforma</li>
                <li>Uso inadequado ou violação dos termos por terceiros</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">9. Alterações nos Termos</h2>
              <p className="text-muted-foreground">
                Reservamo-nos o direito de modificar estes termos a qualquer momento. Os usuários serão notificados sobre alterações significativas por email ou através da plataforma. O uso continuado após as alterações constitui aceitação dos novos termos.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">10. Contato para Suporte Jurídico</h2>
              <p className="text-muted-foreground">
                Para questões relacionadas aos termos de serviço, entre em contato:
              </p>
              <p className="text-muted-foreground mt-2">
                Email: <a href="mailto:juridico@redecorretor.com" className="text-primary hover:underline">juridico@redecorretor.com</a>
              </p>
            </section>
          </CardContent>
        </Card>

        <div className="text-center space-x-4">
          <Link to="/">
            <Button variant="outline">Voltar para Início</Button>
          </Link>
          <Link to="/auth">
            <Button>Acessar Plataforma</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
