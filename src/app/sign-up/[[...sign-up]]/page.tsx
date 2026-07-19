import AuthLayout from "@/components/auth/AuthLayout";
import SignUpForm from "@/components/auth/SignUpForm";

export default function SignUpPage() {
  return (
    <AuthLayout mode="sign-up">
      <SignUpForm />
    </AuthLayout>
  );
}
