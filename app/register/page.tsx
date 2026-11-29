
import AuthForm from "../../src/components/auth/AuthForm";

export default function RegisterPage() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-12">
            <AuthForm mode="register" />
        </main>
    );
}
