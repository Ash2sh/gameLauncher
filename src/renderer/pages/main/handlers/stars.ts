import { UUID } from "node:crypto";
import { GameList } from "../games";
import { Game } from "types";

/**
 * Инициализирует обработчики рейтинга (звезд) для всех блоков на странице.
 */
export function addStarsHandler(gameList: GameList): void {
  const ratingBlocks = document.querySelectorAll<HTMLElement>(
    ".game_content-rating"
  );

  ratingBlocks.forEach((block) => {
    setupSingleRatingBlock(block, gameList);
  });
}

function setupSingleRatingBlock(
  ratingBlock: HTMLElement,
  gameList: GameList
): void {
  const stars = Array.from(
    ratingBlock.querySelectorAll<HTMLElement>(".fa-star")
  ).reverse();

  const updateVisuals = (index: number) => {
    stars.forEach((star, i) =>
      star.classList.toggle("star-active", i <= index)
    );
  };

  ratingBlock.addEventListener("click", async (e) => {
    const target = e.target as HTMLElement;
    const index = stars.indexOf(target);

    if (index === -1) return;

    const newRating = index + 1;
    const gameId = ratingBlock
      .closest(".game")
      ?.getAttribute("data-id") as UUID;

    if (await updateGameRating(gameList, gameId, newRating)) {
      ratingBlock.setAttribute("data-value", newRating.toString());
      updateVisuals(index);
    }
  });
}

/**
 * Логика обновления данных в GameList
 */
async function updateGameRating(
  gameList: GameList,
  id: UUID,
  rating: number
): Promise<boolean> {
  const game: Game = gameList.getById(id);
  if (!game) return false;

  game.rating = rating;
  const success = await gameList.save();

  if (success) {
    console.log(`Rating for ${game.name} updated to: ${rating}`);
  }
  return success;
}

export default addStarsHandler;
