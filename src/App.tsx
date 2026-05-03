import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import Index from "./pages/Index";
import Infrastructure from "./pages/Infrastructure";
import Developers from "./pages/Developers";
import UseCases from "./pages/UseCases";
import Security from "./pages/Security";
import Pricing from "./pages/Pricing";
import FAQ from "./pages/FAQ";
import Network from "./pages/Network";
import Status from "./pages/Status";
import ForInvestors from "./pages/ForInvestors";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import ApiKeys from "./pages/dashboard/ApiKeys";
import Usage from "./pages/dashboard/Usage";
import Logs from "./pages/dashboard/Logs";
import Billing from "./pages/dashboard/Billing";
import DashboardSettings from "./pages/dashboard/Settings";
import Launch from "./pages/Launch";
import Tokens from "./pages/Tokens";
import TokenDetail from "./pages/TokenDetail";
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
            <Route path="/infrastructure" element={<Infrastructure />} />
            <Route path="/developers" element={<Developers />} />
            <Route path="/docs" element={<Navigate to="/developers" replace />} />
            <Route path="/use-cases" element={<UseCases />} />
            <Route path="/security" element={<Security />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/network" element={<Network />} />
            <Route path="/status" element={<Status />} />
            <Route path="/for-investors" element={<ForInvestors />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            <Route path="/tokens" element={<Tokens />} />
            <Route path="/token/:id" element={<TokenDetail />} />
            <Route path="/launch" element={<ProtectedRoute><Launch /></ProtectedRoute>} />

            <Route path="/app/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/app/keys" element={<ProtectedRoute><ApiKeys /></ProtectedRoute>} />
            <Route path="/app/usage" element={<ProtectedRoute><Usage /></ProtectedRoute>} />
            <Route path="/app/logs" element={<ProtectedRoute><Logs /></ProtectedRoute>} />
            <Route path="/app/billing" element={<ProtectedRoute><Billing /></ProtectedRoute>} />
            <Route path="/app/settings" element={<ProtectedRoute><DashboardSettings /></ProtectedRoute>} />

            <Route path="/dashboard" element={<Navigate to="/app/dashboard" replace />} />
            <Route path="/dashboard/api-keys" element={<Navigate to="/app/keys" replace />} />
            <Route path="/dashboard/usage" element={<Navigate to="/app/usage" replace />} />
            <Route path="/dashboard/logs" element={<Navigate to="/app/logs" replace />} />
            <Route path="/dashboard/settings" element={<Navigate to="/app/settings" replace />} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
