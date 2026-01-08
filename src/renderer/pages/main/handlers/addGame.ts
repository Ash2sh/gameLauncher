import { PathLike } from "node:fs";
import { UUID } from "node:crypto";
import { Checkbox, GameForm } from "types";
import { GameList, GameObject } from "../games";

// Класс, управляющий окном добавления/редактирования игры (меню)
class GameMenu {
  menu: HTMLDivElement = document.querySelector(".bodyCover");
  imgPreview: HTMLDivElement = this.menu.querySelector(".addGame-preview");
  form: HTMLFormElement = document.querySelector(".addGame-form");
  imgInput: HTMLInputElement = this.form.querySelector(
    "input[name='imageForm']"
  );
  gameInput: HTMLInputElement = this.form.querySelector(
    "input[name='gameForm']"
  );
  nameInput: HTMLInputElement = this.form.querySelector(
    "input[name='nameForm']"
  );

  // Переключает отображение меню (показ/скрытие)
  switchMenu() {
    this.menu.classList.toggle("active");
    this.imgPreviewClear();
    this.clearInputs();
    this.clearTags();
    this.gameInput.setCustomValidity("");
  }

  // Очищает значения всех инпутов формы
  clearInputs() {
    this.imgInput.value = "";
    this.gameInput.value = "";
    this.nameInput.value = "";
  }

  // Убирает фон предпросмотра изображения
  imgPreviewClear() {
    this.imgPreview.style = "";
  }

  // Устанавливает временное изображение предпросмотра
  imgPreviewTemp() {
    this.imgPreview.style = `background-image: url("images://temp.png?cache=${Math.random()}")`;
  }

  clearTags() {
    const gameTags = document.querySelectorAll(
      "#tagsForm input"
    ) as NodeListOf<Checkbox>;
    gameTags.forEach((tag) => (tag.checked = false));
  }
}

const gameMenu = new GameMenu();

// Обработчик кнопок и событий для добавления и редактирования игр
function addGameHandler(gameList: GameList) {
  initStaticListeners(gameList);

  const gamesContainer = document.querySelector(".games");
  if (gamesContainer) {
    gamesContainer.addEventListener("click", async (e) => {
      const target = e.target as HTMLElement;

      const settingsBtn = target.closest(".game_content-settings");
      const launchBtn = target.closest(".play-button");
      const gameCard = target.closest(".game");
      const gameId = gameCard?.getAttribute("data-id") as UUID;
      if (settingsBtn) {
        if (gameId) {
          gameMenu.switchMenu();
          formHandler(gameList, gameId);
        }
      } else if (launchBtn) {
        const game = gameList.getById(gameId);

        if (game && game.path) {
          try {
            await window.electronApi.launchGame(game.path as string);
            launchBtn.classList.add("loading");
            setTimeout(() => launchBtn.classList.remove("loading"), 10000);
          } catch (error) {
            console.error("Ошибка при запуске игры:", error);
            alert("Не удалось запустить игру. Проверьте путь к файлу.");
          }
        }
      }
    });
  }
  document.querySelector(".addGame").addEventListener("click", () => {
    gameMenu.switchMenu();
    formHandler(gameList);
  });
  gameMenu.menu.addEventListener("click", (e) => {
    const target = e.target as HTMLDivElement;
    if (target === gameMenu.menu) {
      gameMenu.switchMenu();
    }
  });
}

/**
 * Основная функция обработки формы добавления или редактирования игры.
 * Инициализирует поля, обработчики и слушатели событий.
 * @param {GameList} gameList - список игр
 * @param {UUID | null} create - ID игры, если редактируется
 */
function formHandler(gameList: GameList, create: UUID | null = null) {
  gameMenu.form.removeAttribute("data-editing-id");

  if (create) {
    gameMenu.form.setAttribute("data-editing-id", create);
    initFormInputs(gameList, create);
    if (gameMenu.imgInput.value) {
      gameMenu.imgPreviewTemp();
    }
  }
}

// Настраивает кнопку выбора файла игры (.exe или аналог)
function gameFileButton() {
  const browseBtn = document.querySelector(".fileInputBtn[id='gameForm']");
  if (browseBtn) {
    browseBtn.addEventListener("click", async () => {
      const filePath = (await window.electronApi.openFileDialog()) as string;
      if (filePath) {
        gameMenu.gameInput.value = filePath;
      }
    });
  }
}

// Настраивает кнопку выбора изображения для игры
function imageFileButton() {
  const browseBtn = document.querySelector(".fileInputBtn[id='imageForm']");
  if (browseBtn) {
    browseBtn.addEventListener("click", async () => {
      const filePath = (await window.electronApi.openFileDialog()) as string;
      if (filePath) {
        gameMenu.imgInput.value = filePath;
        const event = new Event("change", { bubbles: true });
        gameMenu.imgInput.dispatchEvent(event);
      }
    });
  }
}

// Обрабатывает предпросмотр изображения по введённому пути
function previewHandler() {
  gameMenu.imgInput.addEventListener("change", async () => {
    const url: string = gameMenu.imgInput.value;
    if (url) {
      try {
        const image: boolean = await window.electronApi.previewDownload(url);
        if (image) {
          gameMenu.imgPreviewTemp();
          return;
        }
      } catch (e) {
        console.error(e);
      }
    }
    gameMenu.imgPreviewClear();
  });
}

/**
 * Инициализирует значения формы при редактировании игры.
 * @param {GameList} gameList - список всех игр
 * @param {UUID | null} create - ID игры, если редактируется существующая
 * @returns {GameObject | undefined} - объект игры, если найден
 */
function initFormInputs(gameList: GameList, create: UUID | null) {
  if (!create) return;
  const game = gameList.getById(create);
  gameMenu.nameInput.value = game.name;
  gameMenu.gameInput.value = game.path as string;
  gameMenu.imgInput.value = game.image as string;
  const tags: UUID[] = game.tags;
  const gameTags = document.querySelectorAll(
    "#tagsForm input"
  ) as NodeListOf<HTMLInputElement>;
  gameTags.forEach((tag) => {
    const id = tag.getAttribute("data-id") as UUID;
    if (tags.includes(id)) {
      tag.checked = true;
    }
  });
  return game;
}

/**
 * Собирает все данные из формы, включая выбранные теги.
 * @returns {{ gameName: string, gamePath: string, imagePath: string, tags: UUID[] }}
 */
function collectFormData(): GameForm {
  const id = gameMenu.form.getAttribute("data-editing-id") as UUID;
  const name: string = gameMenu.nameInput.value;
  const path: PathLike = gameMenu.gameInput.value;
  const image: PathLike = gameMenu.imgInput.value;
  const tags: UUID[] = [];

  const gameTags = document.querySelectorAll(
    "#tagsForm input:checked"
  ) as NodeListOf<HTMLOptionElement>;
  gameTags.forEach((tag) => {
    const id = tag.getAttribute("data-id") as UUID;
    tags.push(id);
  });
  return { id, name, path, image, tags };
}

/**
 * Обновляет существующую игру новыми данными.
 * @param {GameObject} game - редактируемая игра
 * @param {GameForm} gameForm - новые данные из формы
 * @param {GameList} gameList - список игр
 */
async function updateExistingGame(
  game: GameObject,
  gameForm: GameForm,
  gameList: GameList
) {
  game.name = gameForm.name;
  game.path = gameForm.path;
  game.image = gameForm.image;
  game.tags = gameForm.tags;
  gameList.update(game);
}

/**
 * Создаёт новую игру на основе введённых данных.
 * @param {GameForm} gameForm - данные формы
 * @param {GameList} gameList - список игр
 * @returns {Promise<GameObject>} - созданный объект игры
 */
async function createNewGame(gameForm: GameForm, gameList: GameList) {
  const game = await GameObject.create();
  game.name = gameForm.name;
  game.path = gameForm.path;
  game.image = gameForm.image;
  if (gameForm.image) {
    await window.electronApi.tempImageRename(game.id);
  }
  game.tags = gameForm.tags;
  gameList.add(game);
  return game;
}

/**
 * Обрабатывает отправку формы: проверяет данные, создаёт или обновляет игру.
 * @param {SubmitEvent} e - событие отправки формы
 * @param {GameList} gameList - список игр
 * @param {UUID | null} create - ID игры, если редактируется
 * @param {GameObject | undefined} game - объект игры, если редактируется
 */
async function handleSubmit(
  e: SubmitEvent,
  gameList: GameList,
  create: UUID | null,
  game?: GameObject
) {
  e.preventDefault();

  const gameData = collectFormData();

  try {
    let exists = true;
    if (gameData.path) {
      exists = await window.electronApi.checkFileExists(gameData.path);
    }

    if (!exists) {
      gameMenu.gameInput.setCustomValidity("File not found");
      gameMenu.gameInput.reportValidity();
      return;
    }

    if (create && game) {
      await updateExistingGame(game, gameData, gameList);
    } else {
      await createNewGame(gameData, gameList);
    }

    await gameList.save();
    gameMenu.switchMenu();
    gameList.toHtml();
  } catch (error) {
    console.error(error);
  }
}

function initStaticListeners(gameList: GameList) {
  previewHandler();
  gameFileButton();
  imageFileButton();

  gameMenu.form.addEventListener("submit", async (e: SubmitEvent) => {
    e.preventDefault();

    const currentId = gameMenu.form.getAttribute(
      "data-editing-id"
    ) as UUID | null;
    const game = currentId ? gameList.getById(currentId) : null;

    await handleSubmit(e, gameList, currentId, game);
  });
}

export default addGameHandler;
