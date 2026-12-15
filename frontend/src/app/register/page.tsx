import { AuthForm } from "@/components/auth/AuthForm";
import { AuthScreen } from "@/components/auth/AuthScreen";

export default function RegisterPage() {
  return (
    <AuthScreen sideTitle="Тип аккаунта — по почте">
      <AuthForm mode="register" />
    </AuthScreen>
  );
}
