module.exports = {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "type-enum": [
      2,
      "always",
      [
        "build",
        "ci",
        "chore",
        "docs",
        "feat",
        "fix",
        "perf",
        "refactor",
        "revert",
        "style",
        "test",
      ],
    ],
    "subject-case": [2, "never", ["pascal-case", "start-case", "upper-case"]],
    "header-max-length": [2, "always", 500],
    "subject-max-length": [2, "always", 500],
    "body-max-line-length": [2, "always", 500],
    "footer-max-line-length": [2, "always", 500],
  },
};
