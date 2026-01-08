import { GameList } from "../games";
import { UUID } from "node:crypto";
import { Tag, TagList } from "../tags";

/**
 * Основная точка входа для инициализации обработчиков UI тегов
 */
function initTagHandlers(tagList: TagList, gameList: GameList): void {
  setupAddTagListener(tagList);
  setupDeleteTagListener(tagList, gameList);
}

/**
 * Логика добавления нового тега из поля ввода
 */
function setupAddTagListener(tagList: TagList): void {
  const input = document.getElementById("addTagInput") as HTMLInputElement;
  const button = document.getElementById("addTagBtn") as HTMLButtonElement;

  if (!input || !button) return;

  button.addEventListener("click", async () => {
    const value = input.value.trim();
    if (!value) return;

    const tag = await Tag.create(value);
    tagList.add(tag);
    await tagList.save();
    tagList.toHtml();

    input.value = ""; // Очистка поля после добавления
  });
}

/**
 * Логика удаления выбранных тегов и обновление списка игр
 */
function setupDeleteTagListener(tagList: TagList, gameList: GameList): void {
  const button = document.getElementById("delTagBtn");

  if (!button) return;

  button.addEventListener("click", async () => {
    const checkedInputs = document.querySelectorAll(
      "#menuTag .checkTags input:checked"
    );

    checkedInputs.forEach((tagInput) => {
      const tagId = tagInput.getAttribute("data-id") as UUID;
      if (tagId) {
        tagList.remove(tagId);
        gameList.getGames().forEach((game) => {
          game.tags = game.tags.filter((id) => id != tagId);
        });
      }
    });

    await tagList.save();
    await gameList.save();
    tagList.toHtml();
    gameList.toHtml();
  });
}

export default initTagHandlers;
