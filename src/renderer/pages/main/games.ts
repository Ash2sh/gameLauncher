import { TagList } from "./tags";
import { UUID } from "node:crypto";
import { PathLike } from "node:fs";

import { Filter, Game } from "types";
import addStarsHandler from "./handlers/stars";

// Объект игры
export class GameObject implements Game {
  readonly id: UUID;
  name: string;
  path: PathLike;
  image: PathLike;
  tags: UUID[] = [];
  rating: number = 0;

  constructor(id: UUID) {
    this.id = id;
  }

  static async create() {
    const uuid: UUID = await window.electronApi.randomUUID();
    return new GameObject(uuid);
  }
}

// Объект списка игр
export class GameList {
  private games: Game[];
  tagList: TagList;

  private constructor(games: Game[]) {
    this.games = games;
  }

  static async create() {
    try {
      const games = await window.electronApi.readGames();
      return new GameList(games);
    } catch (e) {
      console.error(e);
      return;
    }
  }

  async save(): Promise<boolean> {
    try {
      await window.electronApi.writeGames(this.games);
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  }

  getById(id: UUID): Game {
    return this.games.find((game) => game.id === id);
  }

  getGames(): Game[] {
    return this.games;
  }

  add(game: GameObject): boolean {
    if (!game.name || !game.path) {
      console.error("name or game path is empty");
      return false;
    }
    if (this.games.includes(game)) {
      console.error("game already exists");
      return false;
    }
    this.games.push(game);
    return true;
  }

  remove(game: Game): boolean {
    const gameIndex = this.games.indexOf(game);
    if (gameIndex < 0) {
      console.error("Game don't exists");
      return false;
    }
    this.games.splice(gameIndex, 1);
    return true;
  }

  update(updatedGame: Game): boolean {
    const gameIndex = this.games.findIndex(
      (game) => game.id === updatedGame.id
    );

    if (gameIndex < 0) {
      console.error("Game to update doesn't exist");
      return false;
    }
    if (!updatedGame.name || !updatedGame.path) {
      console.error("name or game path is empty");
      return false;
    }

    this.games[gameIndex] = updatedGame;

    return true;
  }

  toHtml(filter: Filter | null = null, className: string = ".games"): string {
    let filteredGames: Game[] = this.games
    if (filter) {
      filteredGames = filteredGames.filter((game) => {
        const matchesSearch: boolean = game.name
          .toLowerCase()
          .includes(filter.query);

        const matchesTags: boolean = filter.tags.every((tag) => {
          const hasTag = game.tags.includes(tag.tagID);
          if (tag.logic === "include") return hasTag;
          if (tag.logic === "exclude") return !hasTag;
          return true;
        });

        return matchesSearch && matchesTags;
      });

      if (filter.sortMethod === "date" || filter.sortMethod == "") {
        if (filter.sortOrder === "desc") {
          filteredGames.reverse();
        }
      } else if (filter.sortMethod) {
        filteredGames.sort((a, b) => {
          let valA =
            filter.sortMethod === "alphabet"
              ? a.name.toLowerCase()
              : a.rating || 0;
          let valB =
            filter.sortMethod === "alphabet"
              ? b.name.toLowerCase()
              : b.rating || 0;

          if (valA < valB) return filter.sortOrder === "asc" ? -1 : 1;
          if (valA > valB) return filter.sortOrder === "asc" ? 1 : -1;
          return 0;
        });
      }
    }

    const games: string = filteredGames
      .map(
        (game) =>
          `
          <div class="game" data-id="${game.id}" ${
            game.image
              ? `style="background-image: url('images://${
                  game.id
                }.png?nocache=${new Date().getTime()}')"`
              : ""
          }>
            <div class="game_content">
              <div class="game_content-tags">
                ${game.tags
                  .map(
                    (tag) =>
                      `<div class="tag" data-id=${tag}>${this.tagList.getById(
                        tag
                      )}</div>`
                  )
                  .join("")}
              </div>
              <div class="game_content-play">
                <h3 class="play-title">${game.name}</h3>
                <button class="play-button">►</button>
              </div>
              <div class="game_content-rating" data-value="${game.rating}">
                ${Array.from({ length: 5 }, (_, i) => {
                  const starIndex = 5 - i;
                  const activeClass =
                    starIndex <= game.rating ? "star-active" : "";
                  return `<span class="fa fa-star ${activeClass}"></span>`;
                }).join("")}
              </div>
              <button class="game_content-settings">   <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="white"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M9.25001 22L8.85001 18.8C8.63335 18.7167 8.42918 18.6167 8.23751 18.5C8.04585 18.3833 7.85835 18.2583 7.67501 18.125L4.70001 19.375L1.95001 14.625L4.52501 12.675C4.50835 12.5583 4.50001 12.4458 4.50001 12.3375V11.6625C4.50001 11.5542 4.50835 11.4417 4.52501 11.325L1.95001 9.375L4.70001 4.625L7.67501 5.875C7.85835 5.74167 8.05001 5.61667 8.25001 5.5C8.45001 5.38333 8.65001 5.28333 8.85001 5.2L9.25001 2H14.75L15.15 5.2C15.3667 5.28333 15.5708 5.38333 15.7625 5.5C15.9542 5.61667 16.1417 5.74167 16.325 5.875L19.3 4.625L22.05 9.375L19.475 11.325C19.4917 11.4417 19.5 11.5542 19.5 11.6625V12.3375C19.5 12.4458 19.4833 12.5583 19.45 12.675L22.025 14.625L19.275 19.375L16.325 18.125C16.1417 18.2583 15.95 18.3833 15.75 18.5C15.55 18.6167 15.35 18.7167 15.15 18.8L14.75 22H9.25001ZM12.05 15.5C13.0167 15.5 13.8417 15.1583 14.525 14.475C15.2083 13.7917 15.55 12.9667 15.55 12C15.55 11.0333 15.2083 10.2083 14.525 9.525C13.8417 8.84167 13.0167 8.5 12.05 8.5C11.0667 8.5 10.2375 8.84167 9.56251 9.525C8.88751 10.2083 8.55001 11.0333 8.55001 12C8.55001 12.9667 8.88751 13.7917 9.56251 14.475C10.2375 15.1583 11.0667 15.5 12.05 15.5Z"
              />
            </svg></button>
            </div>
          </div>
        `
      )
      .join("");
    if (className) {
      document.querySelector(className).innerHTML = games;
    }
    addStarsHandler(this);
    return games;
  }
}
