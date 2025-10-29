import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Shield } from "lucide-react";
import keyraLogo from "@/assets/keyra-logo.png";

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-secondary py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <img src={keyraLogo} alt="Keyra" className="h-12 w-auto" />
            <Shield className="h-12 w-12 text-primary" />
          </div>
          <h1 className="text-4xl font-bold mb-2">Política de Privacidade</h1>
          <p className="text-muted-foreground">Última atualização: {new Date().toLocaleDateString("pt-BR")}</p>
        </div>

        <Card className="mb-8">
          <CardContent className="pt-6 space-y-6">
            <section>
              <h2 className="text-2xl font-semibold mb-3">1. Introdução e Compromisso com Privacidade</h2>
              <p className="text-muted-foreground">
                A Keyra está comprometida em proteger sua privacidade e garantir a segurança de seus dados pessoais. Esta política descreve como coletamos, usamos, armazenamos e protegemos suas informações, em conformidade com a Lei Geral de Proteção de Dados (LGPD).
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">2. Dados Coletados</h2>
              
              <h3 className="text-xl font-semibold mb-2 mt-4">2.1 Dados Cadastrais</h3>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                <li>Nome completo</li>
                <li>Email</li>
                <li>Telefone</li>
                <li>CNPJ da empresa</li>
                <li>Endereço comercial</li>
                <li>Função/cargo</li>
              </ul>

              <h3 className="text-xl font-semibold mb-2 mt-4">2.2 Dados Técnicos</h3>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                <li>Endereço IP</li>
                <li>Tipo de navegador e dispositivo</li>
                <li>Cookies e tecnologias de rastreamento</li>
                <li>Logs de acesso e atividades na plataforma</li>
              </ul>

              <h3 className="text-xl font-semibold mb-2 mt-4">2.3 Dados Financeiros</h3>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                <li>Plano contratado</li>
                <li>Histórico de pagamentos</li>
                <li>Informações de cobrança (processadas por gateways seguros)</li>
              </ul>

              <h3 className="text-xl font-semibold mb-2 mt-4">2.4 Dados de Negócios</h3>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                <li>Informações de imóveis cadastrados</li>
                <li>Dados de clientes e contratos</li>
                <li>Documentos e anexos carregados</li>
                <li>Histórico de transações financeiras</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">3. Finalidade do Uso dos Dados</h2>
              <p className="text-muted-foreground mb-2">
                Utilizamos seus dados para:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                <li>Prestar os serviços contratados</li>
                <li>Gerenciar sua conta e assinatura</li>
                <li>Processar pagamentos e emitir faturas</li>
                <li>Melhorar a plataforma e desenvolver novos recursos</li>
                <li>Comunicar sobre atualizações, mudanças e novidades</li>
                <li>Fornecer suporte técnico</li>
                <li>Cumprir obrigações legais e regulatórias</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">4. Armazenamento e Segurança</h2>
              <p className="text-muted-foreground mb-2">
                <strong>Infraestrutura:</strong> Seus dados são armazenados em servidores seguros fornecidos por Supabase e AWS, com redundância e backups regulares.
              </p>
              <p className="text-muted-foreground mb-2">
                <strong>Criptografia:</strong> Utilizamos SSL/TLS para criptografar dados em trânsito e criptografia em repouso para proteger informações sensíveis.
              </p>
              <p className="text-muted-foreground mb-2">
                <strong>Controle de Acesso:</strong> Implementamos controles rigorosos de acesso baseados em função (RLS - Row Level Security) para garantir que apenas usuários autorizados possam acessar dados específicos.
              </p>
              <p className="text-muted-foreground">
                <strong>Monitoramento:</strong> Realizamos monitoramento contínuo de segurança e auditorias regulares para identificar e mitigar vulnerabilidades.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">5. Compartilhamento com Terceiros</h2>
              
              <h3 className="text-xl font-semibold mb-2 mt-4">5.1 Quando Compartilhamos</h3>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                <li><strong>Gateway de Pagamento:</strong> Informações de cobrança são compartilhadas com processadores de pagamento certificados (quando o sistema de pagamento estiver implementado)</li>
                <li><strong>Autoridades Legais:</strong> Podemos divulgar dados quando legalmente obrigados ou para proteger direitos legais</li>
                <li><strong>Prestadores de Serviços:</strong> Compartilhamos com provedores de infraestrutura (AWS, Supabase) sob acordos de confidencialidade</li>
              </ul>

              <h3 className="text-xl font-semibold mb-2 mt-4">5.2 Quando NÃO Compartilhamos</h3>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                <li>Não vendemos seus dados para terceiros</li>
                <li>Não compartilhamos dados para fins de marketing sem seu consentimento</li>
                <li>Não divulgamos informações confidenciais de negócios</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">6. Direitos do Usuário (LGPD)</h2>
              <p className="text-muted-foreground mb-2">
                De acordo com a LGPD, você tem os seguintes direitos:
              </p>
              
              <h3 className="text-xl font-semibold mb-2 mt-4">6.1 Acesso aos Dados</h3>
              <p className="text-muted-foreground ml-4">
                Você pode solicitar uma cópia completa de todos os dados que mantemos sobre você.
              </p>

              <h3 className="text-xl font-semibold mb-2 mt-4">6.2 Correção de Dados</h3>
              <p className="text-muted-foreground ml-4">
                Você pode atualizar ou corrigir dados incorretos ou desatualizados através das configurações da conta.
              </p>

              <h3 className="text-xl font-semibold mb-2 mt-4">6.3 Exclusão de Dados (Direito ao Esquecimento)</h3>
              <p className="text-muted-foreground ml-4">
                Você pode solicitar a exclusão de seus dados pessoais, salvo quando houver obrigação legal de retenção.
              </p>

              <h3 className="text-xl font-semibold mb-2 mt-4">6.4 Portabilidade de Dados</h3>
              <p className="text-muted-foreground ml-4">
                Você pode solicitar a exportação de seus dados em formato estruturado e legível por máquina.
              </p>

              <h3 className="text-xl font-semibold mb-2 mt-4">6.5 Revogação de Consentimento</h3>
              <p className="text-muted-foreground ml-4">
                Você pode revogar o consentimento para processamento de dados a qualquer momento.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">7. Cookies e Rastreamento</h2>
              <p className="text-muted-foreground mb-2">
                <strong>Tipos de Cookies:</strong> Utilizamos cookies essenciais para funcionamento da plataforma, cookies de desempenho para melhorar a experiência e cookies de preferências para lembrar suas configurações.
              </p>
              <p className="text-muted-foreground">
                <strong>Como Desabilitar:</strong> Você pode desabilitar cookies nas configurações do seu navegador, mas isso pode afetar algumas funcionalidades da plataforma.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">8. Retenção de Dados</h2>
              <p className="text-muted-foreground mb-2">
                <strong>Prazo de Armazenamento:</strong> Mantemos seus dados pelo tempo necessário para prestar os serviços e cumprir obrigações legais (geralmente 5 anos após o cancelamento).
              </p>
              <p className="text-muted-foreground">
                <strong>Exclusão Após Cancelamento:</strong> Após o período de retenção legal, seus dados serão permanentemente excluídos, salvo dados anonimizados para fins estatísticos.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">9. Transferência Internacional de Dados</h2>
              <p className="text-muted-foreground">
                Seus dados podem ser armazenados e processados em servidores localizados fora do Brasil. Garantimos que todas as transferências sejam realizadas com garantias adequadas de proteção, conforme exigido pela LGPD.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">10. Alterações na Política</h2>
              <p className="text-muted-foreground">
                Podemos atualizar esta política periodicamente. Alterações significativas serão notificadas por email ou através de aviso na plataforma. A versão atualizada será sempre disponibilizada nesta página.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-3">11. Contato para Questões de Privacidade</h2>
              <p className="text-muted-foreground mb-2">
                Para exercer seus direitos ou esclarecer dúvidas sobre privacidade:
              </p>
              <div className="ml-4 space-y-2">
                <p className="text-muted-foreground">
                  <strong>Email:</strong> <a href="mailto:privacidade@redecorretor.com" className="text-primary hover:underline">privacidade@redecorretor.com</a>
                </p>
                <p className="text-muted-foreground">
                  <strong>Encarregado de Dados (DPO):</strong> <a href="mailto:dpo@redecorretor.com" className="text-primary hover:underline">dpo@redecorretor.com</a>
                </p>
              </div>
            </section>

            <section className="bg-muted/50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                Compromisso com a LGPD
              </h3>
              <p className="text-muted-foreground text-sm">
                A Keyra está em total conformidade com a Lei Geral de Proteção de Dados (LGPD - Lei nº 13.709/2018) e adota todas as medidas técnicas e organizacionais necessárias para garantir a proteção de seus dados pessoais.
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
