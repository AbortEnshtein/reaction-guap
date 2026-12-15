import { AuthForm } from "@/components/auth/AuthForm";
import { AuthScreen } from "@/components/auth/AuthScreen";

export default function LoginPage() {
  return (
    <AuthScreen sideTitle="Кто ты во вселенной «Реакции»?">
      <AuthForm mode="login" />
    </AuthScreen>
  );
}
