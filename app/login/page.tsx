import AuthForm from "./components/AuthForm";
import AuthShowcase from "./components/AuthShowcase";

export default function LoginPage() {
  return (
    <div className="min-h-screen w-full bg-background text-foreground p-4 sm:p-6 lg:p-8 flex">
      <div className="w-full flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        <AuthForm />
        <AuthShowcase />
      </div>
    </div>
  );
}
