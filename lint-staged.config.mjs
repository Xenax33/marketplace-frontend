const config = {
  "*.{ts,tsx,mts,mjs}": [
    "eslint --fix --max-warnings 0 --no-warn-ignored",
    "prettier --write",
  ],
  "*.{json,css,md,yml,yaml}": "prettier --write",
};

export default config;
