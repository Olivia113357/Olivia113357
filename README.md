<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./art/intro-dark.svg">
  <img width="100%" alt="Gia Bảo • Xin chào! I’m exploring code. Pixel art and coding puzzles. Git, HTML, Python and C++." src="./art/intro-light.svg">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./art/stats-dark.svg">
  <img width="100%" alt="Past year: 32 contributions, 17 commits. 0 stars, 0 followers. Current streak: 0d, longest: 2d." src="./art/stats-light.svg">
</picture>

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

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./art/push-dark.svg">
  <img width="100%" alt="git push origin main • Everything up-to-date" src="./art/push-light.svg">
</picture>
