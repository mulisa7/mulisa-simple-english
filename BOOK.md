# MULISA SIMPLE ENGLISH

**Mulisa Maphaha** · First edition · 2026

*Learn to code by building a market stall*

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

© 2026 Mulisa Maphaha. You may use and adapt the program examples in your own projects.
