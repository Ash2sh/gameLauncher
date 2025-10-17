import { UUID } from "node:crypto";
import { Game, Tags } from "src/types";
import { GameList, GameObject } from "../games";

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
    "input[name='imageForm']"
  );

  private active: boolean = false;
  switch() {
    this.active = !this.active;
    this.menu.style.display = this.active ? "flex" : "none";
    this.clearInputs();
  }

  clearInputs() {
    this.imgInput.value = "";
    this.gameInput.value = "";
    this.nameInput.value = "";
  }

  imgPreviewClear() {
    this.imgPreview.style = "";
  }

  imgPreviewTemp() {
    this.imgPreview.style = 'background-image: url("images://temp.png")';
  }
}

const gameMenu = new GameMenu();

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

function gameFileButton() {
  const browseBtn = document.querySelector(".fileInputBtn[id='gameForm']");
  if (browseBtn) {
    browseBtn.addEventListener("click", async () => {
      const filePath = await window.electronApi.openFileDialog() as string;
      if (filePath) {
        gameMenu.gameInput.value = filePath;
      }
    });
  }
}

function imageFileButton() {
  const browseBtn = document.querySelector(".fileInputBtn[id='imageForm']");
  if (browseBtn) {
    browseBtn.addEventListener("click", async () => {
      const filePath = await window.electronApi.openFileDialog() as string;
      if (filePath) {
        gameMenu.imgInput.value = filePath;
      }
    });
  }
}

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

function formHandler(gameList: GameList, create: UUID | null = null) {
  let game: GameObject;
  if (create) {
    game = gameList.getById(create);

    const gameName = game.name;
    const gamePath = game.path as string;
    const imagePath = game.image as string;
    gameMenu.nameInput.value = gameName;
    gameMenu.gameInput.value = gamePath;
    gameMenu.imgInput.value = imagePath;
  }

  previewHandler();
  gameFileButton();
  imageFileButton();
  gameMenu.form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const gameName = gameMenu.gameInput.value;
    const gamePath = gameMenu.gameInput.value;
    const imagePath = gameMenu.imgInput.value;
    const gameTags = document.querySelectorAll(
      "#tagsForm input:checked"
    ) as NodeListOf<HTMLOptionElement>;


    try {
      let exists: boolean = true;
      if (!create) {
        exists = await window.electronApi.checkFileExists(gamePath);
      }
      if (exists) {
        if (create) {
          if (!gameName) {
            game.name = gameName;
          }
          if (!gamePath) {
            game.path = gamePath;
          }
          if (!imagePath) {
            game.image = imagePath;
          }
          const tags: UUID[] = [];
          gameTags.forEach((tag) => {
            const id = tag.getAttribute("data-id") as UUID;
            tags.push(id);
          });
          game.tags = tags;
          gameList.update(game);
        } else {
          game = await GameObject.create();

          game.name = gameName;
          game.path = gamePath;
          game.image = imagePath;
          if (imagePath) {
            await window.electronApi.tempImageRename(game.id);
          }
          const tags: UUID[] = [];
          gameTags.forEach((tag) => {
            const id = tag.getAttribute("data-id") as UUID;
            tags.push(id);
          });
          game.tags = tags;
          gameList.add(game);
        }

        await gameList.save();

        gameMenu.switch();
        gameList.toHtml();
        const settingsButtons = document.querySelectorAll(
          ".game_content-settings"
        );
        settingsButtons.forEach((btn) => {
          btn.addEventListener("click", (e) => {
            const gameId = btn.parentElement.parentElement.getAttribute(
              "data-id"
            ) as UUID;
            gameMenu.switch();
            console.log(gameId);
            formHandler(gameList, gameId);
          });
        });
      } else {
        gameMenu.gameInput.setCustomValidity("File not found");
        gameMenu.gameInput.reportValidity();
      }
    } catch (e) {
      console.error(e);
    }
  });
}

export default addGameHandler;
