import { UUID } from "node:crypto";
import { PathLike } from "node:fs";

export interface UserDataPath {
  root: string;
  images: string;
  data: string;
}

export interface Game {
  readonly id: UUID;
  name: string;
  path: PathLike;
  image: PathLike;
  tags: UUID[];
  rating: number;
}

export interface GameForm {
  readonly id: UUID;
  name: string;
  path: PathLike;
  image: PathLike;
  tags: UUID[];
}

export interface Tags {
  [key: UUID]: string;
}

export interface Checkbox extends HTMLInputElement {
  checked: boolean;
  indeterminate: boolean;
}

export interface CheckboxState {
  checked: boolean;
  indeterminate: boolean;
  logic: string;
}

export type SortOrder = "asc" | "desc" | ""
export type SortMethod = "alphabet" | "date" | "rating" | ""

export interface TagsFilter {
    tagID: UUID;
    logic: string;
  }

export interface Filter {
  tags: TagsFilter[];
  query: string;
  sortOrder: SortOrder;
  sortMethod: SortMethod;
}
