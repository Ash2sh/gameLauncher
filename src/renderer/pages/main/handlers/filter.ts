import { Checkbox, CheckboxState } from "src/types";

// Фильтр
function openFilter(filterElement: HTMLElement, menuId: string) {
  const menu: HTMLElement = document.getElementById(menuId);
  const checkboxes: NodeListOf<Checkbox> = document.querySelectorAll(
    ".checkbox-item input"
  );

  const states: CheckboxState[] = [
    { checked: false, indeterminate: false, text: "❌" },
    { checked: true, indeterminate: false, text: "✔" },
    { checked: false, indeterminate: true, text: "➖" },
  ];

  let currentState: number[] = Array.from(
    { length: checkboxes.length },
    () => 0
  );
  filterElement.addEventListener("click", () => {
    filterElement.className = filterElement.className === "active" ? "" : "active"
    menu.style.display = menu.style.display === "flex" ? "none" : "flex";
  });

  checkboxes.forEach((checkbox, i) => {
    checkbox.addEventListener("click", (event) => {
      const current: Checkbox = event.target as HTMLInputElement;
      currentState[i] = (currentState[i] + 1) % states.length;
      current.checked = states[currentState[i]].checked;
      current.indeterminate = states[currentState[i]].indeterminate;
    });
  });
}

export default openFilter