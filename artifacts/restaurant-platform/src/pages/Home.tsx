import React, { useEffect } from "react";
import { useLocation } from "wouter";
import { useAppAuth } from "@/hooks/use-app-auth";

export function Home() {
  const { user, isLoading } = useAppAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        setLocation("/login");
      } else if (user.role === "staff") {
        setLocation("/staff");
      } else {
        setLocation("/admin");
      }
    }
  }, [user, isLoading, setLocation]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
    </div>
  );
}
