import "./global.css";
import React, { useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { View, ActivityIndicator, Text } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";

import LoginScreen from "./src/screens/Auth/LoginScreen";
import RegisterScreen from "./src/screens/Auth/RegisterScreen";
import VerifyOTPScreen from "./src/screens/Auth/VerifyOTPScreen";
import ForgotPasswordScreen from "./src/screens/Auth/ForgotPasswordScreen";
import AppNavigator from "./src/navigation/AppNavigator";

import { authService } from "./src/services/authService";
import type { User } from "./src/models/user";
import { COLORS } from "./src/constants";

type AuthScreen = "login" | "register" | "verify" | "forgot";

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [authScreen, setAuthScreen] = useState<AuthScreen>("login");
  const [pendingEmail, setPendingEmail] = useState("");

  useEffect(() => {
    initAuth();
  }, []);

  const initAuth = async () => {
    try {
      const token = await authService.getToken();
      if (!token) {
        setIsLoading(false);
        return;
      }
      const currentUser = await authService.fetchCurrentUser();
      setUser(currentUser);
    } catch (error) {
      await authService.logout();
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
  };

  const handleLogout = () => {
    setUser(null);
    setAuthScreen("login");
  };

  const handleUserUpdate = (updatedUser: User) => {
    setUser(updatedUser);
  };

  // Loading screen
  if (isLoading) {
    return (
      <SafeAreaProvider>
        <View className="flex-1 bg-dark justify-center items-center">
          <View className="items-center">
            <View className="w-20 h-20 bg-primary/20 rounded-3xl items-center justify-center mb-6 border border-primary/30">
              <Text className="text-primary text-3xl font-bold">E</Text>
            </View>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text className="text-gray-400 mt-4 text-base">
              Đang khởi động...
            </Text>
          </View>
        </View>
        <StatusBar style="light" />
      </SafeAreaProvider>
    );
  }

  // Auth screens
  if (!user) {
    return (
      <SafeAreaProvider>
        <StatusBar style="light" />
        {authScreen === "login" && (
          <LoginScreen
            onLoginSuccess={handleLoginSuccess}
            onForgotPassword={() => setAuthScreen("forgot")}
            onRegister={() => setAuthScreen("register")}
          />
        )}
        {authScreen === "register" && (
          <RegisterScreen
            onRegisterSuccess={(email) => {
              setPendingEmail(email);
              setAuthScreen("verify");
            }}
            onBackToLogin={() => setAuthScreen("login")}
          />
        )}
        {authScreen === "verify" && (
          <VerifyOTPScreen
            email={pendingEmail}
            onVerifySuccess={() => setAuthScreen("login")}
            onBack={() => setAuthScreen("register")}
          />
        )}
        {authScreen === "forgot" && (
          <ForgotPasswordScreen
            onBack={() => setAuthScreen("login")}
            onSuccess={() => setAuthScreen("login")}
          />
        )}
      </SafeAreaProvider>
    );
  }

  // Main app
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="light" />
        <AppNavigator
          user={user}
          onLogout={handleLogout}
          onUserUpdate={handleUserUpdate}
        />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
