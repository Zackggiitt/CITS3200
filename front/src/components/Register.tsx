import React, { useState } from "react";
import { Card, CardContent, CardHeader } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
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
  Phone,
  IdCard,
  UserPlus,
} from "lucide-react";

interface RegisterProps {
  onRegister: (user: {
    name: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    staffNumber: string;
    role: "admin" | "unit_coordinator" | "facilitator";
  }) => void;
  onBackToLogin: () => void;
}

export function Register({ onRegister, onBackToLogin }: RegisterProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [staffNumber, setStaffNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<
    "facilitator" | "unit_coordinator" | "admin"
  >("facilitator");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Basic validation
    if (password !== confirmPassword) {
      alert("Passwords don't match");
      setIsLoading(false);
      return;
    }

    if (!firstName.trim() || !lastName.trim() || !email.trim()) {
      alert("Please fill in all required fields");
      setIsLoading(false);
      return;
    }

    // Simulate registration delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Create full name from first and last name
    const fullName = `${firstName.trim()} ${lastName.trim()}`;

    onRegister({
      name: fullName,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      phoneNumber: phoneNumber.trim(),
      staffNumber: staffNumber.trim(),
      role: selectedRole,
    });

    setIsLoading(false);
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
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

      {/* Register Card */}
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
              {roleConfig[selectedRole].label} Registration
            </h1>
            <p className="text-sm text-muted-foreground">
              You can only successfully register if an admin has added you to the webpage.
            </p>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* First Name Field */}
            <div className="space-y-2">
              <Label
                htmlFor="firstName"
                className="text-sm font-medium"
              >
                First Name *
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="firstName"
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="pl-10 bg-input-background border-border"
                  placeholder="Enter your first name"
                  required
                />
              </div>
            </div>

            {/* Last Name Field */}
            <div className="space-y-2">
              <Label
                htmlFor="lastName"
                className="text-sm font-medium"
              >
                Last Name *
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="lastName"
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="pl-10 bg-input-background border-border"
                  placeholder="Enter your last name"
                  required
                />
              </div>
            </div>

            {/* Email Field */}
            <div className="space-y-2">
              <Label
                htmlFor="email"
                className="text-sm font-medium"
              >
                Email *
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

            {/* Phone Number Field */}
            <div className="space-y-2">
              <Label
                htmlFor="phoneNumber"
                className="text-sm font-medium"
              >
                Phone Number
              </Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="phoneNumber"
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="pl-10 bg-input-background border-border"
                  placeholder="Enter your phone number"
                />
              </div>
            </div>

            {/* Staff Number Field */}
            <div className="space-y-2">
              <Label
                htmlFor="staffNumber"
                className="text-sm font-medium"
              >
                Staff Number
              </Label>
              <div className="relative">
                <IdCard className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="staffNumber"
                  type="text"
                  value={staffNumber}
                  onChange={(e) => setStaffNumber(e.target.value)}
                  className="pl-10 bg-input-background border-border"
                  placeholder="Enter your staff number"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <Label
                htmlFor="password"
                className="text-sm font-medium"
              >
                Password *
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10 bg-input-background border-border"
                  placeholder="Create a password"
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

            {/* Confirm Password Field */}
            <div className="space-y-2">
              <Label
                htmlFor="confirmPassword"
                className="text-sm font-medium"
              >
                Confirm Password *
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="pl-10 pr-10 bg-input-background border-border"
                  placeholder="Confirm your password"
                  required
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                  onClick={toggleConfirmPasswordVisibility}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <Eye className="h-4 w-4 text-muted-foreground" />
                  )}
                </Button>
              </div>
            </div>

            {/* Register Button */}
            <Button
              type="submit"
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                  Creating account...
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Register as {roleConfig[selectedRole].label}
                </>
              )}
            </Button>
          </form>

          {/* Login Link */}
          <div className="text-center">
            <span className="text-sm text-muted-foreground">
              Already have an account?{" "}
              <Button
                variant="link"
                className="p-0 h-auto font-normal text-primary hover:underline"
                onClick={onBackToLogin}
              >
                Login here
              </Button>
            </span>
          </div>

          {/* Demo Information */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h4 className="text-sm font-medium text-blue-900 mb-2">
              Demo Registration
            </h4>
            <div className="text-xs text-blue-700 space-y-1">
              <p>
                <strong>Note:</strong> This is a demo registration form.
                In production, proper validation and security would be implemented.
              </p>
              <p className="text-blue-600 italic mt-2">
                Fill out the form to create a demo account with your selected role
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}