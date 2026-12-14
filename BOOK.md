# MULISA SIMPLE ENGLISH

**Mulisa Maphaha** · Third edition · 2026

*From first programs to intelligent systems*

![Cover](cover.png)

## How to read this book

Imagine that you hand a friend a price list and ask for the cost of a delivery. Your friend can ask what you meant. A program needs you to write the rule down. MULISA SIMPLE ENGLISH gives you a small set of words for doing that.

### The question to ask first

What information do I have, what must change, and what result will I accept? For a sale, you may have a price and a quantity. Multiply them. Check the result against a receipt you can calculate by hand.

### How to practise

Read the market story. Predict the result. Type the program exactly, keeping straight quotes, colons and leading spaces. Run it, then change one value and explain what happened. A line labelled Result shows the output for the example as written.

Start each chapter with a fresh program. The smaller samples are changes to try in that chapter. The exercises have worked answers at the back. If a number ends in .0, it has the same value as the whole number beside it on a receipt.

### What you will build

Chapters 1 to 10 cover the order in which instructions run. Chapters 11 to 18 organise data and turn a basket into a receipt. Chapters 19 to 21 draw a chart and build two interactive pages.

Prices use South African rand, written R. The business rules and sales figures are fictional. Use your own local prices as you practise.

Chapters 22 to 29 explore data structures and algorithms. Chapters 30 to 36 automate reports, test rules and train a small AI model. Choose Python for these chapters. See the compiler guide at the back before running your first file.

Chapters 37 to 47 take the stall from individual objects to a dispatch system with a database and a local web API. Use Mulisa Studio to run these examples.

## 1. The first sale

At a Saturday market, two friends sell bread. At closing time the cash box holds R90. How much did the stall earn? You cannot tell yet. Some money may have been in the box before the first sale. That missing fact is where programming begins.

Start by sending a message to the screen. A program is a set of instructions. Read this one aloud, one line at a time.

~~~text
note: open the stall
say "Market day"
say "One loaf costs R12."
~~~

**Result**

~~~text
Market day
One loaf costs R12.
~~~

### What the computer reads

A line starting with note: is a reminder for people. The word say asks the program to display a value. The double quotes mark the exact text. The quotes themselves stay off the screen.

Try swapping the two say lines. The same words appear, but in a different order. Programs usually move from the first instruction to the last. Even a tiny program has an order.

### Your turn

Write a sign with your stall’s name on the first line and your opening time on the second. Add a note above it. Predict how many lines a customer will see.

## 2. A name for a value

A price may change before the end of the day. If it appears in six places, changing six separate messages is an easy way to make a mistake. Give the price one name.

~~~text
set price to 12
say "Bread costs R{price}."
set price to 10
say "Closing special: R{price}."
~~~

**Result**

~~~text
Bread costs R12.
Closing special: R10.
~~~

### Follow the value

A variable is a name for a value. The first set gives price the number 12. The next set replaces that value with 10. It does not change the words you have already printed.

In a message, braces mean “put the value here.” Compare say "price" with say price. The first prints the five letters of the word. The second looks up the number. Without quotes, a name must already have a value.

### Choose useful names

Use price for the cost of one loaf and total for the whole sale. Short names help when they tell the reader what they measure. A name like x makes the reader guess.

### Your turn

Change the first price to 15. Keep the special at 10. Which output line changes? Add one final line that prints the current price without any extra words.

## 3. One price, four loaves

A customer buys four loaves. Each costs R12. Before writing a line, name the quantities and decide what the answer measures. You have loaves and rand per loaf. You want rand.

~~~text
set price to 12
set count to 4
say price times count
~~~

**Result**

~~~text
48
~~~

### Why multiplication works

Write out 12 plus 12 plus 12 plus 12. Multiplication is a shorter way to describe the same repeated amount. The expression price times count uses the current values of both names.

A calculation inside say prints the result immediately. If you need that result later, store it first. Replace the last line with the following two lines.

~~~text
set total to price times count
say "Amount due: R{total}"
~~~

### Check the edges

One loaf should cost R12. Zero loaves should cost R0. These checks tell you more than trying another ordinary order. For instance, adding price and count by mistake would give R12 for zero loaves.

### Your turn

A school orders eight loaves at R11 each. Change just the two starting numbers. Write down your prediction before you run the program.

## 4. The missing money

The stall began with R30 in change. At closing time there was R90 in the box. No one took money out. Under these conditions, the difference is the money received from customers.

~~~text
set opening to 30
set closing to 90
set sales to closing minus opening
say "Sales: R{sales}"
~~~

**Result**

~~~text
Sales: R60
~~~

### Read the operation in order

The value on the left of minus is where you start. The value on the right is what you take away. Starting at 30 and taking away 90 would give a negative answer.

Now suppose the stall paid R10 from the box to buy bags. The box still ends at R90. Customers must have paid R70. To recover that total, first put the expense back on paper.

~~~text
set bags to 10
set received to closing plus bags
set sales to received minus opening
say sales
~~~

### Your turn

The stall starts with R40 and ends with R150 after spending R15 on bags. Find the amount customers paid. Check by rebuilding the final balance from your answer.

## 5. Ask before you calculate

The next customer might buy any number of loaves. Put the price in the program and ask the customer for the quantity. This separates a rule of the stall from a choice made by the customer.

~~~text
set price to 12
ask for a whole number "Loaves?" and save it as loaves
set total to price times loaves
say "Please pay R{total}."
~~~

Enter 3 when the program asks for a quantity.

**Result**

~~~text
Please pay R36.
~~~

### Choose the kind of input

Use ask for a whole number when you expect a count. Use ask for a number when a fraction makes sense, such as a weight in kilograms. A plain ask reads text, which is useful for a customer’s name.

~~~text
ask "Your name?" and save it as customer
say "Thank you, {customer}."
~~~

A whole number can still be negative. Asking for the right kind of value solves only part of the problem. The next chapter checks whether that value makes sense for a sale.

### Your turn

Change the program to sell fruit at R20 per kilogram. Use a number that allows a fraction and enter 1.5. What should the customer pay?

## 6. Make a decision

A customer enters a quantity of zero. Charging R0 might sound harmless, but it creates an empty order. Decide which quantities count as orders before you calculate a price.

~~~text
set loaves to 0
if loaves is less than 1:
  say "Choose at least one loaf."
otherwise:
  set total to loaves times 12
  say "Please pay R{total}."
~~~

**Result**

~~~text
Choose at least one loaf.
~~~

### Read the indentation

The colon at the end of the if line opens a block. Move the lines inside that block two spaces to the right. Bring otherwise back to the same position as if. Indent its instructions by two spaces too.

Only one block runs. For zero, the first block displays the warning. For two, the other block calculates R24. Keep the payment message with the calculation. If you move it outside the block, the warning path may try to use a total that was never set.

### Your turn

Test the quantities −1, 0 and 1. In your code, use the ordinary minus key for a negative number. Write down the exact message for each case.

## 7. Where the boundary falls

The sign says “Free delivery on orders of R100 or more.” The customer standing in front of you owes exactly R100. One small word in the rule decides whether you keep your promise.

~~~text
set subtotal to 100
if subtotal is at least 100:
  set fee to 0
otherwise:
  set fee to 15
say "Delivery: R{fee}"
~~~

**Result**

~~~text
Delivery: R0
~~~

### Test three neighbours

At R99 the customer owes R15 for delivery. At R100 the fee disappears. At R101 it stays at zero. These three neighbouring cases test the boundary directly.

Using is greater than 100 would charge a fee at exactly R100. For most orders the mistake would be invisible. That is why a good test sits directly on the point where the rule changes.

### Your turn

A supplier gives a discount only when an order exceeds R200. Write the condition. Decide whether R200 and R201 qualify. For a second challenge, replace the fee with a message so the rule can be explained to a customer.

## 8. Repeat a task

Three customers pay for their orders. Each needs a numbered ticket. You could write three messages by hand, but the number of customers will change.

~~~text
count ticket from 1 to 3:
  say "Ticket {ticket}"
say "Next order, please."
~~~

**Result**

~~~text
Ticket 1
Ticket 2
Ticket 3
Next order, please.
~~~

### Know what changes

The name ticket starts at 1. It increases by one each time through the block and includes 3. The final line begins at the left margin, so it runs once after the count ends.

For an identical message, you can repeat a block without naming a counter. For example, a kitchen might need two copies of a label.

~~~text
repeat 2 times:
  say "Keep upright"
~~~

### Your turn

Yesterday ended with ticket 10. Print the next four ticket numbers. Then move the final message inside the counting block. How many times will the customer hear it?

## 9. Keep a running total

At midday, three customers each buy a R12 lunch. Count the money as the orders arrive. The important question is what the total means after each trip through the loop.

~~~text
set total to 0
repeat 3 times:
  add 12 to total
  say "So far: R{total}"
say "Final: R{total}"
~~~

**Result**

~~~text
So far: R12
So far: R24
So far: R36
Final: R36
~~~

### Trace the program

Before the first order the total is zero. At the end of each pass, total holds the value of every order paid so far. That sentence is a useful check. If your program stops obeying it, you have located the mistake.

Move set total to 0 inside the loop as a deliberate experiment. Each order will start from zero again. The last number will be 12, even though the program still prints three progress messages.

### Your turn

Return the starting line to its original position. Make four sales of R15 each. What values should the four progress messages contain?

## 10. Stop at the right time

There are ten paper bags left. Every delivery uses two bags. You want to pack complete deliveries for as long as there are enough bags.

~~~text
set bags to 10
while bags is at least 2:
  set bags to bags minus 2
  say "Bags left: {bags}"
~~~

**Result**

~~~text
Bags left: 8
Bags left: 6
Bags left: 4
Bags left: 2
Bags left: 0
~~~

### Check before each pass

The while line asks a question before running the block. With one bag at the start, the block runs zero times. With three bags, the block runs once and leaves one bag.

Point to the line that brings the loop closer to stopping. Here it removes two bags. Without that line the question would keep getting the same answer and the loop could continue forever.

### Your turn

Start with eleven bags. How many deliveries can you pack? How many bags are left? Explain why a test of bags is greater than 0 would be a poor choice.

## 11. A basket of prices

The first basket contains three items with different prices. One more item arrives before you finish. Keeping the prices together makes it easy to check the basket and calculate the total.

~~~text
make a list called prices with 12, 8, 20
add 5 to prices
say "First: R{item 1 of prices}"
say "Items: {the length of prices}"
say "Total: R{the sum of prices}"
~~~

**Result**

~~~text
First: R12
Items: 4
Total: R45
~~~

### Find a place in the list

A list keeps values in order. In this language the first position is item 1. The new price goes at the end, so item 4 is 5. Asking for item 5 would go beyond this basket.

The instruction add has a different meaning here. With a single number it changes a running total. With a list it puts one more value at the end. The list of prices stays available for later questions.

### Your turn

Add a fifth item costing R12. Find the new length, the new total and the biggest price. Why would it be wrong to throw away the second 12?

## 12. Count matching orders

The kitchen needs to know how many orders contain at least five rolls. Adding all the rolls answers a different question. Start a separate count and change it only when an order qualifies.

~~~text
make a list called orders with 3, 5, 8, 2, 5
set large to 0
for each order in orders:
  if order is at least 5:
    add 1 to large
say "Large orders: {large}"
~~~

**Result**

~~~text
Large orders: 3
~~~

### Read from the outside in

The loop takes one value at a time. The first value is 3, so the count stays at zero. The next value is 5, so it rises to one. After 8, 2 and 5 it becomes two, two and three.

Look at the spaces before add. The line belongs to both the loop and the decision. Put it level with if and every order will count. Put the last say inside the loop and the kitchen will receive five messages.

### Your turn

Calculate the number of rolls in qualifying orders. Keep the decision. Replace the instruction that increases the count with one that adds the order size. Change the message to describe what the number now means.

## 13. One item, several facts

A stock card describes one product. It needs a name, a price and a quantity. A record lets you give each fact a separate name, called a field.

~~~text
make a record called stock with name "Bread", price 12, left 9
say stock's name
set stock's left to 7
say "Remaining: {stock's left}"
~~~

**Result**

~~~text
Bread
Remaining: 7
~~~

### Read the apostrophe

Read stock's name as “the name on the stock card.” The words before the apostrophe identify the record. The words after it identify the field. Use a straight apostrophe in the program.

The example sets the remaining quantity to 7. It does not subtract 7. If nine loaves were on the shelf, a sale of two explains the new value. To calculate it instead of entering it, use a temporary name.

~~~text
set remaining to stock's left minus 2
set stock's left to remaining
~~~

### Your turn

Start again at nine loaves and replace the update with these two lines. Which fields stay the same? What is the value of the remaining stock at the listed price?

## 14. Give a rule a name

Several orders need the same calculation. Put the rule in one place so a reader can see exactly what “cost” means. A named piece of work like this is a function.

~~~text
define cost with units and price:
  give back units times price
set bread to cost of 3 and 12
set juice to cost of 2 and 8
say bread plus juice
~~~

**Result**

~~~text
52
~~~

### Inputs and results

The names units and price are parameters. They are places for the actual values you supply. On the first call, 3 takes the place of units and 12 takes the place of price. The function gives back 36.

The second call returns 16. Neither call displays a message. The final say displays their sum. By giving a value back, the function leaves the caller free to print it, store it or use it in another calculation.

### Your turn

Add a third purchase of five apples at R4 each. Use cost again. Print one total for all three purchases. If you changed only the last say, would that change the values already stored in bread and juice?

## 15. Handle a failed calculation

A group wants to share the cost of a delivery. Dividing by zero has no useful answer. Decide how your program should respond before trying the division.

~~~text
define share with amount and people:
  if people is 0, fail with "Enter a group size."
  give back amount divided by people
try:
  say share of 60 and 0
if it fails:
  say "Problem: {the error message}"
~~~

**Result**

~~~text
Problem: Enter a group size.
~~~

### Two possible paths

The short if line contains a single action after the comma. If people is zero, fail with stops the function and gives the reason. The block under if it fails displays that reason.

With a group of three the condition is false. The function divides 60 by 3 and returns 20. You might see 20.0. These two ways of printing the number have the same value.

### Your turn

A negative group size also makes no sense. Replace is 0 with is less than 1. Test the values 0, 1 and 4. Use whole numbers for the group size.

## 16. A percentage you can check

Bread is on special. A sign promises 15% off a R200 order. Someone tells you the answer is R30. Before accepting that number, ask what it represents.

~~~text
set original to 200
set rate to 15
set part to original times rate
set saving to part divided by 100
set payable to original minus saving
say payable
~~~

**Result**

~~~text
170
~~~

### Check in reverse

The product 200 times 15 is 3000. Dividing it by 100 gives a saving of 30. Take that saving away from 200 to get 170. Add the saving back to 170 and you recover the original price.

Use an intermediate name when you need to see the order of operations. An extra line can make the difference between a discount and an accidental price increase. Some systems print the answer as 170.0.

For real payments, agree on a rounding rule and store money in the smallest unit you use. These practice prices were chosen to divide evenly.

### Your turn

Start at R80 and take off 25%. Write down both the saving and the new price. Check your answer by adding the two amounts.

## 17. Build a receipt

Write a receipt that includes delivery. A customer buys three loaves at R12 each and two bottles of juice at R8 each. Delivery costs R15 for a basket below R100. Test the basket before adding delivery.

~~~text
define cost with units and price:
  give back units times price
set bread to cost of 3 and 12
set juice to cost of 2 and 8
set basket to bread plus juice
if basket is less than 100:
  set fee to 15
otherwise:
  set fee to 0
set due to basket plus fee
say "Basket: R{basket}"
say "Delivery: R{fee}"
say "Amount due: R{due}"
~~~

**Result**

~~~text
Basket: R52
Delivery: R15
Amount due: R67
~~~

### Test a real boundary

Change the bread quantity to seven. That gives R84 for bread and R16 for juice. The basket is now exactly R100. The delivery line must show zero and the amount due must stay R100.

### Your turn

Change the free delivery threshold to R120. Keep seven loaves and two bottles of juice. Find the new amount due. Explain why comparing due with the threshold would make the rule circular.

## 18. Find a fault by hand

The stall has three orders of R10, R20 and R30. The program below prints R30. Every instruction is allowed, yet the result is wrong. A language can check the wording without knowing what the stall owner intended.

~~~text
make a list called orders with 10, 20, 30
set total to 0
for each order in orders:
  set total to order
say total
~~~

**Result**

~~~text
30
~~~

### Find the first wrong step

After the first order, the total is 10. That agrees with the receipt. After the second it is 20, even though the first two orders add up to 30. The first wrong value appears inside the loop.

The program replaces the total on every pass. Replace the indented instruction with this one. Keep the two leading spaces.

~~~text
  add order to total
~~~

The running totals now read 10, 30 and 60. Run the original example and the repaired version on a list containing just 10. Both give 10. A test with only one order would have missed the fault.

### Your turn

Try a list containing 5, 0 and 5. Record each running total for both versions. Why is the zero a useful test?

## 19. Choose a chart

The stall sold twelve loaves in January, eighteen in February and fifteen in March. You want people to compare the months. Each label needs a value, and all the values need the same unit.

~~~text
draw a bar chart: Jan=12; Feb=18; Mar=15
~~~

### Read the picture

The February bar should be tallest. March should sit between January and February. The values are counts of loaves, so February sold six more loaves than January. The bars should begin at zero.

A line chart works well when you want to follow a change over time. A pie chart answers a different question. It shows how much each category contributes to a single total.

~~~text
draw a line chart: Jan=12; Feb=18; Mar=15
draw a pie chart: Bread=30; Juice=10
~~~

Run these two alternatives separately. In the pie chart, bread takes up three quarters of the circle because 30 of 40 items were bread.

### Your turn

Make a bar chart for Monday 8, Tuesday 12 and Wednesday 10. Give the chart a caption in your own words. How many items were sold in all? Which day contributed the most?

## 20. Give the customer a button

A customer wants to check the cost before joining the queue. Build a page with a box, a button and a place for the answer. The calculation should run only when the customer presses the button.

~~~text
show a heading that says "Bread counter"
show a number box called qty that says "Loaves"
show a button called check that says "Check price"
show a text called result
when check is clicked:
  set total to the number in qty times 12
  set the text of result to "Price: R{total}"
~~~

### Follow a click

The first four instructions create the page. The name check identifies the button in the program. The customer sees the words Check price. A click is an event. The indented lines describe what happens in response.

Enter 3 and press the button. The result should read Price: R36. Now enter 5 and click again. The result should change to Price: R60. If it still says R36, check that the line reading qty is inside the event block.

### Your turn

Change the price to R14. Test two loaves, then four. Write down both results. What would happen if you used the number 2 in the calculation instead of reading qty?

## 21. Build a collection desk

A community group sells lunch packs at R25. Each customer needs a quick quote. A zero quantity should produce a useful instruction. Make the page easy to read and keep the rule in one place.

~~~text
show a heading that says "Lunch packs"
show a number box called packs that says "How many?"
show a button called quote that says "Get total"
show a text called message
make the page dark
make buttons green
when quote is clicked:
  set qty to the number in packs
  if qty is less than 1:
    set the text of message to "Choose a quantity."
  otherwise:
    set total to qty times 25
    set the text of message to "Pay R{total}"
~~~

### Check both paths

Enter zero and press Get total. You should see Choose a quantity. Enter four and press it again. You should see Pay R100. Try zero once more. The old price should disappear.

This page gives a quote. It does not save orders, accept payments or check that every positive value is a whole number. Tell users what the page actually does.

### Your turn

The group adds a flat R10 collection box fee to every valid order. Add it after multiplying. Test zero and four again. Which result should change?

## 22. Structures and fields

A receipt always needs a product name, a quantity and a unit price. A record is useful for one sale. A structure gives many sales the same layout.

~~~text
structure sale with product, units, price
create row as sale with "Bread", 3, 12
get units from row into qty
get price from row into cost
say qty times cost
~~~

**Result**

~~~text
36
~~~

### Trace the program

The structure is a plan. The row is one instance of that plan. Values fill the fields from left to right. Reading a field by name makes its purpose clear even when two fields contain numbers. These fields are fixed after creation. Create a fresh row to represent a correction.

Types still matter. Swap 3 and 12 and the total stays at 36, even though your stock count is wrong. Test the fields separately as well as the total.

### Your turn

Create a second row for five juices at R8. Check the quantity and calculate the combined bill.

## 23. Stacks and undo

A cashier enters three prices and spots a mistake in the most recent one. A stack lets the last item in come out first. This rule is called LIFO.

~~~text
make a list called prices with 12, 8, 20
take last from prices into removed
say removed
say the sum of prices
~~~

**Result**

~~~text
20
20
~~~

### Trace the program

The two output lines happen to match. The first is the removed price. The second is the sum of the two prices still on the stack. Draw three boxes and cross out the last one to check what changed.

Taking an item changes the list. Reading an item by position leaves the list intact. Taking from an empty list raises an error. Check the length first when the number of actions is uncertain.

### Your turn

Undo another sale. Predict the next removed price and the remaining sum. How would you redo that sale?

## 24. Queues and fairness

At the collection desk, customers should be served in arrival order. A queue uses the first item in as the first item out. The short name is FIFO.

~~~text
make a list called tickets with 41, 42, 43
add 44 to tickets
take first from tickets into served
say served
say item 1 of tickets
~~~

**Result**

~~~text
41
42
~~~

### Trace the program

Adding a new arrival at the end keeps everyone else in place. Taking the first ticket moves the remaining tickets forward. The number on a ticket is an identifier. Its position changes as the queue moves.

In the Python version each removal from the front shifts the remaining list entries. With thousands of tickets, a dedicated queue would save work. A small list is enough to learn the service rule.

### Your turn

Start with 50, 12 and 90. Serve two people. Explain why sorting by ticket number would change the result.

## 25. Sets and duplicates

Four sales slips mention only three customers. Before counting people, decide how to recognise the same person twice.

~~~text
make a list called visits with 17, 12, 17, 31
deduplicate visits into people
say people
say the length of visits
~~~

**Result**

~~~text
[17, 12, 31]
4
~~~

### Trace the program

Deduplication uses the idea of a set. Each distinct value appears once. The result here is an ordered list that keeps the first appearance of each value. The original list still records every visit.

An identifier is often a better key than a name. Two people may share the same name. A spelling change can also split one person into two entries. Use invented identifiers for practice.

### Your turn

Add another 12 and a new 18 before deduplication. Find the number of repeat visits.

## 26. Dictionaries and counts

An order sheet contains repeated product codes. A dictionary connects a key, such as a product code, to a value, such as its number of orders.

~~~text
make a list called codes with 7, 2, 7, 7, 2
count values in codes into counts
look up 7 in counts into sold
look up 9 in counts into missing
say sold
say missing
~~~

**Result**

~~~text
3
0
~~~

### Trace the program

The counting instruction builds a frequency table in one pass. Each visit to a code increases its count. A lookup reads a count without scanning all the orders again. Missing keys return zero in this instruction.

Zero is convenient for counts. For a price table a missing price could mean that the product has never been priced. Treating that as a free item would be a business error.

### Your turn

Look up code 2. Then change one 7 to 2 and predict which code is now most common.

## 27. Search and running time

How much work does a program do to find a ticket? Count the comparisons instead of timing a small example on a fast computer.

~~~text
make a list called tickets with 8, 1, 9, 1
set hits to 0
for each ticket in tickets:
  if ticket is 1:
    add 1 to hits
say hits
~~~

**Result**

~~~text
2
~~~

### Trace the program

The loop checks all four tickets because a later ticket could also match. Double the number of tickets and the loop makes twice as many comparisons. We call this linear time and write O(n), where n is the list length.

For one search, a scan is simple. For many searches on the same data, build the frequency table from chapter 26 once. The table takes extra memory but avoids rescanning every ticket for each question.

### Your turn

Replace the target with 90. How many comparisons are made? What changes for 800 tickets?

## 28. Sorting and the median

One unusually large order can make the average look bigger than a typical sale. Compare the mean with the middle value of an ordered list.

~~~text
make a list called orders with 10, 70, 8, 12, 10
average orders into mean
sort orders
say mean
say item 3 of orders
~~~

**Result**

~~~text
22.0
10
~~~

### Trace the program

The five amounts add to 110. Dividing by five gives the arithmetic mean. Sorting gives 8, 10, 10, 12, 70. Two values sit on either side of position three, so its value is the median.

Sorting changes the order of this list. Keep a separate copy if you need the arrival sequence later. An empty list has no mean. For an even number of values the usual median averages the two middle values.

### Your turn

Replace 70 with 700. Predict the new mean and median. Which one describes an ordinary order better?

## 29. Strings and tokens

Customers write Bread, BREAD and bread. To count requests, start with a rule for when two words should count as the same.

~~~text
set message to "Bread   bread JUICE"
lowercase message into clean
split words in clean into tokens
count values in tokens into counts
look up "bread" in counts into hits
say hits
~~~

**Result**

~~~text
2
~~~

### Trace the program

A string holds text. Lowercasing makes capitalisation consistent. Splitting turns a string into tokens, here defined as groups of characters separated by whitespace. Three spaces between words still create one boundary.

A word with a full stop keeps its punctuation. This matters when a program learns from text. The same preparation must be used on training examples and on new messages.

### Your turn

Change the message to "BREAD bread. Bread". Predict the count and inspect tokens with say tokens.

## 30. Files and persistence

A variable disappears when the program ends. A file lets the next shift read a message after the first program has stopped.

~~~text
set message to "Collect 12 loaves"
save text message to "shift.txt"
read text "shift.txt" into copy
say copy
~~~

**Result**

~~~text
Collect 12 loaves
~~~

### Trace the program

Run this example in a new folder. The program opens a UTF-8 text file, writes the message and closes the file. Reading makes a new string in memory. The file lives in the working directory where you ran the program.

Save creates a new file. A second run stops if shift.txt already exists. This prevents a repeated job from replacing the first shift’s message. Use a fresh folder for another run.

### Your turn

Write a separate two-line program that displays the saved message without creating a new file. Run it twice.

## 31. JSON and shared data

The morning shift records quantities. The afternoon shift needs to add them, so a readable sentence alone will not do.

~~~text
make a list called units with 3, 5, 2
save json units to "orders.json"
read json "orders.json" into restored
say restored
~~~

**Result**

~~~text
[3, 5, 2]
~~~

### Trace the program

JSON is a text format with rules for numbers, strings, arrays and objects. Saving converts the list to a JSON array. Reading reconstructs a list. Open the file in a text editor and find the square brackets and commas.

A valid file can still hold the wrong data. The number 3 and the string "3" have different types. Decide on a data format before sharing files. Named structures are saved as arrays, so field names do not travel with them.

### Your turn

Use a fresh folder and change the last value to 12. Read the file in a second program and display the first quantity.

## 32. Automate a closing report

Every evening the stall counts how many orders need large bags. Turn that repeated procedure into a job with an input, a rule and an output.

~~~text
make a list called sizes with 2, 5, 7, 1
set bags to 0
for each size in sizes:
  if size is at least 5:
    add 1 to bags
set report to "Large bags: {bags}"
save text report to "closing.txt"
say report
~~~

**Result**

~~~text
Large bags: 2
~~~

### Trace the program

The loop applies one rule to every order. Displaying the same message that goes into the file gives the operator a quick way to check the result. In a real shift, supply the day’s orders instead of the practice list.

Test the job by hand before scheduling it. A scheduler can run the compiled file at closing time. Set its working folder explicitly and check the exit status. Give each day its own folder so yesterday’s report is safe.

### Your turn

Raise the minimum to 7 and run in a new folder. Which order proves the difference between at least and greater than?

## 33. Automated tests

A test turns a promise into a check that the computer can repeat. Delivery costs R15 below R100 and is free at exactly R100.

~~~text
define fee with amount:
  if amount is less than 100:
    give back 15
  give back 0
set below to fee of 99
set edge to fee of 100
expect below equals 15
expect edge equals 0
say "Checks passed"
~~~

**Result**

~~~text
Checks passed
~~~

### Trace the program

The first call checks the paid side. The second checks the boundary. An expectation raises an error on a mismatch and the program stops unless the error is handled. Put the success message after the checks.

A passing test means these cases worked. It says nothing about cases you left out. Decide how negative amounts should be handled before inventing a test for them.

### Your turn

Change the first expected value to 0. Run the program and find the failing line. Restore it and test 101.

## 34. AI and nearest neighbours

Can a program learn a packing choice from examples? Use order size as a feature and the chosen package as a label.

~~~text
make a list called sizes with 1, 4, 9
make a list called packs with "bag", "box", "crate"
train model using sizes and packs
predict with model for 6 into choice
say choice
~~~

**Result**

~~~text
box
~~~

### Trace the program

Training pairs each size with the label in the same position. This model stores the pairs. At prediction time it measures the absolute distance from 6 to each size. The distances are 5, 2 and 3. The nearest size is 4, whose label is box.

This is one-nearest-neighbour classification with a single numeric feature. It remembers examples without fitting weights. It cannot see whether an item is fragile. A tie goes to the earliest example.

### Your turn

Predict for 8, then add a new training pair for 7 labelled box. What changes if 7 appears before 9?

## 35. Evaluating an AI model

A model can remember every training example and still give poor advice. Keep some labelled orders aside to test after training.

~~~text
make a list called sizes with 1, 4, 9
make a list called packs with "bag", "box", "crate"
train model using sizes and packs
set correct to 0
predict with model for 2 into small
if small is "bag":
  add 1 to correct
predict with model for 7 into large
if large is "box":
  add 1 to correct
say correct
~~~

**Result**

~~~text
1
~~~

### Trace the program

The held-out labels are bag for 2 and box for 7. The program predicts bag and crate. One of two answers is right, so accuracy is 50 percent. A rule that always says bag also gets one right on this tiny test.

Two cases are too few to judge reliability. Keep the final test separate from examples used to adjust your model. Record which mistakes matter most, such as recommending a bag for a fragile order.

### Your turn

Add a third held-out example of size 10 labelled crate. Calculate accuracy again.

## 36. Capstone • packing assistant

Combine a trained model, a loop, a check and a saved report. The goal is a count of suggested crates for a supervisor to review.

~~~text
make a list called sizes with 1, 4, 9
make a list called packs with "bag", "box", "crate"
train model using sizes and packs
make a list called jobs with 2, 8, 3, 10
set crates to 0
for each job in jobs:
  predict with model for job into choice
  if choice is "crate":
    add 1 to crates
expect crates equals 2
save json crates to "crates.json"
say crates
~~~

**Result**

~~~text
2
~~~

### Trace the program

Trace the four predictions on paper. They are bag, crate, box and crate. The check protects this fixed practice batch from a change in behaviour. A different batch needs its own expected result.

A real packing desk should let a person correct the suggestion. Store reviewed labels separately and test the next model against fresh examples. Automatically treating every prediction as correct would repeat old errors.

### Your turn

Add jobs of sizes 6 and 9. Update the test before saving in a fresh folder. Explain the two new predictions.

## 37. Classes and objects

A stall has two shelves of bread. Each shelf starts with a different count. A class describes what a shelf remembers. An object holds one shelf’s actual values.

~~~text
class shelf with units
create front as shelf with 8
create back as shelf with 15
change units of front to 6
get units from front into left
get units from back into spare
say left
say spare
~~~

**Result**

~~~text
6
15
~~~

### Trace the program

Creating an object calls its constructor. Here the compiler builds that constructor from the field list. Each call creates a new object. Changing the front shelf leaves the back shelf alone. A structure from chapter 22 has fixed fields that cannot be reassigned this way.

Draw a box for each object and write the current value inside. A class defines the layout, but it cannot tell you whether a negative stock count makes sense. Check that business rule before a change.

### Your turn

Transfer two units from the back to the front. Which quantity must stay the same?

## 38. Inheritance

A chilled shelf needs everything an ordinary shelf has, plus a temperature. Inheritance lets the new class keep the original fields.

~~~text
class shelf with units
class chilled extends shelf with degrees
create milk as chilled with 12, 4
get units from milk into qty
get degrees from milk into temp
say qty
say temp
~~~

**Result**

~~~text
12
4
~~~

### Trace the program

Write the parent first. The child constructor takes the inherited values before its own. The parent sets units and the child sets degrees. A program reading units can use either kind of shelf.

Use inheritance when one object is a more specific kind of another. A delivery van carries a shelf but is not a kind of shelf. In that case keep the two objects separate and give the van a field that refers to the shelf.

### Your turn

Add a frozen class extending chilled with a field called alarm. What order should the three values follow?

## 39. Modules and interfaces

A square stall covers 20 square metres. How long is each side, rounded up to a whole metre for buying rails?

~~~text
use module math
call math sqrt with 20 into side
call math ceil with side into rails
say rails
~~~

**Result**

~~~text
5
~~~

### Trace the program

A module groups operations behind names. The square root gives about 4.47 metres. Ceiling chooses the smallest integer at least as large. Rounding to the nearest integer would leave the rail too short.

Call an operation with one value and store its result. The compiler supports math sqrt, ceil and floor, statistics mean, median and stdev, and json loads and dumps. It checks that you imported the module first.

### Your turn

Find the median of 3, 9 and 5 using the statistics module. Why does the middle position of the input give a different result?

## 40. A database that remembers

Two shifts share a stock count. A database keeps it between runs and lets each shift ask for a single product by name.

~~~text
open database "stock.db" as db
store 18 under "bread" in db
fetch "bread" from db into qty
close database db
say qty
~~~

**Result**

~~~text
18.0
~~~

### Trace the program

SQLite creates a local file and a table called entries. Each row has a unique text label and a numeric amount. Storing a value commits it. Storing the same label again replaces its previous amount. The decimal appears because the amount column uses real numbers.

The compiler passes the label and amount separately from the SQL command. A quote inside a product name remains data. A missing label raises an error. Use the failure handler from chapter 15 when a product might be absent.

### Your turn

Run the program, remove the store line and run it again in the same working folder. Then try a new label.

## 41. Network messages

A till needs to send a total to a display. Start with both ends on one machine. TCP delivers an ordered stream of bytes.

~~~text
set total to 48
exchange total over tcp into received
expect received equals 48
say received
~~~

**Result**

~~~text
48
~~~

### Trace the program

The compiler opens a temporary listener on the loopback address. A client connects, encodes the number as JSON and sends it. The receiving end reads the expected number of bytes and decodes them. The sockets close after the exchange.

A stream has no built-in receipt boundaries. Here both sides know the length because they run together. Independent systems need a shared framing rule, such as a length before each message. This exercise limits encoded messages to 4096 bytes.

### Your turn

Send the text "048" instead. Does it equal the number 48 after the exchange?

## 42. A local web API

A stock display needs a predictable way to ask for a quantity. An application programming interface, or API, defines what it can request and what it gets back.

~~~text
make a record called stock with bread 8, milk 3
exchange stock over http into reply
say reply
~~~

**Result**

~~~text
{'bread': 8, 'milk': 3}
~~~

### Trace the program

The exchange starts a one-request HTTP service on this computer. Its client sends GET /value. The handler replies with status 200 and JSON. The client decodes that JSON into a dictionary. The printed quotes belong to Python’s display of the dictionary.

TCP carries bytes. HTTP adds a method, path, status and headers. JSON supplies the data format. These are three separate decisions. The endpoint closes after the lesson. It does not publish the stock on the internet.

### Your turn

Read the bread count from reply and check that it equals 8. What should a client do if the field is missing?

## 43. Desktop windows

A busy seller needs a large total that stays on screen. A desktop program can wait for the seller to close it.

~~~text
set total to 48
set message to "Amount due: R{total}"
open window "Market till" as till
show label message in till
run window till
say "Closed"
~~~

**Result**

~~~text
Closed
~~~

### Trace the program

Run this lesson with Python and Tk on a desktop. The title identifies the window. A label displays the amount. The run instruction adds a Close button and starts the event loop. The final line runs after the window closes.

The event loop listens for actions such as clicks. Long calculations on the same thread can make a window appear stuck. Compute the total before opening this simple display.

### Your turn

Add a second label showing "Thank you" before run window. Predict where the final message appears.

## 44. A robot on a grid

Plan a delivery route on a grid before working with physical equipment. A simulated robot remembers its horizontal and vertical positions.

~~~text
robot cart at 0, 0
move cart east by 4
move cart north by 3
move cart west by 1
say cart
~~~

**Result**

~~~text
[3, 3]
~~~

### Trace the program

The first coordinate measures eastward travel. The second measures northward travel. West and south subtract. Trace the route through [4, 0] and [4, 3] to see how the last move changes only the horizontal coordinate.

The cart travelled eight squares, but a direct grid route needs only six. Position and distance travelled answer different questions. The simulator has no physical motors, obstacles or sensor readings.

### Your turn

Return to the origin in six moves of one square each using a loop. Check both coordinates.

## 45. Linear regression

Four batches took 5, 8, 11 and 14 minutes. Estimate how long five batches might take if the same pattern continues.

~~~text
make a list called batches with 1, 2, 3, 4
make a list called minutes with 5, 8, 11, 14
fit line model using batches and minutes
forecast with model for 5 into duration
say duration
~~~

**Result**

~~~text
17.0
~~~

### Trace the program

Regression predicts a number. Here the fitted line adds three minutes for each batch and starts at two minutes. Multiply five by three and add two. Fitting chooses a slope and intercept that minimise the sum of squared vertical errors.

Use equal-length numeric lists with at least two distinct input values. A straight line can miss a change in capacity. Five is outside the training range, so test that forecast against a real observation before planning a shift.

### Your turn

Forecast for six batches. If the actual time is 23 minutes, how far off is the forecast?

## 46. Measure prediction error

The next two observations are 19 and 21 minutes. Use them only for testing. A useful score should count errors in either direction.

~~~text
make a list called batches with 1, 2, 3, 4
make a list called times with 5, 8, 11, 14
fit line model using batches and times
forecast with model for 5 into first
forecast with model for 6 into second
set loss to 19 minus first
set extra to 21 minus second
set squared to loss times loss plus extra times extra
set score to squared divided by 2
say score
~~~

**Result**

~~~text
2.5
~~~

### Trace the program

Predictions of 17 and 20 leave errors of 2 and 1. Squaring gives 4 and 1. Their mean is 2.5 square minutes. Squaring stops a positive error from cancelling a negative one.

Taking the square root brings the score back to minutes. A large miss has more influence than a small one. Compare competing models on the same unseen batches and use a new test set after tuning.

### Your turn

Replace the actual times with 15 and 21. What happens to the score? Calculate its square root.

## 47. Project • dispatch desk

The closing shift needs a time estimate stored for tomorrow and a copy sent to a local display. Bring three parts together and check the result.

~~~text
make a list called jobs with 1, 2, 3
make a list called times with 6, 10, 14
fit line model using jobs and times
forecast with model for 4 into estimate
open database "dispatch.db" as db
store estimate under "next" in db
fetch "next" from db into saved
close database db
exchange saved over http into shown
expect shown equals 18
say shown
~~~

**Result**

~~~text
18.0
~~~

### Trace the program

The fitted rule is four minutes per job plus two. The database keeps a copy after the service closes. The check compares the value after the complete trip with a result calculated independently.

Test one boundary at a time. Print estimate before saving, then saved before sending. The first point where values differ tells you which step to investigate.

### Your turn

Forecast for five jobs, store it under a separate key and verify that both forecasts survive a restart.

## Solutions · Chapters 1–7

Compare the reasoning as well as the final value. Different variable names can describe the same calculation.

### 1   The sign

Two lines appear. A note is for the reader. Try this version.

~~~text
note: put this sign by the gate
say "Maphaha Market"
say "Open at 08:00"
~~~

### 2   The price

The first line now reads Bread costs R15. The second still gives R10. Add say price at the end. It prints 10 because the second assignment replaced 15.

### 3   The school order

Set price to 11 and count to 8. The product is 88. Reversing the numbers gives the same product, but the names would no longer describe the order.

### 4   The missing money

Customers paid R125. Put R15 back into R150, then subtract the starting R40. Check the cash box by starting with R40, adding R125 and paying R15. The result is R150.

### 5   Fruit by weight

~~~text
ask for a number "Kilograms?" and save it as weight
say weight times 20
~~~

At 1.5 kilograms the customer pays R30.

### 6   Valid orders

Both −1 and 0 give “Choose at least one loaf.” A quantity of 1 gives “Please pay R12.”

### 7   The threshold

Use if subtotal is greater than 200: with an indented action. R200 does not qualify. R201 does.

## Solutions · Chapters 8–14

Check what changes on each trip through a loop. A useful trace lists the value before and after each change.

### 8   Tickets

~~~text
count ticket from 11 to 14:
  say "Ticket {ticket}"
  say "Next order, please."
~~~

The final message now appears four times, once per ticket.

### 9   Running totals

For four sales of R15, the totals are R15, R30, R45 and R60. Each step adds R15 to the previous value.

### 10   The last bag

Five deliveries use ten bags and leave one. Testing only for a positive number would allow another delivery and take the count down to −1.

### 11   Another item

There are five prices. They add up to R57, and the biggest is R20. The two R12 entries represent two separate purchases.

### 12   Large orders

Replace the indented add line with add order to large. Now 5 plus 8 plus 5 gives 18 rolls. A clearer name for the new total is rolls.

### 13   The stock card

The name and price stay the same. Seven loaves at R12 each are worth R84 at the listed price.

### 14   A third purchase

~~~text
set apples to cost of 5 and 4
say bread plus juice plus apples
~~~

The total is R72. Displaying the sum does not change bread or juice.

## Solutions · Chapters 15–21

When a screen displays the expected result, test a second case. A single successful example can hide a broken rule.

### 15   Sharing

Zero produces the group-size warning. One person pays R60. Four people pay R15 each. The check must come before division.

### 16   Percentage

One quarter of R80 is R20. The customer pays R60. The two amounts add back to R80.

### 17   Delivery

The R100 basket is below R120, so the customer pays R115. The amount due already includes the fee. You must decide the fee using the basket alone.

### 18   The faulty loop

The faulty totals are 5, 0 and 5. The repaired totals are 5, 5 and 10. Adding zero should leave the running total unchanged. A reset to zero reveals replacement.

### 19   Sales by day

~~~text
draw a bar chart: Mon=8; Tue=12; Wed=10
~~~

The stall sold 30 items. Tuesday led with 12. A suitable caption is “Items sold at the stall, Monday to Wednesday.”

### 20   The bread counter

Two loaves cost R28 and four cost R56. A fixed quantity of 2 would produce R28 every time, even when the customer changes the box.

### 21   The lunch desk

Insert the next line inside otherwise, after calculating total and before displaying it. Keep four leading spaces.

~~~text
    add 10 to total
~~~

Four packs now cost R110. Zero still produces the warning.

## Solutions · Chapters 22–26

Try the change first. Compare the values you found with these answers.

### 22   Structures and fields

Use create drink as sale with "Juice", 5, 8. Read both fields into fresh names. The two rows cost R36 and R40, giving R76.

### 23   Stacks and undo

Take last again to remove 8. The sum becomes 12. Use add removed to prices immediately after the second removal to put 8 back.

### 24   Queues and fairness

Serve 50 and then 12. Ticket 90 remains. Sorting would put 12 ahead of the person who arrived first.

### 25   Sets and duplicates

Six visits belong to four people. Subtract the number of distinct people from the number of visits to get two repeats.

### 26   Dictionaries and counts

Code 2 starts with two orders. After the change it has three and code 7 has two. The total remains five.

## Solutions · Chapters 27–31

Try the change first. Compare the values you found with these answers.

### 27   Search and running time

There are zero hits after four comparisons. With 800 tickets there are 800 comparisons, even when no ticket matches.

### 28   Sorting and the median

The sum becomes 740 and the mean becomes 148. The median is still 10. The median better describes the cluster of small orders.

### 29   Strings and tokens

Two tokens equal bread. The middle token is bread. with a full stop attached. A punctuation rule would need to handle abbreviations too.

### 30   Files and persistence

Keep only the read and say lines. Run them from the folder that contains shift.txt. Both runs display the same message.

### 31   JSON and shared data

The file contains [3, 5, 12]. Read it into restored and use say item 1 of restored. The first value is 3.

## Solutions · Chapters 32–36

Try the change first. Compare the values you found with these answers.

### 32   Automate a closing report

Only 7 qualifies. A strict greater-than rule would miss it and report zero. Keep an order of exactly 7 in the test data.

### 33   Automated tests

The first expectation fails on line 7. Restore 15, set above to fee of 101 and add expect above equals 0.

### 34   AI and nearest neighbours

Originally 8 is closest to 9 and gives crate. With 7 before 9 the distances tie and box wins. Ordering can change an answer.

### 35   Evaluating an AI model

The new prediction is crate. Two of three are correct, about 67 percent. Check more examples before trusting that figure.

### 36   Capstone • packing assistant

Size 6 is closest to 4. Size 9 matches the crate example exactly. Change the check to expect crates equals 3.

## Solutions · Chapters 37–40

Make one change at a time. Compare the result with your prediction.

### 37   Classes and objects

Read both counts. Add two to the front count and subtract two from the back count. Change both fields to the new values. The total remains 21.

### 38   Inheritance

Use class frozen extends chilled with alarm. Supply units, degrees and alarm in that order. A duplicate field name is rejected.

### 39   Modules and interfaces

Use module statistics, make a list called sizes with 3, 9, 5 and call statistics median with sizes into middle. The sorted middle is 5. The input’s second value is 9.

### 40   A database that remembers

The bread count remains 18. A new label has no row. A file named :memory: in the open instruction instead selects a temporary database that disappears on close.

## Solutions · Chapters 41–44

Make one change at a time. Compare the result with your prediction.

### 41   Network messages

The leading zero survives because JSON preserves a quoted string. Use expect received equals "048". A numeric comparison would fail.

### 42   A local web API

Use look up "bread" in reply into qty and expect qty equals 8. This lookup returns zero for missing keys. If zero is a valid stock count, agree on a separate error signal.

### 43   Desktop windows

Use show label "Thank you" in till. The label appears under the amount. Closed appears in the output panel only after the window closes.

### 44   A robot on a grid

Repeat three times, moving west by one and south by one inside the loop. After three pairs the cart is back at [0, 0].

## Solutions · Chapters 45–47

Make one change at a time. Compare the result with your prediction.

### 45   Linear regression

The model predicts 20 minutes. Actual minus predicted is positive three. The model underestimated the time.

### 46   Measure prediction error

The errors become negative two and positive one. The score stays 2.5. Use math sqrt with score to get about 1.58 minutes.

### 47   Project • dispatch desk

Use "five" in both store and fetch and expect 22. Reopen dispatch.db in a separate program. Fetch "next" and "five" to recover 18 and 22.

## A language reference

Keep this page beside you as you write. Use the same spelling each time you refer to a name. The examples here are patterns to use inside your own programs.

### Display, store and read

~~~text
say "Welcome"
set price to 12
say "Price: R{price}"
ask "Name?" and save it as customer
ask for a whole number "How many?" and save it as qty
~~~

### Calculate and compare

Use plus, minus, times and divided by for arithmetic. Compare values with is, is less than, is greater than and is at least. The order matters for subtraction and division.

### Choose and repeat

~~~text
if qty is at least 1:
  say qty times price
otherwise:
  say "Check the quantity."
count ticket from 1 to 3:
  say ticket
~~~

### Keep related information together

~~~text
make a list called sizes with 2, 3, 5
say item 1 of sizes
say the length of sizes
make a record called item with name "Bread", price 12
say item's price
~~~

### Before sharing

Try an ordinary value, a boundary and a value outside the rule. Check the output, its unit and the message the next person will read.

## Using Mulisa Compiler

A compiler turns your instructions into a program for a chosen platform. Mulisa Compiler reads .mse files and writes source code. Python 3 runs the extended lessons.

### From the workbook

Open Workbook.html in your browser. Select a chapter and press Build. Save program.mse to keep the instructions. Save main.py to run a Python example. The workbook works offline and never runs the generated file.

### From the terminal

Extract the full project. Install Node.js 20 or later and Python 3.10 or later. Open a terminal in the extracted project folder. The following commands compile the structures lesson into a new folder and then run it.

~~~text
node mulisa.mjs examples/22-structures-and-fields.mse python demo
python demo/main.py
~~~

**Result**

~~~text
36
~~~

On some systems the command is python3 or py. Use a fresh output folder for each build. Files written by a program go into the folder where you run it.

### When a program fails

Check spelling, spaces, field order and the target. In extended commands use simple lowercase names, such as qty or job2. Use a fresh name for each structure. Choose a simple local filename ending in .txt or .json. Inspect any unfamiliar code before running it.

Use Python for chapters 22 to 47. Chapter 43 requires a desktop with Tk. The web projects in chapters 19 to 21 run in a browser.

## Your first run in Mulisa Studio

Extract the project ZIP. Install Node.js 20 or later and Python 3.10 or later with Tk. On Windows double-click Start Mulisa Studio.cmd. On other systems run python3 studio.py from the extracted folder.

### Write and run

Studio opens the price example. Press Run or Ctrl + Enter. The output panel should show 48. Change the count to 5 and run again. You should see 60. Press Save as and choose a new name ending in .mse.

### Choose a lesson

Select a lesson from the list. For chapter 5 enter a quantity in the Input box before running. Each request reads one line. Compile shows the generated Python or the paths of the generated web files. Run executes the Python or opens the web project in your browser.

### Find your files

Studio stores program output in Documents/Mulisa Projects under your home folder. A database can be opened again there. The file exercises refuse to overwrite old reports. Change the filename before repeating them.

### Stay in control

Only run programs you trust. They execute with your local permissions. Stop interrupts the current process. Studio also stops long programs after about a minute. Closing a web page is separate from stopping Python.

For a final challenge, change the dispatch project to display the forecast in a window. Place the window instructions after the database has closed.

© 2026 Mulisa Maphaha. You may use and adapt the program examples in your own projects.
