"use client";

import Header from "@/components/Header";
import Loader from "@/components/Loader";
import apiService from "@/services/contractServices";
import { decode, getUserId } from "@/helpers/jwtUtils";
import Cookies from "js-cookie";
import { useEffect, useMemo, useState } from "react";
import {
  ChatBubbleLeftRightIcon,
  MagnifyingGlassIcon,
  PaperAirplaneIcon,
  UserCircleIcon,
} from "@heroicons/react/20/solid";

type Contact = {
  id: number;
  contractId: number;
  name: string;
  role: string;
  email?: string;
  photoUrl?: string | null;
};

type Message = {
  id: number;
  contactId: number;
  sender: "me" | "them";
  content: string;
  createdAt: string;
};

const getInitials = (name: string) => {
  const parts = name.trim().split(" ").filter(Boolean);
  const first = parts[0]?.charAt(0) || "";
  const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : "";
  return `${first}${last}`.toUpperCase() || "CH";
};

const formatTime = (date: string) => {
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
};

const buildSeedMessages = (contacts: Contact[], userType: number): Record<number, Message[]> => {
  return contacts.reduce<Record<number, Message[]>>((acc, contact) => {
    acc[contact.id] = [
      {
        id: Date.now() + contact.id,
        contactId: contact.id,
        sender: "them",
        content:
          userType === 0
            ? "Oi, deixei seu próximo treino na agenda. Me avise quando finalizar."
            : "Professor, consegui visualizar o treino novo na agenda.",
        createdAt: new Date(Date.now() - 1000 * 60 * 38).toISOString(),
      },
      {
        id: Date.now() + contact.id + 1,
        contactId: contact.id,
        sender: "me",
        content: userType === 0 ? "Perfeito, vou fazer hoje." : "Ótimo, qualquer dúvida me chama por aqui.",
        createdAt: new Date(Date.now() - 1000 * 60 * 31).toISOString(),
      },
    ];

    return acc;
  }, {});
};

export default function ChatPage() {
  const [userType, setUserType] = useState<number>();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedContactId, setSelectedContactId] = useState<number>();
  const [messagesByContact, setMessagesByContact] = useState<Record<number, Message[]>>({});
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const selectedContact = contacts.find((contact) => contact.id === selectedContactId);
  const currentMessages = selectedContactId ? messagesByContact[selectedContactId] || [] : [];

  const filteredContacts = useMemo(() => {
    const normalized = search.trim().toLowerCase();
    if (!normalized) return contacts;

    return contacts.filter((contact) => (
      contact.name.toLowerCase().includes(normalized) ||
      contact.role.toLowerCase().includes(normalized) ||
      contact.email?.toLowerCase().includes(normalized)
    ));
  }, [contacts, search]);

  const fetchContacts = async () => {
    try {
      const userId = getUserId();
      const sessionCookie = Cookies.get("session");

      if (!userId || !sessionCookie) {
        setContacts([]);
        return;
      }

      const decoded = decode(sessionCookie) as { type: number };
      setUserType(decoded.type);

      const data = await apiService.getActiveContracts("get", decoded.type, userId);
      const nextContacts: Contact[] = decoded.type === 0
        ? data?.personal
          ? [{
              id: data.personal.id,
              contractId: data.id,
              name: `${data.personal.name || ""} ${data.personal.lastName || ""}`.trim(),
              role: data.personal.cargo || "Personal trainer",
              email: data.personal.email,
              photoUrl: data.personal.photoUrl,
            }]
          : []
        : Array.isArray(data)
          ? data.map((contract) => ({
              id: contract.aluno.id,
              contractId: contract.id,
              name: `${contract.aluno.name || ""} ${contract.aluno.lastName || ""}`.trim(),
              role: "Aluno",
              email: contract.aluno.email,
              photoUrl: contract.aluno.photoUrl,
            }))
          : [];

      setContacts(nextContacts);
      setSelectedContactId(nextContacts[0]?.id);
      setMessagesByContact(buildSeedMessages(nextContacts, decoded.type));
    } catch (error) {
      console.error("Erro ao carregar contatos do chat:", error);
      setContacts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedContactId || !message.trim()) return;

    const nextMessage: Message = {
      id: Date.now(),
      contactId: selectedContactId,
      sender: "me",
      content: message.trim(),
      createdAt: new Date().toISOString(),
    };

    setMessagesByContact((prev) => ({
      ...prev,
      [selectedContactId]: [...(prev[selectedContactId] || []), nextMessage],
    }));
    setMessage("");
  };

  return (
    <div className="min-h-screen bg-white text-slate-950">
      <Header />

      {loading ? (
        <Loader />
      ) : (
        <main className="mx-auto flex h-[calc(100vh-64px)] max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
          <section className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Mensagens</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Chat</h1>
            </div>
            <div className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">
              {contacts.length} conversas
            </div>
          </section>

          <section className="grid min-h-0 flex-1 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm lg:grid-cols-[340px_1fr]">
            <aside className="flex min-h-0 flex-col border-b border-slate-200 lg:border-b-0 lg:border-r">
              <div className="border-b border-slate-100 p-4">
                <div className="relative">
                  <MagnifyingGlassIcon className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 pl-10 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                    placeholder="Buscar conversa"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                </div>
              </div>

              <div className="min-h-0 overflow-y-auto p-2">
                {filteredContacts.length ? (
                  filteredContacts.map((contact) => {
                    const lastMessage = messagesByContact[contact.id]?.at(-1);
                    const active = selectedContactId === contact.id;

                    return (
                      <button
                        key={contact.id}
                        type="button"
                        onClick={() => setSelectedContactId(contact.id)}
                        className={`flex w-full items-center gap-3 rounded-lg p-3 text-left transition ${
                          active ? "bg-indigo-50" : "hover:bg-slate-50"
                        }`}
                      >
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-slate-950 text-sm font-bold text-white">
                          {contact.photoUrl ? (
                            <img src={contact.photoUrl} alt={contact.name} className="h-full w-full object-cover" />
                          ) : (
                            <span className="flex h-full w-full items-center justify-center">{getInitials(contact.name)}</span>
                          )}
                          <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-3">
                            <p className="truncate text-sm font-semibold text-slate-950">{contact.name}</p>
                            {lastMessage && <span className="text-xs text-slate-400">{formatTime(lastMessage.createdAt)}</span>}
                          </div>
                          <p className="mt-1 truncate text-sm text-slate-500">
                            {lastMessage?.content || contact.role}
                          </p>
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center">
                    <ChatBubbleLeftRightIcon className="mx-auto h-10 w-10 text-slate-300" />
                    <p className="mt-3 text-sm font-semibold text-slate-950">Nenhuma conversa</p>
                    <p className="mt-1 text-sm text-slate-500">
                      {userType === 0 ? "Contrate um personal para iniciar." : "Aceite contratos para conversar com alunos."}
                    </p>
                  </div>
                )}
              </div>
            </aside>

            <div className="flex min-h-0 flex-col">
              {selectedContact ? (
                <>
                  <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full bg-slate-950 text-sm font-bold text-white">
                        {selectedContact.photoUrl ? (
                          <img src={selectedContact.photoUrl} alt={selectedContact.name} className="h-full w-full object-cover" />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center">{getInitials(selectedContact.name)}</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <h2 className="truncate text-base font-bold text-slate-950">{selectedContact.name}</h2>
                        <p className="text-sm text-slate-500">{selectedContact.role}</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                      Online
                    </span>
                  </header>

                  <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-slate-50 p-5">
                    {currentMessages.map((item) => {
                      const mine = item.sender === "me";

                      return (
                        <div key={item.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                          <div
                            className={`max-w-[78%] rounded-lg px-4 py-3 shadow-sm ${
                              mine ? "bg-indigo-600 text-white" : "bg-white text-slate-700"
                            }`}
                          >
                            <p className="text-sm leading-6">{item.content}</p>
                            <p className={`mt-1 text-right text-xs ${mine ? "text-indigo-100" : "text-slate-400"}`}>
                              {formatTime(item.createdAt)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <form onSubmit={handleSubmit} className="border-t border-slate-100 bg-white p-4">
                    <div className="flex items-end gap-3">
                      <textarea
                        className="min-h-12 flex-1 resize-none rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                        placeholder="Digite sua mensagem"
                        value={message}
                        onChange={(event) => setMessage(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" && !event.shiftKey) {
                            event.preventDefault();
                            event.currentTarget.form?.requestSubmit();
                          }
                        }}
                      />
                      <button
                        type="submit"
                        disabled={!message.trim()}
                        className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
                      >
                        <span className="sr-only">Enviar mensagem</span>
                        <PaperAirplaneIcon className="h-5 w-5" aria-hidden="true" />
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <div className="flex flex-1 items-center justify-center p-8 text-center">
                  <div>
                    <UserCircleIcon className="mx-auto h-14 w-14 text-slate-300" />
                    <h2 className="mt-3 text-lg font-semibold text-slate-950">Selecione uma conversa</h2>
                  </div>
                </div>
              )}
            </div>
          </section>
        </main>
      )}
    </div>
  );
}
