import { pool } from "../db/pool.ts";
import type { Todo } from "../types/todo.ts";

const TODO_COLUMNS: string = "id::text AS id, title, completed";

export const create = async (title: string): Promise<Todo> => {
  const { rows } = await pool.query<Todo>(
    `INSERT INTO todos (title) VALUES ($1) RETURNING ${TODO_COLUMNS}`,
    [title],
  );
  return rows[0] as Todo;
};

export const fetchAll = async (): Promise<Todo[]> => {
  const { rows } = await pool.query<Todo>(
    `SELECT ${TODO_COLUMNS} FROM todos ORDER BY id`,
  );
  return rows;
};
