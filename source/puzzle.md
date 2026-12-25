<details>
<summary>How many ways can you rearrange <code>GIABAO</code>?</summary>

Drop the space and the accent in **Gia Bảo**. Use all six letters and count the original order too.

<details>
<summary>Hint</summary>

If you swap the two A’s, does the word change?

</details>

<details>
<summary>Show the answer</summary>

**360 arrangements.** Six distinct letters would give us 6! = 720 orders. Swapping the two A’s leaves each arrangement unchanged, so we divide by two.

Here’s a quick check in C++. Sorting the letters first lets us start with the smallest arrangement.

```cpp
#include <algorithm>
#include <iostream>
#include <string>

int main() {
    std::string letters = "GIABAO";
    auto first = letters.begin();
    auto last = letters.end();
    std::sort(first, last);

    int count = 0;
    do {
        ++count;
    } while (std::next_permutation(first, last));

    std::cout << count << '\n';
}
```

</details>

</details>
