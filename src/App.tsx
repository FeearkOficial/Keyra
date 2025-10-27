import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { CompanyGate } from "@/components/CompanyGate";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import Properties from "./pages/Properties";
import Clients from "./pages/Clients";
import Contracts from "./pages/Contracts";
import Financial from "./pages/Financial";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import Plans from "./pages/Plans";
import TermsOfService from "./pages/TermsOfService";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/terms" element={<TermsOfService />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><CompanyGate><Dashboard /></CompanyGate></ProtectedRoute>} />
            <Route path="/properties" element={<ProtectedRoute><CompanyGate><Properties /></CompanyGate></ProtectedRoute>} />
            <Route path="/clients" element={<ProtectedRoute><CompanyGate><Clients /></CompanyGate></ProtectedRoute>} />
            <Route path="/contracts" element={<ProtectedRoute><CompanyGate><Contracts /></CompanyGate></ProtectedRoute>} />
            <Route path="/financial" element={<ProtectedRoute><CompanyGate><Financial /></CompanyGate></ProtectedRoute>} />
            <Route path="/reports" element={<ProtectedRoute><CompanyGate><Reports /></CompanyGate></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><CompanyGate><Settings /></CompanyGate></ProtectedRoute>} />
            <Route path="/plans" element={<ProtectedRoute><CompanyGate><Plans /></CompanyGate></ProtectedRoute>} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
