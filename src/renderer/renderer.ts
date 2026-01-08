import openFilter from "./pages/main/handlers/filter";
import { GameList } from "./pages/main/games";
import { TagList } from "./pages/main/tags";
import initTagHandlers from "./pages/main/handlers/addTag";
import addGameHandler from "./pages/main/handlers/addGame";

GameList.create().then((gameList: GameList) => {
  TagList.create().then((tagList: TagList) => {
    gameList.tagList = tagList;
    gameList.toHtml();
    tagList.toHtml();
    const filterElement: HTMLElement = document.getElementById("openMenu");
    const tagEditElement: HTMLElement = document.querySelector(".addTag");
    addGameHandler(gameList);
    menuSwitch(filterElement, "menu");
    menuSwitch(tagEditElement, "menuTag");
    openFilter("menu", gameList);
    initTagHandlers(tagList, gameList);
  });
});

function menuSwitch(button: HTMLElement, menuId: string) {
  const menu = document.querySelector("#" + menuId) as HTMLDivElement;
  button.onclick = () => {
    menu.classList.toggle("active");
  };
}
