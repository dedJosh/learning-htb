<!-- htb-academy-module: 38 -->

# Introduction
---

In `Secure Coding`, we start by reviewing the codebase to understand the main functionality of the code. After that, we start looking for potentially vulnerable functions that have direct/indirect user control over them and analyze them to see whether they are vulnerable. Before we start, here is the general structure we will follow in the module.

We will discuss two main topics: `Code Review` and `Secure coding`, as follows:  

#### `Code Review`

1. Code Analysis
2. Reverse Engineering

#### `Secure coding`

1. Vulnerability Identification
2. Proof of Concept
3. Code Evaluation
4. Code Patching

Such processes in which we analyze the source code and check for vulnerabilities that might often occur in Whitebox penetration tests. Our customer discloses everything necessary for the penetration test (or at least most of it). If we find such vulnerabilities during our penetration test, we have to teach our customers how to close them.


# Code Review
---

We start with `Code Review`, where we will learn about basic code review techniques and obfuscated JavaScript reverse engineering.


---
## JavaScript basic functions and variables

At first glance, after visiting our website, we are welcomed with an empty page, as if the site has no content.

#### Empty Page
![Blank white image.](images/module-38-001.jpg)

We can look at the source code of the page (by clicking `[Ctrl + U]` in Firefox), and we see that there are three JavaScript within the page:

#### Source Code
```html
<!DOCTYPE html>
<meta charset="utf-8"/>
<html>
	<head>
		<script src="md5.min.js"></script> 
		<script src="urlParams.min.js"></script> 
		<script src="sendCode.js"></script>
		<script type="text/javascript">sendCode();</script>
	</head>
</html>
```

Two JavaScript scripts appear to be minified, and a third JavaScript script `sendCode.js`. We also see a call to the `sendCode()` function, which may be linked to `sendCode.js`. So, let's check it out by clicking on it to view its content.

#### sendCode.js
![Obfuscated JavaScript code snippet.](images/module-38-002.jpg)

We see that the script consists of a very long and obfuscated line. It seems that the `sendCode` function is obfuscated, and not much else can be told without de-obfuscating the code.

#### sendCode.js - Obfuscated
```javascript
eval(function (p, a, c, k, e, d) { e = function (c) { return ...SNIP... gmYotfJBq'.split('|'), 0, {}));
```

So, in our next section, we will learn how to prettify and reverse the code, using static and dynamic analysis.


# Unpacking
---

As we saw in the previous section, the `sendCode.js` script consists of a very long line of code that starts with:

#### sendCode.js - Obfuscated
```javascript
eval(function (p, a, c, k, e, d) {
```

So, let's understand how this function operates and what it does.

---
## Packer

This is a very common JavaScript packing technique, where you would usually find a function with 6 parameters "`(p, a, c, k, e, d)`", and the entire function is within an "`eval`" function. This technique is usually used to hide a code's original function, and is also very commonly used with JavaScript malware.

The 6 parameters can be changed to anything, for example they can be "`(a, b, c, d, e, f)`", or they can be "`(one, two, three, four, five, six)`", or any other scheme. However, we can always recognize this function from the number of its parameters.

A packer function stores all of the strings that make a certain function or variable into a dictionary, and separates each word with "`|`".  Then, the function splits this variable with "`.split('|')`" in order to have all of the original strings separated, and uses another pre-defined function to restore their original order, thus fully restoring the original function.

The function is usually stored within an "`eval`" function, such that it will look obfuscated, but the "`eval`" function would automatically restore it to its original state on runtime. The packer function is not a very effective way of obfuscating a code, as it can be very easily reversed to restore the original function, as we'll discuss next. There are other more advanced obfuscation techniques that need manual reverse engineering to retrieve the original function, as we'll discuss later.

---
## Unpacking

A packer function usually starts with a few functions that do the code decoding and retrieval, and ends with a very long string which makes us all of the original functions strings, as discussed earlier:

#### Packer Function
```javascript
function (p, a, c, k, e, d) {
    e = function (c) {
        ...SNIP...
    };

    if (!"".replace(/^/, String)) {
          ...SNIP...
    }

    while (c--) {
        ...SNIP...
    }

    return p;
})(
    'dh dl=di' ...SNIP... ''
)
```

The most important part of a packer function is "`return p`", where the function would return the original function after it restores it. So, all we have to do is find that part, and replace it with a "`console.log(p)`" to print the original function:

#### Console
```javascript
    console.log(p);
})
```

Once we do that, we can run the entire function, and it should print the original function.  To do that, let's copy the entire code, and go to [Prettier](https://prettier.io/playground/), in order to beautify the code and make finding the return function easier to spot:

![Prettier interface displaying formatted JavaScript code with an obfuscation function.](images/module-38-005.png)

Now, we can simply copy the beautified code, and paste it on the right side again, and replace `return p` on line `28` with `console.log(p)`.  
Then, we can go to [JS Console](https://jsconsole.com), and then paste the modified function, and it should give us the original function:


![Obfuscated JavaScript code with a function definition and encoded string manipulation.](images/module-38-004.jpg)

Finally, we can copy the original function back to [Prettier](https://prettier.io/playground/) to beautify it again:


![Prettier interface displaying formatted obfuscated JavaScript code with a function and string manipulation.](images/module-38-003.png)

---
## Recursive Packing

As we can see above, the original function we retrieved is still very much obfuscated. When we look through it, we see some more packer functions, even after unpacking the previous function.  This is called `recursive packing`, and is very commonly used with malware as well. This is done to avoid detection, as many modern anti-virus scanners can do automatic unpacking, even multiple times, but some of them fail after a few iterations, which is why malware usually packs a function several times.

In order to completely unpack a code, we have to do recursive unpacking, as follows:
1. Find a packer function that starts with `eval(function (p, a, ...SNIP...`
2. `CUT` the function from [Prettier](https://prettier.io/playground/)
3. Go to [JS Console](https://jsconsole.com) and `console.log(p)`
4. Copy the output back into [Prettier](https://prettier.io/playground/), in place of the function we cut
5. Copy the beautified code on the right side to the left
6. `REPEAT`

And we keep doing so, until we have unpacked all the packer functions.

Once we completely unpack the `sendCode.js`, we are left with a JavaScript code that is around 950 lines of code! The reason the code is still very long, is because it is filled with `dead code`. In the next section, we'll learn more about dead code, and how to remove it.

Now that we have completely unpacked our code, we face another technique usually used with JavaScript malware, which is filling the code with dead code. So, what is dead code, and how can we identify it and remove it?


# Dead Code
---

Dead Code is usually referred to functions or variables that are stored in the middle of a JavaScript code, that are not used or referenced anywhere, and hence is not necessary to run the JavaScript code.  This technique is used to make it more difficult for a human or an anti-virus scanner to detect which functions are being used within the code.

By looking at the unpacked code we have, we see that it is made of so many functions, most of which are randomly named and are obfuscated, so it is difficult to tell their purpose or usage. In order to identify dead code, we have to look at its usage. 

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Basically, if a function or a variable is never referenced to or used, it is dead code.</p>
    </div>
</div>

Sometimes a function or a variable is referenced once by another function, which is dead code in itself, which makes that function or variable dead code as well.

As a starting point, we can start by identifying and removing functions and variables that are never referenced or used within the script. Other than that, we can keep any code written in the main body (i.e. not within a function or a variable), as it will always be executed, and hence should not be removed.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note: When dealing with multiple JavaScript files, we have to make sure that they are not referenced or used across all files, and not only a single script.</p>
    </div>
</div>

---
## Code Cleanup

In order to be able to quickly identify dead functions and variables, we will have to find all of their usage and references. We will use `VSCode` to help us in this, and will keep using it across the entire module. We will start by mirroring the website and all of its JavaScript functions to `~/Desktop/sendCode/` in our PwnBox, with the following series commands:

#### Wget - Download Source Code
```shell
mkdir ~/Desktop/sendCode/ && cd ~/Desktop/sendCode/
wget -m http://SERVER_IP:PORT/

Connecting to SERVER_IP:PORT... connected.
HTTP request sent, awaiting response... 200 OK
Length: 246 [text/html]
Saving to: ‘index.html’

index.html          100%[===================>]     246  --.-KB/s    in 0s      
...SNIP...
Total wall clock time: 0.01s
Downloaded: 4 files, 6.4K in 0s (207 MB/s)
```

#### Pack Everything in One Place
```shell
mv ./*/*.* .
rm -r IP:PORT
ls -la

total 44
drwxr-xr-x 3 xxx xxx  4096 xxx 22  xxx.
drwxr-xr-x 3 xxx xxx  4096 xxx 22  xxx ..
-rw-r--r-- 1 xxx xxx   246 xxx 27  xxx index.html
-rw-r--r-- 1 xxx xxx  3699 xxx 12  xxx md5.min.js
-rw-r--r-- 1 xxx xxx 22599 xxx 21  xxx sendCode.js
-rw-r--r-- 1 xxx xxx   120 xxx 12  xxx urlParams.min.js

codium sendCode.js
```

This should open `sendCode.js` in `VSCode`. Next, we can delete the original content of `sendCode.js` and replace it with the completely unpacked version from the previous section, which should be still in [Prettier](https://prettier.io/playground/).

Now, we can collapse 'or fold' all of the functions, such that we only see their headers.  We can achieve that by selecting all `[Ctrl + A]`, and then `[Ctrl + K]` and then `[Ctrl + 0]`. We should finally have something similar to this:

![Code editor showing a JavaScript file named sendCode.js with an obfuscated function and a sendCode function.](images/module-38-007.jpg)

---
## References

We can see that the last function is called `sendCode`, which is the same function previously used in `index.html`. So, we can assume that this function is not dead code. However, for the remaining functions, we have to check for their usage, to determine whether to keep them or not.

To do that, we can click on the name of any function or variable "`var ...`", and then click `[Alt + Shift + F12]`, or we can right click and choose `Find All References`.  If any function or variable shows references outside itself, then we can keep it. Otherwise, we can either comment out or completely delete the function.

We can start with the very first function. Once we click `Find All References`, we find several references on the left pane:

![Code editor displaying a JavaScript file sendCode.js with obfuscated functions and variables. The left panel shows search results for references within the file.](images/module-38-006.jpg)

We click on each of them, and find out that all of these references reside within the function itself.  This probably means that this function is injected dead code. So, we can select the entire function, and delete it.  

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Tip: in case you were dealing with multiple JS files, it would be better to comment the function out with [Ctrl+/], as it may be referenced outside of this JS file, which may cause the code to stop working in the future, in which case we can simply un-comment the function.</p>
    </div>
</div>

We can continue doing the same for the remaining functions, which should eventually leave us with only 3 remaining functions and variables. These functions still look obfuscated and hard to read.


# Reverse Engineering
---

As we now have our JavaScript code, it is time to start analyzing the code to understand its main functionality. This can be done in two ways: Dynamic Analysis, and Static Analysis.

---
## Dynamic Analysis vs Static Analysis

In a dynamic analysis of an application or a code, we would be running the code and examining its behavior by checking what functions it performs, what binaries it runs, and what other OS or Web APIs it calls.  However, in case we were analyzing a virus/malware or a malicious script (especially if it is obfuscated), it would be highly risky to run the virus and monitor its behavior, as this puts the entire system at risk of being exploited or damaged.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">So, simply put, we should never run untrusted code, especially if its obfuscated or compiled!</p>
    </div>
</div>

This is why we will take the long (but safer) path of statically analyzing the code by reversing it, without actually running the code. In case a specific code could not be deobfuscated or statically analyzed, we may dynamically analyze it as a last resort, but we would have to do that in a very strict environment, like a sandbox, so that in case the code does any harm, it would not affect any production machines.

So, our approach would be to start by statically analyzing any part of the code. Once we are confident enough of the general purpose of any part of the code, we can perform dynamic analysis on it to confirm our static analysis.

---
## Local Debugging

For basic obfuscated code, we can simply visit a deobfuscation website like [JS Nice](http://www.jsnice.org/), input our code, and click `deobfuscate`. Check out the [JavaScript Deobfuscation](https://academy.hackthebox.com/module/details/41) module for an intro to JavaScript Deobfuscation.

However, the obfuscation method used for this code is advanced, and so [JS Nice](http://www.jsnice.org/) would not be able to deobfuscate it, so we will have manually reverse the code. We will still utilize [JS Nice](http://www.jsnice.org/) to beautify our code, as it still does a good job in automatically renaming some variables and functions, even if it will not automatically deobfuscate the code.

We will simply paste our code, untick the `Infer types` option to reduce comment clutter, and click `deobfuscate`:
![Interface for deobfuscating JavaScript code. The left panel shows obfuscated code, and the right panel displays the deobfuscated result. Options include renaming variables and pretty printing.](images/module-38-009.jpg)

Then, we will paste the prettified code back in `VSCode`:
![Code editor showing a JavaScript file sendCode.js with base64 encoded strings and functions for data manipulation.](images/module-38-008.jpg)

To start our local debugging, we will locally host the code, we can do that by hitting `[CTRL + ']` (which is the key left to 1) to open up the terminal within `VSCode`, and run the following:

#### Python3 - Web Server
```shell
cd ~/Desktop/sendCode/
sudo python3 -m http.server 8080

Serving HTTP on 0.0.0.0 port 8080 (http://0.0.0.0:8080/) ...
```

Finally, to interact with our code, we can open Firefox, visit <http://127.0.0.1:8080>, and click `[CTRL + SHIFT + Z]` to open up the browser's debugging tools, and choose `sendCode.js` from the left pane:
![Screenshot of a browser's developer tools showing JavaScript code in the Debugger tab. The file 'sendCode.js' is open, displaying a function with encoded data and a loop for processing.](images/module-38-010.png)

---
## Reverse Engineering

Even after prettifying the code, it is still challenging to read and understand. So, we will have to manually reverse the code, in order to be able to understand how it gets deobfuscated on run time so that we can replicate that manually and get to the original code.

Very often, as we reverse a code, we will not necessarily have to reverse every function in it. Instead, we can simply start with a function or a variable of interest, and then follow its usage and flow within the code. That will help us get a general idea of the main functions we are interested in, without wasting our time on reversing functions we may not need. This is especially true in the case of JavaScript deobfuscation, since many JavaScript obfuscation tools fill the code with dead code, to make the code more difficult to reverse.

Another good practice while reverse engineering is to rename randomly name functions, so that we can better track their usage, which we will get into later. Taking a quick look at the code, we see that it basically consists of three main objects:
1. an array `_0x29f8`
2. a function `_0x54f1`
3. a function `sendCode`

Now that we understand our basic rules of Reverse Engineering, and have our main variables, we will next start our reverse engineering process.


# Encrypted Array
---

To begin our reverse engineering, we will choose the `sendCode` function as our starting point, since it is the only function we saw used within `index.html`, as seen in the previous section. So, our main target is to understand what this function is doing, then we will trace its usage and references to reach a general understanding of the code.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Tip: Consider what we will be discussing here as one example of reverse engineering an obfuscation function. As there are many variations of obfuscation functions, try to learn the concept and methodology we are discussing rather than the specific example only. Therefore, you will be able to replicate these steps on any JavaScript code, even if it was obfuscated in a completely different method, and still be able to reverse it and understand its functionality.</p>
    </div>
</div>

---
## Starting-Point

In `sendCode.js`, we can see the following `sendCode` function details:

#### sendCode.js - Function Calls
```javascript
 function sendCode() {
   if (md5(eval(_0x54f1("0x15") + document[_0x54f1("0x13")] + '"')) == _0x54f1("0x1c") + _0x54f1("0x1") + _0x54f1("0x19") + "f8") {
     var _0x2e1f41$jscomp$0 = _0x54f1("0xf") + _0x54f1("0xa") + _0x54f1("0xe") + _0x54f1("0x1a") + _0x54f1("0x10") + _0x54f1("0x4") + _0x54f1("0x14") + _0x54f1("0x12") + _0x54f1("0x2") + _0x54f1("0x1b") + _0x54f1("0x6") + _0x54f1("0x8") + _0x54f1("0xb") + _0x54f1("0xd") + _0x54f1("0x5") + _0x54f1("0x7") + _0x54f1("0x16") + _0x54f1("0x3") + _0x54f1("0x9");
     var _0x36f192$jscomp$0 = new XMLHttpRequest;
     var _0x5a0a5d$jscomp$0 = _0x54f1("0xc") + urlParams()["ip"] + ":" + urlParams()[_0x54f1("0x11")] + "/" + _0x2e1f41$jscomp$0;
     _0x36f192$jscomp$0[_0x54f1("0x18")](_0x54f1("0x17"), _0x5a0a5d$jscomp$0, !![]);
     _0x36f192$jscomp$0[_0x54f1("0x0")](null);
   }
 }
```

We see that this function is very ambiguous, as it is filled with references of the `_0x54f1` function, and so it doesn't make much sense so far. So, let's take a closer look at the `_0x54f1` function, by holding `[CTRL]` within `VSCode`, and clicking on any of its references within the `sendCode` function, which should take us right to it.

Its first two lines are the following:
```javascript
   k = k - 0;
   var value = _0x29f8[k];
```

As this function starts with referencing another function `_0x29f8`, let's first understand what `_0x29f8` is. We can once again hold `[CTRL]` and click on it to jump to it.


---
## Encrypted array

We start with the `_0x29f8` array, which consists of many blocks of `base64` text:

```javascript
 var _0x29f8 = ["ytnsB1PxsNzLqW==", ...SNIP...,
"uvHkAMfhBdjAuW=="];
 (function(data, i) {
   var write = function(isLE) {
     for (; --isLE;) {
       data["push"](data["shift"]());
     }
   };
   write(++i);
 })(_0x29f8, 390);
```

---
## Indexing function

We see on line `02` that the array uses `(function (data, i)` as a custom indexing function. As we can see, the function takes two inputs: `data` and a digit `i`.  

It has a sub-function `write` on line `05`, which takes one argument `isLE`, which is then inputted as `--isLE` in a for loop on line `06`. When used on line `10`, we see it passes the `++i` argument, so it should become `--++i` within the for loop, and then it `shift` the `data` input at each iteration. So, what seems logical to do is simply shift the index by `i`, as `--` and `++` should cancel each other. Right?

We see on line `11` that the function gets called with `390` as `i`. So, if we call the array for index `0`, it should return the item at index `(0 + 390)` folded by the number of total items. In this case, the `_0x29f8` array has 29 items, so if we ask for item 0, we should get `(0 + 390) % 29`, which should return the item at index 13, which in this case is `C2vUza==`.

Let us confirm that with dynamic analysis, as now we know the `_0x29f8` array and function general purpose and it is safe to do so.

---
## Dynamic Analysis

To start our dynamic analysis, let's go back to our browser and bring up the browser's JavaScript console with `[Ctrl + Shift + K]`, and enter `_0x29f8[0]` and hit return.

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">Note: Firefox may ask you to enter <b>allow pasting</b>.</p>
    </div>
</div>


We see that it will return `"C2vUza=="`:
![Console output in a browser's developer tools showing a variable 0x29f8 with the value 'C2vUza=='.](images/module-38-011.jpg)

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note: Arrays in JavaScript take numbers as their arguments, not strings. So, use _0x29f8[0x0] to get the array value, and not _0x29f8["0x0"].</p>
    </div>
</div>

Great! This confirms our static analysis, so now we can rename this `_0x29f8` array to `encryptedB64Array`, by clicking on any of its references in `VSCode`, then clicking `[F2]`, and inputting `encryptedB64Array`.

---
## Retrieving Array Values

Now that we know how the array returns items, we can try `base64` decoding some of the items to understand their content by using the following command in out PwnBox terminal:

```shell
echo C2vUza== | base64 -d

k��%
```

As we can see, these blocks of code are encrypted, and hence `base64` decoding them shows us some cryptic symbols, which is not very helpful for us. Still, as this JavaScript code should be fully self-contained since it is supposed to completely run at the client-side, the decoding/decryption key must be somewhere within the script.

Now that we know the purpose of `encryptedB64Array`, let's get back to the rest of the previous function `_0x54f1` and continue analyzing it.


# OtherFunction
---

Now that we have deobfuscated the code and analyzed the first array variable and its index function, let's take a look at the other 'quite lengthy' function `_0x54f1`:

```javascript
 var _0x54f1 = function(k, init_using_data) {
   k = k - 0;
   var value = encryptedB64Array[k];
   if (_0x54f1["FsYaOq"] === undefined) {
     var testcase = function(func) {
...SNIP...
     };
     _0x54f1["wCRybo"] = function(obj) {
...SNIP...
     };
     _0x54f1["jaFYdA"] = {};
     _0x54f1["FsYaOq"] = !![];
   }
   var newValue = _0x54f1["jaFYdA"][k];
   return newValue === undefined ? (value = _0x54f1["wCRybo"](value), _0x54f1["jaFYdA"][k] = value) : value = newValue, value;
 };
```

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Tip: when we are at the opening bracket of the function, we can find the closing bracket in VSCode with [Ctrl + Shift + \]. This can become quite handy when we are dealing with a long function!</p>
    </div>
</div>

---
## Within the "otherFunction"

Within this function, we see that it has one argument `k` and one main sub-functions `testcase`.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Before we continue, let's rename it a basic name for now "otherFunction", so that we properly trace it when it is referenced.</p>
    </div>
</div>

When we look at the instances in which this function is used (mainly within the `sendCode` function), we notice a pattern:
```javascript
otherFunction("0x0")
otherFunction("0x13")
otherFunction("0x1c")
```

We see that whenever `otherFunction` is used, its parameter always appears in hex, which gets incremented in each use.

`If we had to guess, the parameter would be some sort of an index.`

We may be able to confirm this with dynamic analysis, but we will hold off on doing that for now, as we still do not know the main purpose of this function, and it could be malicious. So, let's continue with statically analyzing this function.

---
## Index parameter

Let's start with the `k` parameter. As we saw in the previous section, the first two lines of `otherFunction` see the only use of the `k` parameter:

```javascript
   k = k - 0;
   var value = encryptedB64Array[k];
```

As we doubted, `k` could reference an index, as it is here referencing the index within `encryptedB64Array`, and the `value` variable would represent the returned value from `encryptedB64Array`, which we discussed in the previous section. So, in the case of `otherFunction("0x0")` in the example above, the `0x0` index would return the element at index `(0+390)%29 = 13`, which is `C2vUza==`.

---
## Dynamic Analysis

To confirm our doubts, let's go back to the Firefox debugger, to the `value` variable at line `14`, and click on the line number to add a `breakpoint`:

![JavaScript code in a developer tool showing part of "sendCode.js" with a highlighted line 14. The code includes a function using an encrypted array.](images/module-38-016.jpg)

We will also add a `watcher` for the `value` variable, such that we always know its value. We can go to the right pane, click on the `+` sign next to `watch expressions`, and write `value`:

![JavaScript code snippet with highlighted line 14 showing var value = encryptedB64Array[k]; and debug information: value: "C2vUza==", k: 0, init_using_data: undefined.](images/module-38-015.jpg)


<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">You may want to refresh the page before adding a break point, as we recently made some changes to the code.</p>
    </div>
</div>


Once we have our breakpoint set, let's go to our console with `[CTRL + SHIFT + K]`, and input `otherFunction("0x0")`:

![Developer tools showing "Watch expressions" with value: (unavailable) and "Breakpoints" with "Pause on exceptions" checked.](images/module-38-014.jpg)

We are brought to our breakpoint, which has been hit and has stopped the execution of the rest of the script. At this point, we hit the breakpoint before `value` is assigned. So, let's click `Step In` on the right pane, or simply click `[F11]`, to execute this step only and have `value` assigned:

![JavaScript code with line 14 highlighted: var value = encryptedB64Array[k]; Debug info shows value: "C2vUza==", k: 0, init_using_data: undefined.](images/module-38-013.jpg)

We can always check out the current value of `value` from the `watcher` on the right pane:

![Developer tools showing "Paused while stepping" and "Watch expressions" with value: "C2vUza==".](images/module-38-012.jpg)

We see that `value` is indeed assigned as "`C2vUza==`". Now we know that this function starts by retrieving an index from the `encryptedB64Array` array and that `k` is the `index`. So, we can now rename the variable `k` to `index`.


# Custom Decoder
---

Next, let's look at the other part of the `otherFunction`, which is the `testcase` function. We don't know the purpose of this function. A general look tells that it iterates over a for loop and returns a String `testResult`:
```javascript
     var testcase = function(func) {
       var listeners = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/=";
       var str = String(func)["replace"](/=+$/, "");
       var testResult = "";
       var bc = 0;
       var bs;
       var buffer;
       var i = 0;
       for (; buffer = str["charAt"](i++); ~buffer && (bs = bc % 4 ? bs * 64 + buffer : buffer, bc++ % 4) ? testResult = testResult + String["fromCharCode"](255 & bs >> (-2 * bc & 6)) : 0) {
         buffer = listeners["indexOf"](buffer);
       }
       return testResult;
     };
```

---
## Equal Signs

We see at line `18` that it first removes the trailing "`=`" signs, with:
```javascript
       var str = String(func)["replace"](/=+$/, "");
```

This may indicate that it is linked to `base64` strings, since "`=`" signs are used as padding in `base64`. After that, the function initializes several variables.

---
## For-Loop

Then, the function runs a `for` loop at line `24`:

```javascript
       for (; buffer = str["charAt"](i++); ~buffer && (bs = bc % 4 ? bs * 64 + buffer : buffer, bc++ % 4) ? testResult = testResult + String["fromCharCode"](255 & bs >> (-2 * bc & 6)) : 0) {
         buffer = listeners["indexOf"](buffer);
       }
```

The `for` loop iteration function is quite complicated. We see inside the `for` loop that it iterates `buffer` over the `listeners` variable, which is the entire numeric-alphabet charset, with "`+`", "`/`", and "`=`" signs:

```javascript
var listeners = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/=";
```

That is another string indicator of decoding `base64` since it is iterating over the entire charset and returning a relative character from it. `base64` only uses numeric-alphabet charset, along with `+`, `/`, and `=` signs, which is exactly what is used here

---
## Iteration Function

As for the `for` loop iteration function, we see that it first sets `buffer` as the next `char`, with:

```javascript
buffer = str["charAt"](i++)
```

Then, it runs the following iteration function:

```javascript
~buffer && 
(bs = bc % 4 ? bs * 64 + buffer : buffer, bc++ % 4)
? testResult = testResult + String["fromCharCode"](255 & bs >> (-2 * bc & 6))
: 0
```

This iteration function is quite complicated. However, if we do a quick Google search for the most unique part of the `testcase` function, which is `(255 & bs >> (-2 * bc & 6))`, we find out that it indeed is a straight copy from the JavaScript documentation for the `atob()` function (JavaScript Version 'as per JS documentation'):

```javascript
atob: (input:string = '') => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
    let str = input.replace(/=+$/, '');
    ...SNIP...
    for (; buffer = str.charAt(i++);
      ~buffer && (bs = bc % 4 ? bs * 64 + buffer : buffer,
        bc++ % 4) ? output += String.fromCharCode(255 & bs >> (-2 * bc & 6)) : 0) {
      buffer = chars.indexOf(buffer);
    }
    return output;
  }
```

The question is, why didn't our previous attempt to `base64` decode work? And why is the `base64` decode function being rewritten?

---
## Testcase vs Atob

To find out why this function can decode the above `base64` text blocks, while our attempts failed, let's compare the above function to the original JavaScript `atob()` function, and note any differences. We see that both functions are identical, with the only different being the charset `listeners` vs `chars`, in which the lowercase and uppercase letters are inverted:


#### Listeners vs. Chars
```javascript
var listeners = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/=";
```

```javascript
const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
```

So, we can conclude that the reason the `atob()` JavaScript function was not used is that the `testcase` function inverts the lowercase and uppercase characters when decoding `base64` text. To be able to decode the `base64` Strings using the default `base64` decoder, we will have to invert the case of each character in the encoded string. 

In the next section, we will do dynamic analysis to confirm our theory, and then will test whether we can `base64` decode the encoded strings if we invert their cases.


# Decoding
---

Before we continue with decoding, we want to confirm that the function indeed does what we think. So, let us perform more dynamic analysis.

---
## Dynamic Analysis

In order to dynamically analyze the `testcase` function, we will add a break point within the `for` loop at line `25`, and see how it changes on every iteration:
![JavaScript code in "sendCode.js" with line 25 highlighted. It shows a for loop processing a buffer using listeners["indexOf"](buffer).](images/module-38-018.jpg)

We will also add a `watcher` for `testResult`, to be able to always get its current value. Then, we will call `otherFunction("0x0")` once again, and see how the encoded string is decoded, once it is retrieved from `encryptedB64Array`.

Now, once we hit our breakpoint, we will keep hitting `[F11]` and examining `testResult` on the right pane, which what the function will return at the end:
![Developer tools showing "Watch expressions" with testResult values: "s", "se", "sen", "send".](images/module-38-017.png)

As we can see, the `buffer` variable keeps updating to refer to a certain character within `listeners`, and this character gets appended to `testResult` until it is finally returned as `send`, which is the decoded string. Before we move on, let's temporarily change the `listeners` charset to the original one from `base64` and see how to performs. Let's comment out the `listeners` with `[CTRL + /]`, and then add the desired charset in its place, as follows:

```javascript
// var listeners = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/=";
var listeners = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
```

Now, let's go back to firefox, refresh the page, add a break point at line `28`, such that we will break after the loop is done, to check out the final value of `testResult`. We see that when we send `otherFunction("0x0")` in our console, we get `URIError: malformed URI sequence`. When we checkout the value of `testResult`, we see that it is random characters:

![JavaScript code in "sendCode.js" with line 28 highlighted. It shows a for loop processing buffer and returning testResult. Debug info includes buffer: "\u000bkÓ".](images/module-38-019.jpg)

We can now confirm that the `testcase` function is indeed an inverted `base64` function. So, we can now rename `testcase` to `invertedB64`.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note: Don't forget to restore "listeners" to its original charset.</p>
    </div>
</div>

---
## Extra Exercise

That leaves only one function left within `otherFunction`, which is the following:

```javascript
     otherFunction["wCRybo"] = function(obj) {
       var data = invertedB64(obj);
       var escapedString = [];
       var val = 0;
       var key = data["length"];
       for (; val < key; val++) {
         escapedString = escapedString + ("%" + ("00" + data["charCodeAt"](val)["toString"](16))["slice"](-2));
       }
       return decodeURIComponent(escapedString);
     };
```

Try to practice what you learned in reverse engineering, static analysis, and dynamic analysis on this function to understand its main purpose and how it performs its main function.  

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Hint: It turns '%63%6f%6f%6b%69%65%3d%22' to 'cookie="'.</p>
    </div>
</div>

---
## Static Decoding

Going back to our function of interest `sendCode`, we can now piece things together, to be able to successfully reverse the function to its original code. Let's work with the following example:

```javascript
otherFunction("0x0")
```

As we did before, we now know that the `0x0` index returns the item at the `(0+390)%29 = 13` index within `encryptedB64Array`. The item at index `13` is "`C2vUza==`". Now, in order to successfully decode that, we first need to invert the case of each character, and then `base64` decodes it. To manually decode the function without running the code, we can use the following `Bash` commands to do that for us:

```shell
echo 'C2vUza==' | tr A-Za-z a-zA-Z | base64 -d | cut -c1-

send
```

Here's the command breakdown:

|**Command**|**Description**|
|-|-|
| `tr A-Za-z a-zA-Z` | Inverts the cases |
| `base64 -d` | Performs a regular `base64` decode |
| `cut -c1-` | Remove the trailing `%` char (always trails `base64` encoded Strings in JavaScript) |

We can now replace it within the line in the `sendCode` function to get it in its original form:

```javascript
_0x36f192$jscomp$0[send](null);
```

The same practice can be followed to fully reverse the `sendCode` function, while also renaming variables once we understand their usage.

---
## Dynamic Decoding

As we are now fully aware of the code's functions, we can reach the same result through dynamic decoding, through using the `otherFunction` to have it decode any string we need. We simply go to our console and input `otherFunction("0x0")`, and it should print out the decoded string:
![Console output showing otherFunction("0x0") returning "send".](images/module-38-020.jpg)

We can repeat that for each part of the `sendCode` function until we manually decode the entire `sendCode` function. Now we can confirm that `otherFunction` is used to decrypt the `base64` using a slightly modified `base64` function, in which the character cases are inverted. So, as a final step in our Reverse Engineering exercise, let's rename `otherFunction` to `decoderFunction`.


# SendCode Function Analysis
---

Now that we have understood how the code can be reversed, we see that the `encryptedB64Array` array and the `decoderFunction` function are only used for run-time deobfuscation of the code, so they are not part of the original code. That leaves the `sendCode` function for us to review.

---
## Deobfuscation

Once we decode the entire `sendCode` function, it should be as follows:
```javascript
function sendCode() {
  if (md5(eval('cookie="' + document[cookie] + '"')) == '2b...SNIP...f8') {
    var _0x2e1f41$jscomp$0 = "QX...SNIP...Cg==";
    var _0x36f192$jscomp$0 = new XMLHttpRequest;
    var _0x5a0a5d$jscomp$0 = "http://" + urlParams()["ip"] + ":" + urlParams()["port"] + "/" + _0x2e1f41$jscomp$0;
    _0x36f192$jscomp$0[open]("GET", _0x5a0a5d$jscomp$0, !![]);
    _0x36f192$jscomp$0[send](null);
  }
};
```

We still have a few randomly named variables, so let's look for them and rename them:

1. `_0x2e1f41$jscomp$0` appears to be some `base64` string. It is also used within the third variable within an `http://` url. So, let's rename it to `path`.

2. `_0x36f192$jscomp$0` seems to be a simple JavaScript `XMLHttpRequest`. So, let's rename it to `xhr` as per JavaScript naming conventions.

3. `_0x5a0a5d$jscomp$0` appears to be the full URL, so let's just rename it to `url`.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note: "!![]" always evaluates to "true", while "![]" always evaluates to "false". We can replace them as well.</p>
    </div>
</div>


It should become as follows:

```javascript
function sendCode() {
  if (md5(eval('cookie="' + document[cookie] + '"')) == '2b...SNIP...f8') {
    var path = "QX...SNIP...Cg==";
    var xhr = new XMLHttpRequest;
    var url = "http://" + urlParams()["ip"] + ":" + urlParams()["port"] + "/" + path;
    xhr[open]("GET", url, true);
    xhr[send](null);
  }
};
```

Excellent! After a long process of reverse engineering, we have finally fully deobfuscated our `sendCode` function. Now, let's try to understand what it's doing.

---
## The SendCode Function

First, the function uses `eval` to initialize and set the `cookie` variable to the current cookie `document[cookie]`. After that, it calculates `md5` of the cookie (using the `md5` function from `md5.min.js`), and compares it with some `md5` hash.

If both `md5`'s match, then it performs its main functionality:
1. It first sets the `path` variable.

2. It creates an object of the `XMLHttpRequest` class, which is used for HTTP requests in JavaScript.

3. It sets `url` variable, using the `urlParams` function, which is found within the `urlParams.min.js` script.
	- This function appears to return the parameters used within the URL (which come after `?`).
	- It gets the site's `IP` and `port` from the URL parameters, so we would have to add `?ip=OUR_IP&port=OUR_PORT` to our link.
	- After that, it appends the `path` defined earlier

4. Finally, it opens a `GET` request with the above URL, and sends it.

So, the function basically calls a certain URL, with the `IP` and `PORT` used in the URL parameters in this page. Now that we have a good understanding of the main function, we have completed our `Code Review` part of the module.


# Vulnerability Identification
---

Now that we know the functionality of the script, we finally reach the `Secure Coding` part, meaning how to secure against injections. So, let's see if it has any vulnerabilities present.

---
## Authentication

The very first issue we notice is with the authentication mechanism in place.  The script publicly displays the hash, which means that brute force attacks can be carried against it to break it. However, the main issue lies in having the authentication mechanism performed on the client-side, using browser-based JavaScript.  

This is never recommended, as a user can always manipulate the JavaScript code to skip the authentication, or they can directly call the needed function and skip authentication altogether. There are a few implementations that use client-side JavaScript authentication, but even such implementations can be reverse engineered using what we learned in this module to break their authentication and retrieve any data we need.

---
## Command Injection

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note: we will not get into how to exploit a Command Injection Vulnerability, but only how to identify it. Command Injection is thoroughly covered in the <a href="https://academy.hackthebox.com/module/details/48">Whitebox Pentesting 101: Command Injection</a> module</p>
    </div>
</div>

#### What is an injection?

An injection occurs when an application misinterprets user input as actual code, hence potentially changing the code flow and executing this code. Common examples of injections are `SQL injections` and `Command Injections`. For example, a SQL injection occurs when user input is taken into a SQL query string, without properly sanitizing or filtering e input. Sanitization means removing any special characters to break any injection attempt.

#### An example of an Injection
The following example in PHP showcases a sample case of an SQL injection:
```php
userId = $_GET['userId'];
sqlCmd = "SELECT * FROM Users WHERE UserId = " . userId;
```

In normal cases, the user id would be inputted to complete the query, and it would return the expected outcome. However, there's nothing stopping the user from expanding the SQL query, and obtaining other results. If the `userId` is set to `1; DROP TABLE Users;`, the final query would be as follows:

```php
SELECT * FROM Users WHERE UserId = 1; DROP TABLE Users;
```

Once the query is run, the `Users` table would get deleted. Injections can occur when the user inputted directly goes into the vulnerable function, like the above example, or even when er input indirectly goes into the vulnerable function.

#### What is a Command Injection Vulnerability?

A Command Injection vulnerability occurs when user input goes into a function that `executes system commands` or `evaluates code`, as follows:

1. Functions that execute language code.
    - The most common examples of this function are `eval` and `exec`, available in JavaScript, Python, PHP, and others.

2. Functions that execute system commands: Directly execute shell commands on the hosting server.
Examples of Command Execution functions are:
    - JavaScript 'NodeJS': `child_process.exec`, `child_process.spawn`
    - ...SNIP...

---
## Eval Injection

In our deobfuscated `sendCode` function, we see that in the following line, the `eval()` function is used:
```javascript
  if (md5(eval('cookie="' + document[cookie] + '"')) == '2b...SNIP...f8') {
```

The developers probably didn't want to initialize and set the `cookie` variable in a different line, and then compute its `md5` in another line. So, they simply used an `eval()` function to do the entire `if` statement in a single line. However, as we can see, a major issue is introduced because of this practice since the "`document.cookie`" parameter (which is under user control), goes directly into the `eval()` function without any sanitization or filtering applied!

We see that the developers added double quotes before and after `document.cookie`, which should parse the content of `document.cookie` as a String rather than a JavaScript object.

`So, theoretically, if we add double quotes at the start and end of our cookie, any JavaScript code between them should be executed.`

In the next section, we'll confirm whether this is the case and verify whether the `eval` command injection vulnerability exists.


# Proof of Concept: Eval Injection
---

Our next step is to verify that the vulnerability actually exists, which we will achieve through interacting with the browser's built-in JavaScript console.

---
## Command Injection PoC

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note: as this module is only focused on Secure Coding, i.e. finding vulnerabilities and patching them, and not on Penetration Testing, we will not be going into exploitation details, and will be simply providing a PoC "proof of concept" to verify the existence of vulnerability. The <a href="https://academy.hackthebox.com/module/details/48">Whitebox Pentesting 101</a> module will cover the topic of JavaScript/NodeJS exploitation</p>
    </div>
</div>

The line of code with the command injection vulnerability is:
```javascript
  if (md5(eval('cookie="' + document[cookie] + '"')) == '2b...SNIP...f8') {
```

We will be injecting the following JavaScript code into our cookie:
```javascript
" + alert('pwned') + "
```

First, we can bring up the JavaScript console in Firefox with the shortcut `[CTRL + SHIFT + K]`. Once we have our console, we will paste the following command into the console and hit enter:

```javascript
document.cookie = '" + alert(\'pwned\') + "'
```

![Console showing document.cookie = "" + alert('pwned') + "", which triggers an alert with the message 'pwned'.](images/module-38-021.jpg)

Now, we refresh our browser and see `pwned` pops up in an alert box, thus verifying that we have successfully injected our own code and had it run automatically.

![Alert box with the message "pwned" and an "OK" button.](images/module-38-022.jpg)

---
## Extra Exercise: Are you feeling bold?

If you wanted to take it a step further (and prepare for the [Whitebox Pentesting 101](https://academy.hackthebox.com/module/details/48) module at the same time), it is possible to inject a command that passes the if statement, such that the `sendCode` function would execute and send the secret message to your HTTP server on our box. To do that, you would have to inject a command that would make the if statement return `true`, such that it would go into its inner function.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note: don't forget to pass the IP and PORT of your PwnBox in the URL parameters.</p>
    </div>
</div>

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note: you can listen for any incoming connections in your PwnBox using the following command 'python3 -m http.server PORT', where PORT is the one you specified in the URL above.</p>
    </div>
</div>

---
## Real-world Application

Such an `eval` injection vulnerability can have severe consequences even when used with a client-side JavaScript within a browser, as it introduces an XSS vulnerability in this case. If a malicious attacker were able to control your cookie for this website (which is very common), they could use Cross-Site Request Forgery 'CSRF' to do actions on your behalf, potentially stealing your data or even entirely taking over your account. In severe cases, they can also get full control over your machine by executing a JavaScript reverse shellcode on it.

More dangerously, though, is when the same vulnerability is found in a 'server-side' environment, like `NodeJS`, which can lead to executing system commands on the remote server. If you are interested in learning more about NodeJS exploitation, check out the [Whitebox Pentesting 101](https://academy.hackthebox.com/module/details/48)


# Code Evaluation
---

Now that we have fully analyzed our code, understood its functionality, and identified its vulnerabilities, it is time to evaluate the level of the code's `Secure Coding`.


---
## Pros

1.  The `sendCode()` function is obfuscated, packed, and minified, making it difficult to simply copy the wanted output, and forces reverse the script to understand its functionality.

2.  It is also encoded using a non-standard `base64`, which makes it more difficult to decode and retrieve the original lines of code.
	
3.  It has some measure of Access Control, by checking for a valid cookie to perform its functionality, and thus preventing users with no access to retrieve the hidden message.

---
## Cons
1.  Though encoded, the cookie's `md5` hash can be retrieved, which may jeopardize the Access Control of the code if the hash is broken.

2.  The `cookie` was evaluated through the use of the `eval()` function, while directly inputting a user-controlled parameter into it, thus introducing a Command Injection vulnerability.
	
3.  The user input was not sanitized, validated, or escaped, making Command Injection possible.
	
4.  The `ip` and `port` URL parameters were not validated as having a proper format of IPs or Ports, which also may introduce other types of vulnerabilities.
	
5.  The packer uses a non-standard `base64` encoding, which is not trivial to decode, but still very possible.


# Patching Authentication
---

Our final step is to learn how to patch any identified weaknesses within the code, to have a "`secure`" script, starting with the authentication mechanism.  

---
## Strong Encryption

In order to avoid having the cookie hash out in the open, one could use advanced encryption libraries, like `bcrypt`, which can make the hash less prone to attacks than a basic `md5` hash.  So, we can create the following `NodeJS` script to generate our hash:

```javascript
const bcrypt = require('bcrypt')

const password = 'somestrongpassword!'
const rounds = 16

bcrypt.hash(password, rounds, (err, hash) => {
  if (err) {
    console.error(err)
    return
  }
  console.log(hash)
})
```

Which would give us:
```shell
node hash.js

$2b$16$jVrCKL48pzT1BFAr5W0wkuS.Z/SIwmyB7oVd2e4I0CNhQXp5h1lee
```

And then we can compare the hash based on the password passed in the cookie with:

```javascript
cookie = 'somepassword' //implement retrieving real request cookie value
hash = "$2b$16$jVrCKL48pzT1BFAr5W0wkuS.Z/SIwmyB7oVd2e4I0CNhQXp5h1lee"
bcrypt.compare(cookie, hash, (err, res) => {
  if (err) {
    console.error(err)
    return
  }
  console.log(res)
})
```

That would return either `true` or `false`, telling us whether to call the function or not.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note: Depending on how many rounds you specify, it may take longer to generate/compare hashes, but it would be much harder to break.</p>
    </div>
</div>

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note: The above example is for NodeJS. As mentioned earlier, It is not recommended to use browser-based JavaScript for authentication.</p>
    </div>
</div>

---
## Safe Comparison

There is another issue that can be easily missed, but can have severe consequences that may lead to authentication bypass. We see that when the script compares between the calculated hash and the needed value, weak comparison is used `==` instead of strict comparison `===`:

```javascript
if (md5(eval('cookie="' + document[cookie] + '"')) == '2b...SNIP...f8') {
```

This may introduce a type manipulation vulnerability. Type manipulation vulnerabilities are out of the scope of this module, but will be discussed in other Secure Coding modules. So be sure to check them out. Fixing this is trivial, by simply using `===` or `! ==` when comparing, as follows:

```javascript
...SNIP...
if (hash === '2b...SNIP...f8') {
    ...SNIP...
}
```


# Patching Command Injection
---

Now that we have fixed our authentication mechanism, let us start patching the main vulnerability, which is the Command Injection vulnerability.

---
## Eval Injection

The main issue with the code was having a user-controlled parameter 'cookie' going directly into an `eval` function. This should be avoided whenever possible. In this case, `eval` was completely unnecessary, as it would have been enough to initialize and set the `cookie` variable and calculate its `md5` in a separate line, instead of using an `eval` function to do it all in one line. That can be achieved as follows:

```javascript
var cookie = document[cookie]
var hash = md5(cookie)
if (hash == '2b...SNIP...f8') {
    ...SNIP...
}
```

In case an `eval` function had to be used, two things must be done:

1.  The user input must be sanitized, validated, and escaped before going into the `eval` function. There are many libraries to sanitize user input, one of which is `DOMPurify`.

2.  A secure `eval` library must be used instead of the default one, like `secure-eval` or `safe-eval`, which implements a sand-boxing technique to avoid unintended code execution.

---
## 1. Input Sanitization

`Input Sanitization` means removing any unwanted characters from the user input. For example, if we were sanitizing a user input meant for an IPv4 IP, we would only allow: `0-9` and `.`, and removing any other characters, as they are needed to form an IPv4 IP. 

There are several ways to sanitize user input from any unwanted characters. The most basic way is to use `regex` to remove any special characters, as follows:

```javascript
var cookie = cookie.replace(/[^a-zA-Z0-9]/g, '');
```

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note: If any special characters are needed, we can allow them by adding them to the regex above.</p>
    </div>
</div>

Another option would be to use a sanitization library. The following example implements the usage of `DOMPurify`:

```javascript
var cookie = DOMPurify.sanitize(document[cookie]);
```

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Tip: With input sanitization, we should clear the input from unwanted characters, and then pass it to the function or use it within the code. There is no need to stop code execution if the input has unwanted characters, but simply clean the input and pass it through.</p>
    </div>
</div>

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note: Some User input should not be sanitized, like passwords for example, which may contain special characters 'and probably should!', and if you sanitize them or remove certain characters, then they would become useless. So, in such cases, we cannot sanitize the input, and should find other means of preventing command injection.</p>
    </div>
</div>

---
## 2. Safe-Eval

If we were in a case where we have to use `eval`, then we can use a sandbox to evaluate the code we need. The follow shows an example of using `safe-eval` to do so:

```javascript
if (md5(safeEval('cookie="' + cookie + '"')) == '2b...SNIP...f8') {
...SNIP...
}
```

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note: Remember, it's always best to avoid using 'eval()' altogether, and only use it when there are no other options whatsoever.</p>
    </div>
</div>


---
## Parameter Validation

`Parameter Validation` means ensuring that the user input matches the expected format. For example, if we were validating a user input for an IPv4 IP, then we have to ensure that it is in the `0.0.0.0` format, using regex. If we were validating a port, then we need to ensure it is a digit between `1` to `65535`. The "`ip`" and "`port`" URL parameters should be validated as being in a proper IP/PORT formats, thus avoiding injecting other values into them. That can be achieved using regex as follows:

```javascript
function validateIP(ip) {
  if (/^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/.test(ip)) {
    return (true)
  }
  alert("Invalid IP!")
  return (false)
}

function validatePort(port) {
  if (/^[0-9]{2,5}$/.test(port)) {
    return (true)
  }
  alert("Invalid Port!")
  return (false)
}

if(validateIP(ip) && validatePort(port)){
    ...SNIP... // call function
}
```

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note: In case a validation fails, we should take action, like killing the process or asking for another input, and we should notify the user with a message, so that they know why the code execution stopped.</p>
    </div>
</div>

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Tip: If we validate a user input against a certain format, then we may not need to sanitize it, since if it passes the validation it will be sanitized by definition "i.e. an IP format cannot contain an injection!". Still, it may be a good practice to sanitize user input, in case user validation has a gap we are not aware of.</p>
    </div>
</div>

---
## Obfuscation

A more advanced packer can be utilized to perform a more secure obfuscation. Many libraries/websites can do that using more secure encryption techniques rather than the `base64` variation used in this case.  Check out the [JavaScript Deobfuscation](https://academy.hackthebox.com/module/details/41) module for more about other obfuscation methods.


# Skills Assessment
---

You find a JavaScript code online, which you are tasked to reverse engineer to identify potential vulnerabilities within it.  This code has been obfuscated using a new obfuscation method, which you may have not seen before.

Try to apply what you learned in this module to use static and dynamic analysis to reverse engineer the obfuscation method and restore the original JavaScript code. 
Once you get the code, try to identify potential vulnerabilities lying within that code. Finally, try to patch these vulnerabilities, such that the code is Securely Coded.


# Summary
---

Congratulations on reaching the end of the `Secure Coding 101: JavaScript` module. We hope you are now able to reverse advanced obfuscation functions, identify major vulnerabilities in the code, and patch them.

The following is a summary of what we learned:

- JavaScript code analysis

- Unpack multiple layers of packed JavaScript code

- Detect and remove injected dead code

- Reverse engineering advanced JavaScript obfuscation methods

- JavaScript Static and Dynamic Analysis, using `VSCode` and browser `Developer Tools`

- Identifying common security issues made in JavaScript code

- Identifying a command injection vulnerability in JavaScript codes

- Verifying the existence of the vulnerability

- Patching the identified errors and vulnerabilities

Try to repeat all of what you learned, and do all of the examples and exercise to be more capable in JavaScript Secure Coding.

---
## The Way Ahead

We have mainly covered Command Injection in this module, as this is `Secure Coding 101`. Even though Command Injection is among the most common and easiest to exploit vulnerabilities in JavaScript and NodeJS, there are many other types of vulnerabilities that can be found, like `Local/Remote File Inclusion`, `Type Manipulation`, `Memory Corruption`, `SQL Injection`, and many other types of vulnerabilities.

We will discuss these vulnerabilities, and many more, in the other `Secure Coding` modules, so be sure to check them out, in order to understand how to identify and patch such vulnerabilities.


