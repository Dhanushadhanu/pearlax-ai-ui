import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";

const Footer = () => {
  const { theme } = useTheme();
  
  return (
    <footer 
      className={cn(
        "border-t py-6",
        theme === "light" 
          ? "bg-white border-border" 
          : "bg-card border-border"
      )}
    >
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img
              src="https://pearlax.com/images/pearlax-logo.png"
              alt="Pearlax Logo"
              className={cn(
                "h-3 w-20 inline-block mb-1",
                theme === "light" ? "opacity-70" : "opacity-80"
              )}
            />
            <span 
              className={cn(
                "text-sm",
                theme === "light" 
                  ? "text-gray-600" 
                  : "text-muted-foreground"
              )}
            >
              &copy; {new Date().getFullYear()} Powered by PearlaX.
            </span>
          </div>
          
          <div className="flex items-center gap-6">
            {/* <a 
              href="#" 
              className={cn(
                "text-sm transition-colors",
                theme === "light"
                  ? "text-gray-600 hover:text-primary"
                  : "text-muted-foreground hover:text-primary"
              )}
            >
              Privacy Policy
            </a> */}
            {/* <a 
              href="#" 
              className={cn(
                "text-sm transition-colors",
                theme === "light"
                  ? "text-gray-600 hover:text-primary"
                  : "text-muted-foreground hover:text-primary"
              )}
            >
              Terms of Service
            </a> */}
            <a 
              href="/support" 
              className={cn(
                "text-sm transition-colors",
                theme === "light"
                  ? "text-gray-600 hover:text-primary"
                  : "text-muted-foreground hover:text-primary"
              )}
            >
              Support
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;