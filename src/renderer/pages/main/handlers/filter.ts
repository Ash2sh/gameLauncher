import { Checkbox, CheckboxState, Filter, SortMethod, SortOrder, TagsFilter } from "types";

import { UUID } from "node:crypto";
import { GameList } from "../games";

// Константы состояний
const CHECKBOX_STATES: CheckboxState[] = [
  { checked: false, indeterminate: false, logic: "ignore" }, // 0: Выключен
  { checked: true, indeterminate: false, logic: "include" }, // 1: Включен (✔)
  { checked: false, indeterminate: true, logic: "exclude" }, // 2: Исключен (➖)
];

/**
 * Инициализация фильтра
 */
function openFilter(menuId: string, gameList: GameList): void {
  const menu = document.getElementById(menuId);
  const checkboxes = menu.querySelectorAll<Checkbox>(".checkbox-item input");
  const searchInput = document.getElementById(
    "searchInput"
  ) as HTMLInputElement;
  const sortSelect = document.getElementById("sortOrder") as HTMLSelectElement;
  const sortMethodSelect = document.getElementById(
    "sortMethod"
  ) as HTMLSelectElement;

  if (!menu || !searchInput || !sortSelect) return;

  const triggerFilters = () => {
    const tags: TagsFilter[] = Array.from(checkboxes)
      .map((cb) => ({
        tagID: cb.getAttribute("data-id") as UUID,
        logic: CHECKBOX_STATES[parseInt(cb.dataset.stateIndex || "0")].logic,
      }))
      .filter((f) => f.logic !== "ignore");
    const query = searchInput.value.trim().toLowerCase();
    const sortOrder = sortSelect.value as SortOrder;
    const sortMethod = sortMethodSelect.value as SortMethod;

    const filter: Filter = {tags, query, sortOrder, sortMethod}
    gameList.toHtml(filter)
  };

  checkboxes.forEach((checkbox) => {
    checkbox.dataset.stateIndex = "0";
    checkbox.addEventListener("change", () => {
      toggleCheckboxState(checkbox);
      triggerFilters();
    });
  });
  sortSelect.addEventListener("change", () => triggerFilters());
  searchInput.addEventListener("change", () => triggerFilters());
  sortMethodSelect.addEventListener("change", () => triggerFilters());
}

/**
 * Переключает визуальное состояние чекбокса по циклу (3 состояния)
 */
function toggleCheckboxState(checkbox: Checkbox): void {
  const currentIndex = parseInt(checkbox.dataset.stateIndex || "0");
  const nextIndex = (currentIndex + 1) % CHECKBOX_STATES.length;
  const config = CHECKBOX_STATES[nextIndex];

  checkbox.dataset.stateIndex = nextIndex.toString();
  checkbox.checked = config.checked;
  checkbox.indeterminate = config.indeterminate;
}

export default openFilter;
