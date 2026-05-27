import React, { useEffect, useRef, useState } from "react";
import { UserCircleIcon } from "@heroicons/react/24/solid";
import { zodResolver } from "@hookform/resolvers/zod";
import { SubmitHandler, useForm } from "react-hook-form";
import { z } from "zod";
import { GymMemberProfileForm } from "@/types/ProfileForm";
import fetchAddressByCep from "@/services/other/viaCEP";

type ProfileProps = {
  handleFormSubmit: SubmitHandler<GymMemberProfileForm>;
  name: string;
  email: string;
};

const profileSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "O nome de usuário deve ter pelo menos 3 caracteres")
    .max(20, "O nome de usuário deve ter no máximo 20 caracteres")
    .regex(/^[a-zA-Z0-9._-]+$/, "Use apenas letras, números, ponto, hífen ou underline"),
  img: z.string().min(1, "Foto de perfil é obrigatória"),
  name: z.string().trim().min(2, "Nome é obrigatório"),
  lastName: z.string().trim().min(2, "Sobrenome é obrigatório"),
  email: z.string().trim().email("Informe um e-mail válido"),
  zipCode: z.string().regex(/^[0-9]{5}-?[0-9]{3}$/, "CEP inválido"),
  street: z.string().trim().min(1, "Logradouro é obrigatório"),
  city: z.string().trim().min(1, "Cidade é obrigatória"),
  state: z.string().trim().min(2, "Estado é obrigatório"),
  country: z.string().trim().min(1, "País é obrigatório"),
});

const fieldClass =
  "block w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-50 disabled:text-slate-500";
const labelClass = "text-sm font-medium text-slate-700";
const errorClass = "mt-1 text-sm text-red-600";

const GymMemberProfile = ({ handleFormSubmit, name, email }: ProfileProps) => {
  const inputFile = useRef<HTMLInputElement | null>(null);
  const [avatarURL, setAvatarURL] = useState<string>();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    trigger,
    setError,
    clearErrors,
  } = useForm<GymMemberProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      username: "",
      img: "",
      name: "",
      lastName: "",
      email: "",
      zipCode: "",
      street: "",
      city: "",
      state: "",
      country: "Brasil",
    },
  });

  useEffect(() => {
    setValue("name", name || "", { shouldValidate: Boolean(name) });
    setValue("email", email || "", { shouldValidate: Boolean(email) });
    setValue("country", "Brasil", { shouldValidate: true });
  }, [name, email, setValue]);

  const openFileButton = () => {
    inputFile.current?.click();
  };

  const uploadImageDisplay = async () => {
    const uploadedFile = inputFile.current?.files?.[0];

    if (!uploadedFile) return;

    const cachedURL = URL.createObjectURL(uploadedFile);
    setAvatarURL(cachedURL);
    setValue("img", cachedURL, { shouldDirty: true, shouldValidate: true });
    await trigger("img");
  };

  const handleCepApi = async (event: React.FocusEvent<HTMLInputElement>) => {
    const cep = event.target.value.replace(/\D/g, "");

    if (!/^[0-9]{8}$/.test(cep)) {
      setValue("street", "", { shouldValidate: true });
      setValue("city", "", { shouldValidate: true });
      setValue("state", "", { shouldValidate: true });
      return;
    }

    try {
      const res = await fetchAddressByCep(cep);

      if (res.erro) {
        setError("zipCode", {
          type: "manual",
          message: "CEP não encontrado",
        });
        setValue("street", "", { shouldValidate: true });
        setValue("city", "", { shouldValidate: true });
        setValue("state", "", { shouldValidate: true });
        return;
      }

      clearErrors("zipCode");
      setValue("street", res.logradouro || "", { shouldValidate: true });
      setValue("city", res.localidade || "", { shouldValidate: true });
      setValue("state", res.uf || "", { shouldValidate: true });
    } catch {
      setError("zipCode", {
        type: "manual",
        message: "Não foi possível buscar o CEP",
      });
    }
  };

  const zipCodeRegister = register("zipCode");

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Perfil do aluno</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Complete seu cadastro</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">
          Mantenha seus dados atualizados para contratar personais e acessar seus treinos.
        </p>
      </div>

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">Identidade</h2>
              <p className="mt-1 text-sm text-slate-500">Foto e nome público do seu perfil.</p>
            </div>

            <div className="flex items-center gap-4">
              <div className="h-20 w-20 overflow-hidden rounded-full bg-slate-100 ring-4 ring-slate-50">
                {avatarURL ? (
                  <img src={avatarURL} alt="Avatar" className="h-full w-full object-cover" />
                ) : (
                  <UserCircleIcon aria-hidden="true" className="h-full w-full text-slate-300" />
                )}
              </div>
              <input
                onChange={uploadImageDisplay}
                accept=".png, .jpg, .jpeg"
                className="hidden"
                type="file"
                id="file"
                ref={inputFile}
              />
              <button
                type="button"
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-indigo-100"
                onClick={openFileButton}
              >
                Alterar foto
              </button>
            </div>
          </div>
          {errors.img && <p className={`${errorClass} sm:text-right`}>{errors.img.message}</p>}

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="username" className={labelClass}>
                Nome de usuário
              </label>
              <input id="username" type="text" placeholder="janesmith" autoComplete="username" className={fieldClass} {...register("username")} />
              {errors.username && <p className={errorClass}>{errors.username.message}</p>}
            </div>
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">Informações pessoais</h2>
          <p className="mt-1 text-sm text-slate-500">Dados básicos para identificação da conta.</p>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="first-name" className={labelClass}>
                Nome
              </label>
              <input id="first-name" type="text" autoComplete="given-name" className={fieldClass} {...register("name")} />
              {errors.name && <p className={errorClass}>{errors.name.message}</p>}
            </div>

            <div className="space-y-2">
              <label htmlFor="last-name" className={labelClass}>
                Sobrenome
              </label>
              <input id="last-name" type="text" autoComplete="family-name" className={fieldClass} {...register("lastName")} />
              {errors.lastName && <p className={errorClass}>{errors.lastName.message}</p>}
            </div>

            <div className="space-y-2 sm:col-span-2">
              <label htmlFor="email" className={labelClass}>
                E-mail
              </label>
              <input id="email" type="email" autoComplete="email" className={fieldClass} {...register("email")} />
              {errors.email && <p className={errorClass}>{errors.email.message}</p>}
            </div>
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">Endereço</h2>
          <p className="mt-1 text-sm text-slate-500">O CEP preenche automaticamente cidade, estado e logradouro.</p>

          <div className="mt-6 grid gap-5 sm:grid-cols-6">
            <div className="space-y-2 sm:col-span-2">
              <label htmlFor="cep" className={labelClass}>
                CEP
              </label>
              <input
                id="cep"
                type="text"
                autoComplete="postal-code"
                maxLength={8}
                className={fieldClass}
                {...zipCodeRegister}
                onBlur={(event) => {
                  zipCodeRegister.onBlur(event);
                  handleCepApi(event);
                }}
                onKeyPress={(e) => !/[0-9]/.test(e.key) && e.preventDefault()}
              />
              {errors.zipCode && <p className={errorClass}>{errors.zipCode.message}</p>}
            </div>

            <div className="space-y-2 sm:col-span-4">
              <label htmlFor="street-address" className={labelClass}>
                Logradouro
              </label>
              <input id="street-address" type="text" autoComplete="street-address" readOnly className={fieldClass} {...register("street")} />
              {errors.street && <p className={errorClass}>{errors.street.message}</p>}
            </div>

            <div className="space-y-2 sm:col-span-2">
              <label htmlFor="city" className={labelClass}>
                Cidade
              </label>
              <input id="city" type="text" autoComplete="address-level2" readOnly className={fieldClass} {...register("city")} />
              {errors.city && <p className={errorClass}>{errors.city.message}</p>}
            </div>

            <div className="space-y-2 sm:col-span-2">
              <label htmlFor="state" className={labelClass}>
                Estado
              </label>
              <input id="state" type="text" autoComplete="address-level1" readOnly className={fieldClass} {...register("state")} />
              {errors.state && <p className={errorClass}>{errors.state.message}</p>}
            </div>

            <div className="space-y-2 sm:col-span-2">
              <label htmlFor="country" className={labelClass}>
                País
              </label>
              <input id="country" type="text" autoComplete="country" readOnly className={fieldClass} {...register("country")} />
              {errors.country && <p className={errorClass}>{errors.country.message}</p>}
            </div>
          </div>
        </section>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            className="rounded-lg border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none"
          >
            {isSubmitting ? "Salvando..." : "Salvar perfil"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default GymMemberProfile;
