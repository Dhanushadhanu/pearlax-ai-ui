// import { Toaster } from "@/components/ui/toaster";
// import { Toaster as Sonner } from "@/components/ui/sonner";
// import { TooltipProvider } from "@/components/ui/tooltip";
// import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
// import { BrowserRouter, Routes, Route } from "react-router-dom";
// import { Navbar } from "@/components/layout/Navbar";
// import Index from "./pages/Dashboard";
// import Lines from "./pages/Lines";
// import Batches from "./pages/Batches";
// import Products from "./pages/Products";
// import Users from "./pages/Users";
// import Reports from "./pages/Reports";
// import Settings from "./pages/Settings";
// import NotFound from "./pages/NotFound";
// import Login from "./pages/Login";
// import { Layout } from "lucide-react";
// import Dashboard from "./pages/Dashboard";

// const queryClient = new QueryClient();

// const App = () => (
//   <QueryClientProvider client={queryClient}>
//     <TooltipProvider>
//       <Toaster />
//       <Sonner />
//       <BrowserRouter>
//         <div className="min-h-screen bg-background">
//           <Navbar />
//           <main className="container py-6">
//             <Routes>
//                <Route path="/login" element={<Login />} />
//           <Route path="/" element={<Layout />}>
//               <Route path="/" element={<Dashboard />} />
//               <Route path="/lines" element={<Lines />} />
//               <Route path="/batches" element={<Batches />} />
//               <Route path="/products" element={<Products />} />
//               <Route path="/users" element={<Users />} />
//               <Route path="/reports" element={<Reports />} />
//               <Route path="/settings" element={<Settings />} />
//               <Route path="*" element={<NotFound />} />
//           </Route>
//            <Route path="*" element={<NotFound />} />
//             </Routes>
//           </main>
//         </div>
//       </BrowserRouter>
//     </TooltipProvider>
//   </QueryClientProvider>
// );

// export default App;




import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Lines from "./pages/Lines";
import Batches from "./pages/Batches";
import Products from "./pages/Products";
import Users from "./pages/Users";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/lines" element={<Lines />} />
            <Route path="/batches" element={<Batches />} />
            <Route path="/products" element={<Products />} />
            <Route path="/users" element={<Users />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
          
          {/* Catch-all route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
