import "./index.css";
import openFilter from "./pages/main/handlers/filter";
import { GameList } from "./pages/main/games";
import addGameHandler from "./pages/main/handlers/addGame";
import addStarsHandler from "./pages/main/handlers/stars";
import { TagList } from "./pages/main/tags";
import addTagHandler from "./pages/main/handlers/addTag";

GameList.create().then((gameList: GameList) => {
  TagList.create().then((tagList: TagList) => {
    gameList.tagList = tagList
    gameList.toHtml();
    tagList.toHtml()
    const filterElement: HTMLElement = document.getElementById("openMenu");
    const tagEditElement: HTMLElement = document.querySelector(".addTag");
    openFilter(filterElement, "menu");
    openFilter(tagEditElement, "menuTag");
    addStarsHandler();
    addGameHandler(gameList);
    addTagHandler(tagList)
  })
});
