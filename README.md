# Mulisa Studio 3.1 · Simple English

**Created by Mulisa Maphaha** · Windows 10 and 11, 64-bit

Write a sentence, read what it does and run it. Studio includes the Mulisa compiler, eight beginner programs, all 47 course lessons and the third edition of *MULISA SIMPLE ENGLISH*. It works offline. Python and Node.js are included in the Windows build.

**[Download the Windows installer](https://github.com/mulisa7/mulisa-simple-english/releases/download/v3.1.0/Mulisa-Studio-3.1-Setup-x64.exe)** · [Portable ZIP](https://github.com/mulisa7/mulisa-simple-english/releases/download/v3.1.0/Mulisa-Studio-3.1-Portable-x64.zip) · [SHA-256 checksums](https://github.com/mulisa7/mulisa-simple-english/releases/download/v3.1.0/Mulisa-Studio-3.1-SHA256.txt)

![Mulisa Studio running the Shop total example and displaying 48](docs/simple.png)

## Install on Windows

1. Download **Mulisa-Studio-3.1-Setup-x64.exe** from the link above. Choose the installer under Assets if you are on the [release page](https://github.com/mulisa7/mulisa-simple-english/releases/tag/v3.1.0). GitHub's source archives do not include the runtimes.
2. The installer is unsigned. Windows may show a publisher warning. Check the download against the [published checksums](https://github.com/mulisa7/mulisa-simple-english/releases/download/v3.1.0/Mulisa-Studio-3.1-SHA256.txt) before running it. In PowerShell, open the download folder and run `Get-FileHash .\Mulisa-Studio-3.1-Setup-x64.exe -Algorithm SHA256`. If the values differ, discard the download.
3. Open the installer, choose whether to create a desktop shortcut and select **Install**. Choose **Open Studio** or find **Mulisa Studio** in the Start menu.
4. To upgrade an earlier installed build, save your projects outside the application folder, close Studio and uninstall the old copy under **Settings → Apps** first. Studio uses the Windows .NET Framework 4.8 runtime.

**Portable option.** Download the portable ZIP, right-click it and select **Extract All**. Open the extracted Mulisa Studio folder and double-click **Mulisa Studio.exe**. Keep the runtime and compiler folders beside it. Choose a short extraction path if Windows reports long filenames.

## Try your first program

Studio opens **Simple → Shop total**. Imagine buying four loaves for R12 each.

~~~text
Let price be 12.
Let count be 4.
Show price times count.
~~~

Select **Explain** to read the steps. Press **Run** or **Ctrl + Enter** to see **48**. Change 4 to 5 and try again. The answer should be **60**.

![Explain shows what the price, count and multiplication lines mean](docs/explain.png)

### Sentences you can change

Use one sentence per line. Simple mode recognises these patterns. It does not need an AI account. Each row below is a separate example, with steps separated by line breaks.

| What you want | What to write |
| --- | --- |
| Display a message | Show message Hello, world! |
| Do a calculation | Show 24 divided by 6. |
| Keep a score | Let score be 10.<br>Add 5 to score.<br>Show score. |
| Repeat a message | Show Hello! 3 times. |
| Make a decision | Let marks be 65.<br>If marks is at least 50, show Pass. |
| Read a whole number | Ask for apples.<br>Show apples times 2. |

For **Ask for apples**, enter a number in **Input** before pressing **Run**. Give each answer its own line. Use **Save as** to keep your work in a `.mse` file. Studio adds a first line, `note: Simple English`, so **Open** can recognise the mode. Leave that line in place when editing the file outside Studio.

## Continue learning

- Select **All 47 lessons** for the full language, from variables to databases and machine learning. **Book** opens the included PDF. Skip the runtime installation steps in the book when using the packaged Windows app.
- **Compile** shows the generated Python or the paths to the web files. **Run** executes programs locally. Run only code you trust. **Stop** interrupts the current process. Web pages run separately in your browser.
- **Projects** opens the working folder, `Documents/Mulisa Projects` under your home directory. File exercises can refuse to overwrite existing reports. Use a fresh filename.
- [Read the third edition](BOOK.md) · [PDF](MULISA-SIMPLE-ENGLISH.pdf) · [Compiler guide](COMPILER.md) · [Other language targets](PORTS.md)
- The [browser workbook](https://github.com/mulisa7/mulisa-simple-english/releases/download/v3.0.0/Workbook.html) builds the 47 original examples. The eight Simple starters and Explain are in Studio 3.1.

## For developers running from source

The repository source requires Node.js 20+ and Python 3.10+ with Tk. Windows downloads above are self-contained. Run `python studio.py` from the repository directory. To compile a saved Simple file, run `node mulisa.mjs program.mse python`. To explain it, run `node mulisa.mjs --explain program.mse`.

[Browse the 47 course programs](examples/) · [Eight starter programs](starters.json) · [Use and attribution](USE.md)

© 2026 Mulisa Maphaha. You may use the tools to build your own projects and adapt the included examples. The book, cover and portrait remain reserved to the author.
