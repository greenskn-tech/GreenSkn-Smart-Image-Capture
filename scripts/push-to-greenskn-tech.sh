#!/usr/bin/env bash
# Push GreenSkn to the greenskn-tech GitHub organization.
# Prerequisite: create an empty repo at https://github.com/organizations/greenskn-tech/repositories/new
#   Name: GreenSkn-Smart-Image-Capture (or set REPO_NAME below)
#   Do NOT initialize with README, .gitignore, or license.

set -euo pipefail

ORG="${ORG:-greenskn-tech}"
REPO_NAME="${REPO_NAME:-GreenSkn-Smart-Image-Capture}"
REMOTE_NAME="${REMOTE_NAME:-greenskn}"
BRANCH="${BRANCH:-main}"

REPO_URL="https://github.com/${ORG}/${REPO_NAME}.git"

cd "$(dirname "$0")/.."

if git remote get-url "$REMOTE_NAME" >/dev/null 2>&1; then
  git remote set-url "$REMOTE_NAME" "$REPO_URL"
else
  git remote add "$REMOTE_NAME" "$REPO_URL"
fi

echo "Pushing ${BRANCH} to ${REPO_URL} ..."
git push -u "$REMOTE_NAME" "$BRANCH" --tags

echo "Done. Repository: https://github.com/${ORG}/${REPO_NAME}"
