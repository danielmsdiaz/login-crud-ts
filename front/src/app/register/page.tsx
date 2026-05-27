"use client"

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { SubmitHandler, useForm } from "react-hook-form";
import { z } from "zod";
import Button from "@/components/Button";
import Input from "@/components/Input";
import Radio from "@/components/Radio";
import apiService from "@/services/userServices";

const registerSchema = z
  .object({
    name: z.string().trim().min(3, "O nome deve ter pelo menos 3 caracteres"),
    email: z.string().trim().email("Informe um e-mail válido"),
    userType: z.enum(["0", "1"]),
    password: z.string().min(8, "A senha deve ter pelo menos 8 caracteres"),
    confirmation: z.string().min(8, "Confirme sua senha"),
  })
  .refine((data) => data.password === data.confirmation, {
    message: "As senhas não coincidem",
    path: ["confirmation"],
  });

type RegisterForm = z.infer<typeof registerSchema>;

const Register = () => {
  const router = useRouter();
  const {
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      userType: "0",
      password: "",
      confirmation: "",
    },
  });

  const handleFormSubmit: SubmitHandler<RegisterForm> = async (data) => {
    try {
      const userData = {
        name: data.name,
        email: data.email,
        password: data.password,
        userType: Number(data.userType),
      };

      const res = await apiService.postData("register", userData);

      if (res?.User?.id) {
        toast.success("Usuário criado com sucesso");
        router.push("/");
        return;
      }

      toast.error("Não foi possível criar a conta.");
    } catch {
      toast.error("Não foi possível criar a conta. Verifique os dados informados.");
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <section className="grid min-h-screen lg:grid-cols-[0.95fr_1fr]">
        <aside className="hidden bg-slate-950 px-10 py-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-indigo-200">
              Novo cadastro
            </p>
            <h1 className="mt-5 max-w-lg text-4xl font-bold leading-tight">
              Comece com credenciais e complete seu perfil depois.
            </h1>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg border border-white/10 bg-white/5 p-5">
              <p className="text-sm text-slate-300">Aluno</p>
              <p className="mt-2 text-2xl font-bold">Treinos e contratos</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-5">
              <p className="text-sm text-slate-300">Personal</p>
              <p className="mt-2 text-2xl font-bold">Gestão de alunos</p>
            </div>
          </div>
        </aside>

        <div className="flex items-center justify-center px-6 py-10 sm:px-10">
          <div className="w-full max-w-md">
            <div className="mb-8">
              <span className="mb-4 inline-flex rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-700">
                Fitness App
              </span>
              <h2 className="text-3xl font-bold tracking-tight text-slate-950">
                Crie sua conta
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-500">
                Use apenas nome, e-mail e senha para criar o acesso inicial.
              </p>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit(handleFormSubmit)}>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700" htmlFor="name">
                  Nome
                </label>
                <Input control={control} name="name" placeHolder="Seu nome" />
                {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700" htmlFor="email">
                  E-mail
                </label>
                <Input control={control} name="email" placeHolder="voce@email.com" type="email" />
                {errors.email && <p className="text-sm text-red-600">{errors.email.message}</p>}
              </div>

              <div className="space-y-2">
                <span className="text-sm font-medium text-slate-700">Tipo de usuário</span>
                <Radio
                  name="userType"
                  control={control}
                  options={[
                    { value: "0", label: "Aluno" },
                    { value: "1", label: "Personal" },
                  ]}
                />
                {errors.userType && <p className="text-sm text-red-600">{errors.userType.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700" htmlFor="password">
                  Senha
                </label>
                <Input control={control} name="password" placeHolder="Digite sua senha" type="password" />
                {errors.password && <p className="text-sm text-red-600">{errors.password.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700" htmlFor="confirmation">
                  Confirmar senha
                </label>
                <Input control={control} name="confirmation" placeHolder="Repita sua senha" type="password" />
                {errors.confirmation && <p className="text-sm text-red-600">{errors.confirmation.message}</p>}
              </div>

              <Button disabled={isSubmitting}>
                {isSubmitting ? "Criando conta..." : "Criar conta"}
              </Button>

              <p className="text-center text-sm text-slate-500">
                Já possui conta?{" "}
                <Link href="/" className="font-semibold text-indigo-600 transition hover:text-indigo-700">
                  Entrar
                </Link>
              </p>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Register;
