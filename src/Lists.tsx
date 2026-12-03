import { useState, type FormEvent } from "react";
import type { Backend, ListId, ShoppingItem } from "./backend/Backend";
import type { Clock } from "./clock";
import { ConfirmDialog } from "./ConfirmDialog";
import { CircleCheckIcon, CirclePlusIcon, CircleXIcon } from "./icons";
import { plain } from "./plain";
import { actionButton, cardList } from "./ui";
import { useLive } from "./useLive";
import { Title } from "./Title";

/** Items to buy first, oldest on top; then bought Items, in the order they were bought. Ties by id, the same on every phone. */
const shoppingOrder = (a: ShoppingItem, b: ShoppingItem) => {
  if (!a.boughtAt !== !b.boughtAt) return a.boughtAt ? 1 : -1;
  return (
    (a.boughtAt ?? a.addedAt).getTime() - (b.boughtAt ?? b.addedAt).getTime() ||
    a.id.localeCompare(b.id)
  );
};

/** Each List's pill and wording; Courses first, the one that opens. */
const LISTS: {
  id: ListId;
  pill: string;
  name: string;
  field: string;
  placeholder: string;
  mark: (name: string) => string;
  unmark: (name: string) => string;
  clear: string;
  question: string;
}[] = [
  {
    id: "shopping",
    pill: "Courses",
    name: "Liste de courses",
    field: "Nouvel article",
    placeholder: "Ex : carottes",
    mark: (name) => `Marquer ${name} achete`,
    unmark: (name) => `Remettre ${name} a acheter`,
    clear: "Vider les articles achetes",
    question:
      "Tout est achete ? Les articles valides seront retires de la liste.",
  },
  {
    id: "wishes",
    pill: "Envies",
    name: "Envies",
    field: "Nouvel article",
    placeholder: "Ex : un canape",
    mark: (name) => `Marquer ${name} achete`,
    unmark: (name) => `Remettre ${name} a acheter`,
    clear: "Vider les articles achetes",
    question:
      "Tout est achete ? Les articles valides seront retires de la liste.",
  },
  {
    id: "todo",
    pill: "A faire",
    name: "A faire",
    field: "Nouvelle tache",
    placeholder: "Ex : sortir les poubelles",
    mark: (name) => `Marquer ${name} fait`,
    unmark: (name) => `Remettre ${name} a faire`,
    clear: "Vider les taches faites",
    question:
      "Tout est fait ? Les taches validees seront retirees de la liste.",
  },
];

type Props = { backend: Backend; clock: Clock };

/** The three shared Lists, one at a time, chosen with the pills. Deleting an Item asks nothing: it is one line of a list, not worth a confirmation. */
export function Lists({ backend, clock }: Props) {
  const allItems = useLive(backend, "shopping", () =>
    backend.listShoppingItems(),
  );
  const [list, setList] = useState(LISTS[0]);
  const [name, setName] = useState("");
  const [confirmingClear, setConfirmingClear] = useState(false);
  if (!allItems) return null;
  const items = allItems.filter((i) => i.list === list.id);

  async function add(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    await backend.addShoppingItem({
      list: list.id,
      name: plain(name.trim()),
      addedAt: clock.now(),
    });
    setName("");
  }

  return (
    <>
      <Title>Listes</Title>
      <div className="mb-4 flex gap-2">
        {LISTS.map((l) => (
          <button
            key={l.id}
            className={`flex-1 rounded-full px-3 py-2 text-18 ${l === list ? "bg-card text-on-card" : "bg-on-card text-card"}`}
            aria-pressed={l === list}
            onClick={() => setList(l)}
          >
            {l.pill}
          </button>
        ))}
      </div>
      <button
        className="inline-grid h-11 w-full place-items-center rounded-button bg-action p-0 text-on-card"
        aria-label={list.clear}
        disabled={!items.some((i) => i.boughtAt)}
        onClick={() => setConfirmingClear(true)}
      >
        <CircleCheckIcon />
      </button>
      <form className="mt-3 flex items-center gap-3" onSubmit={add}>
        <input
          className="mt-0 text-24 font-medium placeholder:text-placeholder"
          aria-label={list.field}
          placeholder={list.placeholder}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button type="submit" className={actionButton} aria-label="Ajouter">
          <CirclePlusIcon />
        </button>
      </form>
      <ul className={cardList} aria-label={list.name}>
        {[...items].sort(shoppingOrder).map((item, i, sorted) => [
          // A blue line between the Items to buy and the bought ones, when there are both.
          item.boughtAt && i > 0 && !sorted[i - 1].boughtAt && (
            <li
              key="separator"
              role="separator"
              className="mx-0 h-0.75 rounded-xs bg-card"
            />
          ),
          <li
            key={item.id}
            aria-label={item.name}
            // A grey line between two Items; none just under the blue line.
            className={`flex items-center gap-2`}
          >
            {/* Tapping the name marks the Item bought, or puts a bought one back to buy. */}
            <button
              // One line; a name too long for it slides to show its end, then starts over.
              className="min-w-0 flex-1 overflow-hidden whitespace-nowrap bg-white px-4 text-left text-24 font-medium text-card shadow-md"
              aria-label={
                item.boughtAt ? list.unmark(item.name) : list.mark(item.name)
              }
              onClick={() =>
                backend.setShoppingItemBought(
                  item.id,
                  item.boughtAt ? null : clock.now(),
                )
              }
            >
              {/* An inline block: the line-through would not reach it from the button. */}
              <span
                className={`inline-block motion-safe:animate-marquee ${item.boughtAt ? "line-through" : ""}`}
              >
                {item.name}
              </span>
            </button>
            <button
              className="grid flex-none place-items-center bg-transparent p-0 text-card"
              aria-label="Supprimer"
              onClick={() => backend.deleteShoppingItem(item.id)}
            >
              <CircleXIcon />
            </button>
          </li>,
        ])}
      </ul>
      {confirmingClear && (
        <ConfirmDialog
          question={list.question}
          confirmLabel="Vider"
          onCancel={() => setConfirmingClear(false)}
          onConfirm={async () => {
            setConfirmingClear(false);
            await backend.clearBoughtShoppingItems(list.id);
          }}
        />
      )}
    </>
  );
}
