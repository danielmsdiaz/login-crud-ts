import React, { useEffect, useState } from "react";
import { MapPinIcon, StarIcon } from "@heroicons/react/20/solid";
import Modal from "./Modal";
import apiService from "@/services/contractServices";
import ContractType from "@/types/Contract";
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

type ListProps = {
  personais: Personal[];
  loggedUser: number;
};

const List = ({ personais, loggedUser }: ListProps) => {
  const [currentPersonal, setCurrentPersonal] = useState<Personal | null>(null);
  const [userContracts, setUserContracts] = useState<ContractType[]>();
  const [hasPendingContracts, setHasPendingContracts] = useState(false);
  const [refresh, setRefresh] = useState(false);

  useEffect(() => {
    if (!loggedUser) return;

    apiService.getContracts("get", 0, loggedUser).then((res) => {
      setUserContracts(Array.isArray(res) ? res : []);
    });
  }, [loggedUser, refresh]);

  useEffect(() => {
    setHasPendingContracts(Boolean(userContracts?.some((contract) => contract.status === "pending" || contract.status === "accepted")));
  }, [userContracts]);

  const toggleModal = (personal: Personal | null) => {
    setCurrentPersonal(personal);
  };

  const cancelSolicitation = async (contractId: number) => {
    const data = { id: contractId, loggedUserId: loggedUser, action: "cancel" as const };

    try {
      const response = await apiService.deleteContract("delete", data);

      if (!response) {
        toast.error("Erro ao cancelar o contrato.");
        return;
      }

      toast.success("Solicitação cancelada com sucesso.");
      setUserContracts((prev) => prev?.filter((contract) => contract.id !== contractId));
      setHasPendingContracts(false);
      setRefresh((prev) => !prev);
    } catch (error) {
      console.error(error);
      toast.error("Não foi possível cancelar o contrato.");
    }
  };

  if (!personais.length) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
        <h2 className="text-lg font-semibold text-slate-950">Nenhum personal encontrado</h2>
        <p className="mt-2 text-sm text-slate-500">Ajuste os filtros para ver outros profissionais disponíveis.</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid gap-4 xl:grid-cols-2">
        {personais.map((person) => {
          const activeContract = userContracts?.find(
            (contract) =>
              contract.personalId === person.id &&
              (contract.status === "pending" || contract.status === "accepted")
          );

          return (
            <article key={person.id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md">
              <div className="flex gap-4">
                <img alt="" src={person.imageUrl} className="h-16 w-16 flex-none rounded-full bg-slate-100 object-cover ring-4 ring-slate-50" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h3 className="truncate text-base font-bold text-slate-950">{person.name}</h3>
                      <p className="mt-1 text-sm text-slate-500">{person.role || "Personal trainer"}</p>
                    </div>
                    <div className="flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-sm font-semibold text-amber-700">
                      <StarIcon className="h-4 w-4" aria-hidden="true" />
                      {person.reviews}
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500">
                    <span>{person.email}</span>
                    {person.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPinIcon className="h-4 w-4 text-slate-400" aria-hidden="true" />
                        {person.location}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {person.specializations?.map((specialization) => (
                      <span key={specialization} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                        {specialization}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Preço</p>
                  <p className="mt-1 text-lg font-bold text-slate-950">
                    {person.price ? `R$ ${person.price}` : "A combinar"}
                  </p>
                </div>

                {activeContract ? (
                  <button
                    onClick={() => cancelSolicitation(activeContract.id as number)}
                    className="rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 focus:outline-none focus:ring-4 focus:ring-rose-100"
                  >
                    {activeContract.status === "accepted" ? "Finalizar contrato" : "Cancelar solicitação"}
                  </button>
                ) : (
                  <button
                    onClick={() => toggleModal(person)}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100"
                  >
                    Ver detalhes
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {currentPersonal && (
        <Modal
          setRefresh={setRefresh}
          hasPendingContracts={hasPendingContracts}
          loggedUser={loggedUser}
          personal={currentPersonal}
          toggleModal={() => toggleModal(null)}
        />
      )}
    </>
  );
};

export default List;
