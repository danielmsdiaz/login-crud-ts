import { useEffect, useState } from "react";
import PreviewRating from "@/components/PreviewRating";
import apiService from "@/services/userServices";
import { EnvelopeIcon, MapPinIcon, XMarkIcon } from "@heroicons/react/20/solid";
import { UserCircleIcon } from "@heroicons/react/24/solid";
import toast from "react-hot-toast";

type PersonalCardProps = {
  contract: any;
};

type RatingSummary = {
  average: number;
  total: number;
  myRating: number | null;
};

const defaultImage =
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=facearea&facepad=2.25&w=256&h=256&q=80";

const formatPrice = (price?: string | number | null) => {
  if (!price) return "A combinar";
  return `R$ ${String(price)}`;
};

const PersonalCard = ({ contract }: PersonalCardProps) => {
  const personal = contract?.personal;
  const hasPersonal = Boolean(personal?.name);
  const [openDetails, setOpenDetails] = useState(false);
  const [rating, setRating] = useState<RatingSummary>({ average: 0, total: 0, myRating: null });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const contractDate = contract?.updatedAt
    ? new Date(contract.updatedAt).toLocaleDateString("pt-BR")
    : "";

  const personalName = hasPersonal ? `${personal.name} ${personal.lastName || ""}`.trim() : "Nenhum personal contratado";
  const location = [personal?.cidade, personal?.estado].filter(Boolean).join(", ") || "Local não informado";

  const fetchRating = async () => {
    if (!hasPersonal || !contract?.alunoId) return;

    try {
      const data = await apiService.getPersonalRating(personal.id, contract.alunoId);
      setRating({
        average: Number(data.average || 0),
        total: Number(data.total || 0),
        myRating: data.myRating ?? null,
      });
    } catch (error) {
      console.error("Erro ao buscar avaliação:", error);
    }
  };

  const handleRatePersonal = async (value: number) => {
    if (!hasPersonal || !contract?.alunoId) return;

    try {
      setIsSubmitting(true);
      const data = await apiService.ratePersonal(personal.id, {
        alunoId: contract.alunoId,
        rating: value,
      });

      setRating({
        average: Number(data.average || value),
        total: Number(data.total || 1),
        myRating: value,
      });
      toast.success("Avaliação salva com sucesso.");
    } catch (error: any) {
      toast.error(error?.response?.data?.error || "Não foi possível salvar sua avaliação.");
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    fetchRating();
  }, [contract?.id, personal?.id]);

  return (
    <>
      <section className="w-full rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full bg-slate-100 ring-4 ring-slate-50">
            {hasPersonal ? (
              <img
                className="h-full w-full object-cover"
                src={personal.photoUrl || defaultImage}
                alt="Personal"
              />
            ) : (
              <UserCircleIcon className="h-full w-full text-slate-300" aria-hidden="true" />
            )}
            {hasPersonal && <span className="absolute bottom-1 right-1 h-4 w-4 rounded-full border-2 border-white bg-emerald-500" />}
          </div>

          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-500">Personal atual</p>
            <h2 className="mt-1 truncate text-xl font-bold text-slate-950">{personalName}</h2>
            <p className="mt-1 text-sm text-slate-500">
              {hasPersonal ? personal.cargo || "Personal trainer" : "Escolha um profissional para iniciar seu acompanhamento."}
            </p>
          </div>
        </div>

        {hasPersonal && (
          <>
            {personal.bio && <p className="mt-5 line-clamp-3 text-sm leading-6 text-slate-600">{personal.bio}</p>}

            <dl className="mt-6 grid gap-3 rounded-lg bg-slate-50 p-4 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Status</dt>
                <dd className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                  Ativo
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Contratado desde</dt>
                <dd className="font-medium text-slate-700">{contractDate}</dd>
              </div>
            </dl>

            <div className="mt-6 flex items-center justify-between gap-4">
              <div>
                <PreviewRating value={rating.average} />
                <p className="mt-1 text-xs text-slate-500">
                  {rating.total ? `${rating.average.toFixed(1)} de 5 (${rating.total})` : "Sem avaliações"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpenDetails(true)}
                className="rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
              >
                Ver detalhes
              </button>
            </div>
          </>
        )}
      </section>

      {openDetails && hasPersonal && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm" onClick={() => setOpenDetails(false)} />

          <div className="relative flex min-h-full items-center justify-center p-4">
            <section className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white shadow-2xl">
              <button
                type="button"
                onClick={() => setOpenDetails(false)}
                className="absolute right-4 top-4 rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <span className="sr-only">Fechar</span>
                <XMarkIcon className="h-5 w-5" aria-hidden="true" />
              </button>

              <div className="border-b border-slate-100 p-6">
                <div className="flex items-start gap-4">
                  <img
                    src={personal.photoUrl || defaultImage}
                    alt={personalName}
                    className="h-20 w-20 rounded-full bg-slate-100 object-cover ring-4 ring-slate-50"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Personal atual</p>
                    <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">{personalName}</h2>
                    <p className="mt-1 text-sm text-slate-500">{personal.cargo || "Personal trainer"}</p>
                    <div className="mt-3 flex items-center gap-3">
                      <PreviewRating value={rating.average} />
                      <span className="text-sm font-semibold text-slate-700">
                        {rating.total ? rating.average.toFixed(1) : "Sem nota"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 p-6 sm:grid-cols-2">
                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Contato</p>
                  <p className="mt-2 flex items-center gap-2 truncate text-sm font-medium text-slate-950">
                    <EnvelopeIcon className="h-4 w-4 text-slate-400" />
                    {personal.email}
                  </p>
                </div>

                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Local</p>
                  <p className="mt-2 flex items-center gap-2 text-sm font-medium text-slate-950">
                    <MapPinIcon className="h-4 w-4 text-slate-400" />
                    {location}
                  </p>
                </div>

                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Preço</p>
                  <p className="mt-2 text-sm font-medium text-slate-950">{formatPrice(personal.preco)}</p>
                </div>

                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Contrato</p>
                  <p className="mt-2 text-sm font-medium text-slate-950">Ativo desde {contractDate}</p>
                </div>
              </div>

              <div className="px-6 pb-6">
                <div className="rounded-lg border border-slate-200 p-4">
                  <p className="text-sm font-semibold text-slate-950">Especialidades</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {personal.especial?.length ? (
                      personal.especial.map((item: string) => (
                        <span key={item} className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                          {item}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm text-slate-500">Sem especialidades cadastradas.</span>
                    )}
                  </div>
                </div>

                <div className="mt-4 rounded-lg border border-slate-200 p-4">
                  <p className="text-sm font-semibold text-slate-950">Sobre</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{personal.bio || "Sem bio cadastrada."}</p>
                </div>

                <div className="mt-4 rounded-lg border border-slate-200 p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-950">Sua avaliação</p>
                      <p className="mt-1 text-sm text-slate-500">Selecione uma nota de 1 a 5 estrelas.</p>
                    </div>
                    <PreviewRating
                      value={rating.myRating || 0}
                      size="lg"
                      interactive={!isSubmitting}
                      onChange={handleRatePersonal}
                    />
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      )}
    </>
  );
};

export default PersonalCard;
