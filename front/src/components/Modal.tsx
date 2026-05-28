import React, { useState } from "react";
import { MapPinIcon, StarIcon, XMarkIcon } from "@heroicons/react/20/solid";
import apiService from "@/services/contractServices";
import toast from "react-hot-toast";

type Personal = {
  id: number;
  name: string;
  email: string;
  role: string;
  imageUrl: string;
  specializations: string[];
  reviews: number;
  price: string;
  location?: string;
};

type ModalProps = {
  personal: Personal;
  toggleModal: () => void;
  loggedUser: number;
  hasPendingContracts: boolean;
  setRefresh: React.Dispatch<React.SetStateAction<boolean>>;
};

const Modal = ({ setRefresh, hasPendingContracts, personal, toggleModal, loggedUser }: ModalProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleModalSubmit = async () => {
    if (hasPendingContracts) {
      toast.error("Você já possui uma solicitação ou contrato ativo.");
      toggleModal();
      return;
    }

    try {
      setIsSubmitting(true);
      const data = { loggedUserId: loggedUser, personalId: personal.id };
      const res = await apiService.postContract("create", data);

      if (res) {
        toast.success("Solicitação de contrato enviada.");
      }

      setRefresh((prev) => !prev);
      toggleModal();
    } catch (error: any) {
      toast.error(error?.response?.data?.error || "Não foi possível enviar a solicitação.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm" onClick={toggleModal} />

      <div className="relative flex min-h-full items-center justify-center p-4">
        <section className="relative w-full max-w-2xl overflow-hidden rounded-lg bg-white shadow-2xl">
          <button
            type="button"
            onClick={toggleModal}
            className="absolute right-4 top-4 z-10 rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <span className="sr-only">Fechar</span>
            <XMarkIcon className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="border-b border-slate-100 p-6 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <img
                alt={personal.name}
                src={personal.imageUrl}
                className="h-24 w-24 rounded-full bg-slate-100 object-cover ring-4 ring-slate-50"
              />

              <div className="min-w-0 flex-1">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Personal</p>
                    <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">{personal.name}</h2>
                    <p className="mt-1 text-sm text-slate-500">{personal.role || "Personal trainer"}</p>
                  </div>

                  <div className="inline-flex w-fit items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-700">
                    <StarIcon className="h-4 w-4" aria-hidden="true" />
                    {personal.reviews}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {personal.specializations?.length ? (
                    personal.specializations.map((specialization) => (
                      <span key={specialization} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                        {specialization}
                      </span>
                    ))
                  ) : (
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">
                      Sem especialidades cadastradas
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-5 p-6 sm:grid-cols-3 sm:p-8">
            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Preço</p>
              <p className="mt-2 text-xl font-bold text-slate-950">
                {personal.price ? `R$ ${personal.price}` : "A combinar"}
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 p-4 sm:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Contato</p>
              <p className="mt-2 truncate text-sm font-medium text-slate-950">{personal.email}</p>
              {personal.location && (
                <p className="mt-2 inline-flex items-center gap-1 text-sm text-slate-500">
                  <MapPinIcon className="h-4 w-4" aria-hidden="true" />
                  {personal.location}
                </p>
              )}
            </div>
          </div>

          <div className="border-t border-slate-100 bg-slate-50 px-6 py-4 sm:flex sm:items-center sm:justify-between sm:px-8">
            <p className="text-sm text-slate-500">
              Envie uma solicitação para iniciar o contrato. O personal precisa aceitar antes do acompanhamento começar.
            </p>
            <div className="mt-4 flex gap-3 sm:mt-0">
              <button
                type="button"
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
                onClick={toggleModal}
              >
                Fechar
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
                onClick={handleModalSubmit}
              >
                {isSubmitting ? "Enviando..." : "Solicitar contrato"}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Modal;
