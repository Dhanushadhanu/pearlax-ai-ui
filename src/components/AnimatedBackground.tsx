import {
  Database,
  Cpu,
  Network,
  Sparkles,
  Layers,
  Box,
  CircuitBoard,
} from "lucide-react";

interface AnimatedBackgroundProps {
  theme: "light" | "dark";
  toggleTheme: () => void;
}

const AnimatedBackground = ({
  theme,
  toggleTheme,
}: AnimatedBackgroundProps) => {
  const bgColor =
    theme === "dark"
      ? "from-gray-900 via-gray-800 to-gray-900"
      : "from-blue-50 via-indigo-50 to-purple-50";

  const iconColor = theme === "dark" ? "text-gray-300" : "text-gray-600";

  const cardBg =
    theme === "dark"
      ? "bg-gray-800/80 border-gray-700/50"
      : "bg-white/80 border-gray-200/50";

  return (
    <div
      className={`relative w-full h-full overflow-hidden rounded-3xl bg-gradient-to-br ${bgColor}`}
    >
      {/* Central glowing orb */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="relative">
          {/* Outer glow ring */}
          {/* <div
            className={`absolute -inset-20 rounded-full blur-3xl pulse-glow ${
              theme === "dark" ? "bg-blue-900/20" : "bg-blue-400/20"
            }`}
          /> */}

          {/* Most visible version for both themes */}
          <div
            className={`absolute -inset-16 rounded-full blur-3xl ${
              theme === "dark"
                ? "bg-gradient-to-br from-blue-900/40 via-purple-900/30 to-blue-900/40"
                : "bg-gradient-to-br from-violet-900/60 via-blue-900/50 to-violet-900/60 shadow-2xl shadow-violet-900/20"
            } pulse-glow`}
          />

          {/* Main orb */}
          <div
            className={`relative w-40 h-40 rounded-full flex items-center justify-center glow-box rotate-slow ${
              theme === "dark"
                ? "bg-gradient-to-br from-blue-900/30 to-purple-900/20"
                : "bg-gradient-to-br from-violet-900/80 to-blue-800/70 shadow-2xl shadow-violet-900/60"
            }`}
          >
            <div
              className={`w-28 h-28 rounded-full flex items-center justify-center overflow-hidden ${
                theme === "dark"
                  ? "bg-gradient-to-br from-blue-800/40 to-blue-600/20"
                  : "bg-gradient-to-br from-violet-800/90 to-blue-700/80 border-3 border-white/20"
              }`}
            >
              <img
                src="/brain.png"
                alt="Brain"
                className={`w-full h-full object-cover ${
                  theme === "dark"
                    ? ""
                    : "brightness-200 contrast-225 saturate-200"
                }`}
              />
            </div>
          </div>

          {/* Orbiting elements */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 orbit">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center backdrop-blur-sm border ${cardBg}`}
            >
              <Database
                className={`w-6 h-6 ${
                  theme === "dark" ? "text-red-500" : "text-red-600"
                }`}
              />
            </div>
          </div>

          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 orbit-reverse">
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center backdrop-blur-sm border ${cardBg}`}
            >
              <Cpu
                className={`w-5 h-5 ${
                  theme === "dark" ? "text-green-400" : "text-green-600"
                }`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Floating elements */}
      <div className="absolute top-16 left-16 floating-element">
        <div
          className={`w-16 h-16 rounded-2xl flex items-center justify-center backdrop-blur-sm border ${cardBg}`}
        >
          <Network
            className={`w-8 h-8 ${
              theme === "dark" ? "text-red-500" : "text-red-600"
            }`}
          />
        </div>
      </div>

      <div className="absolute top-24 right-20 floating-element-delayed">
        <div
          className={`w-14 h-14 rounded-xl flex items-center justify-center backdrop-blur-sm border ${cardBg}`}
        >
          <Sparkles
            className={`w-7 h-7 ${
              theme === "dark" ? "text-yellow-400" : "text-yellow-500"
            }`}
          />
        </div>
      </div>

      <div className="absolute bottom-32 left-20 floating-element-slow">
        <div
          className={`w-12 h-12 rounded-lg flex items-center justify-center backdrop-blur-sm border ${cardBg}`}
        >
          <Layers
            className={`w-8 h-8 ${
              theme === "dark" ? "text-yellow-400" : "text-yellow-500"
            }`}
          />
        </div>
      </div>

      <div className="absolute bottom-20 right-16 floating-element">
        <div
          className={`w-14 h-14 rounded-xl flex items-center justify-center backdrop-blur-sm border ${cardBg}`}
        >
          <Box
            className={`w-7 h-7 ${
              theme === "dark" ? "text-blue-400" : "text-blue-500"
            }`}
          />
        </div>
      </div>

      <div className="absolute top-1/3 left-10 floating-element-delayed">
        <div
          className={`w-10 h-10 rounded-lg flex items-center justify-center backdrop-blur-sm border ${
            theme === "dark"
              ? "bg-gray-800/40 border-gray-700/20"
              : "bg-white/40 border-gray-200/20"
          }`}
        >
          <CircuitBoard
            className={`w-5 h-5 ${
              theme === "dark" ? "text-blue-400" : "text-blue-400"
            }`}
          />
        </div>
      </div>

      {/* Decorative dots */}
      <div
        className={`absolute top-20 left-1/3 w-2 h-2 rounded-full ${
          theme === "dark" ? "bg-blue-500/40" : "bg-blue-400/40"
        } floating-element`}
      />
      <div
        className={`absolute bottom-40 right-1/3 w-3 h-3 rounded-full ${
          theme === "dark" ? "bg-purple-500/30" : "bg-purple-400/30"
        } floating-element-slow`}
      />
      <div
        className={`absolute top-1/2 right-10 w-2 h-2 rounded-full ${
          theme === "dark" ? "bg-blue-500/50" : "bg-blue-400/50"
        } floating-element-delayed`}
      />

      {/* Grid pattern overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, ${
            theme === "dark" ? "#3b82f6" : "#1d4ed8"
          } 1px, transparent 0)`,
          backgroundSize: "40px 40px",
        }}
      />

      {/* Bottom text */}
      <div className="absolute bottom-10 left-10 right-10 text-center">
        <div className="font-bold mb-2 slide-up">
          <img
            src="https://pearlax.com/images/pearlax-logo.png"
            alt="Pearlax Logo"
            className={`h-5 w-25 inline-block mb-1`}
          />
        </div>
        <p
          className={`text-sm slide-up-delayed ${
            theme === "dark" ? "text-gray-400" : "text-gray-600"
          }`}
        >
          Intelligent solutions for modern product management
        </p>
      </div>
    </div>
  );
};

export default AnimatedBackground;
