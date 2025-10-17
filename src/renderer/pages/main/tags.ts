import { UUID } from "node:crypto";

import { Tags } from "src/types";

// Объект тега
export class Tag {
  readonly id: UUID;
  readonly name: string;

  private constructor(id: UUID, name: string) {
    this.id = id;
    this.name = name;
  }

  static async create(name: string) {
    const uuid: UUID = await window.electronApi.randomUUID();
    return new Tag(uuid, name);
  }
}

// Объект списка тегов
export class TagList {
  private tags: Tags;

  private constructor(tags: Tags) {
    this.tags = tags;
  }

  static async create() {
    try {
      const tags = await window.electronApi.readTags();
      return new TagList(tags);
    } catch (e) {
      console.error(e);
      return;
    }
  }

  async save() {
    try {
      await window.electronApi.writeTags(this.tags);
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  }

  getById(id: UUID) {
    return this.tags[id] || null;
  }

  add(tag: Tag) {
    const id = tag.id;
    const name = tag.name;
    this.tags[id] = name
    return true;
  }

  remove(tagId: UUID) {
    if (tagId in this.tags) {
      delete this.tags[tagId]
      return true;
    }
    console.error("tag don't exists");
    return false;
  }

  toHtml(className: string = ".checkTags") {
    let index = 0
    const tags = Object.entries(this.tags)
      .map((tag) => {
        return `
        <div class="checkbox-item">
            <label>
                <input type="checkbox" data-id="${tag[0]}" />
                <span>${tag[1]}</span>
            </label>
        </div>
      `;
      })
      .join("");
    if (className) {
      document.querySelectorAll(className).forEach(el => {el.innerHTML = tags});
    }
    return tags;
  }
}