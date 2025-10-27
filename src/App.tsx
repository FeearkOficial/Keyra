import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { CompanyGate } from "@/components/CompanyGate";
import { SubscriptionGuard } from "@/components/SubscriptionGuard";
import { InactiveUserGuard } from "@/components/InactiveUserGuard";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import Properties from "./pages/Properties";
import Clients from "./pages/Clients";
import ClientDetails from "./pages/ClientDetails";
import Contracts from "./pages/Contracts";
import Financial from "./pages/Financial";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import Plans from "./pages/Plans";
import PaymentSuccess from "./pages/PaymentSuccess";
import TermsOfService from "./pages/TermsOfService";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import SubscriptionExpired from "./pages/SubscriptionExpired";
import TeamManagement from "./pages/TeamManagement";
import RolesManagement from "./pages/RolesManagement";
import AcceptInvitation from "./pages/AcceptInvitation";
import ClientPortal from "./pages/ClientPortal";
import Payroll from "./pages/Payroll";
import About from "./pages/About";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/accept-invitation" element={<AcceptInvitation />} />
            <Route path="/terms" element={<TermsOfService />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/subscription-expired" element={<ProtectedRoute><SubscriptionExpired /></ProtectedRoute>} />
            <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />
            <Route path="/plans" element={<ProtectedRoute><CompanyGate><Plans /></CompanyGate></ProtectedRoute>} />
            <Route path="/payment-success" element={<ProtectedRoute><CompanyGate><PaymentSuccess /></CompanyGate></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><InactiveUserGuard><CompanyGate><SubscriptionGuard><Dashboard /></SubscriptionGuard></CompanyGate></InactiveUserGuard></ProtectedRoute>} />
            <Route path="/properties" element={<ProtectedRoute><InactiveUserGuard><CompanyGate><SubscriptionGuard><Properties /></SubscriptionGuard></CompanyGate></InactiveUserGuard></ProtectedRoute>} />
            <Route path="/clients" element={<ProtectedRoute><InactiveUserGuard><CompanyGate><SubscriptionGuard><Clients /></SubscriptionGuard></CompanyGate></InactiveUserGuard></ProtectedRoute>} />
            <Route path="/clients/:clientId" element={<ProtectedRoute><InactiveUserGuard><CompanyGate><SubscriptionGuard><ClientDetails /></SubscriptionGuard></CompanyGate></InactiveUserGuard></ProtectedRoute>} />
            <Route path="/contracts" element={<ProtectedRoute><InactiveUserGuard><CompanyGate><SubscriptionGuard><Contracts /></SubscriptionGuard></CompanyGate></InactiveUserGuard></ProtectedRoute>} />
            <Route path="/financial" element={<ProtectedRoute><InactiveUserGuard><CompanyGate><SubscriptionGuard><Financial /></SubscriptionGuard></CompanyGate></InactiveUserGuard></ProtectedRoute>} />
            <Route path="/payroll" element={<ProtectedRoute><InactiveUserGuard><CompanyGate><SubscriptionGuard><Payroll /></SubscriptionGuard></CompanyGate></InactiveUserGuard></ProtectedRoute>} />
            <Route path="/reports" element={<ProtectedRoute><InactiveUserGuard><CompanyGate><SubscriptionGuard><Reports /></SubscriptionGuard></CompanyGate></InactiveUserGuard></ProtectedRoute>} />
            <Route path="/team" element={<ProtectedRoute><InactiveUserGuard><CompanyGate><SubscriptionGuard><TeamManagement /></SubscriptionGuard></CompanyGate></InactiveUserGuard></ProtectedRoute>} />
            <Route path="/settings/roles" element={<ProtectedRoute><InactiveUserGuard><CompanyGate><SubscriptionGuard><RolesManagement /></SubscriptionGuard></CompanyGate></InactiveUserGuard></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><InactiveUserGuard><CompanyGate><SubscriptionGuard><Settings /></SubscriptionGuard></CompanyGate></InactiveUserGuard></ProtectedRoute>} />
            <Route path="/about" element={<ProtectedRoute><InactiveUserGuard><CompanyGate><SubscriptionGuard><About /></SubscriptionGuard></CompanyGate></InactiveUserGuard></ProtectedRoute>} />
            <Route path="/client-portal" element={<ProtectedRoute><InactiveUserGuard><CompanyGate><SubscriptionGuard><ClientPortal /></SubscriptionGuard></CompanyGate></InactiveUserGuard></ProtectedRoute>} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
