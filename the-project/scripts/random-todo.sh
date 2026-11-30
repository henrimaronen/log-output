#!/bin/sh
set -eu

TODO_BACKEND_URL="${TODO_BACKEND_URL:-http://todo-backend-svc:3000}"
RANDOM_ARTICLE_URL="${RANDOM_ARTICLE_URL:-https://en.wikipedia.org/wiki/Special:Random}"

URL=$(curl -fsS -o /dev/null -A "the-project-random-todo/1.0" \
  -w '%{redirect_url}' "$RANDOM_ARTICLE_URL")

if [ -z "$URL" ]; then
  echo "No random article URL received" >&2
  exit 1
fi

echo "Creating todo: Read $URL"
curl -fsS -o /dev/null -X POST "$TODO_BACKEND_URL/todos" \
  --data-urlencode "title=Read $URL"
