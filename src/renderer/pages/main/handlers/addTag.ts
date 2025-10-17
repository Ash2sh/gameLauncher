import { UUID } from 'node:crypto';
import { Tag, TagList } from "../tags";

// Обработчик тегов
function addTagHandler(tagList: TagList) {
  const addTagInput = document.getElementById(
    "addTagInput"
  ) as HTMLInputElement;
  const addTagbtn = document.getElementById("addTagBtn") as HTMLButtonElement;
  addTagbtn.addEventListener("click", async () => {
    const tag = await Tag.create(addTagInput.value);
    tagList.add(tag);
    await tagList.save();
    tagList.toHtml();
  });

  const delTagHandler = document.getElementById("delTagBtn");
  delTagHandler.addEventListener("click", async () => {
    document
      .querySelectorAll(".menu .checkTags input:checked")
      .forEach((tagInput: HTMLOptionElement) => {
        const tagId = tagInput.getAttribute("data-id") as UUID;
        tagList.remove(tagId);
      });
    await tagList.save();
    tagList.toHtml();
  });
}

export default addTagHandler;
