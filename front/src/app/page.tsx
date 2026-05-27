"use client"

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { SubmitHandler, useForm } from "react-hook-form";
import { z } from "zod";
import Button from "@/components/Button";
import Input from "@/components/Input";
import apiService from "@/services/userServices";
import { login } from "@/libs";

const loginSchema = z.object({
  email: z.string().trim().email("Informe um e-mail válido"),
  password: z.string().min(8, "A senha deve ter pelo menos 8 caracteres"),
});

type LoginForm = z.infer<typeof loginSchema>;

const Login = () => {
  const router = useRouter();
  const {
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const handleFormSubmit: SubmitHandler<LoginForm> = async (data) => {
    try {
      const res = await apiService.postData("auth/login", data);

      if (typeof res === "string") {
        toast.error(res || "E-mail ou senha inválidos");
        return;
      }

      login(res.token);
      toast.success("Login realizado com sucesso");
      router.push(res.type === 0 ? "/aluno/dashboard" : "/personal/dashboard");
    } catch {
      toast.error("Não foi possível entrar. Verifique suas credenciais.");
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <section className="grid min-h-screen lg:grid-cols-[1fr_0.95fr]">
        <div className="flex items-center justify-center px-6 py-10 sm:px-10">
          <div className="w-full max-w-md">
            <div className="mb-8">
              <span className="mb-4 inline-flex rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-700">
                Fitness App
              </span>
              <h1 className="text-3xl font-bold tracking-tight text-slate-950">
                Entre na sua conta
              </h1>
              <p className="mt-3 text-sm leading-6 text-slate-500">
                Acesse seus treinos, contratos e informações do perfil com e-mail e senha.
              </p>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit(handleFormSubmit)}>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700" htmlFor="email">
                  E-mail
                </label>
                <Input control={control} name="email" placeHolder="voce@email.com" type="email" />
                {errors.email && <p className="text-sm text-red-600">{errors.email.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700" htmlFor="password">
                  Senha
                </label>
                <Input control={control} name="password" placeHolder="Digite sua senha" type="password" />
                {errors.password && <p className="text-sm text-red-600">{errors.password.message}</p>}
              </div>

              <Button disabled={isSubmitting}>
                {isSubmitting ? "Entrando..." : "Entrar"}
              </Button>

              <p className="text-center text-sm text-slate-500">
                Ainda nao tem conta?{" "}
                <Link href="/register" className="font-semibold text-indigo-600 transition hover:text-indigo-700">
                  Criar conta
                </Link>
              </p>
            </form>
          </div>
        </div>

        <aside className="hidden bg-indigo-700 px-10 py-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-indigo-100">
              Painel conectado
            </p>
            <h2 className="mt-5 max-w-lg text-4xl font-bold leading-tight">
              Organize alunos, treinos e contratos em uma rotina simples.
            </h2>
          </div>

          <div className="grid gap-4">
            <div className="rounded-lg border border-white/15 bg-white/10 p-5 backdrop-blur">
              <p className="text-sm text-indigo-100">Acesso rapido</p>
              <p className="mt-2 text-2xl font-bold">Dashboard por perfil</p>
            </div>
            <div className="rounded-lg border border-white/15 bg-white/10 p-5 backdrop-blur">
              <p className="text-sm text-indigo-100">Credenciais</p>
              <p className="mt-2 text-2xl font-bold">Login seguro com JWT</p>
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
};

export default Login;
