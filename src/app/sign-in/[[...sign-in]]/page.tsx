import AuthLayout from "@/components/auth/AuthLayout";
import SignInForm from "@/components/auth/SignInForm";

export default function SignInPage() {
  return (
    <AuthLayout mode="sign-in">
      <SignInForm />
    </AuthLayout>
  );
}
