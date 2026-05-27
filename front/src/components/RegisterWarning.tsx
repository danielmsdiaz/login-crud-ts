"use client"

import React from "react";
import Link from "next/link";

const RegisterWarning = () => {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-8 text-center shadow-sm">
      <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Cadastro incompleto</p>
      <h1 className="mx-auto mt-3 max-w-2xl text-3xl font-bold tracking-tight text-slate-950">
        Finalize seu perfil para acessar os personais
      </h1>
      <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-500">
        Precisamos dos seus dados básicos para criar contratos e liberar os recursos da plataforma.
      </p>
      <div className="mt-6">
        <Link
          className="inline-flex rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100"
          href="/profile"
        >
          Finalizar cadastro
        </Link>
      </div>
    </section>
  );
};

export default RegisterWarning;
