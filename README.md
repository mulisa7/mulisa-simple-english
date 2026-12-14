# MULISA SIMPLE ENGLISH

**Created and written by Mulisa Maphaha · Third edition, 2026**

[Read the book](BOOK.md) · [PDF](MULISA-SIMPLE-ENGLISH.pdf) · [Mulisa Compiler](COMPILER.md)

**[Download Mulisa Studio and Compiler 3](https://github.com/mulisa7/mulisa-simple-english/releases/download/v3.0.0/Mulisa-Compiler-3.zip)** · [Release](https://github.com/mulisa7/mulisa-simple-english/releases/tag/v3.0.0)

Extract the ZIP. Install Node.js 20+ and Python 3.10+ with Tk. Open **Start Mulisa Studio.cmd** on Windows or run **python3 studio.py**. Click Run to see 48. Only run programs you trust. For offline compilation without installation, open Workbook.html.

Chapters 37–47 add classes, inheritance, modules, SQLite, local APIs and networking, desktop windows, a simulated robot, linear regression and a dispatch project. Chapters 22–36 add data structures, algorithms, files, automation, tests and machine learning. Choose Python for the extended lessons.

<img src="cover.png" width="335" alt="MULISA SIMPLE ENGLISH by Mulisa Maphaha. Third edition cover.">

How much should a customer pay for four loaves at R12 each? Write a program that says exactly what to do.

~~~text
set price to 12
set count to 4
say price times count
~~~

The answer is **48**. Change the count to 5. Before building the program, what answer do you expect?

## Start with the workbook

1. Download [Workbook.html](Workbook.html) and open the saved file in a modern web browser. It works offline.
2. Choose a lesson. Change the instructions and select a target language.
3. Click **Build**. You can save your own instructions as a .mse file and save the generated files separately.
4. To make a page, choose lesson 20 or 21 and the web target. Save index.html, style.css and script.js in one folder. Open index.html. For a console program, use the appropriate runtime in the [language guide](PORTS.md).

The workbook builds files locally. It does not execute the code you type. Read generated code before running it.

## Build three projects

| Project | What to try | Source | Ready-to-open folder |
| --- | --- | --- | --- |
| Sales chart | Change one month and compare the bars | [19](examples/19-choose-a-chart.mse) | [Chart](projects/19-choose-a-chart/) |
| Bread counter | Enter 3, click Check price and look for R36 | [20](examples/20-give-the-customer-a-button.mse) | [Counter](projects/20-give-the-customer-a-button/) |
| Lunch collection desk | Try zero, then four packs | [21](examples/21-build-a-collection-desk.mse) | [Lunch desk](projects/21-build-a-collection-desk/) |

Download the repository ZIP and extract it before opening any project. Each folder contains a complete static page. These lessons do not collect payments or store orders.

## Use the command line

With Node.js 20 or later, run the following commands from the project directory. No package installation is needed.

~~~sh
node test.mjs
node mulisa.mjs examples/03-one-price-four-loaves.mse python my-first-program
python my-first-program/main.py
node mulisa.mjs examples/21-build-a-collection-desk.mse web my-lunch-desk
~~~

Use a new folder name for each build. Omit the last argument to print a single output file to the terminal. Run `node mulisa.mjs --help` for target names. [All 47 lesson files](examples/) use plain text and the .mse extension.

## Language rules

- Write one instruction per line. Indent a block by two spaces under its opening line.
- Enclose text in straight double quotes. Use braces inside text to insert values.
- Lists start at item 1. Count loops include the last number.
- A name should have a value before you read it. Check examples with zero and boundary values.
- Chapter 18 contains a deliberate logic error. The printed result matches the faulty program. Repair it as an exercise.

## Authorship and use

© 2026 Mulisa Maphaha. You may use the included tools to build your own projects and adapt the sample programs for them. The manuscript, cover and portrait are reserved to the author. [Use and attribution](USE.md).
