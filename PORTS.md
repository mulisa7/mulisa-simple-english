# One program in ten languages and a web page

Start with [chapter 3](examples/03-one-price-four-loaves.mse). It multiplies 12 by 4 and prints 48. Each folder under [ports](ports/) contains that same calculation. Use the following commands from inside the indicated folder, with the relevant toolchain installed.

| Target | Folder | How to run the sample |
| --- | --- | --- |
| Python | [python](ports/python/) | `python main.py` or `python3 main.py` |
| JavaScript | [javascript](ports/javascript/) | `node main.js` |
| TypeScript | [typescript](ports/typescript/) | `tsc main.ts` then `node main.js` |
| Java | [java](ports/java/) | `javac Main.java` then `java Main` |
| C# | [csharp](ports/csharp/) | Create a console project with `dotnet new console -o Sample`. Replace Sample/Program.cs with the supplied Program.cs. Run `dotnet run --project Sample`. |
| C++ | [cpp](ports/cpp/) | `g++ main.cpp -o price` then `./price` or `.\price.exe` |
| Go | [go](ports/go/) | `go run main.go` |
| Rust | [rust](ports/rust/) | `rustc main.rs` then `./main` or `.\main.exe` |
| Ruby | [ruby](ports/ruby/) | `ruby main.rb` |
| PHP | [php](ports/php/) | `php main.php` |
| HTML, CSS and JavaScript | [web](ports/web/) | Open index.html with the other files alongside it. |

## What changes across languages

In Python the price starts with `price = 12`. Java records the kind of value with `int price = 12;`. JavaScript uses `let price = 12;`. The business rule stays the same. A name can change when it would conflict with a word in the target language. Look for `count_` in the C++ version.

## Choosing a target

- Use Python or JavaScript for the first 18 lessons. The workbook does not supply an interpreter. Python reads input in a terminal. JavaScript programs using prompt need a browser or a compatible input function.
- Use **web** for the complete chart and page projects. Charts also have a Python version that requires Matplotlib. JavaScript and TypeScript charts need an HTML canvas and browser APIs.
- For a chart, use two to twelve distinct short labels and nonnegative numbers. Separate pairs with semicolons. A pie chart needs a positive total.
- Output support varies by construct. A program that works with one type of number or a particular collection may require adjustments in a statically typed language. Test on the target runtime before handing a project to someone else.

## Run the checks

From the project root, run `node test.mjs`. It exercises the trusted lesson examples in JavaScript, checks Python generation, verifies the three web projects and compares chapter 3 against all eleven output folders. It does not install or run the other toolchains. Do not run a modified test suite from an untrusted source.
