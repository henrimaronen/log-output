import type { Todo } from "../types/todo.ts";

const TODOS_FORM_ACTION: string =
  process.env.TODOS_FORM_ACTION ?? "http://localhost:3000/todos";

const renderTodo = ({ id, title, completed }: Todo): string =>
  completed
    ? `<li class="completed"><span>${title}</span></li>`
    : `<li><span>${title}</span><form action="/done/${id}" method="post"><button type="submit">Done</button></form></li>`;

export const renderPage = (todos: Todo[]): string => /* html */ `<!DOCTYPE html>
<html>
  <head>
    <title>The Project</title>
    <style>
      input {
        flex: 1;
        padding: 8px 12px;
        font-size: 14px;
        border: 1px solid #ccc;
        border-radius: 4px;
      }
      button {
        padding: 8px 16px;
        font-size: 14px;
        color: #fff;
        background-color: #007bff;
        border: none;
        border-radius: 999px;
        cursor: pointer;
      }
      button:hover {
        background-color: #0056b3;
      }
      button.danger {
        background-color: #dc3545;
      }
      button.danger:hover {
        background-color: #a71d2a;
      }
      ul {
        list-style: none;
        padding: 0;
        margin: 0;
      }
      li {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 10px 12px;
        margin-bottom: 8px;
        background-color: #f5f5f5;
        border-left: 4px solid #007bff;
        border-radius: 4px;
      }
      li span {
        min-width: 0;
        overflow-wrap: anywhere;
      }
      li form {
        flex-shrink: 0;
      }
      li.completed {
        color: #6c757d;
        border-left-color: #6c757d;
        text-decoration: line-through;
      }
    </style>
  </head>
  <body>
  <div style="width: 600px; margin: 0 auto; display: flex; flex-wrap: wrap; justify-content: center; gap: 10px;">
    <h1>The Project</h1>
      <img src="/image" alt="Random picture" width="600" style="max-width: 600px; max-height: 600px;" />
      <form action="${TODOS_FORM_ACTION}" method="post" style="width: 100%; display: flex; gap: 10px;">
        <input name="title" placeholder="Enter a new todo (max 140 characters)" type="text" maxlength="140" />
        <button type="submit">Send</button>
      </form>
      <form action="/break" method="post">
        <button type="submit" class="danger">Break the app</button>
      </form>
    </div>
  <div style="width: 600px; margin: 0 auto; display: flex; flex-wrap: wrap; justify-content: center; gap: 10px;">
  <h3>Todos</h3>
      <ul style="width: 100%;">
        ${todos.map(renderTodo).join("")}
      </ul>
    </div>
  </body>
</html>`;
