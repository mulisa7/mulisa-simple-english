# Mulisa Compiler 3.0

By Mulisa Maphaha

Open Workbook.html for the offline editor. Choose a lesson, press Build and save the generated files. No installation is needed to compile in the browser. To run the Python programs, install Python 3.10 or later.

## Third edition

Use the Python target for chapters 37–47. See the [book](BOOK.md) for complete programs.

| Chapter | Supported operations | Scope |
| --- | --- | --- |
| 37–38 | class, extends, create, change, get | Mutable fields and generated constructors with single inheritance. User-defined methods are outside this version. |
| 39 | use module, call | Selected math, statistics and json functions from the Python standard library. |
| 40 | open database, store, fetch, close database | SQLite entries table with a text key and a numeric amount. Use a simple .db name or :memory:. |
| 41–42 | exchange over tcp or http | One local exchange on loopback with JSON. No public endpoint. |
| 43 | open window, show label, run window | Tk desktop window, labels and a Close button. |
| 44 | robot, move | Simulated two-dimensional grid only. |
| 45–47 | fit line, forecast | Least squares regression with one numeric input and an intercept. |

## Running Mulisa Studio

The downloadable Windows edition bundles both runtimes. Studio from source needs Node.js 20+ on PATH and Python 3.10+ with Tk. Open **Start Mulisa Studio.cmd** on Windows or run **python3 studio.py**. Studio opens Simple mode with Shop total. Select All 47 lessons for the third edition course. Click Run to see 48. Replace 4 with 5 and run again to see 60. Use the dropdown to change lessons. Type answers in Input before running a program that asks questions. Choose Save as to save a .mse source.

Studio compiles Python programs and opens the included web projects in the browser. Use Workbook.html for other output targets. Studio runs code with your permissions. Only run programs you trust. The working folder is Documents/Mulisa Projects under your home directory. Studio interrupts Python after about 60 seconds and limits output. Use Stop for a long loop. A web page runs separately until you close the tab.

## Use the command line

From the extracted folder, with Node.js 20 or later installed, try these commands.

~~~sh
node mulisa.mjs --version
node mulisa.mjs --check examples/22-structures-and-fields.mse python
node mulisa.mjs examples/36-capstone-packing-assistant.mse python packing
cd packing
python main.py
~~~

The answer is 2. Open crates.json to check it. Run in a fresh folder each time. The program stops if the file already exists. Use python3 or py if that is the name of your Python command.

This is a source-to-source compiler. It parses a .mse program, checks its blocks, builds a syntax tree and emits source files. Extended operations are lowered through the Python backend. The --check option compiles in memory. It cannot prove that names, data types or results will be correct at runtime. Inspect generated code before running it. Run only projects you trust.

## Extended instructions

Use Python for these operations. Use lowercase single-word names beginning with a letter. Avoid Python keywords, built-in names and names already assigned to a different purpose. For values in these instructions, use a name, a plain decimal number or a double-quoted string without backslashes or internal quotes. Put expressions in a set statement first.

| Instruction | Meaning |
| --- | --- |
| structure sale with units, price | Declare a fixed layout once at the top level. |
| create row as sale with 3, 12 | Supply values in field order. |
| get units from row into qty | Read one field. |
| take first from jobs into job | Remove the oldest entry. The list must have an item. |
| take last from jobs into job | Remove the newest entry. |
| deduplicate jobs into unique | Keep the first occurrence of each simple value. |
| average jobs into mean | Compute the mean of a nonempty numeric list. |
| lowercase message into clean | Convert text to lowercase. |
| split words in clean into tokens | Split at whitespace. |
| count values in tokens into counts | Build a frequency dictionary. |
| look up "bread" in counts into hits | Read a key or return zero. |
| expect hits equals 2 | Fail if the values differ. |
| save text message to "shift.txt" | Create a UTF-8 file in the current directory. |
| read text "shift.txt" into copy | Read the entire file. |
| save json jobs to "jobs.json" | Create a JSON file. |
| read json "jobs.json" into batch | Load JSON data. |
| train model using sizes and labels | Pair two nonempty lists of equal length. |
| predict with model for 5 into choice | Find the closest numeric size and return its label. Ties favour the first example. |

Use local .txt and .json filenames containing letters, digits, underscores or hyphens. The same instruction does not create directories, overwrite files or schedule future runs. The AI model is local, uses one numeric input and does not persist after the program ends.

## Tests

Run node test.mjs and python test_extended.py from this folder. The second command runs the included Python examples in temporary directories. The old mse.mjs command is retained for compatibility. See PORTS.md for the other output languages.
