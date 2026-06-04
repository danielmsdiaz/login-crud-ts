"use client"

import Header from "@/components/Header";
import List from "@/components/List";
import RegisterWarning from "@/components/RegisterWarning";
import Loader from "@/components/Loader";
import React, { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  Disclosure,
  DisclosureButton,
  DisclosurePanel,
  Menu,
  MenuButton,
  MenuItem,
  MenuItems,
} from "@headlessui/react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { ChevronDownIcon, FunnelIcon, MinusIcon, PlusIcon } from "@heroicons/react/20/solid";
import * as PersonalFilters from "../../types/PersonalFilter";
import apiService from "@/services/userServices";
import { getUserId } from "@/helpers/jwtUtils";

type Trainer = {
  id: number;
  name: string;
  email: string;
  role: string;
  imageUrl: string;
  specializations: string[];
  reviews: number;
  location: string;
  price: string;
};

const sortOptions = [
  { name: "Melhor avaliação" },
  { name: "Menor preço" },
  { name: "Maior preço" },
];

function classNames(...classes: Array<string | false | undefined>) {
  return classes.filter(Boolean).join(" ");
}

const parsePrice = (price: string) => Number(String(price || "0").replace(/[^\d,.-]/g, "").replace(",", ".")) || 0;

const Personals = () => {
  const [personals, setPersonals] = useState<Trainer[]>([]);
  const [status, setStatus] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loggedUser, setLoggedUser] = useState<number>();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState<PersonalFilters.SelectedFilters>({
    specialization: [],
    rating: [],
    location: [],
  });
  const [sortOption, setSortOption] = useState(sortOptions[0]);

  const fetchPersonals = async () => {
    try {
      const data = await apiService.getPersonals("personals", 1);

      if (!Array.isArray(data)) {
        console.error("Dados inesperados:", data);
        setPersonals([]);
        return;
      }

      const trainers = await Promise.all(
        data.map(async (personal) => {
          const rating = await apiService
            .getPersonalRating(personal.id)
            .catch(() => ({ average: 0 }));

          return {
          id: personal.id,
          name: personal.name,
          email: personal.email,
          role: personal.cargo || "Personal trainer",
          imageUrl: personal.photoUrl || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
          specializations: personal.especial || [],
          reviews: Number(rating.average || 0),
          location: [personal.cidade, personal.estado].filter(Boolean).join(", ") || "Local não informado",
          price: personal.preco ? String(personal.preco) : "",
          };
        })
      );

      setPersonals(trainers);
    } catch (error) {
      console.error("Erro ao buscar personais:", error);
      setPersonals([]);
    }
  };

  useEffect(() => {
    const id = getUserId() as number;
    setLoggedUser(id);

    apiService
      .getLoggedUser("users", id)
      .then((user) => {
        setStatus(Boolean(user.status));
      })
      .finally(async () => {
        await fetchPersonals();
        setLoading(false);
      });
  }, []);

  const handleFilterChange = (filterId: PersonalFilters.FilterType, value: string) => {
    setSelectedFilters((prev) => {
      if (filterId === "rating") {
        return {
          ...prev,
          rating: prev.rating.includes(value) ? [] : [value],
        };
      }

      const currentFilters = prev[filterId];
      const isChecked = currentFilters.includes(value);

      return {
        ...prev,
        [filterId]: isChecked ? currentFilters.filter((item) => item !== value) : [...currentFilters, value],
      };
    });
  };

  const filteredTrainers = useMemo(() => {
    const filtered = personals.filter((trainer) => {
      const matchesSpecialization =
        selectedFilters.specialization.length === 0 ||
        trainer.specializations.some((spec) => selectedFilters.specialization.includes(spec.toLowerCase()));

      const matchesRating =
        selectedFilters.rating.length === 0 ||
        selectedFilters.rating.some((rating) => trainer.reviews >= parseFloat(rating));

      const normalizedLocation = trainer.location.toLowerCase();
      const matchesLocation =
        selectedFilters.location.length === 0 ||
        selectedFilters.location.some((location) => normalizedLocation.includes(location));

      return matchesSpecialization && matchesRating && matchesLocation;
    });

    return filtered.sort((a, b) => {
      switch (sortOption.name) {
        case "Melhor avaliação":
          return b.reviews - a.reviews;
        case "Menor preço":
          return parsePrice(a.price) - parsePrice(b.price);
        case "Maior preço":
          return parsePrice(b.price) - parsePrice(a.price);
        default:
          return 0;
      }
    });
  }, [personals, selectedFilters, sortOption]);

  const activeFilterCount =
    selectedFilters.specialization.length + selectedFilters.rating.length + selectedFilters.location.length;

  const Filters = ({ mobile = false }: { mobile?: boolean }) => (
    <form className={mobile ? "space-y-2" : "space-y-2"}>
      {PersonalFilters.filters.map((section) => (
        <Disclosure key={section.id} as="div" className="rounded-lg border border-slate-200 bg-white">
          <DisclosureButton className="group flex w-full items-center justify-between px-4 py-3 text-left">
            <span className="text-sm font-semibold text-slate-950">{section.name}</span>
            <span className="ml-6 flex items-center text-slate-400">
              <PlusIcon aria-hidden="true" className="h-5 w-5 group-data-[open]:hidden" />
              <MinusIcon aria-hidden="true" className="h-5 w-5 [.group:not([data-open])_&]:hidden" />
            </span>
          </DisclosureButton>
          <DisclosurePanel className="border-t border-slate-100 px-4 py-4">
            <div className="space-y-3">
              {section.options.map((option, optionIdx) => (
                <label key={option.value} htmlFor={`filter-${mobile ? "mobile-" : ""}${section.id}-${optionIdx}`} className="flex cursor-pointer items-center gap-3 text-sm text-slate-600">
                  <input
                    checked={selectedFilters[section.id as PersonalFilters.FilterType].includes(option.value)}
                    onChange={() => handleFilterChange(section.id as PersonalFilters.FilterType, option.value)}
                    id={`filter-${mobile ? "mobile-" : ""}${section.id}-${optionIdx}`}
                    name={`${section.id}[]`}
                    type="checkbox"
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </DisclosurePanel>
        </Disclosure>
      ))}
    </form>
  );

  return (
    <div className="min-h-screen bg-white text-slate-950">
      <Header />

      {loading ? (
        <Loader />
      ) : (
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Dialog open={mobileFiltersOpen} onClose={setMobileFiltersOpen} className="relative z-50 lg:hidden">
            <DialogBackdrop transition className="fixed inset-0 bg-slate-950/30 transition-opacity data-[closed]:opacity-0" />
            <div className="fixed inset-0 z-50 flex">
              <DialogPanel transition className="relative ml-auto flex h-full w-full max-w-sm transform flex-col overflow-y-auto bg-white p-5 shadow-xl transition data-[closed]:translate-x-full">
                <div className="mb-5 flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-slate-950">Filtros</h2>
                  <button type="button" onClick={() => setMobileFiltersOpen(false)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
                    <span className="sr-only">Fechar menu</span>
                    <XMarkIcon aria-hidden="true" className="h-6 w-6" />
                  </button>
                </div>
                <Filters mobile />
              </DialogPanel>
            </div>
          </Dialog>

          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Profissionais</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Personais</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                Compare especialidades, avaliações e preços para escolher seu acompanhamento.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 lg:hidden"
              >
                <FunnelIcon className="h-5 w-5" aria-hidden="true" />
                Filtros
                {activeFilterCount > 0 && <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs text-indigo-700">{activeFilterCount}</span>}
              </button>

              <Menu as="div" className="relative inline-block text-left">
                <MenuButton className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50">
                  {sortOption.name}
                  <ChevronDownIcon aria-hidden="true" className="h-5 w-5 text-slate-400" />
                </MenuButton>
                <MenuItems transition className="absolute right-0 z-10 mt-2 w-44 origin-top-right rounded-lg border border-slate-200 bg-white py-1 shadow-lg transition focus:outline-none data-[closed]:scale-95 data-[closed]:opacity-0">
                  {sortOptions.map((option) => (
                    <MenuItem key={option.name}>
                      <button
                        type="button"
                        onClick={() => setSortOption(option)}
                        className={classNames(
                          option === sortOption ? "font-semibold text-slate-950" : "text-slate-600",
                          "block w-full px-4 py-2 text-left text-sm data-[focus]:bg-slate-50"
                        )}
                      >
                        {option.name}
                      </button>
                    </MenuItem>
                  ))}
                </MenuItems>
              </Menu>
            </div>
          </div>

          {status ? (
            <section className="grid gap-6 lg:grid-cols-[280px_1fr]">
              <aside className="hidden lg:block">
                <div className="sticky top-24">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Filtros</h2>
                    {activeFilterCount > 0 && <span className="rounded-full bg-indigo-100 px-2 py-1 text-xs font-semibold text-indigo-700">{activeFilterCount}</span>}
                  </div>
                  <Filters />
                </div>
              </aside>

              <section>
                <div className="mb-4 flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
                  <p className="text-sm text-slate-600">
                    <span className="font-semibold text-slate-950">{filteredTrainers.length}</span> profissionais encontrados
                  </p>
                </div>
                <List personais={filteredTrainers} loggedUser={loggedUser as number} />
              </section>
            </section>
          ) : (
            <RegisterWarning />
          )}
        </main>
      )}
    </div>
  );
};

export default Personals;
