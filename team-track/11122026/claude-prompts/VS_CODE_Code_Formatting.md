In **VS Code**, you can format all files in a project at once. There isn't a built-in shortcut equivalent to `Shift + Alt + F` for formatting every file, but you can achieve this using Prettier.

### **Option 1: Format all files using Prettier**

Open the VS Code terminal and execute:

```
npx prettier --write .
```

This formats all supported files in the current project.

### **Option 2: Format specific file types**

```
npx prettier --write "**/*.{js,jsx,ts,tsx,json,css,scss,html,md}"
```

### **Option 3: Add a shortcut to format the entire project**

You can configure a VS Code task.

Create `.vscode/tasks.json`:

```
{
  "version": "2.0.0",
  "tasks": [
    {
      "label": "Format All Files",
      "type": "shell",
      "command": "npx prettier --write .",
      "group": "build",
      "problemMatcher": []
    }
  ]
}
```

Then execute:

`Ctrl + Shift + P` → **Tasks: Run Task** → **Format All Files**

### **My recommendation**

Use Option 1 for immediate formatting. Use Option 3 if you frequently need to format the entire project.

**Note:** Prettier only formats supported file types. Files excluded by `.prettierignore` won't be formatted.
