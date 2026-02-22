import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Car, User as UserIcon, ArrowRight } from "lucide-react";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<"rider" | "driver">("rider");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  
  const { login, register, isLoggingIn, isRegistering } = useAuth();
  const [, setLocation] = useLocation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isLogin) {
        await login({ email, role });
      } else {
        await register({ email, name, role, phone: "555-0199" }); // Mock phone for simplicity
      }
      setLocation("/");
    } catch (err) {
      // Error handled by hook toast
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background">
      {/* Visual Section */}
      <div className="hidden md:flex flex-1 bg-primary text-primary-foreground p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1449824913935-59a10b8d2000?q=80&w=2070')] bg-cover bg-center mix-blend-luminosity"></div>
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center">
              <Car className="text-primary w-6 h-6" />
            </div>
            <h1 className="text-3xl font-display font-bold tracking-tight">Lite Ride</h1>
          </div>
          <h2 className="text-5xl font-display font-bold leading-tight max-w-lg mt-24">
            Go anywhere, <br/>get there fast.
          </h2>
          <p className="mt-6 text-lg text-primary-foreground/70 max-w-md">
            The premium cab booking experience. Join thousands of riders and drivers today.
          </p>
        </div>
      </div>

      {/* Form Section */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md space-y-8 slide-up-enter">
          
          <div className="md:hidden flex items-center gap-3 mb-12">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
              <Car className="text-primary-foreground w-5 h-5" />
            </div>
            <h1 className="text-2xl font-display font-bold tracking-tight">Lite Ride</h1>
          </div>

          <div>
            <h2 className="text-3xl font-bold font-display">
              {isLogin ? "Welcome back" : "Create an account"}
            </h2>
            <p className="text-muted-foreground mt-2">
              {isLogin ? "Enter your details to continue." : "Get started with Lite Ride today."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-3">
              <label className="text-sm font-semibold">I want to...</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setRole("rider")}
                  className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${
                    role === "rider" ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                  }`}
                >
                  <UserIcon className={role === "rider" ? "text-primary" : "text-muted-foreground"} />
                  <span className={`font-medium ${role === "rider" ? "text-primary" : "text-muted-foreground"}`}>Ride</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole("driver")}
                  className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${
                    role === "driver" ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                  }`}
                >
                  <Car className={role === "driver" ? "text-primary" : "text-muted-foreground"} />
                  <span className={`font-medium ${role === "driver" ? "text-primary" : "text-muted-foreground"}`}>Drive</span>
                </button>
              </div>
            </div>

            {!isLogin && (
              <div className="space-y-2">
                <label className="text-sm font-semibold">Full Name</label>
                <Input 
                  required 
                  value={name} 
                  onChange={e => setName(e.target.value)} 
                  placeholder="John Doe" 
                />
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-semibold">Email Address</label>
              <Input 
                required 
                type="email" 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                placeholder="john@example.com" 
              />
            </div>

            <Button 
              type="submit" 
              className="w-full" 
              size="lg"
              disabled={isLoggingIn || isRegistering}
            >
              {isLoggingIn || isRegistering ? "Please wait..." : (isLogin ? "Log In" : "Create Account")}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </form>

          <div className="text-center">
            <button 
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm text-muted-foreground hover:text-primary transition-colors font-medium"
            >
              {isLogin ? "Don't have an account? Sign up" : "Already have an account? Log in"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
