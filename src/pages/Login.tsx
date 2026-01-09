import AnimatedBackground from "@/components/AnimatedBackground";
import LoginForm from "@/components/LoginForm";
import { useTheme } from "@/hooks/useTheme";
import { useEffect } from "react";

const Login = () => {
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    // Ensure the theme is applied to the root element
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(theme);
  }, [theme]);

  return (
    <div className={`min-h-screen login-container flex transition-colors duration-300 ${
      theme === 'dark' 
        ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900' 
        : 'bg-gradient-to-br from-gray-50 via-white to-gray-100'
    }`}>
      {/* Left Panel - Animated Background */}
      <div className="hidden lg:flex lg:w-1/2 p-6">
        <AnimatedBackground theme={theme} toggleTheme={toggleTheme} />
      </div>

      {/* Right Panel - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-16">
        <LoginForm theme={theme} toggleTheme={toggleTheme} />
      </div>
    </div>
  );
};

export default Login;
