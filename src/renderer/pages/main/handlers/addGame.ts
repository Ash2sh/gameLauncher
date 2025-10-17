import { getRandomValues, UUID } from "node:crypto";
import { Game, Tags } from "src/types";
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

  private active: boolean = false;

  // Переключает отображение меню (показ/скрытие)
  switch() {
    this.active = !this.active;
    this.menu.style.display = this.active ? "flex" : "none";
    this.imgPreviewClear();
    this.clearInputs();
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
}

const gameMenu = new GameMenu();

// Обработчик кнопок и событий для добавления и редактирования игр
function addGameHandler(gameList: GameList) {
  const addGameButton: HTMLDivElement = document.querySelector(".addGame");
  addGameButton.addEventListener("click", async () => {
    gameMenu.switch();
    formHandler(gameList);
  });
  gameMenu.menu.addEventListener("click", async (e) => {
    const target = e.target as HTMLDivElement;
    if (target === gameMenu.menu) {
      gameMenu.switch();
    }
  });

  const settingsButtons = document.querySelectorAll(".game_content-settings");
  settingsButtons.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const gameId = btn.parentElement.parentElement.getAttribute(
        "data-id"
      ) as UUID;
      gameMenu.switch();
      formHandler(gameList, gameId);
    });
  });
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
  const tags: UUID[] = game.tags
  const gameTags = document.querySelectorAll(
    "#tagsForm input"
  ) as NodeListOf<HTMLInputElement>;
  gameTags.forEach((tag) => {
    const id = tag.getAttribute("data-id") as UUID;
    if (tags.includes(id)) {
      tag.checked = true
    }
  });
  return game;
}

/**
 * Собирает все данные из формы, включая выбранные теги.
 * @returns {{ gameName: string, gamePath: string, imagePath: string, tags: UUID[] }}
 */
function collectFormData() {
  const gameName = gameMenu.nameInput.value;
  const gamePath = gameMenu.gameInput.value;
  const imagePath = gameMenu.imgInput.value;
  const tags: UUID[] = [];

  const gameTags = document.querySelectorAll(
    "#tagsForm input:checked"
  ) as NodeListOf<HTMLOptionElement>;
  gameTags.forEach((tag) => {
    const id = tag.getAttribute("data-id") as UUID;
    tags.push(id);
  });

  return { gameName, gamePath, imagePath, tags };
}

/**
 * Обновляет существующую игру новыми данными.
 * @param {GameObject} game - редактируемая игра
 * @param {object} data - новые данные из формы
 * @param {GameList} gameList - список игр
 */
async function updateExistingGame(
  game: GameObject,
  data: any,
  gameList: GameList
) {
  game.name = data.gameName;
  game.path = data.gamePath;
  game.image = data.imagePath;
  game.tags = data.tags;
  gameList.update(game);
}

/**
 * Создаёт новую игру на основе введённых данных.
 * @param {object} data - данные формы
 * @param {GameList} gameList - список игр
 * @returns {Promise<GameObject>} - созданный объект игры
 */
async function createNewGame(data: any, gameList: GameList) {
  const game = await GameObject.create();
  game.name = data.gameName;
  game.path = data.gamePath;
  game.image = data.imagePath;
  if (data.imagePath) {
    await window.electronApi.tempImageRename(game.id);
  }
  game.tags = data.tags;
  gameList.add(game);
  return game;
}

/**
 * Перепривязывает обработчики кнопок настроек после обновления списка игр.
 * @param {GameList} gameList - список игр
 */
function rebindSettingsButtons(gameList: GameList) {
  const settingsButtons = document.querySelectorAll(".game_content-settings");
  settingsButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const gameId = btn.parentElement.parentElement.getAttribute(
        "data-id"
      ) as UUID;
      gameMenu.switch();
      formHandler(gameList, gameId);
    });
  });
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
  const data = collectFormData();

  try {
    let exists = true;
    if (!create) {
      exists = await window.electronApi.checkFileExists(data.gamePath);
    }

    if (!exists) {
      gameMenu.gameInput.setCustomValidity("File not found");
      gameMenu.gameInput.reportValidity();
      return;
    }

    if (create && game) {
      await updateExistingGame(game, data, gameList);
    } else {
      await createNewGame(data, gameList);
    }

    await gameList.save();
    gameMenu.switch();
    gameList.toHtml();
    rebindSettingsButtons(gameList);
  } catch (error) {
    console.error(error);
  }
}

/**
 * Основная функция обработки формы добавления или редактирования игры.
 * Инициализирует поля, обработчики и слушатели событий.
 * @param {GameList} gameList - список игр
 * @param {UUID | null} create - ID игры, если редактируется
 */
function formHandler(gameList: GameList, create: UUID | null = null) {
  const game = initFormInputs(gameList, create);

  previewHandler();
  gameFileButton();
  imageFileButton();

  gameMenu.form.addEventListener("submit", (e) =>
    handleSubmit(e, gameList, create, game)
  );
}

export default addGameHandler;
