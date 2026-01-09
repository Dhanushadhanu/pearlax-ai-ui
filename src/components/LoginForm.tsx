import { useState } from "react";
import { Eye, EyeOff, User, Lock, ArrowRight, Moon, Sun } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

interface LoginFormProps {
  theme: "light" | "dark";
  toggleTheme: () => void;
}

const LoginForm = ({ theme, toggleTheme }: LoginFormProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username.trim() || !password.trim()) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));

    toast({
      title: "Welcome back!",
      description: "Login successful",
    });

    setIsLoading(false);
  };

  const handleForgotPassword = () => {
    toast({
      title: "Password Reset",
      description: "Password reset link sent to your email",
    });
  };

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Theme Toggle Button - Switch Style */}
      <div className="absolute top-4 right-4">
        <Button
          variant="ghost"
          onClick={toggleTheme}
          className="rounded-full h-10 px-4 hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors flex items-center gap-2"
          aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
        >
          {theme === "light" ? (
            <>
              <Moon className="w-4 h-4" />
              <span className="text-sm font-medium">Dark</span>
            </>
          ) : (
            <>
              <Sun className="w-4 h-4" />
              <span className="text-sm font-medium">Light</span>
            </>
          )}
        </Button>
      </div>

      {/* Logo & Header */}
      <div className="text-center mb-10 slide-up">
        <div className="inline-flex items-center justify-center">
          <div className="flex items-center justify-center mb-8">
            <img
              src="https://pearlax.com/images/pearlax-logo.png"
              alt="Pearlax Logo"
              className={`h-10 w-auto`}
            />
          </div>
        </div>
        <p
          className={`text-sm ${
            theme === "dark" ? "text-gray-400" : "text-gray-600"
          }`}
        >
          Sign in to your account to continue
        </p>
      </div>

      {/* Login Form */}
      <form onSubmit={handleSubmit} className="space-y-6 slide-up-delayed">
        {/* Username Field */}
        <div className="space-y-2">
          <Label
            htmlFor="username"
            className={`text-sm font-medium ${
              theme === "dark" ? "text-gray-300" : "text-gray-700"
            }`}
          >
            Username
          </Label>
          <div className="relative">
            <User
              className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${
                theme === "dark" ? "text-gray-500" : "text-gray-400"
              }`}
            />
            <Input
              id="username"
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={`pl-12 h-12 rounded-xl border-2 focus:border-primary transition-colors ${
                theme === "dark"
                  ? "bg-gray-800 border-gray-700 text-white focus:ring-2 focus:ring-blue-500"
                  : "bg-white border-gray-200 focus:ring-2 focus:ring-blue-400"
              }`}
            />
          </div>
        </div>

        {/* Password Field */}
        <div className="space-y-2">
          <Label
            htmlFor="password"
            className={`text-sm font-medium ${
              theme === "dark" ? "text-gray-300" : "text-gray-700"
            }`}
          >
            Password
          </Label>
          <div className="relative">
            <Lock
              className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${
                theme === "dark" ? "text-gray-500" : "text-gray-400"
              }`}
            />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`pl-12 pr-12 h-12 rounded-xl border-2 focus:border-primary transition-colors ${
                theme === "dark"
                  ? "bg-gray-800 border-gray-700 text-white focus:ring-2 focus:ring-blue-500"
                  : "bg-white border-gray-200 focus:ring-2 focus:ring-blue-400"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className={`absolute right-4 top-1/2 -translate-y-1/2 transition-colors ${
                theme === "dark"
                  ? "text-gray-400 hover:text-gray-200"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {showPassword ? (
                <EyeOff className="w-5 h-5" />
              ) : (
                <Eye className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Forgot Password */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleForgotPassword}
            className="text-sm text-blue-500 hover:text-blue-600 transition-colors font-medium"
          >
            Forgot Password?
          </button>
        </div>

        {/* Login Button */}
        <Button
          type="submit"
          disabled={isLoading}
          className={`w-full h-12 rounded-xl text-base transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] group relative overflow-hidden ${
            isLoading ? "cursor-wait" : ""
          }`}
        >
          {/* Gradient background */}
          <div
            className={`absolute inset-0 transition-opacity duration-300 ${
              theme === "dark"
                ? "bg-gradient-to-br from-blue-900/90 to-purple-900/70"
                : "bg-gradient-to-br from-violet-700 to-blue-600 shadow-lg shadow-violet-500/30"
            }`}
          />

          {/* Hover overlay */}
          <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-colors duration-300" />

          {/* Content */}
          <span className="relative z-10 flex items-center justify-center text-white font-medium">
            {isLoading ? (
              <div
                className={`w-5 h-5 border-2 rounded-full animate-spin ${
                  theme === "dark"
                    ? "border-gray-300 border-t-white"
                    : "border-white/80 border-t-blue-200"
                }`}
              />
            ) : (
              <>
                Sign In
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
              </>
            )}
          </span>
        </Button>
      </form>
    </div>
  );
};

export default LoginForm;
