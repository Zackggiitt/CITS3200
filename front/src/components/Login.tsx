import React, { useState } from "react";
import { Card, CardContent, CardHeader } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Checkbox } from "./ui/checkbox";

import { Badge } from "./ui/badge";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Shield,
  Building2,
  Users,
} from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";

interface LoginProps {
  onLogin: (user: {
    name: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    staffNumber: string;
    role: "admin" | "unit_coordinator" | "facilitator";
  }) => void;
  onShowRegister: () => void;
}

export function Login({ onLogin, onShowRegister }: LoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberLogin, setRememberLogin] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<
    "facilitator" | "unit_coordinator" | "admin"
  >("facilitator");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate login delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Mock authentication logic
    let mockUserData;
    if (selectedRole === "admin") {
      mockUserData = {
        name: "Dr. Sarah Mitchell",
        firstName: "Sarah",
        lastName: "Mitchell",
        email: "sarah.mitchell@university.edu",
        phoneNumber: "+1 (555) 123-4567",
        staffNumber: "ADM001",
        role: selectedRole,
      };
    } else if (selectedRole === "unit_coordinator") {
      mockUserData = {
        name: "Dr. Mark Thompson",
        firstName: "Mark",
        lastName: "Thompson",
        email: "mark.thompson@university.edu",
        phoneNumber: "+1 (555) 234-5678",
        staffNumber: "UC002",
        role: selectedRole,
      };
    } else {
      if (email.includes("sarah")) {
        mockUserData = {
          name: "Sarah Johnson",
          firstName: "Sarah",
          lastName: "Johnson",
          email: "sarah.johnson@university.edu",
          phoneNumber: "+1 (555) 345-6789",
          staffNumber: "FAC003",
          role: selectedRole,
        };
      } else if (email.includes("mike")) {
        mockUserData = {
          name: "Mike Chen",
          firstName: "Mike",
          lastName: "Chen",
          email: "mike.chen@university.edu",
          phoneNumber: "+1 (555) 456-7890",
          staffNumber: "FAC004",
          role: selectedRole,
        };
      } else if (email.includes("emma")) {
        mockUserData = {
          name: "Emma Davis",
          firstName: "Emma",
          lastName: "Davis",
          email: "emma.davis@university.edu",
          phoneNumber: "+1 (555) 567-8901",
          staffNumber: "FAC005",
          role: selectedRole,
        };
      } else if (email.includes("john")) {
        mockUserData = {
          name: "John Smith",
          firstName: "John",
          lastName: "Smith",
          email: "john.smith@university.edu",
          phoneNumber: "+1 (555) 678-9012",
          staffNumber: "FAC006",
          role: selectedRole,
        };
      } else if (email.includes("lisa")) {
        mockUserData = {
          name: "Lisa Wang",
          firstName: "Lisa",
          lastName: "Wang",
          email: "lisa.wang@university.edu",
          phoneNumber: "+1 (555) 789-0123",
          staffNumber: "FAC007",
          role: selectedRole,
        };
      } else if (email.includes("alex")) {
        mockUserData = {
          name: "Alex Rodriguez",
          firstName: "Alex",
          lastName: "Rodriguez",
          email: "alex.rodriguez@university.edu",
          phoneNumber: "+1 (555) 890-1234",
          staffNumber: "FAC008",
          role: selectedRole,
        };
      } else {
        mockUserData = {
          name: "Lab Facilitator",
          firstName: "Lab",
          lastName: "Facilitator",
          email: email || "facilitator@university.edu",
          phoneNumber: "+1 (555) 000-0000",
          staffNumber: "FAC999",
          role: selectedRole,
        };
      }
    }

    onLogin(mockUserData);

    setIsLoading(false);
  };



  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const roleConfig = {
    facilitator: {
      label: "Facilitator",
      icon: Users,
      description: "Lab facilitator access",
      color: "text-green-600",
    },
    unit_coordinator: {
      label: "Unit Coordinator",
      icon: Building2,
      description: "Unit management access",
      color: "text-blue-600",
    },
    admin: {
      label: "Admin",
      icon: Shield,
      description: "Full system access",
      color: "text-red-600",
    },
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200">
      {/* Background overlay for better readability */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-indigo-100/50" />

      {/* Login Card */}
      <Card className="w-full max-w-md relative z-10 shadow-2xl border-0 bg-white/95 backdrop-blur-sm">
        <CardHeader className="space-y-4 pb-4">
          {/* Role Toggle */}
          <div className="flex items-center justify-center">
            <div className="flex bg-muted rounded-lg p-1 w-full">
              {Object.entries(roleConfig).map(
                ([role, config]) => {
                  const IconComponent = config.icon;
                  return (
                    <Button
                      key={role}
                      type="button"
                      variant={
                        selectedRole === role
                          ? "default"
                          : "ghost"
                      }
                      size="sm"
                      className="flex-1 text-xs h-10 flex flex-col gap-1 p-2"
                      onClick={() =>
                        setSelectedRole(role as any)
                      }
                    >
                      <IconComponent className="h-3 w-3" />
                      <span>{config.label}</span>
                    </Button>
                  );
                },
              )}
            </div>
          </div>

          {/* Title */}
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-semibold text-foreground">
              {roleConfig[selectedRole].label} Login
            </h1>
            <p className="text-sm text-muted-foreground">
              {roleConfig[selectedRole].description}
            </p>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-2">
              <Label
                htmlFor="email"
                className="text-sm font-medium"
              >
                Email
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 bg-input-background border-border"
                  placeholder="Enter your email"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <Label
                htmlFor="password"
                className="text-sm font-medium"
              >
                Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10 bg-input-background border-border"
                  placeholder="Enter your password"
                  required
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                  onClick={togglePasswordVisibility}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <Eye className="h-4 w-4 text-muted-foreground" />
                  )}
                </Button>
              </div>
            </div>

            {/* Remember Login */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="remember"
                checked={rememberLogin}
                onCheckedChange={(checked) =>
                  setRememberLogin(checked as boolean)
                }
              />
              <Label
                htmlFor="remember"
                className="text-sm font-normal cursor-pointer"
              >
                Remember Login
              </Label>
            </div>

            {/* Login Button */}
            <Button
              type="submit"
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                  Signing in...
                </>
              ) : (
                <>
                  <User className="h-4 w-4 mr-2" />
                  Login as {roleConfig[selectedRole].label}
                </>
              )}
            </Button>
          </form>



          {/* Register Link */}
          <div className="text-center">
            <span className="text-sm text-muted-foreground">
              Don't have an account?{" "}
              <Button
                variant="link"
                className="p-0 h-auto font-normal text-primary hover:underline"
                onClick={onShowRegister}
              >
                Register
              </Button>
            </span>
          </div>

          {/* Demo Credentials */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h4 className="text-sm font-medium text-blue-900 mb-2">
              Demo Credentials
            </h4>
            <div className="text-xs text-blue-700 space-y-1">
              <p>
                <strong>Facilitator:</strong> Basic access to
                schedule and availability
              </p>
              <p>
                <strong>Unit Coordinator:</strong> Unit
                management and approval permissions
              </p>
              <p>
                <strong>Admin:</strong> Full system access and
                management
              </p>
              <p className="text-blue-600 italic mt-2">
                Use any email/password or click any button to
                demo
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}